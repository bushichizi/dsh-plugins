# DSH 插件合集

给 [DeepSeek Harness（DSH）](https://github.com/deepseek-ai/deepseek-harness) 用的两个本地插件，在 Windows 桌面版 DSH `0.4.0-rc.1` 上实测可用。两个插件都是普通的 DSH 组合包（bundle），没有第三方依赖，不需要构建，不联网，也不会上传你的会话数据。

| 插件 | 包名 | 做什么 |
|---|---|---|
| [表情选择](dsh-emoji-picker/README.md) | `@local/dsh-emoji-picker` `0.2.0` | 在输入框工具行加一个笑脸按钮，按分类选纯字符表情和颜文字，点一下插到当前光标处并记住最近使用的。 |
| [永久删除会话](dsh-session-delete/README.md) | `@local/dsh-session-delete` `1.0.0` | 在会话右键菜单加“永久删除会话”，并在用户消息和每轮最终助手回复的操作栏加“删除这一轮对话”。 |

![表情选择插件预览](docs/emoji-picker-preview.png)

## 表情选择

- 9 个分类共 274 个条目：常用、开心、爱你、无语、难过、加油、搞怪、暧昧、颜文字。八个表情分类每类 32 个、8 列 4 行全部排满；颜文字 18 个、双列 9 行排满。🥵、😳、🫠、🫦、🤤 等都在里面。
- 表情只是普通 Unicode 字符或颜文字，进的是消息正文，任何纯文本模型都能读到，不需要视觉模型。
- 点表情时插到当前光标处，不替换草稿；面板浮在整张输入卡片上方，保持打开方便连续选，鼠标操作时输入框一直保留键盘焦点。
- “最近”按最新在前记录，最多 24 个，按字符去重，只存在当前页面的浏览器本地存储里；最近里的普通表情与颜文字分块排列，各自从左排齐。
- 点外面、按 Esc、点关闭按钮或开始发送时收起。每次插入都能单独撤销。
- 不发送图片，不保存图片附件，不调用模型。

详细说明和验证记录见 [dsh-emoji-picker/README.md](dsh-emoji-picker/README.md)。

## 永久删除会话

- **永久删除会话**：在左侧任意会话上点右键，选择红色“永久删除会话”，核对确认框里的标题后确认。该会话、子代理、侧边对话及它们持久化的历史会被删除，不可恢复；正在运行的工作会被停止。
- **删除这一轮对话**：在对话里的用户消息或每轮最末的助手回复操作栏点垃圾桶图标，确认后把这一整轮（提问、助手回复、工具调用与结果）从当前会话的可见表面和模型上下文中移除，后续轮次保留。原始事件仍留在只追加的会话日志里，不是物理擦除。
- 只有经过认证的本机所有者页面可以调用删除通道；插件不向模型注册任何删除工具。
- 关闭或卸载插件会移除菜单项、按钮和 RPC 通道，但不会恢复已经删掉的内容。

详细说明、错误处理和版本边界见 [dsh-session-delete/README.md](dsh-session-delete/README.md)。

## 安装

要求 DSH `0.4.0-rc.1`（两个插件声明的兼容范围都是 `^0.4.0-rc.1`）。在别的 DSH 版本上安装可能会被拒绝或未验证，请先确认版本一致。

1. 克隆本仓库到固定位置，例如：

   ```powershell
   git clone https://github.com/bushichizi/dsh-plugins.git D:\dsh-plugins\dsh-plugins
   ```

2. 打开 DSH 的 **插件 → 添加插件**，在输入框中填入想装插件文件夹的**完整绝对路径**，点 **安装**：

   ```text
   D:\dsh-plugins\dsh-plugins\dsh-emoji-picker
   D:\dsh-plugins\dsh-plugins\dsh-session-delete
   ```

3. 安装完成后按提示启用；如果界面要求重启 DSH，就重启一次。

也可以在已安装 `dsh` 命令行的环境里执行：

```powershell
dsh plugin add "D:\dsh-plugins\dsh-plugins\dsh-emoji-picker"
dsh plugin add "D:\dsh-plugins\dsh-plugins\dsh-session-delete"
```

本地文件夹是链接安装，安装后不要移动或删除仓库文件夹。两个插件互相独立，可以只装其中一个；在 **插件** 页关闭或移除对应插件即可停用。

## 目录

```text
.
├── README.md
├── docs/
│   └── emoji-picker-preview.png
├── dsh-emoji-picker/
│   ├── package.json            # DSH bundle 与 client 清单
│   ├── cordis.patch.yml        # 插入 emoji-picker 行
│   ├── index.js                # 宿主半边（空实现）
│   ├── client.js               # 表情按钮、分类面板、插入与最近使用
│   ├── icon.svg
│   ├── locale/                 # 中英文元数据
│   └── README.md
└── dsh-session-delete/
    ├── package.json
    ├── cordis.patch.yml        # 插入 session-delete 行
    ├── index.js                # 所有者 RPC 通道与 Agent 释放适配
    ├── client.js               # 右键项、消息操作、确认框与 RPC 调用
    ├── icon.svg
    ├── locale/
    └── README.md
```

## 边界

- 这两个插件都针对 DSH `0.4.0-rc.1` 的扩展点和内部接口编写，升级 DSH 后应重新验证；尤其是永久删除依赖当时 Agent 生命周期的释放方式。
- 永久删除不可恢复，也不等同于归档。删除单轮只是从可见内容和模型上下文移除，原始日志仍在会话文件里。
- 表情选择只支持字符表情和颜文字，不支持图片贴纸或动图；它只写入输入草稿，不会自动发送消息。
- 尚未在浅色主题、英文界面、移动端/窄屏等场景全部实机验证，各插件 README 的“验证”一节列出了已测和未测内容。

## 许可

本仓库暂未附带开源许可证。如需他人复用、修改或分发，请先在 GitHub 添加合适的许可证。
