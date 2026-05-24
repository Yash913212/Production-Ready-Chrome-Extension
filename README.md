# Productivity Suite Chrome Extension (Manifest V3)

A production-style, multi-feature Chrome extension built with Manifest V3 and bundled with webpack.

## Features

- Tab session manager (save and restore window tabs)
- Website blocker with synced settings (`chrome.storage.sync`)
- Persistent notes in popup (`chrome.storage.local`)
- Custom new tab page with widgets from storage
- Context menu action: append current page to notes
- Keyboard shortcut command to quick-save current session
- Export data (`sessions`, `notes`, `blockedSites`) to JSON

## Project Structure

- `manifest.json` - MV3 manifest with permissions and commands
- `popup.html`, `options.html`, `newtab.html` - extension UI entry pages
- `background.js` - service worker entry file
- `src/` - source modules and feature logic
- `dist/` - compiled extension output for "Load unpacked"
- `webpack.config.js` - bundling and static file copy rules

## Setup

1. Install dependencies:

```bash
npm install
```

2. Build:

```bash
npm run build
```

3. Load extension:
- Open `chrome://extensions`
- Enable **Developer mode**
- Click **Load unpacked**
- Select the `dist/` directory

## Usage

### Popup

- Use `Save Current Window` to save tab URLs into a named session.
- Use restore buttons (`restore-session-<name>`) to open saved sessions in a new window.
- Write notes and click `Save Notes`.

### Options

- Add hostnames to blocklist (stored in `chrome.storage.sync`).
- Remove hostnames from list.
- Export all data with `Export All Data`.

### New Tab

- Displays saved notes in `data-testid="widget-notes"`.
- Displays saved sessions in `data-testid="widget-sessions"`.

## Required Test IDs

### Popup
- `save-session-btn`
- `sessions-list`
- `notes-textarea`
- `save-notes-btn`
- `open-options-btn`

### Options
- `block-hostname-input`
- `add-block-btn`
- `blocked-sites-list`
- `export-data-btn`

### New Tab / Blocker
- `widget-notes`
- `widget-sessions`
- `blocked-message`

## Notes on Storage

- `chrome.storage.local`: `sessions`, `notes`
- `chrome.storage.sync`: `blockedSites`

## Packaging

Create a zip from repository root after build:

```bash
zip -r productivity-suite.zip . -x "node_modules/*" ".git/*"
```
