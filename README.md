# Smart English Analyzer

在 Obsidian 里选中英文，直接把中文解析写到原文下面。读到生词就查搭配，卡在长句就看语法。读完整篇，译文和复习材料已经留在同一页。

[![Smart English Analyzer 演示封面，点击查看视频](docs/cover.png)](docs/demo.mp4)

**[观看 45 秒演示](docs/demo.mp4)** · [安装](#安装) · [第一次分析](#第一次分析) · [数据与费用](#数据与费用) · [English](#english)

> 需要 Obsidian 1.5.0 或更高版本，以及你自己的 DeepSeek API 密钥。文本分析依赖网络，API 调用可能产生费用。截图识别可选，需要另配视觉服务。安装包不提供任何密钥。

## 安装

1. 在 [GitHub Releases](https://github.com/fuqi5789-hue/smart-english-analyzer/releases) 找到所需版本，下载 `smart-english.zip` 并解压。也可以从同一版本单独下载 `main.js`、`manifest.json` 和 `styles.css`。
2. 在笔记库的配置文件夹中找到 `plugins`，把 `smart-english` 文件夹放进去。默认结构如下。文件夹只放一层，名称要与插件 ID 一致。
3. 重启 Obsidian，打开「设置 → 第三方插件」，确认信任该插件后，启用 **Smart English Analyzer**。
4. 打开插件设置，将你自己的 [DeepSeek API 密钥](https://platform.deepseek.com/api_keys) 填入 **DeepSeek API Key**。建议先用默认的 Flash 模型，关闭深度思考。

```text
你的笔记库/
└── .obsidian/
    └── plugins/
        └── smart-english/
            ├── main.js
            ├── manifest.json
            └── styles.css
```

**从旧版更新**　先停用插件，在本地备份原配置。只替换上面三个文件，保留自己的 `data.json`。如果旧文件夹名为 `word-compare`，先查看里面的 `manifest.json`。只有 ID 也是 `smart-english` 时才迁移配置。将重复版本移到 `plugins` 目录之外，再启用新版。

## 第一次分析

在一篇可编辑的 Markdown 笔记中输入下面这句话。

> Sleep can affect your memory.

选中 **affect**，按 Ctrl + P（macOS 用 Cmd + P）打开命令面板，运行「快速分析选中的英文」。结果插入选区末行的下方，原句不变。接着选中整个句子，再试一次。

| 你选中的内容 | 识别模式 | 会得到什么 |
| --- | --- | --- |
| `unfamiliar` | 单词 | 中文释义、原形、搭配和例句 |
| `take into account` | 词组 | 整体含义、用法和搭配 |
| `affect, effect` | 词汇辨析 | 在同一张表里比较词义、词性和例句 |
| `Sleep can affect your memory.` | 句子 | 译文、语法拆解和可复用句式 |
| 一整段英文 | 篇章 | 全文翻译、生词表、常用搭配和长难句 |

![实录中的句子语法分析](docs/grammar.png)

### 三个命令

- **快速分析选中的英文**　选中文字后直接发送分析请求。想减少操作，可在「设置 → 快捷键」搜索插件名称，自行绑定快捷键。演示中的 Ctrl + X 是作者个人设置，默认通常用于剪切。插件没有预设快捷键。
- **粘贴或指定模式分析英文**　先预览或编辑文字，再决定分析模式。像 `Time flies` 这样的无标点短句可能被识别为词组，可以手动选「句子」。
- **从截图提取英文并校对**　在插件设置中填写 Vision API URL、Vision API Key 和 Vision Model。请使用你信任、支持图片输入的兼容接口，填写完整的 HTTPS Chat Completions 地址。粘贴、拖入或选择一张不超过 8 MB 的 PNG、JPEG、WebP 或 GIF 图片。点击「提取英文」后核对结果，再决定是否提交文本分析。

在「笔记内容」中可分别控制各类笔记的输出项。例如，备考复习只想看词义和常用搭配时，可以关闭其他单词选项。AI 可能没有完全遵循格式，重要内容请自行核对。

## 数据与费用

| 操作 | 发送的内容 | 接收方 |
| --- | --- | --- |
| 选中、打开预览或在本地判断模式 | 无 | 仅本地 |
| 快速分析或确认文字分析 | 选中或确认的文字、任务指令、模型参数及相应认证信息 | DeepSeek，`https://api.deepseek.com/chat/completions` |
| 确认提取截图文字 | 所选图片、识别指令、模型参数及该接口的认证信息 | 由你指定的视觉服务 |
| 确认校对后的英文 | 你最终提交的文本和分析指令、模型参数及相应认证信息 | DeepSeek |

- 需要自己的服务账号及可用额度。参考 [DeepSeek 计费说明](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/)。视觉服务可能另行收费。取消校对可以阻止后续文本分析，已经发送的图片请求无法撤回。
- 插件会在内存中暂存当时的笔记文本，用于检查笔记是否变化。不会为了分析自动上传整篇未选中的笔记。无后台分析、使用统计或自动更新下载。
- 密钥框只做显示遮罩。插件使用 Obsidian 的本地设置文件 `data.json` 保存密钥，没有额外加密。同步配置时请检查同步范围。请勿公开该文件、含密钥的截图或带有隐私信息的笔记。发给第三方的数据受该服务的政策约束。
- 如果等待期间切换笔记或修改原文，插件会在结果窗口提供 Markdown，避免写入错误位置。请在关闭窗口前复制需要的内容。

## 常见问题

| 现象 | 处理方法 |
| --- | --- |
| 找不到插件 | 确认路径直接指向 `plugins/smart-english/manifest.json`，只留一个同 ID 的版本，重启后启用。 |
| 找不到分析命令 | 先打开 Markdown 笔记，切到编辑模式，再打开命令面板。 |
| 收到 401、402 或 429 | 分别检查密钥、服务余额或请求频率。请勿在公开反馈里贴密钥。 |
| 提示输出截断 | 减少勾选的分析项目或分段提交。截断内容不会直接写入笔记。 |
| 只想分析文本 | 视觉服务的三个配置项可以留空。 |

## English

Smart English Analyzer adds Chinese study notes below selected English text in Obsidian. It handles words, phrases, comparisons, sentences and passages. Commands and explanations are in Chinese.

Copy `main.js`, `manifest.json` and `styles.css` into `.obsidian/plugins/smart-english/`, restart Obsidian, enable the plugin and enter your own DeepSeek API key. Select text in an editable note, open the command palette and search for Smart English Analyzer. No shortcut is assigned by default.

Text analysis sends submitted text and instructions to DeepSeek. Optional screenshot recognition sends the image to a vision endpoint you configure. You can review the recognized text before sending it to DeepSeek. Both services may charge for requests. Keys are stored in local plugin data without additional encryption. Never publish `data.json`. No telemetry.

## 开发与验证

`main.js` 是可直接阅读和运行的 CommonJS 源码，无需编译或打包。运行时只依赖 Obsidian。Node.js 24 可用于开发检查。

```sh
npm ci --ignore-scripts
npm test
npm run lint
```

测试使用模拟的编辑器、界面和网络请求，无需真实密钥。演示录制于桌面版，移动端尚未经过真机验证。请在独立测试库试用更新。

由 [uki](https://github.com/fuqi5789-hue) 开发，使用了 AI 辅助编程。插件代码使用 [MIT 许可证](LICENSE)。
