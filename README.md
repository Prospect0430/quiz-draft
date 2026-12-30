<p align="center">
  <img src="assets/quiz-flow.svg" alt="quiz-draft — interactive quizzes for ChatGPT Desktop and Codex" width="100%">
</p>

# quiz-draft · 随堂点答

简体中文 | [English](README.en.md)

[![GitHub release](https://img.shields.io/github/v/release/Prospect0430/quiz-draft?style=flat-square&label=release)](https://github.com/Prospect0430/quiz-draft/releases/latest)
[![License: MIT](https://img.shields.io/github/license/Prospect0430/quiz-draft?style=flat-square)](LICENSE)
[![ChatGPT Desktop](https://img.shields.io/badge/ChatGPT%20Desktop-plugin-10a37f?style=flat-square)](https://github.com/Prospect0430/quiz-draft)
[![Codex](https://img.shields.io/badge/Codex-plugin-6d28d9?style=flat-square)](https://github.com/Prospect0430/quiz-draft)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A522.13-3c873a?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)

> 把笔记、截图或阅读材料变成对话里的互动练习：点括号选答、输入填空，核对后填入草稿，再由你主动发送并批改。

## 项目简介

随堂点答（quiz-draft）是一个面向 ChatGPT 桌面客户端 / Codex 的插件，由 **Agent Skill** 与本地 **MCP Apps** 服务组成。它通过本地 MCP 工具 `show_quiz` 接收结构化试卷数据，并在支持 MCP Apps 交互界面的宿主中显示答题卡片。

用户可以在卡片中完成单选、多选、判断、单空与多空填空，查看整卷作答情况，并将答案按简短格式写入当前输入框草稿。插件不会自动发送消息；用户发送后，对话中的助手再根据作答内容进行批改和讲解。

DeepSeek Harness 原生版本见另一仓库：[dsh-quiz-draft](https://github.com/Prospect0430/dsh-quiz-draft)。

## 从作答到复习

![随堂点答作答和批改示意图](assets/review-flow.svg)

*1.2.0 功能示意图。你主动发送后，助手调用 `grade_quiz` 提供批改结果。点「待复习」或某个题型，再点题号跳到解析。正确率按整题计算，部分正确、未答和待确认都归入待复习。支持导出 TXT，宿主限制下载时可复制报告。*

### 旧版实测截图（1.1.0）

<p align="center">
  <img src="assets/screenshots/choice.png" alt="随堂点答题卡：单选、多选与判断题的作答界面" width="52%">
  <img src="assets/screenshots/draft.png" alt="查看全卷与填入输入框草稿界面" width="45%">
</p>

<p align="center"><sub>左：作答界面（点击括号、选项与快捷选择条）　·　右：查看全卷并填入输入框草稿</sub></p>

## 功能特性

- **断点续答**：题卡按独立试卷编号把选择、填空、书签和页码保存在本机。回到同一张卡且宿主保留本地存储时，自动恢复。点「重新作答」并确认可清空本卷记录，聊天输入框保持不变。存储被禁用或清理后可能无法恢复，不跨设备同步。共用电脑请在使用后清空题卡。

- **出题**：调用 `show_quiz` 生成一份试卷，包含标题、可选阅读材料和 1–100 道题。支持单选、多选、判断、单空填空和多空填空，可混合编排并保留题号。
- **作答**：题干中的括号可点击选答；选择题再次点击可取消，多选题可同时选择多项；填空题按空位数量生成独立输入框，可直接输入文字。判断题选项为「对」「错」。
- **查看全卷**：显示题号、作答状态与输入框内容预览，可点击题号跳转到指定题目并展开该题的快捷选择条。
- **草稿回填**：点击「填入输入框」后，将作答汇总为简短答案写入当前输入框草稿，例如 `1.B 2.- 3.C 4.-`；未作答题目标记为 `-`，填空题写作 `5.「答案1」/「答案2」`。该操作只写入草稿，不发送消息。
- **批改**：答案由用户自行发送；助手收到后按题号核对。选择题忽略大小写与字母顺序，判断题兼容常见的对/错写法，填空题逐空核对并接受合理的等义表述。默认先给出对题数、总题数、未答题号，再针对错误说清原因与改法；多个空逐空反馈。
- **数据与隐私**：本地 `stdio` MCP 服务，无第三方运行时依赖；服务不发起网络请求、不写入文件、不包含遥测，服务端不保存答案，题卡在客户端本地保存进度。插件不携带预置题目或标准答案。

## 兼容性

本版本依赖宿主提供本地插件运行能力，以及对 MCP Apps 交互题卡和输入框草稿写入的支持。若宿主不支持交互题卡或草稿写入，`show_quiz` 可能只返回文字摘要，无法提供完整的交互答题界面。

当前在 ChatGPT 桌面客户端的本地插件环境中使用 Agent Plugins 1.0.0 清单与 MCP Apps `ui://quiz-draft/answer-v2.html` 资源；不同版本或其他宿主的支持情况可能不同。当前题卡内部界面文案为中文，题目与答案可以使用任意语言。

DeepSeek Harness 用户请使用原生插件版：[dsh-quiz-draft](https://github.com/Prospect0430/dsh-quiz-draft)。

## 安装与预览

需要 Node.js（建议 `22.13` 及以上，无第三方依赖）。

在支持本地插件和 MCP Apps 的 ChatGPT 桌面客户端或 Codex 环境中加载本仓库目录，或安装 [GitHub Releases](https://github.com/Prospect0430/quiz-draft/releases/latest) 中的 `quiz-draft-1.1.0.zip`。

上面的发布包为旧版。体验 1.2.0 请加载本仓库源码目录。

如需在本地启动并检查 MCP 服务：

```powershell
node server/index.mjs
```

该命令启动基于 `stdio` 的 MCP 服务，通常由宿主或插件清单调用，不建议直接在普通终端里交互运行。

## 使用方式

向助手提出需求，例如：

```text
把这段笔记做成随堂点答，5 道题，再加一道两空填空题。
```

其他示例：

```text
用随堂点答考考我刚才学的内容。
把这张截图里的题做成随堂点答，保留原题号。
给我出 3 道单选、2 道多选、1 道判断，答案先别告诉我。
```

助手调用 `show_quiz` 后，题卡会显示在对话中。完成作答并点击「填入输入框」，检查草稿后自行发送，即可继续批改与讲解。

## 项目结构

| 路径 | 作用 |
| --- | --- |
| `plugin.json` | Agent Plugins 1.0.0 清单，包含 ChatGPT 扩展接口信息 |
| `.codex-plugin/plugin.json` | Codex 插件入口，声明 skills 与 MCP 服务 |
| `.mcp.json` / `mcp.json` | 本地 `quiz_draft` MCP 服务配置 |
| `skills/in-chat-quiz/` | 随堂点答技能说明（`SKILL.md`）与界面配置（`agents/openai.yaml`） |
| `server/index.mjs` | 本地 MCP 服务，注册 `show_quiz` 和 `grade_quiz`，校验并规范化试卷，提供 MCP Apps 资源 |
| `server/app.html` | 交互题卡界面，包含选择、填空、查看全卷与草稿回填 |
| `assets/` | 封面图 `quiz-flow.svg`、图标 `icon.png`、`mark.svg` 与 `screenshots/` 实际界面截图 |
| `README.md` / `README.en.md` | 中文与英文说明文档 |
| `CHANGELOG.md` | 版本变更记录 |
| `LICENSE` | MIT 许可文本 |

## 开发与验证

```powershell
node --check server/index.mjs
node tests/smoke.cjs
```

`show_quiz` 入参包含 `title`、可选的 `passage` 和 `questions`。每道题包含 `type`、`stem` 等字段：

- 单选、多选题提供 2–8 个不带前缀的 `options`；
- 判断题与填空题省略 `options`；
- 判断题在题卡中固定显示「对」「错」，不传 `options`；
- 填空题使用一个全角 `（ ）` 表示一个空位，每题 1–8 个空，每个空由用户分别输入；
- 试卷不携带答案，用户未作答前不会得到任何答案提示。

版本变更见 [CHANGELOG.md](CHANGELOG.md)。

## 作者与许可

- 作者：Prospect0430
- GitHub：<https://github.com/Prospect0430>
- 仓库：<https://github.com/Prospect0430/quiz-draft>
- 许可：MIT © 2026 Prospect0430，详见 [LICENSE](LICENSE)
