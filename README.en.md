# Codex Chat History Exporter for macOS

[中文](README.md) | [English](README.en.md)

A standalone **macOS ChatGPT Desktop** app that exports local Codex sessions to Markdown for reading and archiving.

This project provides a macOS Electron desktop app.

## Credits

The initial implementation is based on [Semtea1/codex-chat-history-exporter](https://github.com/Semtea1/codex-chat-history-exporter), reworked into a standalone app for macOS ChatGPT Desktop.

## Features

- Read local ChatGPT Desktop session logs
- Export user messages, assistant replies, images, tool traces and hidden context
- Choose Reading, Audit or Forensics export profiles
- Filter by title, path, time and session relationships
- Export linked child sessions as an appendix
- Choose data and output directories
- Build Universal DMG/ZIP packages for Apple Silicon and Intel Macs

## Interface language

The app supports Chinese and English. On first launch, it follows the preferred macOS system language: Chinese locales (including Simplified and Traditional Chinese regional settings) use the Chinese interface; all other languages use English.

Use the **Language** selector at the top to choose **System default**, **中文** or **English**. Your choice is saved across restarts. Switching languages preserves session selection, filters and export settings. Messages, session titles and custom profile names remain in their original language.

## Data directory

The app uses `CODEX_HOME` when set, otherwise:

```text
~/.codex
```

ChatGPT Desktop session files are stored in the `sessions/` subdirectory. The app reads session logs without modifying the original Codex data.

## Run locally

Requires macOS, Node.js 22 LTS or later, and npm.

```bash
git clone https://github.com/Xnidada/codex-chat-history-exporter-mac.git
cd codex-chat-history-exporter-mac
npm install
npm run desktop:dev
```

## Build an installer

```bash
npm run desktop:package
```

Artifacts are written to `release/`:

- `Codex-Chat-Exporter-Desktop-<version>-universal.dmg`
- `Codex-Chat-Exporter-Desktop-<version>-universal.zip`

Builds currently use ad-hoc signing and are not notarized by Apple. On another Mac, you may need to allow the app in **System Settings → Privacy & Security**.

## Development checks

```bash
npm test
npm run build
```

## Project structure

```text
src/core/       Session scanning, timeline parsing and Markdown export
src/desktop/    Electron main process, preload and export interface
tests/core/     Core tests
tests/desktop/  Language selection, rendering and preference tests
media/          macOS app icon
```

## License

MIT. See [LICENSE](LICENSE) for the original copyright notice.
