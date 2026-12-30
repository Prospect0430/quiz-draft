# 随堂点答 · quiz-draft

把学习材料、笔记或截图变成**当前对话里的互动练习**。题卡直接出现在聊天中：点括号选答、打字填空、查看全卷、核对整卷答案；决定何时发送的人始终是你。

> 本仓库是 **ChatGPT 桌面客户端 / Codex 插件版**（Agent Skill + 本地 MCP Apps 服务）。
> 想在 DeepSeek Harness（DSH）里使用，请安装 DSH 原生移植版：[`Prospect0430/dsh-quiz-draft`](https://github.com/Prospect0430/dsh-quiz-draft)。

![随堂点答：点选与多选](assets/screenshots/choice.png)

![随堂点答：查看全卷与填入草稿](assets/screenshots/draft.png)

## 功能

- **题型**：单选、多选、判断、单空与多空填空，可混排，保留原题号。
- **题卡**：题干里的括号可点击选答；选择题再点一次可取消，多选支持同时勾选多项；填空题直接在括号位置打字。
- **整卷**：一次生成 1–100 题，支持查看全卷、检查已答情况、回到指定题号。
- **草稿**：点「填入输入框」才把简短答案写入当前输入框，例如 `1.B 2.- 3.C 4.-`；未答题用 `-` 占位，不自动发送。
- **批改**：只有你发送答案后，助手才按题号批改；选择题忽略大小写和顺序，填空按空位核对并允许合理的等义表述。
- **隐私**：本地 `stdio` 服务，无网络请求、不写文件、无遥测，不保存答案；插件不含标准答案，答案来自你的操作，只在发出后由对话中的助手批改。

## 使用

在 ChatGPT 桌面客户端中加载本目录或发布包 `quiz-draft-1.1.0.zip`（需要支持本地插件、MCP Apps 交互题卡和草稿写入的桌面环境），然后直接说：

> 把这段笔记做成随堂点答，5 道题，再加一道两空填空题。

常用触发方式：

- 「用随堂点答考考我刚才学的内容。」
- 「把这张截图里的题做成随堂点答，保留原题号。」
- 「给我出 3 道单选、2 道多选、1 道判断，答案先别告诉我。」

如果当前客户端不支持交互题卡或草稿写入，工具调用可能只会返回一条文字摘要，这是宿主能力限制，不是题目内容。

## 安装（开发 / 本地）

需要 Node.js（建议 22.13+，无第三方依赖）。

```powershell
# 在本仓库目录预览 MCP 工具列表（任选一个支持 stdio 的 MCP 客户端）
node server/index.mjs
```

插件清单：

- 根目录 `plugin.json`：Agent Plugins 1.0.0 清单（ChatGPT 扩展信息）。
- `.codex-plugin/plugin.json`：Codex 插件入口（声明 skills 与 MCP 服务）。
- `.mcp.json` / `mcp.json`：启动本地 `quiz_draft` MCP 服务。
- `skills/in-chat-quiz/`：随堂点答技能说明及界面配置。
- `server/index.mjs`：本地 MCP 服务，注册 `show_quiz` 工具，校验并规范化试卷。
- `server/app.html`：交互题卡界面（单选、多选、判断、填空、查看全卷、回填草稿）。

## 开发与验证

```powershell
node --check server/index.mjs
```

`show_quiz` 入参包含 `title`、可选 `passage` 以及 `questions`；每题包含 `type`、`stem`，选择题带 2–8 个 `options`，判断题与填空题省略 `options`。填空题题干用全角 `（ ）` 标出 1–8 个空位。

## 许可

MIT © 2026 Prospect0430
