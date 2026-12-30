# Changelog

All notable changes to `quiz-draft` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.2.0] - 2026-12-30

- Resume answers, bookmarks and page number per quiz when local storage is available. Confirm before clearing a card.
- Review model-supplied grades by question type, jump to flagged results and export a plain-text report.
- Add bilingual documentation, workflow diagrams and a dependency-free smoke test.

## [1.1.0] - 2026-12-30

### Added

- Public ChatGPT desktop / Codex plugin release with Agent Plugins 1.0.0 manifest and `.codex-plugin` entry.
- Local `stdio` MCP Apps server providing `show_quiz` and the `ui://quiz-draft/answer-v2.html` interactive card resource.
- Single-choice, multiple-choice, true/false, single-blank, and multi-blank fill-in questions.
- Clickable brackets and options, quick-choice tray, per-blank fill-in inputs, pagination, full-quiz overview, and question bookmark navigation.
- One-click draft filling in compact form without sending a message.
- Local `in-chat-quiz` skill with instructions for quiz generation, answer formatting, and grading.
- Repository README, MIT license, application icon, and screenshots.

### Changed

- Unified the public version around the 1.1.0 manifest and skill metadata.
