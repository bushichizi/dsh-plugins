window.__ModuleLoader__.load({
  id: '@local/dsh-session-delete',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useRef, useState } = React

    const NS = 'sessionDelete'
    const CHANNEL = '/session-delete'
    const ENDPOINT = 'delete'
    const RPC_TIMEOUT_MS = 30000

    const zh = {
      'menu.delete': '永久删除会话',
      'dialog.title': '永久删除会话？',
      'dialog.desc': '“{title}”及其子代理、侧边对话的磁盘记录将被永久删除，无法恢复。',
      'dialog.cancel': '取消',
      'dialog.confirm': '永久删除',
      'dialog.close': '关闭',
      'dialog.deleting': '正在永久删除…',
      'toast.deleted': '已永久删除“{title}”',
      'error.notFound': '该会话已不存在，可能已被删除。',
      'error.forbidden': '只有当前设备的所有者可以永久删除会话。',
      'error.origin': '子代理会话只能随创建它的主会话一起删除。',
      'error.unsupported': '当前会话存储后端不支持永久删除。',
      'error.releaseTimeout': '停止并释放该会话超时了，记录尚未删除；该会话的工作可能已经停止。请稍后重试。',
      'error.releaseFailed': '无法先正常停止并释放该会话，记录尚未删除；该会话的工作可能已经停止。请稍后重试。',
      'error.busy': '该会话仍被另一个进程占用，记录尚未删除。请关闭占用它的窗口后再试。',
      'error.busyAfterRelease': '该会话仍被另一个进程占用，记录尚未删除；它的运行工作可能已经停止且不会自动恢复。请关闭占用它的窗口后再试。',
      'error.failed': '删除没有完成，部分会话记录可能仍然存在。请重试。',
      'error.failedAfterRelease': '删除没有完成，部分会话记录可能仍然存在；该会话的工作可能已经停止且不会自动恢复。请重试。',
      'error.timeout': '等待宿主响应超时，删除结果未确认。请检查该会话是否仍在列表中；若仍在，可稍后重试。',
      'error.transport': '无法连接到宿主，删除结果未确认。请检查该会话是否仍在列表中。',
      'error.generic': '永久删除失败，请重试。',
      'error.genericAfterRelease': '永久删除没有完成；该会话的工作可能已经停止且不会自动恢复。请检查列表后重试。',
      'message.action': '删除这一轮对话',
      'message.dialog.title': '删除这一轮对话？',
      'message.dialog.desc': '删除这一轮问答（提问、回复和工具调用）？后续对话保留，这段不再发给模型；磁盘日志仍保留。',
      'message.dialog.confirm': '删除这一轮',
      'message.dialog.deleting': '正在删除…',
      'message.toast.deleted': '已删除这一轮对话',
      'error.msgNotFound': '没有找到这条消息，可能已被删除或已被撤回。',
      'error.msgNotLive': '这个会话当前没有在宿主里打开，请先点开它再试。',
      'error.msgTurnRunning': '这一轮还在进行中，请先点停止再删除。',
      'error.msgNoVisible': '这一轮已经不在当前上下文里了，无需再删。',
      'error.msgFailed': '删除没有完成，请重试。',
    }

    const en = {
      'menu.delete': 'Delete session permanently',
      'dialog.title': 'Delete session permanently?',
      'dialog.desc': '“{title}” and its subagent and side-chat records will be permanently deleted from disk. This cannot be undone.',
      'dialog.cancel': 'Cancel',
      'dialog.confirm': 'Delete permanently',
      'dialog.close': 'Close',
      'dialog.deleting': 'Deleting permanently…',
      'toast.deleted': '“{title}” was permanently deleted',
      'error.notFound': 'This session no longer exists. It may already have been deleted.',
      'error.forbidden': 'Only the owner of this device can delete sessions permanently.',
      'error.origin': 'A subagent session can only be deleted together with the session that created it.',
      'error.unsupported': 'The current session storage backend does not support permanent deletion.',
      'error.releaseTimeout': 'Releasing the session timed out. Its records were not deleted, but its running work may already have stopped. Try again.',
      'error.releaseFailed': 'The session could not be stopped and released cleanly. Its records were not deleted, but its running work may already have stopped. Try again.',
      'error.busy': 'Another process is still using this session. Nothing was deleted. Close that window and try again.',
      'error.busyAfterRelease': 'Another process is still using this session. Nothing was deleted, but its running work may already have stopped and will not resume automatically. Close that window and try again.',
      'error.failed': 'The deletion did not finish. Some session records may still exist. Try again.',
      'error.failedAfterRelease': 'The deletion did not finish. Some session records may still exist, and the session’s running work may already have stopped without resuming automatically. Try again.',
      'error.timeout': 'The host did not respond in time, so the deletion result is unconfirmed. Check whether the session is still listed; if it is, try again later.',
      'error.transport': 'Could not reach the host, so the deletion result is unconfirmed. Check whether the session is still listed.',
      'error.generic': 'Could not delete the session permanently. Try again.',
      'error.genericAfterRelease': 'The deletion did not finish. The session’s running work may already have stopped without resuming automatically. Check the list and try again.',
      'message.action': 'Delete this exchange',
      'message.dialog.title': 'Delete this exchange?',
      'message.dialog.desc': 'Delete this whole exchange (prompt, replies, tool calls)? Later turns stay; this part is no longer sent to the model. The disk log is kept.',
      'message.dialog.confirm': 'Delete exchange',
      'message.dialog.deleting': 'Deleting…',
      'message.toast.deleted': 'Exchange deleted',
      'error.msgNotFound': 'That message was not found. It may already have been deleted or rewound.',
      'error.msgNotLive': 'This conversation is not open in the host. Open it and try again.',
      'error.msgTurnRunning': 'A turn is still running. Stop it before deleting a message.',
      'error.msgNoVisible': 'That exchange is no longer part of the visible context.',
      'error.msgFailed': 'The message could not be deleted. Try again.',
    }

    const CSS = `
.sd-root {
  pointer-events: auto;
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.sd-mask {
  position: absolute;
  inset: 0;
  background: var(--dsw-alias-bg-mask-1, color-mix(in srgb, var(--dsw-alias-bg-base) 72%, transparent));
  backdrop-filter: var(--dsw-mask-blur, blur(8px));
  animation: sd-fade 140ms ease-out;
}
.sd-dialog {
  box-sizing: border-box;
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: min(400px, 100%);
  max-height: 100%;
  padding: 0 0 24px;
  overflow: auto;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-panel, 16px);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  box-shadow: var(--dsw-elevation-prominent, 0 16px 48px color-mix(in srgb, var(--dsw-alias-label-primary) 22%, transparent));
  animation: sd-fade 140ms ease-out;
  outline: none;
}
.sd-content {
  display: flex;
  flex-direction: column;
  width: 100%;
}
.sd-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 22px 24px 12px;
}
.sd-title {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0;
  font-size: 16px;
  line-height: 24px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.sd-warning {
  flex: none;
  margin-top: 3px;
  color: var(--dsw-alias-state-warn-primary);
}
.sd-close {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-sm, 8px);
  background: transparent;
  cursor: pointer;
  color: var(--dsw-alias-label-secondary);
}
.sd-close:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.sd-close:disabled {
  cursor: not-allowed;
  opacity: 0.4;
}
.sd-description {
  margin: 0;
  padding: 0 24px;
  font-size: 14px;
  line-height: 22px;
  font-weight: 400;
  color: var(--dsw-alias-label-primary);
  overflow-wrap: anywhere;
}
.sd-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 24px 0;
}
.sd-status {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.sd-error {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-state-error-primary);
  overflow-wrap: anywhere;
}
.sd-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 0 24px;
}
.sd-button {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 36px;
  padding: 0 14px;
  border: 0.5px solid transparent;
  border-radius: var(--dsw-radius-md, 10px);
  background: transparent;
  box-shadow: inset 0 0 0 var(--dsh-hairline-width, 0.5px) var(--dsw-alias-border-l2);
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-primary);
  white-space: nowrap;
}
.sd-button:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.sd-button:disabled {
  cursor: not-allowed;
  opacity: 0.4;
}
.sd-danger:not(:disabled) {
  color: var(--dsw-alias-state-error-primary);
}
.sd-close:focus-visible,
.sd-button:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.sd-msg-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-md, 8px);
  background: transparent;
  color: inherit;
  opacity: 0.72;
  cursor: pointer;
}
.sd-msg-action:hover {
  opacity: 1;
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.sd-msg-action:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
@keyframes sd-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .sd-mask, .sd-dialog { animation: none; }
}
`

    function createStore(initial) {
      let value = initial
      const listeners = new Set()
      return {
        getSnapshot() { return value },
        set(next) {
          if (Object.is(value, next)) return
          value = next
          for (const listener of [...listeners]) listener()
        },
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
      }
    }

    function errorKeyFor(code, details) {
      const released = details !== null && typeof details === 'object' && details.liveAgentReleased === true
      switch (code) {
        case 'session-delete/not-found': return 'notFound'
        case 'session-delete/forbidden': return 'forbidden'
        case 'session-delete/origin': return 'origin'
        case 'session-delete/unsupported': return 'unsupported'
        case 'session-delete/release-timeout': return 'releaseTimeout'
        case 'session-delete/release-failed': return 'releaseFailed'
        case 'session-delete/busy': return released ? 'busyAfterRelease' : 'busy'
        case 'session-delete/failed': return released ? 'failedAfterRelease' : 'failed'
        default: return released ? 'genericAfterRelease' : 'generic'
      }
    }

    const TERMINAL_ERRORS = new Set(['notFound', 'forbidden', 'origin', 'unsupported'])

    function messageErrorKeyFor(code) {
      switch (code) {
        case 'session-delete/not-found': return 'msgNotFound'
        case 'session-delete/not-live': return 'msgNotLive'
        case 'session-delete/turn-running': return 'msgTurnRunning'
        case 'session-delete/no-visible': return 'msgNoVisible'
        case 'session-delete/forbidden': return 'forbidden'
        case 'session-delete/aborted': return 'aborted'
        default: return 'msgFailed'
      }
    }

    function TrashIcon() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 16, height: 16, fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.35,
        strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false',
      },
      h('path', { d: 'M2.7 4.6h10.6' }),
      h('path', { d: 'M6.2 4.6V3.1c0-.44.36-.8.8-.8h2.1c.44 0 .8.36.8.8v1.5' }),
      h('path', { d: 'M4 4.6l.6 8.2c.04.5.46.9.97.9h4.87c.51 0 .93-.4.97-.9l.6-8.2' }),
      h('path', { d: 'M6.65 7.1v4.2M9.35 7.1v4.2' }))
    }

    function WarningIcon({ className }) {
      return h('svg', {
        className, viewBox: '0 0 18 18', width: 18, height: 18, fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.5,
        strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false',
      },
      h('path', { d: 'M9 2.4 16.1 14.8H1.9L9 2.4Z' }),
      h('path', { d: 'M9 6.6v4.1' }),
      h('circle', { cx: 9, cy: 12.65, r: 0.85, fill: 'currentColor', stroke: 'none' }))
    }

    function CloseIcon() {
      return h('svg', {
        viewBox: '0 0 14 14', width: 14, height: 14, fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', 'aria-hidden': 'true', focusable: 'false',
      }, h('path', { d: 'M3.2 3.2l7.6 7.6M10.8 3.2l-7.6 7.6' }))
    }

    return {
      inject: ['slots', 'contextMenus', 'connection', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'session-delete: dictionaries')
        const t = ctx.locale.bind(NS)
        const uiSession = ctx.get('uiSession')
        const uiWorkspace = ctx.get('uiWorkspace')
        const workspaces = ctx.get('workspaces')

        function findFallbackSession(deletedSessionId) {
          try {
            const snapshot = workspaces && workspaces.list && workspaces.list.getSnapshot()
            if (snapshot === null || typeof snapshot !== 'object' || !Array.isArray(snapshot.items)) return undefined
            const archived = new Set(Array.isArray(snapshot.archivedSessionIds) ? snapshot.archivedSessionIds : [])
            const containing = snapshot.items.find(item =>
              item !== null && typeof item === 'object' && Array.isArray(item.sessionIds)
              && item.sessionIds.includes(deletedSessionId))
            const ordered = containing === undefined
              ? snapshot.items
              : [containing, ...snapshot.items.filter(item => item !== containing)]
            for (const item of ordered) {
              if (item === null || typeof item !== 'object' || !Array.isArray(item.sessionIds)) continue
              for (const sessionId of item.sessionIds) {
                if (typeof sessionId !== 'string' || sessionId === deletedSessionId) continue
                if (!archived.has(sessionId)) return sessionId
              }
            }
          } catch (error) {
            console.warn('[session-delete] could not choose a fallback session:', error)
          }
          return undefined
        }

        ctx.effect(() => {
          const style = document.createElement('style')
          style.dataset.dshSessionDelete = ''
          style.textContent = CSS
          document.head.appendChild(style)
          return () => { style.remove() }
        }, 'session-delete: dialog styles')

        const pending = createStore(null)
        let sequence = 0

        // The menu callback only captures the request. The frame-wide overlay
        // owns confirmation, progress, errors and focus until it settles.
        function ConfirmDialog({ request }) {
          const [busy, setBusy] = useState(false)
          const [errorKey, setErrorKey] = useState(null)
          const busyRef = useRef(false)
          const dialogRef = useRef(null)
          const cancelRef = useRef(null)
          const isMessage = request.kind === 'message'
          const terminalError = errorKey !== null && TERMINAL_ERRORS.has(errorKey)

          useEffect(() => {
            busyRef.current = busy
          }, [busy])

          useEffect(() => {
            if (errorKey !== null && TERMINAL_ERRORS.has(errorKey) && cancelRef.current !== null) {
              cancelRef.current.focus()
            }
          }, [errorKey])

          useEffect(() => {
            const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
            const previousOverflow = document.body.style.overflow
            document.body.style.overflow = 'hidden'
            if (cancelRef.current !== null) cancelRef.current.focus()
            return () => {
              document.body.style.overflow = previousOverflow
              if (previous !== null && previous.isConnected) previous.focus()
            }
          }, [])

          useEffect(() => {
            const onKeyDown = (event) => {
              if (event.key === 'Escape') {
                event.preventDefault()
                event.stopPropagation()
                if (!busyRef.current) pending.set(null)
                return
              }
              if (event.key !== 'Tab') return
              const root = dialogRef.current
              if (root === null) return
              const focusable = [...root.querySelectorAll('button:not([disabled])')]
              if (focusable.length === 0) {
                event.preventDefault()
                root.focus()
                return
              }
              const first = focusable[0]
              const last = focusable[focusable.length - 1]
              const active = document.activeElement
              if (event.shiftKey) {
                if (active === first || !root.contains(active)) {
                  event.preventDefault()
                  last.focus()
                }
              } else if (active === last || !root.contains(active)) {
                event.preventDefault()
                first.focus()
              }
            }
            document.addEventListener('keydown', onKeyDown, true)
            return () => { document.removeEventListener('keydown', onKeyDown, true) }
          }, [])

          const close = () => {
            if (busyRef.current) return
            pending.set(null)
          }

          const confirm = async () => {
            if (busyRef.current || (errorKey !== null && TERMINAL_ERRORS.has(errorKey))) return
            busyRef.current = true
            setBusy(true)
            setErrorKey(null)
            const controller = new AbortController()
            const timeout = setTimeout(() => { controller.abort() }, RPC_TIMEOUT_MS)
            try {
              if (isMessage) {
                const result = await ctx.connection.rpc.call(CHANNEL, 'delete-message', {
                  sessionId: request.sessionId, messageId: request.messageId,
                }, controller.signal)
                if (result === null || typeof result !== 'object' || typeof result.ok !== 'boolean') {
                  console.warn('[session-delete] malformed RPC result')
                  busyRef.current = false
                  setBusy(false)
                  setErrorKey('msgFailed')
                  return
                }
                if (!result.ok) {
                  const code = result.error && typeof result.error.code === 'string' ? result.error.code : ''
                  const key = messageErrorKeyFor(code)
                  console.warn('[session-delete] host refused message deletion:', code || 'unknown', result.error && result.error.message ? result.error.message : '')
                  if (key === 'aborted') {
                    busyRef.current = false
                    setBusy(false)
                    return
                  }
                  busyRef.current = false
                  setBusy(false)
                  setErrorKey(key)
                  return
                }
                pending.set(null)
                ctx.contextMenus.notify(t('message.toast.deleted'), true)
                return
              }
              let wasCurrent = false
              let fallbackSessionId
              try {
                wasCurrent = uiSession.adapter.current.getSnapshot().key === request.sessionId
                if (wasCurrent) fallbackSessionId = findFallbackSession(request.sessionId)
              } catch (error) {
                console.warn('[session-delete] could not read the current session:', error)
              }
              const result = await ctx.connection.rpc.call(CHANNEL, ENDPOINT, { sessionId: request.sessionId }, controller.signal)
              if (result === null || typeof result !== 'object' || typeof result.ok !== 'boolean') {
                console.warn('[session-delete] malformed RPC result')
                busyRef.current = false
                setBusy(false)
                setErrorKey('generic')
                return
              }
              if (!result.ok) {
                const code = result.error && typeof result.error.code === 'string' ? result.error.code : ''
                const details = result.error && result.error.details
                console.warn('[session-delete] host refused deletion:', code || 'unknown', result.error && result.error.message ? result.error.message : '')
                if (code === 'session-delete/aborted') {
                  busyRef.current = false
                  setBusy(false)
                  return
                }
                busyRef.current = false
                setBusy(false)
                setErrorKey(errorKeyFor(code, details))
                return
              }
              pending.set(null)
              ctx.contextMenus.notify(t('toast.deleted', { title: request.displayTitle }), true)
              // A frame-wide deletion can remove the Session the main view is
              // showing. Move that view to another visible conversation (or a
              // fresh one when none exists) instead of leaving it unavailable.
              if (wasCurrent && uiWorkspace !== undefined && typeof uiWorkspace.startSession === 'function') {
                queueMicrotask(() => {
                  try {
                    if (fallbackSessionId !== undefined && typeof uiWorkspace.openSession === 'function') {
                      uiWorkspace.openSession(fallbackSessionId)
                    } else {
                      uiWorkspace.startSession()
                    }
                  } catch (error) {
                    console.warn('[session-delete] could not leave the deleted session:', error)
                  }
                })
              }
            } catch (error) {
              console.warn('[session-delete] transport failed:', error)
              busyRef.current = false
              setBusy(false)
              setErrorKey(controller.signal.aborted ? 'timeout' : 'transport')
            } finally {
              clearTimeout(timeout)
            }
          }

          return h('div', { className: 'sd-root', role: 'presentation' },
            h('div', { className: 'sd-mask', 'aria-hidden': 'true', onClick: close }),
            h('div', {
              ref: dialogRef, className: 'sd-dialog', role: 'dialog', tabIndex: -1,
              'aria-modal': 'true', 'aria-labelledby': 'sd-title', 'aria-describedby': 'sd-desc',
            },
            h('div', { className: 'sd-content' },
              h('div', { className: 'sd-header' },
                h('h2', { className: 'sd-title', id: 'sd-title' },
                  h(WarningIcon, { className: 'sd-warning' }),
                  isMessage ? t('message.dialog.title') : t('dialog.title')),
                h('button', {
                  type: 'button', className: 'sd-close', disabled: busy,
                  'aria-label': t('dialog.close'), title: t('dialog.close'), onClick: close,
                }, h(CloseIcon))),
              h('p', { className: 'sd-description', id: 'sd-desc' },
                isMessage ? t('message.dialog.desc') : t('dialog.desc', { title: request.displayTitle })),
              busy || errorKey !== null
                ? h('div', { className: 'sd-body' },
                  busy ? h('div', { className: 'sd-status', role: 'status' }, isMessage ? t('message.dialog.deleting') : t('dialog.deleting')) : null,
                  errorKey !== null ? h('div', { className: 'sd-error', role: 'alert' }, t('error.' + errorKey)) : null)
                : null),
            h('div', { className: 'sd-footer' },
              h('button', {
                ref: cancelRef, type: 'button', className: 'sd-button', disabled: busy, onClick: close,
              }, terminalError ? t('dialog.close') : t('dialog.cancel')),
              h('button', {
                type: 'button', className: 'sd-button sd-danger', disabled: busy || terminalError, onClick: confirm,
              }, isMessage ? t('message.dialog.confirm') : t('dialog.confirm')))))
        }

        function SessionDeleteOverlay() {
          const [request, setRequest] = useState(pending.getSnapshot())
          const [, setLocaleRevision] = useState(0)
          useEffect(() => pending.subscribe(() => { setRequest(pending.getSnapshot()) }), [])
          useEffect(() => ctx.locale.subscribe(() => { setLocaleRevision(revision => revision + 1) }), [])
          if (request === null) return null
          return h(ConfirmDialog, { key: request.token, request })
        }

        function MessageDeleteButton(props) {
          let sessionId = props && typeof props.sessionId === 'string' ? props.sessionId : ''
          if (sessionId === '') {
            try { sessionId = uiSession.adapter.current.getSnapshot().key || '' } catch { sessionId = '' }
          }
          const messageId = props && typeof props.messageId === 'string' ? props.messageId : ''
          if (sessionId === '' || messageId === '') return null
          return h('button', {
            type: 'button',
            className: 'sd-msg-action',
            'data-session-delete-message': '1',
            title: t('message.action'),
            'aria-label': t('message.action'),
            onClick: (event) => {
              event.preventDefault()
              event.stopPropagation()
              pending.set({ kind: 'message', token: ++sequence, sessionId, messageId })
            },
          }, h(TrashIcon))
        }

        ctx.effect(() => ctx.contextMenus.register({
          id: 'sessionDelete.permanent',
          target: 'session',
          order: 700,
          observe: () => [ctx.locale],
          resolve: (target) => {
            const sessionId = target && typeof target.sessionId === 'string' ? target.sessionId : ''
            if (sessionId === '') return []
            return [{
              id: 'permanentDelete',
              label: t('menu.delete'),
              icon: { key: 'sessionDelete.trash' },
              danger: true,
              afterContent: true,
              separatorBefore: true,
              run: () => {
                const title = typeof target.displayTitle === 'string' && target.displayTitle.trim() !== ''
                  ? target.displayTitle
                  : sessionId
                pending.set({ kind: 'session', token: ++sequence, sessionId, displayTitle: title })
              },
            }]
          },
        }), 'session-delete: permanent delete session action')

        ctx.slots.inject('contextMenu.icon', () => ctx.slots.register({
          name: 'contextMenu.icon',
          key: 'sessionDelete.trash',
        }, TrashIcon))

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'sessionDelete.confirm-dialog',
        }, SessionDeleteOverlay))

        for (const slotName of ['conversation.chat.user-actions', 'conversation.chat.assistant-actions']) {
          try {
            ctx.slots.inject(slotName, () => ctx.slots.register({
              name: slotName,
              id: 'sessionDelete.message-delete',
              order: 80,
              inject: (sessionId) => ({ sessionId }),
            }, MessageDeleteButton))
          } catch (error) {
            console.warn('[session-delete] could not register message action in ' + slotName + ':', error)
          }
        }
      },
    }
  },
})
