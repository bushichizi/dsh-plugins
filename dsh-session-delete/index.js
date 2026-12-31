/**
 * Host half of the permanent session-delete bundle.
 *
 * The Workspace registry already owns the destructive operation. This file
 * exposes that one operation to the authenticated owner page over Connection's
 * generic RPC channel; it deliberately registers no model tool.
 */

/** Absolute Connection RPC channel; the page calls its `delete` endpoint. */
export const SESSION_DELETE_CHANNEL = '/session-delete'
export const SESSION_DELETE_ENDPOINT = 'delete'
export const SESSION_MESSAGE_DELETE_ENDPOINT = 'delete-message'

/** The live services required before this channel is installed. */
export const inject = ['connection', 'workspaceRegistry', 'agents', 'agentLoop']

/** How long a deletion waits for one live Agent handle to release its writer. */
const AGENT_RELEASE_TIMEOUT_MS = 2500

function failure(code, message, details = {}) {
  return { ok: false, error: { code, message, details } }
}

function isDeletePayload(payload) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) return false
  const keys = Object.keys(payload)
  if (keys.length !== 1 || keys[0] !== 'sessionId') return false
  const id = payload.sessionId
  return typeof id === 'string' && id.length > 0 && id.length <= 512 && !/[\u0000-\u001f]/.test(id)
}

function isDeleteMessagePayload(payload) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) return false
  const keys = Object.keys(payload)
  if (keys.length !== 2 || !keys.includes('sessionId') || !keys.includes('messageId')) return false
  for (const key of keys) {
    const value = payload[key]
    if (typeof value !== 'string' || value.length === 0 || value.length > 512 || /[\u0000-\u001f]/.test(value)) return false
  }
  return true
}

/* ------------------------------------------------------------------ */
/* In-session turn deletion                                            */
/*                                                                     */
/* DSH has no native per-message delete. Its session surface supports  */
/* range replacement through `surfaceOp: { op: 'replace', ... }`, the  */
/* same primitive the bundled rewind feature uses. We locate the turn  */
/* that produced the clicked message, shadow its surface nodes with a  */
/* rewind marker, and make sure the marker never reaches the model.    */
/* Raw events stay in the append-only session log.                     */
/* ------------------------------------------------------------------ */

function service(ctx, name) {
  try {
    return typeof ctx.get === 'function' ? ctx.get(name) : ctx[name]
  } catch {
    return undefined
  }
}

function asEventList(events) {
  if (Array.isArray(events)) return events
  if (events && typeof events[Symbol.iterator] === 'function') {
    try {
      return [...events]
    } catch {
      return []
    }
  }
  return []
}

function isRewindMarkerEvent(event) {
  return Boolean(event) && event.type === 'user/message'
    && typeof event.data?.id === 'string' && event.data.id.startsWith('rewind-')
}

function isRewindDerivedMessage(message) {
  return Boolean(message) && typeof message.id === 'string' && message.id.startsWith('rewind-')
}

/** Keep `rewind-*` markers out of derived model messages. */
function wrapSessionDeriveMessages(session) {
  if (!session || typeof session.deriveMessages !== 'function' || session.__sdRewindDerive) return session
  const original = session.deriveMessages.bind(session)
  session.deriveMessages = function deriveMessagesWithoutRewind() {
    const messages = original()
    if (!Array.isArray(messages)) return messages
    return messages.filter((message) => !isRewindDerivedMessage(message))
  }
  session.__sdRewindDerive = true
  return session
}

function invalidateDerivedCache(session) {
  if (!session) return
  try { session.derived = [] } catch { /* ignore */ }
  try { session.derivedNodes = 0 } catch { /* ignore */ }
  try { session.derivedGeneration = -1 } catch { /* ignore */ }
}

/** 是否还有未结束的回合。 */
function openTurnOf(events) {
  const list = asEventList(events)
  for (let index = list.length - 1; index >= 0; index -= 1) {
    const type = list[index]?.type
    if (type === 'turn/start') return list[index]
    if (type === 'turn/end') return null
  }
  return null
}

/**
 * 找到 messageId 所属的回合：返回 { turn, startSeq, endSeq }，以及当前仍未结束的回合。
 * user/message 的 id 在 data.id；assistant/message 的消息 id 在 data.message.id。
 */
function locateMessageTurn(events, messageId) {
  const list = asEventList(events)
    .filter((event) => event && Number.isFinite(Number(event.seq)))
    .slice()
    .sort((left, right) => Number(left.seq) - Number(right.seq))
  let open = null
  let target = null
  for (const event of list) {
    if (event.type === 'turn/start') {
      open = { turn: event.data?.turn, startSeq: Number(event.seq), endSeq: undefined }
    }
    if (open && target === null) {
      const matchesUser = event.type === 'user/message' && event.data?.id === messageId
      const matchesAssistant = event.type === 'assistant/message' && event.data?.message?.id === messageId
      if (matchesUser || matchesAssistant) {
        target = { turn: open.turn, startSeq: open.startSeq, endSeq: undefined }
      }
    }
    if (event.type === 'turn/end' && open !== null) {
      open.endSeq = Number(event.seq)
      if (target !== null && target.turn === open.turn && target.endSeq === undefined) {
        target.endSeq = open.endSeq
      }
      open = null
    }
  }
  return { target, open }
}

/** 可见表面里落在该回合区间内的节点（带上首条 system/message 的保护与相邻回退标记的合并）。 */
function visibleNodesOfTurn(session, events, turn) {
  const nodes = session?.surface?.nodes
  if (!Array.isArray(nodes)) return null
  const list = nodes.map((seq) => Number(seq))
  const eventAt = (seq) => {
    const found = asEventList(events).find((event) => Number(event?.seq) === seq)
    return found || (typeof session.eventAt === 'function' ? session.eventAt(seq) : null)
  }
  let startIndex = list.findIndex((seq) => (Number.isFinite(turn.startSeq) ? seq >= turn.startSeq : true))
  if (startIndex < 0) return []
  if (startIndex === 0 && eventAt(list[0])?.type === 'system/message') startIndex = 1
  while (startIndex > 0) {
    const previous = eventAt(list[startIndex - 1])
    if (!previous || previous.type === 'system/message' || !isRewindMarkerEvent(previous)) break
    startIndex -= 1
  }
  if (startIndex === 0 && eventAt(list[0])?.type === 'system/message') startIndex = 1
  const shadowed = []
  for (let index = startIndex; index < list.length; index += 1) {
    const seq = list[index]
    if (Number.isFinite(turn.endSeq) && seq > turn.endSeq) break
    shadowed.push(seq)
  }
  return shadowed
}

function resetRequestSeries(ctx, sessionId) {
  const agents = service(ctx, 'agents')
  let agent
  try {
    agent = agents?.get?.(sessionId) || agents?.agent?.(sessionId) || undefined
  } catch {
    agent = undefined
  }
  if (!agent) return
  try { agent.requestHeaderLogged = false } catch { /* ignore */ }
  try { agent.requestSurfaceGeneration = -1 } catch { /* ignore */ }
  try { agent.frozenMessages?.clear?.() } catch { /* ignore */ }
}

async function readLiveEvents(ctx, sessionId, session) {
  try {
    if (session && typeof session.snapshotEvents === 'function') {
      const events = asEventList(session.snapshotEvents())
      if (events.length > 0) return events
    }
  } catch {
    /* fall through */
  }
  const controller = service(ctx, 'sessionController')
  if (typeof controller?.inspect === 'function') {
    const inspected = await controller.inspect(sessionId)
    return asEventList(inspected?.events)
  }
  return []
}

async function deleteMessageTurn(ctx, sessionId, messageId) {
  const store = service(ctx, 'sessions')
  let session = null
  try {
    session = store?.get?.(sessionId) || null
  } catch {
    session = null
  }
  if (!session || typeof session.append !== 'function' || !session.surface) {
    return failure('session-delete/not-live', 'Open this conversation in the host before deleting one of its messages.', { sessionId })
  }
  const events = await readLiveEvents(ctx, sessionId, session)
  if (events.length === 0) {
    return failure('session-delete/not-found', 'The session log could not be read.', { sessionId })
  }
  if (openTurnOf(events) !== null) {
    return failure('session-delete/turn-running', 'A turn is still running. Stop it before deleting a message.', { sessionId })
  }
  const { target } = locateMessageTurn(events, messageId)
  if (target === null || target.endSeq === undefined) {
    return failure('session-delete/not-found', 'No completed turn contains that message.', { sessionId, messageId })
  }
  const shadowed = visibleNodesOfTurn(session, events, target)
  if (shadowed === null) {
    return failure('session-delete/failed', 'The session does not expose a surface to edit.', { sessionId })
  }
  if (shadowed.length === 0) {
    return failure('session-delete/no-visible', 'That turn is no longer part of the visible conversation.', { sessionId, messageId })
  }
  const startSeq = shadowed[0]
  const endSeq = shadowed[shadowed.length - 1]
  if (!Number.isSafeInteger(startSeq) || !Number.isSafeInteger(endSeq)) {
    return failure('session-delete/failed', 'The turn boundaries were invalid.', { sessionId })
  }
  wrapSessionDeriveMessages(session)
  session.append('user/message', {
    id: `rewind-${Date.now().toString(36)}-${shadowed.length}`,
    role: 'user',
    source: { kind: 'user' },
    content: [],
  }, {
    surfaceOp: { op: 'replace', startSeq, endSeq },
    sourceEventSeqs: shadowed,
  })
  invalidateDerivedCache(session)
  resetRequestSeries(ctx, sessionId)
  const left = new Set((session.surface.nodes || []).map((seq) => Number(seq)))
  if (shadowed.some((seq) => left.has(seq))) {
    return failure('session-delete/failed', 'Some nodes of the turn are still visible after the replace.', { sessionId })
  }
  return { ok: true, value: { sessionId, messageId, turn: target.turn, removedNodes: shadowed.length } }
}

function deletionFailure(error, sessionId, extra = {}) {
  const name = error !== null && typeof error === 'object' && typeof error.name === 'string'
    ? error.name
    : ''
  const message = error instanceof Error ? error.message : String(error)
  const details = { sessionId, ...extra }

  switch (name) {
    case 'WorkspaceUnknownSessionError':
      return failure('session-delete/not-found', 'The session no longer exists.', details)
    case 'WorkspaceSessionDeleteOriginError':
      return failure(
        'session-delete/origin',
        'A subagent session can only be deleted together with the session that created it.',
        details,
      )
    case 'WorkspaceSessionDeleteUnsupportedError':
      return failure(
        'session-delete/unsupported',
        'The configured session persistence backend does not support permanent deletion.',
        details,
      )
    case 'WorkspaceSessionReleaseTimeoutError':
      return failure(
        'session-delete/release-timeout',
        'The session did not stop and release its resources in time. Nothing was deleted; try again.',
        {
          ...details,
          sessionIds: Array.isArray(error.sessionIds) ? [...error.sessionIds] : [sessionId],
          timeoutMs: typeof error.timeoutMs === 'number' ? error.timeoutMs : undefined,
        },
      )
    case 'SessionAlreadyOwnedError':
      return failure(
        'session-delete/busy',
        'Another process or writer still holds the session. Close it and try again.',
        details,
      )
    case 'WorkspaceSessionDeleteFailedError':
      return failure(
        'session-delete/failed',
        'The deletion did not finish. Some session records may still exist.',
        {
          ...details,
          remainingSessionIds: Array.isArray(error.remainingSessionIds) ? [...error.remainingSessionIds] : [],
        },
      )
    default:
      return failure('session-delete/failed', message || 'The deletion failed.', details)
  }
}

/**
 * Track the teardown closures owned by the shipped Agent loop.
 *
 * In DSH 0.4.0-rc.1 the Workspace registry can delete a Session, but the API
 * Session controller keeps every resumed Agent alive and does not yet answer
 * `workspace/session-stop` by disposing that Agent. Its write handle therefore
 * remains owned and `deleteSession` refuses with `SessionAlreadyOwnedError`.
 * The Agent loop already owns one idempotent teardown closure per live Agent;
 * this adapter only pairs those closures with their Session ids so the owner
 * action can release exactly the requested live Agent before deleting it.
 *
 * @param {import('@deepseek-ai/cordis').Context} ctx - Host plugin context.
 * @returns {{ release(sessionId: string, timeoutMs: number): Promise<{status: string, error?: unknown}> } | null}
 */
function createLiveAgentReleaser(ctx) {
  const loop = ctx.get('agentLoop')
  const liveAgents = loop && loop.ownership && loop.ownership.liveAgents
  if (liveAgents === undefined || liveAgents === null
    || typeof liveAgents.has !== 'function' || typeof liveAgents[Symbol.iterator] !== 'function') {
    return null
  }

  /** @type {Map<string, () => Promise<void>>} */
  const bySession = new Map()
  /** Every teardown closure observed in this plugin lifetime, including already released ones. */
  const observed = new Set()

  const snapshot = () => {
    const agents = ctx.agents.list()
    const closures = [...liveAgents]
    // Both collections preserve live-Agent insertion order. Pairing is only
    // safe when they describe the same population; a pending creation can
    // briefly make the loop's collection longer, and agent/created will map
    // that Agent when it is actually published.
    if (agents.length !== closures.length) return
    for (let index = 0; index < agents.length; index += 1) {
      const agent = agents[index]
      const release = closures[index]
      if (bySession.has(agent.id)) continue
      bySession.set(agent.id, release)
      observed.add(release)
    }
  }

  ctx.on('agent/created', ({ agent }) => {
    // Ownership tracks the teardown before publication; the new closure is
    // therefore the one member this created Agent added since our snapshot.
    for (const release of liveAgents) {
      if (observed.has(release)) continue
      observed.add(release)
      bySession.set(agent.id, release)
      break
    }
  })

  ctx.on('agent/disposed', ({ agent }) => {
    bySession.delete(agent.id)
  })

  snapshot()

  return {
    async release(sessionId, timeoutMs) {
      let release = bySession.get(sessionId)
      if (release === undefined) {
        snapshot()
        release = bySession.get(sessionId)
      }
      if (release === undefined) return { status: 'not-live' }

      let timer
      const timedOut = new Promise(resolve => {
        timer = setTimeout(() => { resolve({ status: 'timeout' }) }, timeoutMs)
      })
      try {
        return await Promise.race([
          Promise.resolve().then(release).then(
            () => ({ status: 'released' }),
            error => ({ status: 'failed', error }),
          ),
          timedOut,
        ])
      } finally {
        clearTimeout(timer)
      }
    },
  }
}

/**
 * Register the owner-only delete channel for the lifetime of this plugin.
 * @param {import('@deepseek-ai/cordis').Context} ctx - Host plugin context.
 */
export function apply(ctx) {
  const liveAgentReleaser = createLiveAgentReleaser(ctx)

  ctx.effect(() => ctx.connection.rpc.handle(
    SESSION_DELETE_CHANNEL,
    async (endpoint, payload, signal, peer) => {
      if (peer?.principal?.kind !== 'owner') {
        return failure('session-delete/forbidden', 'Only the owner of this device may delete sessions.')
      }
      if (endpoint === SESSION_MESSAGE_DELETE_ENDPOINT) {
        if (!isDeleteMessagePayload(payload)) {
          return failure('session-delete/bad-request', 'Expected exactly two non-empty string fields: sessionId and messageId.')
        }
        if (signal.aborted) {
          return failure('session-delete/aborted', 'The request was cancelled before deletion started.')
        }
        try {
          return await deleteMessageTurn(ctx, payload.sessionId, payload.messageId)
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error)
          return failure('session-delete/failed', message || 'Deleting the message failed.', { sessionId: payload.sessionId, messageId: payload.messageId })
        }
      }
      if (endpoint !== SESSION_DELETE_ENDPOINT) {
        return failure('session-delete/not-found', 'Unknown session-delete endpoint.')
      }
      if (!isDeletePayload(payload)) {
        return failure('session-delete/bad-request', 'Expected exactly one non-empty string field: sessionId.')
      }
      if (signal.aborted) {
        return failure('session-delete/aborted', 'The request was cancelled before deletion started.')
      }

      const { sessionId } = payload
      let liveAgentReleased = false
      try {
        // Release the exact live Agent first. Without this, the Session
        // controller's still-owned write handle makes the registry refuse.
        const release = liveAgentReleaser === null
          ? { status: 'not-live' }
          : await liveAgentReleaser.release(sessionId, AGENT_RELEASE_TIMEOUT_MS)
        if (release.status === 'timeout') {
          return failure(
            'session-delete/release-timeout',
            'The live session did not release its writer in time. Nothing was deleted; try again.',
            { sessionId, timeoutMs: AGENT_RELEASE_TIMEOUT_MS },
          )
        }
        if (release.status === 'failed') {
          const reason = release.error instanceof Error ? release.error.message : String(release.error)
          return failure(
            'session-delete/release-failed',
            `The live session could not be stopped and released before deletion: ${reason}`,
            { sessionId },
          )
        }
        liveAgentReleased = release.status === 'released'

        const deletedSessionIds = await ctx.workspaceRegistry.deleteSession(sessionId)
        if (!Array.isArray(deletedSessionIds)) {
          return failure('session-delete/failed', 'The registry returned an invalid deletion result.')
        }
        return { ok: true, value: { deletedSessionIds: [...deletedSessionIds] } }
      } catch (error) {
        return deletionFailure(error, sessionId, { liveAgentReleased })
      }
    },
  ), 'session-delete: owner-only deletion RPC channel')
}
