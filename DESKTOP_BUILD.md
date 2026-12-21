# Building ULTRON AI Windows `.exe`

This workspace includes a clean React + Vite + Express web app along with an Electron wrapper (`electron/main.cjs`) and builder config (`electron-builder.json`) ready for Windows packaging.

## Steps on Windows

1. **Install dependencies and build the web app:**
   ```bash
   npm install
   npm run build
   ```

2. **Install Electron packaging tools (dev only):**
   ```bash
   npm install -D electron electron-builder
   ```

3. **Build the Windows `.exe`:**
   ```bash
   npx electron-builder --win --config electron-builder.json
   ```

   Your Windows installer and portable executable will be created inside the `release/` folder.

## Connecting Live AI Responses

ULTRON AI's live `/api/chat` and `/api/health` routes run on the Express server (`server.ts`) so `GEMINI_API_KEY` stays server-side.

- Set `ULTRON_SERVER_URL` to your deployed backend URL (or local server URL running `npm run dev` / `npm start` with `GEMINI_API_KEY` set in `.env`) before launching the desktop app.
- Without `ULTRON_SERVER_URL`, the desktop app loads the local built UI from `dist/index.html` and shows `Offline` status truthfully until connected to a server.
