# Text to Speech Converter

A modern, responsive full-stack Text-to-Speech (TTS) web application built with **React (Vite)**, **Tailwind CSS**, **Axios**, **Node.js**, **Express**, and optional **MongoDB Atlas** speech history.

It supports instant client-side synthesis via the **Browser Web Speech API** as well as backend-powered **Cloud TTS (ElevenLabs)** for downloadable MP3 audio, with a provider-adapter architecture ready for **Google Cloud TTS** and **Microsoft Azure Speech**.

---

## Project Structure

```text
textvoice/
├── client/
│   ├── src/
│   │   ├── components/       # Navbar, TextInputCard, VoiceSettingsCard, PlaybackControlsCard, StatusBanner, Icons
│   │   ├── hooks/            # useTheme, useTextInput, useVoiceSelection, useSpeechSynthesis, useCloudTts, useBackendStatus
│   │   ├── pages/            # HomePage
│   │   ├── services/         # apiClient, ttsApi (Axios)
│   │   ├── utils/            # textMetrics, voiceUtils
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── tests/                # Node unit tests for client validation, metrics, and voice filtering
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── server/
│   ├── config/               # env.js, db.js
│   ├── controllers/          # healthController.js, ttsController.js
│   ├── middleware/           # errorHandler.js, validateTtsRequest.js
│   ├── models/               # SpeechHistory.js
│   ├── routes/               # healthRoutes.js, ttsRoutes.js
│   ├── services/
│   │   ├── providers/        # elevenLabsProvider.js, googleProvider.js, azureProvider.js
│   │   └── ttsService.js
│   ├── tests/                # Node API & provider adapter tests
│   ├── package.json
│   └── server.js
├── .env.example
├── .gitignore
├── render.yaml
└── README.md
```

---

## Local Setup & Running

### 1. Environment Variables

Copy `.env.example` to `.env` in the project root and fill in your credentials:

```env
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173

TTS_PROVIDER=elevenlabs
ELEVENLABS_API_KEY=your_elevenlabs_api_key
ELEVENLABS_MODEL_ID=eleven_multilingual_v2

MONGODB_URI=your_mongodb_atlas_connection_string
```

> **ElevenLabs Permissions:** Ensure your API key has both **Voices → Read** (`voices_read`) and **Text to Speech → Access** (`text_to_speech`) permissions enabled.

### 2. Install & Run Backend

```powershell
cd server
npm install
npm run dev
```

Backend runs at `http://localhost:5000` (`GET /api/health`, `GET /api/voices`, `POST /api/tts`, `GET /api/tts/history`).

### 3. Install & Run Frontend

```powershell
cd client
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

### 4. Run Tests & Build

```powershell
# Backend tests
cd server
npm test

# Frontend tests & production build
cd ../client
npm test
npm run build
```

---

## Phase 9: Production Deployment Guide

### Step 1: Upload Source Code to GitHub

1. Verify `.env` and `node_modules/` are ignored before committing:
   ```powershell
   git init
   git status
   ```
   Confirm `.env` does **not** appear in `git status`. Never commit API keys or database credentials.
2. Create a new repository on GitHub (e.g., `text-to-speech-converter`), then commit and push:
   ```powershell
   git add .
   git commit -m "Initial commit: Text-to-Speech MERN application"
   git branch -M main
   git remote add origin https://github.com/<your-username>/text-to-speech-converter.git
   git push -u origin main
   ```

---

### Step 2: Configure MongoDB Atlas (Production Database)

1. Sign in to [MongoDB Atlas](https://cloud.mongodb.com/).
2. In **Database Access**, ensure your database user has `readWrite` permissions on the `text-to-speech` database (and rotate credentials if they were ever shared).
3. In **Network Access**, click **Add IP Address**:
   - Because Render free/standard services use dynamic outbound IPs, choose **Allow Access from Anywhere** (`0.0.0.0/0`) or configure static outbound IPs if on a paid plan.
4. Copy your SRV connection string (`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/text-to-speech?retryWrites=true&w=majority`).

---

### Step 3: Deploy Node.js Backend on Render

1. Sign in to [Render](https://render.com/) and click **New + → Web Service** (or use the included `render.yaml` Blueprint).
2. Connect your GitHub repository and configure:
   - **Root Directory**: `server`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Add **Environment Variables** in Render:
   - `NODE_ENV` = `production`
   - `TTS_PROVIDER` = `elevenlabs`
   - `ELEVENLABS_API_KEY` = `<your ElevenLabs key>`
   - `ELEVENLABS_MODEL_ID` = `eleven_multilingual_v2`
   - `MONGODB_URI` = `<your MongoDB Atlas URI>`
   - `CLIENT_ORIGIN` = `http://localhost:5173` *(update with your Vercel URL after Step 4)*
4. Deploy and copy your live Render URL, e.g. `https://text-to-speech-api.onrender.com`.
5. Verify `https://text-to-speech-api.onrender.com/api/health` returns `"status": "ok"` and `"database": { "connected": true }`.

---

### Step 4: Deploy React Frontend on Vercel

1. Sign in to [Vercel](https://vercel.com/) and click **Add New → Project**.
2. Import the same GitHub repository and configure:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add **Environment Variable** in Vercel:
   - `VITE_API_BASE_URL` = `https://text-to-speech-api.onrender.com/api` *(use your actual Render URL ending in `/api`)*
4. Click **Deploy** and copy your live Vercel URL, e.g. `https://text-to-speech-converter.vercel.app`.
5. Go back to **Render → Environment** and update:
   - `CLIENT_ORIGIN` = `https://text-to-speech-converter.vercel.app`
   *(You can pass comma-separated origins if using custom domains or preview URLs.)*
   Save changes so Render restarts with the updated CORS origin.

---

### Step 5: Test the Live Deployed Application

Open your Vercel URL in a browser and verify:
1. **API Connection**: The navbar badge displays `API Online (elevenlabs)` (note: Render free-tier instances sleep after inactivity and may take ~30–50s on the first wake-up request—click **Retry API** if needed).
2. **Database Connection**: Visit `<render-url>/api/health` and confirm `database.connected` is `true`.
3. **Text & Counters**: Enter text and verify character count, word count, 5,000-character limit warning, Copy Text, and Clear Text.
4. **Browser Web Speech**: Choose a language and voice, adjust speed/pitch, click **Generate Speech**, and test **Pause / Resume** and **Stop**.
5. **Cloud Audio & MP3 Download**: Switch **TTS Engine** to **Cloud (elevenlabs)**, select a voice, click **Generate Speech**, verify audio playback, and click **Download Audio** to confirm a real `.mp3` downloads.
6. **Error Handling**: Test submitting empty text and verify validation notifications appear cleanly.
