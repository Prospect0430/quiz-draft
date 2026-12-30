<p align="center">
  <img src="assets/quiz-flow.svg" alt="quiz-draft — interactive quizzes for ChatGPT Desktop and Codex" width="100%">
</p>

# quiz-draft · Quiz Draft

[简体中文](README.md) | English

[![GitHub release](https://img.shields.io/github/v/release/Prospect0430/quiz-draft?style=flat-square&label=release)](https://github.com/Prospect0430/quiz-draft/releases/latest)
[![License: MIT](https://img.shields.io/github/license/Prospect0430/quiz-draft?style=flat-square)](LICENSE)
[![ChatGPT Desktop](https://img.shields.io/badge/ChatGPT%20Desktop-plugin-10a37f?style=flat-square)](https://github.com/Prospect0430/quiz-draft)
[![Codex](https://img.shields.io/badge/Codex-plugin-6d28d9?style=flat-square)](https://github.com/Prospect0430/quiz-draft)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A522.13-3c873a?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)

> Turn notes, screenshots, or reading material into interactive practice inside the conversation: click brackets or type into blanks, check your answers, fill the draft, and send them yourself for grading.

## Overview

Quiz Draft (`quiz-draft`) is a plugin for the ChatGPT desktop client and Codex, made of an **Agent Skill** and a local **MCP Apps** server. It exposes a local MCP tool, `show_quiz`, which receives structured quiz data and renders an interactive quiz card in hosts that support MCP Apps UI resources.

Users can answer single-choice, multiple-choice, true/false, and single- or multi-blank fill-in questions in the card, review the whole quiz, and write a compact answer digest into the current composer draft. The plugin never sends messages automatically. After the user sends the answers, the assistant grades them and explains the result in the conversation.

The native DeepSeek Harness version lives in a separate repository: [dsh-quiz-draft](https://github.com/Prospect0430/dsh-quiz-draft).

## From practice to review

![Quiz Draft — answer and review diagram](assets/review-flow.svg)

*Version 1.2.0 illustration. After you send your answers, the assistant grades them. Select a question type or show only items to review, then select a number to jump to its explanation. TXT export depends on host download support.*

### Earlier screenshots (1.1.0)

<p align="center">
  <img src="assets/screenshots/choice.png" alt="Quiz card with single-choice, multiple-choice, and true/false questions" width="52%">
  <img src="assets/screenshots/draft.png" alt="Quiz overview with the answer digest filled into the composer draft" width="45%">
</p>

<p align="center"><sub>Left: answering view (clickable brackets, options, and quick-choice tray) · Right: full overview with the compact answers filled into the input draft</sub></p>

## Features

- **Resume a quiz** — The card saves selections, text, bookmarks and page number under a unique quiz ID in local storage. Reopen the same card in the same storage context to resume. Confirm “重新作答” to clear the card without editing the chat composer. If storage is blocked or cleared, progress may be lost. No cross-device sync. Clear the card on shared devices.

- **Quiz generation**: `show_quiz` creates a quiz with a title, an optional passage, and 1–100 questions. It supports single-choice, multiple-choice, true/false, single-blank fill-in, and multi-blank fill-in questions; types can be mixed and original question numbers are preserved.
- **Answering**: click a bracket in the question stem to choose an option. Clicking again clears the answer, and multiple-choice questions accept several selections. Fill-in questions create one input per blank so text can be typed directly. True/false options are "对" and "错" (True/False).
- **Quiz overview**: shows question numbers, answer status, and a preview of the composer text. Clicking a question number jumps to that question and opens its quick-choice tray.
- **Draft filling**: clicking "填入输入框" writes a compact answer digest into the current input draft, for example `1.B 2.- 3.C 4.-`; unanswered questions are represented by `-`, and fill-in answers use `5.「answer1」/「answer2」`. This only writes the draft and does not send a message.
- **Grading**: answers are sent by the user. The assistant then checks them by question number: choice answers ignore letter case and option order, true/false accepts common equivalent wording, and fill-in blanks are checked individually, accepting reasonable equivalent phrases. By default the assistant first reports the number correct, total questions, and unanswered question numbers, then explains each mistake and how to fix it; for multiple blanks it gives feedback blank by blank.
- **Data and privacy**: a local `stdio` MCP server with no third-party runtime dependencies. The server makes no network requests, writes no files, includes no telemetry, and does not store user answers. The plugin ships without preset questions or answer keys.

## Compatibility

This version requires the host to support local plugins and MCP Apps interactive cards with composer draft writing. If the host does not support interactive cards or draft writes, `show_quiz` may only return a text summary and the full interactive card will not appear.

It currently uses the Agent Plugins 1.0.0 manifest and an MCP Apps `ui://quiz-draft/answer-v2.html` resource in a ChatGPT desktop local-plugin environment; support may differ across host versions. The current in-card interface labels are in Simplified Chinese; question content and answers can be written in any language.

DeepSeek Harness users should use the native plugin: [dsh-quiz-draft](https://github.com/Prospect0430/dsh-quiz-draft).

## Installation and preview

Requires Node.js (recommended: `22.13` or later; no third-party dependencies).

Load this repository directory in a ChatGPT desktop client or Codex environment that supports local plugins and MCP Apps, or install `quiz-draft-1.1.0.zip` from [GitHub Releases](https://github.com/Prospect0430/quiz-draft/releases/latest).

To start and inspect the MCP server locally:

```powershell
node server/index.mjs
```

This starts a `stdio` MCP server that is normally launched by the host or plugin manifest; it is not intended for ordinary interactive use in a terminal.

The latest release may lag behind the source. Load the repository directory to try 1.2.0.

## Usage

Ask the assistant, for example:

```text
Turn these notes into a 5-question Quiz Draft quiz, plus one fill-in question with two blanks.
```

Other examples:

```text
Quiz me on what I just studied.
Turn the questions in this screenshot into a Quiz Draft quiz and keep the original question numbers.
Create 3 single-choice, 2 multiple-choice, and 1 true/false question. Don't tell me the answers yet.
```

After the assistant calls `show_quiz`, the quiz card appears in the conversation. Answer the questions, click "填入输入框", review the draft, and send it yourself to get grading and explanations.

## Project structure

| Path | Purpose |
| --- | --- |
| `plugin.json` | Agent Plugins 1.0.0 manifest with ChatGPT extension interface information |
| `.codex-plugin/plugin.json` | Codex plugin entry declaring skills and the MCP server |
| `.mcp.json` / `mcp.json` | Local `quiz_draft` MCP server configuration |
| `skills/in-chat-quiz/` | Quiz Draft skill instructions (`SKILL.md`) and interface configuration (`agents/openai.yaml`) |
| `server/index.mjs` | Local MCP server that registers `show_quiz`, validates and normalizes quizzes, and serves the MCP Apps resource |
| `server/app.html` | Interactive quiz card with choice, fill-in, overview, and draft-filling behavior |
| `assets/` | Banner `quiz-flow.svg`, icon `icon.png`, `mark.svg`, and real UI screenshots under `screenshots/` |
| `README.md` / `README.en.md` | Chinese and English documentation |
| `CHANGELOG.md` | Version history |
| `LICENSE` | MIT license text |

## Development and checks

```powershell
node --check server/index.mjs
node tests/smoke.cjs
```

`show_quiz` takes `title`, an optional `passage`, and `questions`. Each question contains `type`, `stem`, and related fields:

- single-choice and multiple-choice questions provide 2–8 `options` without letter prefixes;
- true/false and fill-in questions omit `options`;
- true/false questions use the fixed card options "对" and "错" (True/False);
- fill-in questions use one full-width `（ ）` per blank, 1–8 blanks per question, and each blank is entered separately by the user;
- quizzes carry no answers, and no answer hints are shown before the user answers.

See [CHANGELOG.md](CHANGELOG.md) for version history.

## Author and license

- Author: Prospect0430
- GitHub: <https://github.com/Prospect0430>
- Repository: <https://github.com/Prospect0430/quiz-draft>
- License: MIT © 2026 Prospect0430 — see [LICENSE](LICENSE)
