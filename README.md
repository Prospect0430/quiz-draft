# 随堂点答（quiz-draft）

- 作者：[Prospect0430](https://github.com/Prospect0430)
- 当前版本：1.1.0
- 适用环境：ChatGPT 桌面客户端 / Codex 插件（Agent Skill + 本地 MCP Apps 服务）
- 许可：MIT

## 项目简介

随堂点答是一个在对话中生成并作答练习题的插件。它通过本地 MCP 工具 `show_quiz` 接收结构化试卷数据，并在支持 MCP Apps 交互界面的宿主中显示答题卡片。

用户可以在题卡中完成单选、多选、判断和填空题，查看整卷作答情况，并将答案整理后写入当前输入框。插件不会自动发送消息；用户发送后，对话中的助手再根据发送的作答内容进行批改和讲解。

![题卡与多选作答界面](assets/screenshots/choice.png)

![查看全卷与填入草稿界面](assets/screenshots/draft.png)

## 功能说明

- **出题**：调用 `show_quiz` 生成一份试卷，包含标题、可选阅读材料和 1–100 道题。支持单选、多选、判断、单空填空和多空填空，可混合编排并保留题号。
- **作答**：题干中的括号可点击选答；选择题再次点击可取消，多选可同时选择多项；填空题可直接在括号位置输入文字。
- **查看全卷**：显示题号、作答状态和输入框内容预览，可跳转到指定题目。
- **草稿回填**：点击「填入输入框」后，将作答汇总为简短答案写入输入框，例如 `1.B 2.- 3.C 4.-`。未作答题目标记为 `-`。该操作只写入草稿，不发送消息。
- **批改**：答案由用户自行发送；助手收到后按题号核对。选择题忽略大小写和字母顺序，填空题按空位检查，并可接受合理的等义表述。
- **数据与隐私**：本地 `stdio` MCP 服务，无第三方运行时依赖；服务不发起网络请求、不写入文件、不包含遥测，也不保存用户答案。插件本身不携带标准答案。

## 兼容性

本版本依赖宿主提供本地插件运行能力，以及对 MCP Apps 交互题卡和输入框草稿写入的支持。若宿主不支持交互题卡或草稿写入，`show_quiz` 可能只返回文字摘要，无法提供完整的交互答题界面。

DeepSeek Harness 用户请使用 DSH 原生插件版：[dsh-quiz-draft](https://github.com/Prospect0430/dsh-quiz-draft)。

## 使用方式

在支持本地插件和 MCP Apps 的 ChatGPT 桌面客户端或 Codex 环境中加载本仓库目录，或安装 Release 中的 `quiz-draft-1.1.0.zip`，然后向助手提出需求，例如：

```text
把这段笔记做成随堂点答，5 道题，再加一道两空填空题。
```

其他示例：

```text
用随堂点答考考我刚才学的内容。
把这张截图里的题做成随堂点答，保留原题号。
给我出 3 道单选、2 道多选、1 道判断，答案先别告诉我。
```

助手调用 `show_quiz` 后，题卡会显示在对话中。完成作答并点击「填入输入框」，检查草稿后自行发送，即可继续批改。

## 安装与预览

需要 Node.js（建议 22.13 及以上，无第三方依赖）。

```powershell
# 在仓库目录启动本地 MCP 服务
node server/index.mjs
```

插件文件说明：

| 路径 | 作用 |
| --- | --- |
| `plugin.json` | Agent Plugins 1.0.0 清单，包含 ChatGPT 扩展信息 |
| `.codex-plugin/plugin.json` | Codex 插件入口，声明 skills 与 MCP 服务 |
| `.mcp.json` / `mcp.json` | 本地 `quiz_draft` MCP 服务配置 |
| `skills/in-chat-quiz/` | 随堂点答技能说明与界面配置 |
| `server/index.mjs` | 本地 MCP 服务，注册 `show_quiz`，校验并规范化试卷 |
| `server/app.html` | 交互题卡界面，包含选择、填空、查看全卷和草稿回填功能 |

## 开发与验证

```powershell
node --check server/index.mjs
```

`show_quiz` 入参包含 `title`、可选的 `passage` 和 `questions`。每道题包含 `type`、`stem` 等字段；选择题提供 2–8 个 `options`，判断题和填空题省略 `options`；填空题使用全角 `（ ）` 标出 1–8 个空位。

## 作者与许可

- 作者：Prospect0430
- GitHub：<https://github.com/Prospect0430>
- 许可：MIT © 2026 Prospect0430
