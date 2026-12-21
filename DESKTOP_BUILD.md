# Building ULTRON AI Windows `.exe`

This project includes a React + Vite + Express web app along with an Electron wrapper (`electron/main.cjs`) and builder config (`electron-builder.json`) ready for Windows packaging. Electron and electron-builder are already included as dev dependencies.

## Build

```bash
bun install        # or: npm install
bun run build:win  # or: npm run build:win
```

This builds the web UI with Vite, then packages it with Electron. The executables are created inside the `release/` folder:

| File | What it is |
|---|---|
| `ULTRON-AI-Setup-1.0.0.exe` | NSIS installer (choose install folder, desktop shortcut) |
| `ULTRON-AI-1.0.0-Portable.exe` | Portable app — double-click and run, no installation |

> Building the Windows installer on Linux/macOS requires Wine (electron-builder uses it for the NSIS installer). On Windows no extra tools are needed.

## How the desktop app loads the UI

The built UI uses root-relative URLs (`/assets/...`), so the Electron shell serves `dist/` over a loopback-only local server (`127.0.0.1`, random port) instead of `file://`. Everything — backdrop, avatar, themes — loads exactly like the web app.

## Connecting Live AI Responses

ULTRON AI's live `/api/chat` and `/api/health` routes run on the Express server (`server.ts`) so `GEMINI_API_KEY` stays server-side.

- Set `ULTRON_SERVER_URL` to your deployed backend URL (or a local server running `bun run dev` / `bun run start` with `GEMINI_API_KEY` set in `.env`) before launching the desktop app.
- Without `ULTRON_SERVER_URL`, the desktop app loads the local built UI and shows `Offline` status truthfully until connected to a server.
