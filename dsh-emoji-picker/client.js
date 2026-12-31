window.__ModuleLoader__.load({
  id: '@local/dsh-emoji-picker',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useLayoutEffect, useRef, useState } = React

    const NS = 'emojiPicker'
    const RECENT_KEY = 'dsh.emoji-picker.recent.v1'
    const RECENT_LIMIT = 24

    const zh = {
      'trigger.open': '表情',
      'trigger.close': '收起表情',
      'trigger.disabled': '当前正在发送消息，稍后再插入表情',
      'panel.title': '表情',
      'panel.close': '关闭表情面板',
      'panel.categories': '表情分类',
      'panel.hint': '点一下插到光标处，面板会保持打开',
      'tab.recent': '最近',
      'category.popular': '常用',
      'category.happy': '开心',
      'category.love': '爱你',
      'category.speechless': '无语',
      'category.sad': '难过',
      'category.cheer': '加油',
      'category.funny': '搞怪',
      'category.flirty': '暧昧',
      'category.kaomoji': '颜文字',
      'item.insert': '插入表情：{name}',
      'notice.inserted': '已插入 {symbol} {name}',
      'notice.failed': '没插进去：草稿刚有改动，请再点一次。',
    }

    const en = {
      'trigger.open': 'Emoji',
      'trigger.close': 'Close emoji picker',
      'trigger.disabled': 'A message is being sent. Try inserting an emoji again when it finishes.',
      'panel.title': 'Emoji',
      'panel.close': 'Close emoji picker',
      'panel.categories': 'Emoji categories',
      'panel.hint': 'Click to insert at the caret; the panel stays open.',
      'tab.recent': 'Recent',
      'category.popular': 'Popular',
      'category.happy': 'Happy',
      'category.love': 'Love',
      'category.speechless': 'Over it',
      'category.sad': 'Sad',
      'category.cheer': 'Cheer',
      'category.funny': 'Goofy',
      'category.flirty': 'Flirty',
      'category.kaomoji': 'Kaomoji',
      'item.insert': 'Insert emoji: {name}',
      'notice.inserted': 'Inserted {symbol} {name}',
      'notice.failed': 'Not inserted: the draft just changed. Try again.',
    }

    // Each tuple is [symbol, 中文名, English name]. These are plain text
    // characters bundled with the plugin; no images, network or model access.
    const CATEGORY_DEFS = [
      {
        id: 'popular',
        labelKey: 'category.popular',
        items: [
          ['😊', '微笑', 'smile'],
          ['😂', '笑哭', 'tears of joy'],
          ['❤️', '红心', 'red heart'],
          ['🥵', '燥热', 'hot face'],
          ['🔥', '火', 'fire'],
          ['👍', '赞', 'thumbs up'],
          ['🎉', '庆祝', 'party popper'],
          ['🙏', '拜托', 'folded hands'],
          ['🥰', '幸福', 'smiling face with hearts'],
          ['😘', '飞吻', 'face blowing a kiss'],
          ['😅', '冷汗笑', 'grinning face with sweat'],
          ['🤔', '思考', 'thinking face'],
          ['😎', '酷', 'smiling face with sunglasses'],
          ['💪', '加油', 'flexed biceps'],
          ['🌹', '玫瑰', 'rose'],
          ['✨', '闪光', 'sparkles'],
          ['👌', 'OK', 'OK hand'],
          ['🤝', '握手', 'handshake'],
          ['😭', '大哭', 'loudly crying face'],
          ['😴', '困倦', 'sleeping face'],
          ['🤗', '抱抱', 'hugging face'],
          ['😢', '伤心', 'crying face'],
          ['😡', '生气', 'enraged face'],
          ['🥳', '派对脸', 'partying face'],
          ['🌙', '月亮', 'crescent moon'],
          ['😳', '脸红', 'flushed face'],
          ['🥺', '委屈', 'pleading face'],
          ['🤭', '偷笑', 'face with hand over mouth'],
          ['🫠', '融化', 'melting face'],
          ['🫶', '比心', 'heart hands'],
          ['🥹', '感动', 'face holding back tears'],
          ['🫣', '偷看', 'face with peeking eye'],
        ],
      },
      {
        id: 'happy',
        labelKey: 'category.happy',
        items: [
          ['😀', '露齿笑', 'grinning face'],
          ['😃', '张嘴笑', 'grinning face with big eyes'],
          ['😄', '眯眼笑', 'grinning face with smiling eyes'],
          ['😁', '咧嘴笑', 'beaming face'],
          ['😆', '大笑', 'grinning squinting face'],
          ['😊', '微笑', 'smiling face with smiling eyes'],
          ['😂', '笑哭', 'tears of joy'],
          ['🤣', '笑翻', 'rolling on the floor laughing'],
          ['😅', '冷汗笑', 'grinning face with sweat'],
          ['🥳', '派对脸', 'partying face'],
          ['🤩', '星星眼', 'star-struck'],
          ['😎', '酷', 'smiling face with sunglasses'],
          ['😋', '好吃', 'face savoring food'],
          ['😜', '吐舌眨眼', 'winking face with tongue'],
          ['😝', '眯眼吐舌', 'squinting face with tongue'],
          ['🤪', '疯癫脸', 'zany face'],
          ['😇', '天使笑脸', 'smiling face with halo'],
          ['🤗', '抱抱', 'hugging face'],
          ['🎉', '庆祝', 'party popper'],
          ['🌟', '闪亮星', 'glowing star'],
          ['🎊', '彩球', 'confetti ball'],
          ['😺', '开心猫', 'grinning cat'],
          ['🎂', '蛋糕', 'birthday cake'],
          ['🍀', '四叶草', 'four leaf clover'],
          ['🤭', '偷笑', 'face with hand over mouth'],
          ['😉', '眨眼', 'winking face'],
          ['😌', '满足', 'relieved face'],
          ['🥹', '感动', 'face holding back tears'],
          ['🫢', '惊喜捂嘴', 'face with open eyes and hand over mouth'],
          ['☺️', '暖暖笑', 'smiling face'],
          ['😸', '笑猫', 'grinning cat with smiling eyes'],
          ['😻', '花痴猫', 'heart-eyes cat'],
        ],
      },
      {
        id: 'love',
        labelKey: 'category.love',
        items: [
          ['🥰', '被爱包围', 'smiling face with hearts'],
          ['😍', '花痴', 'heart-eyes'],
          ['😘', '飞吻', 'face blowing a kiss'],
          ['😚', '闭眼亲吻', 'kissing face with closed eyes'],
          ['😙', '微笑亲吻', 'kissing face with smiling eyes'],
          ['❤️', '红心', 'red heart'],
          ['🧡', '橙心', 'orange heart'],
          ['💛', '黄心', 'yellow heart'],
          ['💚', '绿心', 'green heart'],
          ['💙', '蓝心', 'blue heart'],
          ['💜', '紫心', 'purple heart'],
          ['🤎', '棕心', 'brown heart'],
          ['🤍', '白心', 'white heart'],
          ['💕', '两颗心', 'two hearts'],
          ['💞', '旋转的心', 'revolving hearts'],
          ['💓', '心跳', 'beating heart'],
          ['💗', '成长心', 'growing heart'],
          ['💖', '闪亮心', 'sparkling heart'],
          ['💘', '一箭穿心', 'heart with arrow'],
          ['💝', '礼物心', 'heart with ribbon'],
          ['💋', '唇印', 'kiss mark'],
          ['🌹', '玫瑰', 'rose'],
          ['💐', '花束', 'bouquet'],
          ['🌸', '樱花', 'cherry blossom'],
          ['🫶', '比心', 'heart hands'],
          ['❤️‍🔥', '燃烧的心', 'heart on fire'],
          ['🖤', '黑心', 'black heart'],
          ['💌', '情书', 'love letter'],
          ['💟', '心形装饰', 'heart decoration'],
          ['🎀', '蝴蝶结', 'ribbon'],
          ['🦋', '蝴蝶', 'butterfly'],
          ['🍫', '巧克力', 'chocolate bar'],
        ],
      },
      {
        id: 'speechless',
        labelKey: 'category.speechless',
        items: [
          ['😑', '面无表情', 'expressionless face'],
          ['😒', '不爽', 'unamused face'],
          ['🙄', '翻白眼', 'face with rolling eyes'],
          ['😏', '得意', 'smirk'],
          ['😅', '冷汗笑', 'grinning face with sweat'],
          ['😓', '冒汗', 'downcast face with sweat'],
          ['😪', '犯困', 'sleepy face'],
          ['🙃', '倒脸', 'upside-down face'],
          ['😐', '无语', 'neutral face'],
          ['🤐', '拉链嘴', 'zipper-mouth face'],
          ['🤨', '挑眉', 'face with raised eyebrow'],
          ['😬', '尴尬咧嘴', 'grimacing face'],
          ['🤦', '捂脸', 'person facepalming'],
          ['🤷', '摊手', 'person shrugging'],
          ['💀', '骷髅', 'skull'],
          ['👀', '眼睛', 'eyes'],
          ['🥴', '晕乎乎', 'woozy face'],
          ['😵', '晕倒', 'dizzy face'],
          ['🙈', '捂眼', 'see-no-evil monkey'],
          ['🙊', '捂嘴', 'speak-no-evil monkey'],
          ['🤯', '脑子爆炸', 'exploding head'],
          ['💤', '睡觉', 'zzz'],
          ['😶', '无话可说', 'face without mouth'],
          ['🫤', '斜嘴脸', 'face with diagonal mouth'],
          ['🫥', '虚线脸', 'dotted line face'],
          ['🤥', '撒谎脸', 'lying face'],
          ['🥱', '打哈欠', 'yawning face'],
          ['😮‍💨', '叹气', 'face exhaling'],
          ['🤢', '恶心', 'nauseated face'],
          ['🤮', '想吐', 'face vomiting'],
          ['🤧', '打喷嚏', 'sneezing face'],
          ['🤒', '生病', 'face with thermometer'],
        ],
      },
      {
        id: 'sad',
        labelKey: 'category.sad',
        items: [
          ['😢', '伤心', 'crying face'],
          ['😭', '大哭', 'loudly crying face'],
          ['🥺', '委屈', 'pleading face'],
          ['😞', '失望', 'disappointed face'],
          ['😔', '低落', 'pensive face'],
          ['😟', '担忧', 'worried face'],
          ['😕', '困惑', 'confused face'],
          ['😣', '隐忍', 'persevering face'],
          ['😖', '纠结', 'confounded face'],
          ['😫', '精疲力尽', 'tired face'],
          ['😩', '崩溃', 'weary face'],
          ['🥹', '强忍泪水', 'face holding back tears'],
          ['💔', '心碎', 'broken heart'],
          ['🥀', '枯萎的花', 'wilted flower'],
          ['😰', '焦虑', 'anxious face with sweat'],
          ['😥', '失落', 'sad but relieved face'],
          ['😿', '哭猫', 'crying cat'],
          ['🌧️', '下雨', 'cloud with rain'],
          ['⛈️', '雷雨', 'cloud with lightning and rain'],
          ['🥶', '冷脸', 'cold face'],
          ['😨', '害怕', 'fearful face'],
          ['🙁', '微皱眉', 'slightly frowning face'],
          ['🥲', '强颜欢笑', 'smiling face with tear'],
          ['😧', '痛苦', 'anguished face'],
          ['😦', '错愕', 'frowning face with open mouth'],
          ['😯', '愣住', 'hushed face'],
          ['😲', '震惊', 'astonished face'],
          ['☔', '雨伞', 'umbrella with rain drops'],
          ['💧', '水滴', 'droplet'],
          ['🫂', '拥抱安慰', 'people hugging'],
          ['😾', '不悦猫', 'pouting cat'],
          ['🙍', '皱眉的人', 'person frowning'],
        ],
      },
      {
        id: 'cheer',
        labelKey: 'category.cheer',
        items: [
          ['💪', '加油', 'flexed biceps'],
          ['👏', '鼓掌', 'clapping hands'],
          ['🙌', '欢呼', 'raising hands'],
          ['🙏', '拜托', 'folded hands'],
          ['🤝', '握手', 'handshake'],
          ['✊', '举拳', 'raised fist'],
          ['✌️', '胜利', 'victory hand'],
          ['🤞', '好运', 'crossed fingers'],
          ['🤟', '爱你手势', 'love-you gesture'],
          ['👊', '碰拳', 'oncoming fist'],
          ['🎉', '庆祝', 'party popper'],
          ['🎊', '彩球', 'confetti ball'],
          ['🏆', '奖杯', 'trophy'],
          ['🥇', '金牌', '1st place medal'],
          ['🌟', '闪亮星', 'glowing star'],
          ['✨', '闪光', 'sparkles'],
          ['🔥', '火', 'fire'],
          ['🚀', '火箭', 'rocket'],
          ['⭐', '星星', 'star'],
          ['💯', '满分', 'hundred points'],
          ['✅', '完成', 'check mark button'],
          ['🌈', '彩虹', 'rainbow'],
          ['☀️', '太阳', 'sun'],
          ['🌻', '向日葵', 'sunflower'],
          ['🥳', '庆祝脸', 'partying face'],
          ['🫡', '敬礼', 'saluting face'],
          ['👑', '皇冠', 'crown'],
          ['🎯', '正中靶心', 'bullseye'],
          ['⚡', '闪电', 'high voltage'],
          ['💥', '爆发', 'collision'],
          ['📣', '加油喇叭', 'megaphone'],
          ['💎', '钻石', 'gem stone'],
        ],
      },
      {
        id: 'funny',
        labelKey: 'category.funny',
        items: [
          ['🤪', '疯癫脸', 'zany face'],
          ['😜', '吐舌眨眼', 'winking face with tongue'],
          ['😝', '眯眼吐舌', 'squinting face with tongue'],
          ['🤣', '笑翻', 'rolling on the floor laughing'],
          ['😹', '笑猫', 'cat with tears of joy'],
          ['😈', '恶魔笑', 'smiling face with horns'],
          ['👻', '幽灵', 'ghost'],
          ['🤡', '小丑', 'clown face'],
          ['🤖', '机器人', 'robot'],
          ['💩', '便便', 'pile of poo'],
          ['👽', '外星人', 'alien'],
          ['👾', '像素怪', 'alien monster'],
          ['🎃', '南瓜灯', 'jack-o-lantern'],
          ['🦄', '独角兽', 'unicorn'],
          ['🐸', '青蛙', 'frog'],
          ['🐵', '猴脸', 'monkey face'],
          ['🙈', '捂眼', 'see-no-evil monkey'],
          ['🙉', '捂耳', 'hear-no-evil monkey'],
          ['🙊', '捂嘴', 'speak-no-evil monkey'],
          ['🤓', '书呆子', 'nerd face'],
          ['🧐', '单片眼镜', 'face with monocle'],
          ['😇', '天使', 'smiling face with halo'],
          ['🤠', '牛仔', 'cowboy hat face'],
          ['😺', '开心猫', 'grinning cat'],
          ['🤭', '偷笑', 'face with hand over mouth'],
          ['🤫', '嘘', 'shushing face'],
          ['🫥', '隐身脸', 'dotted line face'],
          ['🫠', '融化脸', 'melting face'],
          ['😸', '眯眼笑猫', 'grinning cat with smiling eyes'],
          ['😻', '花痴猫', 'heart-eyes cat'],
          ['🦖', '小恐龙', 'T-Rex'],
          ['🦥', '树懒', 'sloth'],
        ],
      },
      {
        id: 'flirty',
        labelKey: 'category.flirty',
        items: [
          ['🥵', '燥热', 'hot face'],
          ['😳', '脸红', 'flushed face'],
          ['🫠', '融化', 'melting face'],
          ['🫦', '咬唇', 'biting lip'],
          ['🤤', '流口水', 'drooling face'],
          ['😵‍💫', '晕头转向', 'face with spiral eyes'],
          ['🥴', '微醺', 'woozy face'],
          ['😏', '坏笑', 'smirking face'],
          ['😈', '恶魔笑', 'smiling face with horns'],
          ['🤭', '捂嘴偷笑', 'face with hand over mouth'],
          ['🫣', '偷看', 'face with peeking eye'],
          ['🫢', '捂嘴惊讶', 'face with open eyes and hand over mouth'],
          ['💋', '唇印', 'kiss mark'],
          ['👄', '嘴唇', 'mouth'],
          ['👅', '舌头', 'tongue'],
          ['💦', '汗滴', 'sweat droplets'],
          ['❤️‍🔥', '燃烧的心', 'heart on fire'],
          ['🫶', '比心', 'heart hands'],
          ['😚', '闭眼亲亲', 'kissing face with closed eyes'],
          ['😘', '飞吻', 'face blowing a kiss'],
          ['🥰', '幸福', 'smiling face with hearts'],
          ['😍', '花痴', 'heart-eyes'],
          ['🌶️', '辣椒', 'hot pepper'],
          ['🍑', '桃子', 'peach'],
          ['🍆', '茄子', 'eggplant'],
          ['🍒', '樱桃', 'cherries'],
          ['🍓', '草莓', 'strawberry'],
          ['🍷', '红酒', 'wine glass'],
          ['🥂', '碰杯', 'clinking glasses'],
          ['🍫', '巧克力', 'chocolate bar'],
          ['🖤', '黑心', 'black heart'],
          ['🫧', '泡泡', 'bubbles'],
        ],
      },
      {
        id: 'kaomoji',
        labelKey: 'category.kaomoji',
        wide: true,
        items: [
          ['(＾▽＾)', '开心', 'happy'],
          ['(≧▽≦)', '超开心', 'overjoyed'],
          ['(*/ω＼*)', '害羞', 'shy'],
          ['(｡•́︿•̀｡)', '委屈', 'aggrieved'],
          ['(╥﹏╥)', '泪奔', 'crying'],
          ['(￣▽￣)ノ', '招呼', 'hello'],
          ['(づ｡◕‿‿◕｡)づ', '抱抱', 'hug'],
          ['( ˘ ³˘)♥', '亲亲', 'kiss'],
          ['(｡♥‿♥｡)', '心动', 'smitten'],
          ['(๑•̀ㅂ•́)و✧', '加油', 'fired up'],
          ['( •̀ ω •́ )✧', '斗志满满', 'determined'],
          ['(￣︿￣)', '无语', 'speechless'],
          ['(─‿─)', '淡定', 'calm'],
          ['(⊙_⊙)', '震惊', 'shocked'],
          ['(╯°□°)╯︵ ┻━┻', '掀桌', 'table flip'],
          ['┬─┬ノ( º _ ºノ)', '摆好桌子', 'unflip table'],
          ['(￣▽￣)"', '尴尬', 'awkward'],
          ['m(_ _)m', '抱歉', 'apology'],
        ],
      },
    ]

    const CATEGORIES = CATEGORY_DEFS.map((category) => ({
      id: category.id,
      labelKey: category.labelKey,
      items: category.items.map(([symbol, zhName, enName]) => Object.freeze({
        symbol, zh: zhName, en: enName, wide: category.wide === true,
      })),
    }))
    const EMOTICON_BY_SYMBOL = new Map()
    for (const category of CATEGORIES) {
      for (const item of category.items) EMOTICON_BY_SYMBOL.set(item.symbol, item)
    }

    // Recently used symbols live only in this browser's local storage. Unknown
    // or outdated entries are dropped on read so updates cannot break the panel.
    const recentListeners = new Set()
    let recentCache = null
    function readRecent() {
      let parsed = []
      try {
        const raw = window.localStorage.getItem(RECENT_KEY)
        if (raw !== null) parsed = JSON.parse(raw)
      } catch (error) {
        parsed = []
      }
      if (!Array.isArray(parsed)) return []
      const seen = new Set()
      const result = []
      for (const value of parsed) {
        if (typeof value !== 'string' || seen.has(value) || !EMOTICON_BY_SYMBOL.has(value)) continue
        seen.add(value)
        result.push(value)
        if (result.length >= RECENT_LIMIT) break
      }
      return result
    }
    function getRecent() {
      if (recentCache === null) recentCache = readRecent()
      return recentCache
    }
    function rememberRecent(symbol) {
      const next = [symbol, ...getRecent().filter((value) => value !== symbol)].slice(0, RECENT_LIMIT)
      recentCache = next
      try { window.localStorage.setItem(RECENT_KEY, JSON.stringify(next)) } catch (error) { /* storage unavailable: keep the session copy */ }
      for (const listener of [...recentListeners]) listener()
    }
    function useRecent() {
      const [recent, setRecent] = useState(getRecent)
      useEffect(() => {
        const update = () => setRecent(getRecent())
        recentListeners.add(update)
        update()
        return () => { recentListeners.delete(update) }
      }, [])
      return recent
    }

    const CSS = `
.dsep-trigger {
  box-sizing: border-box;
  width: 28px;
  height: 28px;
  padding: 0;
  margin: 0;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  outline: none;
}
.dsep-trigger svg { display: block; width: 18px; height: 18px; }
.dsep-trigger:disabled { opacity: 0.45; cursor: default; }
.dsep-trigger[aria-expanded="true"] { color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-interactive-bg-hover); }
.dsep-trigger:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }

.dsep-panel {
  box-sizing: border-box;
  position: absolute;
  right: 8px;
  bottom: calc(100% + 8px);
  z-index: 1100;
  width: min(336px, calc(100vw - 24px));
  max-height: min(380px, calc(100dvh - 200px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg, 16px);
  background: var(--dsw-alias-bg-overlay);
  color: var(--dsw-alias-label-primary);
  box-shadow: var(--dsw-elevation-prominent);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  animation: dsep-in 120ms ease-out;
}
@keyframes dsep-in {
  from { opacity: 0; transform: translateY(4px) scale(0.985); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .dsep-panel { animation: none; }
}
.dsep-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 8px 4px 14px;
}
.dsep-title {
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}
.dsep-iconbtn {
  width: 26px;
  height: 26px;
  padding: 0;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  cursor: pointer;
  outline: none;
}
.dsep-iconbtn svg { display: block; width: 16px; height: 16px; }
.dsep-iconbtn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }
.dsep-tabs {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 0 8px 6px;
}
.dsep-tab {
  flex: none;
  box-sizing: border-box;
  height: 28px;
  padding: 0 8px;
  border: none;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 28px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  outline: none;
}
.dsep-tab[aria-selected="true"] {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 24%, transparent);
  box-shadow: inset 0 -2px 0 var(--dsw-alias-brand-primary);
  font-weight: 600;
}
.dsep-tab:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }
.dsep-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 2px 10px 8px;
}
.dsep-grid {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 2px;
  align-content: start;
}
.dsep-grid + .dsep-grid { margin-top: 2px; }
.dsep-emoji {
  box-sizing: border-box;
  min-width: 0;
  height: 38px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: var(--dsw-radius-md, 8px);
  background: transparent;
  color: inherit;
  font-family: "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif;
  font-size: 22px;
  line-height: 1;
  font-weight: 400;
  cursor: pointer;
  outline: none;
}
.dsep-emoji[data-wide="true"] {
  grid-column: span 4;
  display: block;
  padding: 0 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: inherit;
  font-size: 13px;
  line-height: 38px;
  text-align: center;
}
.dsep-emoji:active:not(:disabled) { transform: scale(0.94); }
.dsep-emoji:disabled { opacity: 0.45; cursor: default; }
.dsep-emoji:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }
@media (hover: hover) {
  .dsep-trigger:hover:not(:disabled):not([aria-expanded="true"]),
  .dsep-iconbtn:hover,
  .dsep-tab:hover:not([aria-selected="true"]),
  .dsep-emoji:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
}
.dsep-foot {
  flex: none;
  padding: 6px 14px 10px;
  border-top: 0.5px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 18px;
  overflow-wrap: anywhere;
}
.dsep-foot-error {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 24%, transparent);
  border-top-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 55%, transparent);
}
`

    function SmileIcon() {
      return h('svg', {
        viewBox: '0 0 20 20', width: 18, height: 18, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false',
      },
      h('circle', { cx: 10, cy: 10, r: 7.4 }),
      h('path', { d: 'M6.9 8.1v.9M13.1 8.1v.9' }),
      h('path', { d: 'M6.8 11.5c.82 1.32 1.94 1.98 3.2 1.98s2.38-.66 3.2-1.98' }))
    }

    function CloseIcon() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 16, height: 16, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.5, strokeLinecap: 'round', 'aria-hidden': 'true', focusable: 'false',
      }, h('path', { d: 'M3.6 3.6l8.8 8.8M12.4 3.6l-8.8 8.8' }))
    }

    function preventFocus(event) {
      // Keep the caret and keyboard focus in the composer while clicking the
      // trigger, tabs or an emoji, just like the voice-input trigger does.
      event.preventDefault()
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'emoji-picker: dictionaries')
        const t = ctx.locale.bind(NS)

        ctx.effect(() => {
          const style = document.createElement('style')
          style.dataset.dshEmojiPicker = ''
          style.textContent = CSS
          document.head.appendChild(style)
          return () => { style.remove() }
        }, 'emoji-picker: panel styles')

        // One independent picker state per Session, so a second composer (for
        // example an embedded or side conversation) cannot close, reopen or
        // redirect focus for the first one.
        function createPickerStore() {
          const states = new Map()
          const listeners = new Set()
          const stateFor = (sessionId) => {
            let state = states.get(sessionId)
            if (state === undefined) {
              state = {
                open: false,
                activeTab: getRecent().length > 0 ? 'recent' : 'popular',
                notice: null,
                focusPanel: false,
                triggerRef: null,
              }
              states.set(sessionId, state)
            }
            return state
          }
          return {
            get(sessionId) { return stateFor(sessionId) },
            set(sessionId, patch) {
              states.set(sessionId, { ...stateFor(sessionId), ...patch })
              for (const listener of [...listeners]) listener(sessionId)
            },
            subscribe(listener) {
              listeners.add(listener)
              return () => { listeners.delete(listener) }
            },
          }
        }

        const store = createPickerStore()

        function usePickerState(sessionId) {
          const [, forceRender] = useState(0)
          useEffect(() => store.subscribe((changed) => {
            if (changed === sessionId) forceRender((value) => value + 1)
          }), [sessionId])
          return store.get(sessionId)
        }

        function useLocaleRefresh() {
          const [, setRevision] = useState(0)
          useEffect(() => ctx.locale.subscribe(() => setRevision((value) => value + 1)), [])
        }

        // The trigger lives in the composer tool row. The panel itself is a
        // separate entry in conversation.input.overlay, whose zero-height
        // anchor sits at the top edge of the composer card. Its CSS bottom
        // offset therefore floats the panel above the whole card, keeping the
        // draft and caret visible while picking.
        function EmojiTrigger(props) {
          const { useInput, sessionId } = props
          useLocaleRefresh()
          const state = usePickerState(sessionId)
          const open = state.open
          const triggerRef = useRef(null)
          const phase = useInput((input) => input.phase)
          const editable = phase === 'plain' || phase === 'claimed'

          // Leaving this Session (or unloading its composer) dismisses only the
          // panel this trigger opened.
          useEffect(() => () => {
            const current = store.get(sessionId)
            if (current.open && current.triggerRef === triggerRef) {
              store.set(sessionId, { open: false, notice: null, focusPanel: false, triggerRef: null })
            }
          }, [sessionId])

          // Sending freezes the draft; the picker must not stay open over it.
          useEffect(() => {
            if (open && !editable) {
              store.set(sessionId, { open: false, notice: null, focusPanel: false, triggerRef: null })
            }
          }, [open, editable, sessionId])

          const toggleOpen = useCallback((event) => {
            if (!editable) return
            if (open) {
              store.set(sessionId, { open: false, notice: null, focusPanel: false, triggerRef: null })
              return
            }
            store.set(sessionId, {
              open: true,
              notice: null,
              focusPanel: event.detail === 0,
              triggerRef,
            })
          }, [editable, open, sessionId])

          const label = open ? t('trigger.close') : t('trigger.open')
          return h('button', {
            ref: triggerRef,
            type: 'button',
            className: 'dsep-trigger',
            'data-dsh-emoji-picker': 'trigger',
            disabled: !editable,
            title: editable ? label : t('trigger.disabled'),
            'aria-label': editable ? label : t('trigger.disabled'),
            'aria-haspopup': 'dialog',
            'aria-expanded': open,
            'aria-controls': open ? 'dsep-panel' : undefined,
            onMouseDown: preventFocus,
            onClick: toggleOpen,
          }, h(SmileIcon))
        }

        function EmojiPanel(props) {
          const { inputActions, useInput, sessionId } = props
          useLocaleRefresh()
          const state = usePickerState(sessionId)
          const open = state.open
          const recent = useRecent()
          const panelRef = useRef(null)
          const phase = useInput((input) => input.phase)
          const editable = phase === 'plain' || phase === 'claimed'

          useEffect(() => {
            if (!open) return undefined
            const onPointerDown = (event) => {
              const target = event.target
              if (panelRef.current && target instanceof Node && panelRef.current.contains(target)) return
              const trigger = store.get(sessionId).triggerRef?.current
              if (trigger && target instanceof Node && trigger.contains(target)) return
              store.set(sessionId, { open: false, notice: null, focusPanel: false, triggerRef: null })
            }
            const onKeyDown = (event) => {
              if (event.isComposing || event.keyCode === 229) return
              if (event.key !== 'Escape') return
              event.preventDefault()
              event.stopPropagation()
              if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation()
              const focusInPanel = panelRef.current !== null && panelRef.current.contains(document.activeElement)
              const trigger = store.get(sessionId).triggerRef?.current
              store.set(sessionId, { open: false, notice: null, focusPanel: false, triggerRef: null })
              if (focusInPanel) trigger?.focus()
            }
            document.addEventListener('pointerdown', onPointerDown, true)
            document.addEventListener('keydown', onKeyDown, true)
            return () => {
              document.removeEventListener('pointerdown', onPointerDown, true)
              document.removeEventListener('keydown', onKeyDown, true)
            }
          }, [open, sessionId])

          // Opened with Enter/Space from the trigger: put focus on the active tab.
          useEffect(() => {
            if (!open || !state.focusPanel) return
            const selected = panelRef.current?.querySelector('[role="tab"][aria-selected="true"]')
            ;(selected || panelRef.current)?.focus()
            if (store.get(sessionId).focusPanel) store.set(sessionId, { focusPanel: false })
          }, [open, sessionId, state.focusPanel])

          const nameOf = (item) => {
            const active = String(ctx.locale.getLocale().active || '').toLowerCase()
            return active.startsWith('zh') ? item.zh : item.en
          }

          const closePanel = useCallback(() => {
            const focusInPanel = panelRef.current !== null && panelRef.current.contains(document.activeElement)
            const trigger = store.get(sessionId).triggerRef?.current
            store.set(sessionId, { open: false, notice: null, focusPanel: false, triggerRef: null })
            if (focusInPanel) trigger?.focus()
          }, [sessionId])

          const insertEmoji = useCallback((item) => {
            let inserted = false
            try {
              inserted = inputActions.insertText(item.symbol, inputActions.captureInsertion()) === true
            } catch (error) {
              console.warn('[emoji-picker] could not insert into the composer:', error)
            }
            if (!inserted) {
              store.set(sessionId, { notice: { kind: 'error' } })
              return
            }
            rememberRecent(item.symbol)
            store.set(sessionId, { notice: { kind: 'ok', item } })
          }, [inputActions, sessionId])

          if (!open) return null

          const tabs = []
          if (recent.length > 0) tabs.push({ id: 'recent', label: t('tab.recent') })
          for (const category of CATEGORIES) tabs.push({ id: category.id, label: t(category.labelKey) })
          let active = state.activeTab
          if (active === 'recent' && recent.length === 0) active = 'popular'
          if (!tabs.some((tab) => tab.id === active)) active = tabs[0].id
          const activeCategory = CATEGORIES.find((category) => category.id === active)
          const sourceItems = active === 'recent'
            ? recent.map((symbol) => EMOTICON_BY_SYMBOL.get(symbol)).filter(Boolean)
            : (activeCategory ? activeCategory.items : [])
          // Single-cell emoji and half-row kaomoji get separate grids. In
          // "最近" this keeps an emoji from sharing a ragged row with a wide
          // kaomoji; every type starts from the left edge on its own line.
          const emojiItems = sourceItems.filter((item) => !item.wide)
          const wideItems = sourceItems.filter((item) => item.wide)

          let footerText = t('panel.hint')
          let footerClass = 'dsep-foot'
          if (state.notice !== null && state.notice.kind === 'error') {
            footerText = t('notice.failed')
            footerClass += ' dsep-foot-error'
          } else if (state.notice !== null && state.notice.kind === 'ok') {
            footerText = t('notice.inserted', { symbol: state.notice.item.symbol, name: nameOf(state.notice.item) })
          }

          const moveTabFocus = (event, index) => {
            let next = index
            if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
            else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
            else if (event.key === 'Home') next = 0
            else if (event.key === 'End') next = tabs.length - 1
            else return
            event.preventDefault()
            const target = tabs[next]
            store.set(sessionId, { activeTab: target.id, notice: null })
            const buttons = event.currentTarget.parentElement?.querySelectorAll('[role="tab"]')
            buttons?.[next]?.focus()
          }

          const renderEmoji = (item) => h('button', {
            key: item.symbol,
            type: 'button',
            className: 'dsep-emoji',
            'data-dsep-emoji': item.symbol,
            'data-wide': item.wide ? 'true' : 'false',
            disabled: !editable,
            title: nameOf(item),
            'aria-label': t('item.insert', { name: nameOf(item) }),
            onMouseDown: preventFocus,
            onClick: () => insertEmoji(item),
          }, item.symbol)

          return h('div', {
            ref: panelRef,
            id: 'dsep-panel',
            className: 'dsep-panel',
            role: 'dialog',
            tabIndex: -1,
            'aria-label': t('panel.title'),
            'data-dsh-emoji-picker': 'panel',
          },
          h('div', { className: 'dsep-head' },
            h('span', { className: 'dsep-title' }, t('panel.title')),
            h('button', {
              type: 'button', className: 'dsep-iconbtn', 'data-dsep-action': 'close',
              title: t('panel.close'), 'aria-label': t('panel.close'),
              onMouseDown: preventFocus, onClick: closePanel,
            }, h(CloseIcon))),
          h('div', { className: 'dsep-tabs', role: 'tablist', 'aria-label': t('panel.categories') },
            tabs.map((tab, index) => h('button', {
              key: tab.id,
              id: 'dsep-tab-' + tab.id,
              type: 'button',
              role: 'tab',
              className: 'dsep-tab',
              'data-dsep-tab': tab.id,
              'aria-selected': tab.id === active,
              'aria-controls': 'dsep-grid',
              tabIndex: tab.id === active ? 0 : -1,
              onMouseDown: preventFocus,
              onClick: () => { store.set(sessionId, { activeTab: tab.id, notice: null }) },
              onKeyDown: (event) => moveTabFocus(event, index),
            }, tab.label))),
          h('div', {
            className: 'dsep-body', id: 'dsep-grid', role: 'tabpanel',
            'aria-labelledby': 'dsep-tab-' + active,
          },
          emojiItems.length > 0 ? h('div', { key: 'emoji', className: 'dsep-grid' }, emojiItems.map(renderEmoji)) : null,
          wideItems.length > 0 ? h('div', { key: 'wide', className: 'dsep-grid dsep-grid-wide' }, wideItems.map(renderEmoji)) : null),
          h('div', { className: footerClass, role: 'status', 'aria-live': 'polite' }, footerText))
        }

        ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
          name: 'conversation.input.right',
          id: 'emoji-picker',
          order: 20,
        }, EmojiTrigger))

        ctx.slots.inject('conversation.input.overlay', () => ctx.slots.register({
          name: 'conversation.input.overlay',
          id: 'emoji-picker-panel',
          order: 20,
        }, EmojiPanel))
      },
    }
  },
})
