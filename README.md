<div align="center">

# ⚡ ULTRON AI

### Futuristic Personal AI Assistant — Desktop Interface

**Dream Big. Build Greater.**

> The main ULTRON UI project — a futuristic AI-assistant desktop interface (React + TypeScript). Interactive UI with sample data; live AI chat needs the backend connected (see below), and there is no downloadable release yet.

![ULTRON AI Assistant Dashboard](public/assets/aistudio/Ultron_AI_Assistant_Dashboard_cf8c3ae9.png)

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Electron](https://img.shields.io/badge/Electron-Windows_.exe-47848F?style=for-the-badge&logo=electron&logoColor=white)](https://www.electronjs.org/)
[![Gemini AI](https://img.shields.io/badge/Gemini_AI-Server--Side-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)

</div>

---

## 📥 Download for Windows

> **Honest status:** there is no published release yet, so there is no ready-to-run
> `.exe` to download right now. This is the main, actively developed ULTRON UI
> (React + TypeScript) — run it from source with the steps in
> [Run Locally](#-run-locally-web) below, or build the Windows app yourself with
> `bun run build:win`. A downloadable release will be added here when it is ready.

---|---|
| **`ULTRON-AI-1.0.0-Portable.exe`** | Portable app — double-click and run, no installation needed |

> The desktop app opens the full ULTRON interface offline. Live AI chat turns on when the app is connected to the ULTRON backend server (see [Connecting Live AI](#-connecting-live-ai) below) — until then it truthfully shows **Offline** status.

---

## ✨ Features

- **Living holographic HUD** — masked guardian, cybernetic eagle, rotating holographic Earth and a futuristic city backdrop with animated waveforms and glow effects
- **Voice / chat capsule** — "Talk or type your request…" command bar with attachment, microphone and send controls
- **6 workspaces** — Home, Agents, Memory, Tools, Themes and Settings, each with its own full screen
- **108 customizable themes** — 9 theme families × 12 variants, dark and light:
  Blue Holographic · Cyan Neon · Purple Futuristic · Emerald Cyber · Amber Tactical · Crimson Core · Cinematic Sci-Fi · Minimalist Dark · Platinum & Light
- **Quick Actions** — Open Browser, Manage Files, System Info and Explore Features right from the home screen
- **Agents workspace** — browse and filter AI agents with their capabilities
- **Memory Vault** — searchable memory entries with categories and tags
- **Tools workspace** — tool catalogue with approval-aware actions
- **Live clock, online status and profile header** — always-visible system state at a glance
- **Server-side Gemini AI** — `/api/chat` and `/api/health` run on the Express backend, so the API key never reaches the browser

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS 4 |
| 3D / effects | Three.js |
| Icons | Lucide React |
| Backend | Express (`server.ts`) |
| AI | Google Gemini (`@google/genai`), server-side only |
| Desktop | Electron + electron-builder (Windows NSIS installer + portable `.exe`) |

## 🚀 Run Locally (Web)

```bash
# 1. Install dependencies
bun install        # or: npm install

# 2. Add your Gemini key (server-side only)
cp .env.example .env
#    then edit .env and set GEMINI_API_KEY

# 3. Start the app (UI + API server)
bun run dev        # or: npm run dev
```

## 🖥 Build the Windows `.exe` Yourself

```bash
bun install
bun run build:win
```

This builds the web UI with Vite and packages it with Electron. The installer and portable executable are created inside the `release/` folder. Full details: [DESKTOP_BUILD.md](DESKTOP_BUILD.md).

## 🔌 Connecting Live AI

The desktop app loads the built UI locally and shows **Offline** until it can reach the backend. To enable live Gemini responses:

1. Run or deploy the backend (`bun run dev` / `bun run start`) with `GEMINI_API_KEY` set in `.env`.
2. Launch the desktop app with `ULTRON_SERVER_URL` set to that server's URL.

```powershell
$env:ULTRON_SERVER_URL = "http://localhost:3000"
& ".\ULTRON-AI-1.0.0-Portable.exe"
```

## 📁 Project Structure

```text
Ultra-Ultron-UI-/
├── electron/
│   ├── main.cjs            # Electron desktop shell (local UI server + window)
│   ├── icon.png / icon.ico # App icon
├── public/assets/aistudio/ # Dashboard artwork
├── src/
│   ├── components/         # Sidebar, TopBar, ChatBar, backdrop, overlays…
│   │   └── workspaces/     # Agents, Memory, Tools, Themes, Settings screens
│   ├── data/               # Seed data + 108 theme definitions
│   ├── scene/              # Animation state
│   ├── types/              # TypeScript types
│   ├── utils/              # Logic helpers + tests
│   └── App.tsx             # Main application
├── server.ts               # Express server — /api/health + /api/chat (Gemini)
├── electron-builder.json   # Windows .exe packaging config
├── DESKTOP_BUILD.md        # Desktop build guide
└── index.html
```

## 👤 Author

Built by **[Hunter70707](https://github.com/Hunter70707)** 🐺

> **"Dream Big. Build Greater." — ULTRON**
