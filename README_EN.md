# CS2 Tactical Translator

> **100% free, open-source, zero background data upload. Powered by local dictionary + Google Translate.**  
> A real-time chat translator and tactical callout tool built specifically for Counter-Strike 2 international matchmaking.

**📧 Email**: wule1337@qq.com ｜ **💬 QQ Group**: 710310514 ｜ **☕ Sponsorship**: see bottom

---

## What does it do?

If you've ever played CS2 international ranked, you've seen these situations:

- Your Russian teammates are calling positions and you have no idea what they're saying.
- You want to coordinate a push but can only type "rush a" — you can't communicate anything more.
- Someone sends an English taunt in all-chat and you have no clue what it means.

**CS2 Tactical Translator** solves all of this:

1. **Auto-translate teammate chat in real time** — reads CS2's local `console.log` file, detects new messages in both `[ALL]` and `[TEAM]` channels, and displays translations in a lightweight overlay in the top-right corner of your screen.
2. **Send tactical callouts in one move** — press `F7` mid-game to open a minimal input box. Type a Chinese callout (e.g. "冲A", "保枪", "大残"), hit Enter, and the app auto-translates it into natural gaming English or Russian slang and copies it to your clipboard. Open the in-game chat, `Ctrl+V`, `Enter` — done in under 3 seconds.
3. **Your mouse never leaves the game** — when `F7` is pressed, the overlay stays 100% mouse-transparent. You can still aim, shoot, and move while typing.

---

## Core Features

### Dual-Window Architecture

- **Control Panel** (default 480×540, toggled with `Insert`): handles all configuration — language selection, hotkey remapping, log path, opacity/scale, and chat history.
- **HUD Overlay** (default 360×230, always-on-top in the top-right corner): enters 100% mouse-passthrough mode during matches, shows incoming chat translations, and switches to typing mode on `F7`. After you hit Enter, keyboard control is immediately returned to the game.

### Tactical Dictionary (local, zero latency, no API call)

Two-directional built-in dictionary:

**Incoming (others → Chinese)**: 100+ gaming abbreviations and slang. Common examples: `nc` (nice), `nt` (nice try), `lit` / `low hp` (low health), `rush b`, `eco`, `clutch`, `baiter`, `wallbang`, `ninja defuse` and many more. Matched entries return instantly without calling any translation API.

**Outgoing (Chinese → English / Russian)**: 100+ Chinese tactical terms covering:
- Map callouts: `a long` `a short` `b long` `b short` `tunnel` `banana` `mid` `connector` `t spawn` `ct spawn` `vent` `coffin` `window` etc.
- Tactical commands: `rush` `save` `rotate` `retake` `hold angle` `lurk` `flank` `push` `fall back` `swing` `peek` `wallbang` etc.
- Utility: `smoke` `molotov` `he grenade` `flash` `full blind` `half blind` `through smoke` etc.
- Status reports: `low hp` `1 hp` `behind you` `get bomb` `drop bomb` `bomb down` etc.

### Multilingual UI

Interface: Simplified Chinese / Traditional Chinese / English / Russian.  
Translation targets: English / Russian / Spanish / Portuguese / German / French / Polish / Turkish / Japanese / Korean.

When translating to non-English/Russian languages, the app pre-substitutes Chinese tactical terms with their universally understood English equivalents (e.g. `A大` → `a long`) before sending to Google Translate — so callout names never get machine-translated into nonsense.

### Translation Engine

- **Dictionary hit**: instant, local, no network required.
- **Long-form sentence**: calls the Google Translate free endpoint (`translate.googleapis.com`), 3.5-second timeout with automatic fallback to original text. Full SSL verification, no MITM risk.

### Focus Handoff

After typing (Enter or Esc), a VBS script returns system focus to the `Counter-Strike 2` process in ~15ms — minimizing the window of frozen movement after sending a message.

### Other Details

- **Single-instance lock**: only one copy can run at a time, preventing global hotkey registration conflicts.
- **Persistent config**: all settings (hotkeys, language, opacity, log path) are stored at `%APPDATA%\cs2-tactical-translator\cs2_translator_config.json` and restored automatically on next launch.
- **Auto log discovery**: on startup, reads the Windows registry to precisely locate the Steam install directory and starts watching `console.log` automatically — works out of the box for most setups.
- **Clean uninstall**: the uninstaller removes all shortcuts and the entire `%APPDATA%` config/cache folder, leaving no trace on the system.

---

## Quick Start (Players)

### Step 1: Set CS2 Launch Options (required — without this, chat cannot be read)

1. Open **Steam** → right-click **Counter-Strike 2** → **Properties**
2. Under the **General** tab, find **Launch Options** and add:
   ```
   -condebug
   ```
   If you already have other options, separate with a space, e.g. `-novid -high -condebug`.

### Step 2: Recommended Game Settings

| Setting | Recommended | Reason |
|---------|-------------|--------|
| Display Mode | **Borderless Windowed** | No black flash when the overlay activates |
| Mute when game is in background | **No** | You won't miss audio while typing |

### Step 3: Play normally

Launch the translator → start CS2 → the control panel auto-detects the log file and begins monitoring.

| Action | Default Hotkey (all remappable) |
|--------|---------------------------------|
| Show / hide control panel | `Insert` |
| Open typing input box | `F7` |
| Translate and copy to clipboard | `Enter` (inside input box) |
| Cancel typing | `Esc` |
| Send in-game | `Y` (all) / `U` (team) → `Ctrl+V` → `Enter` |

---

## Developer Guide

### Requirements

- **Node.js** v18 LTS or higher
- **Windows** only (requires Windows registry for Steam path detection and VBS for focus handoff)

### Install Dependencies

```bash
npm install
```

### Run in Development Mode

```bash
npm start
```

### Build & Package

```bash
npm run dist
```

Output goes to `dist/` — includes an NSIS installer (`.exe`) and a portable ZIP (`.zip`).

### Code Signing (optional, removes SmartScreen warning)

Pass your certificate via environment variables to avoid hardcoding credentials in `package.json`:

**PowerShell:**
```powershell
$env:CSC_LINK = "C:\path\to\your-cert.pfx"
$env:CSC_KEY_PASSWORD = "your_password"
npm run dist
```

**CMD:**
```cmd
set CSC_LINK=C:\path\to\your-cert.pfx
set CSC_KEY_PASSWORD=your_password
npm run dist
```

---

## Project Structure

```
.
├── main.js              # Main process: windows, IPC, log watcher, dictionary, translation engine
├── preload.js           # Electron secure bridge (contextIsolation mode)
├── installer.nsh        # Custom NSIS install/uninstall script
├── package.json         # Project config and build rules
├── icon.ico             # App icon
├── renderer/
│   ├── index.html       # Control panel HTML
│   ├── app.js           # Control panel logic (i18n, settings, chat history)
│   ├── hud.html         # HUD overlay HTML
│   └── hud.js           # HUD overlay logic (typing input, message popup, auto fade-out)
```

---

## FAQ

**Q: The app started but shows "Disconnected" — it didn't find the log automatically.**  
A: Make sure `-condebug` is in your CS2 launch options. Then click "Auto Detect" in the Settings tab of the control panel, or manually browse to `game/csgo/console.log` inside your Steam game directory.

**Q: Pressing F7 does nothing.**  
A: F7 may be captured by another app (game booster, screenshot tool, etc.). In the control panel Settings tab, click the hotkey input box, press any physical key, then click Apply to reassign.

**Q: The translation came back as the original text, untranslated.**  
A: The Google Translate endpoint was rate-limited or timed out (3.5s limit). The app falls back to the original text. Wait a moment and try again.

**Q: My antivirus flagged it.**  
A: The app reads a local log file, calls Google Translate, and registers global hotkeys — all three behaviors can trigger heuristic antivirus alerts. The full source code is available in this repository for you to audit and build yourself with `npm run dist`.

---

## Auto Build & Release

Push a `v*` tag and GitHub Actions will automatically build and publish a Release:

```bash
git tag v1.0.0
git push origin v1.0.0
```

In a few minutes, the **Releases** page will contain the installer (`.exe`) and portable ZIP (`.zip`).

---

## 💰 Sponsorship

This software is completely free and open-source. If you find it useful, consider buying the author a coffee ☕

### GitHub Sponsors

[![GitHub Sponsors](https://img.shields.io/badge/Sponsor-❤️-ff69b4)](https://github.com/sponsors/WuLe1337)

> Once the author activates GitHub Sponsors, this link works automatically.

### WeChat Rewards / USDT (TRC20)

<p align="center">
  <img src="renderer/donate_wechat.jpg" width="220" alt="WeChat Rewards" title="WeChat Rewards" />
  <img src="renderer/donate_crypto.jpg" width="220" alt="USDT (TRC20)" title="USDT (TRC20)" />
</p>

<p align="center">💚 WeChat Rewards ｜ 🔴 USDT (TRC20)</p>

<p align="center">USDT wallet address: <code>TUCX7NwfcSbomBkwKv7PSEPoQuwU2aHQxL</code></p>

---

## License

1. This software is **completely free**. Developed independently by WuLe and released open-source.
2. **Redistribution for profit is strictly prohibited.** If you paid someone for this, request a refund and report the seller.
3. This software is provided "as is" without warranty of any kind.
