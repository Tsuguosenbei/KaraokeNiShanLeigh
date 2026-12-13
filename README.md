# KaraokeNiShanLeigh

A personal karaoke studio with a mascot-inspired navy, royal blue and gold interface, a videoke-style queue, singer names, and official YouTube playback. The site does not insert advertising. YouTube may show its own advertising; the application does not block it. Only import local media that you own or have permission to use.

## Requirements

- Node.js 22 (22.16 or newer recommended) and npm
- A browser with HTML5 media, IndexedDB, and localStorage support
- Internet access for YouTube and package installation
- Optional: a YouTube Data API v3 key for song search (not required to paste links or import local media)

## Run locally (Windows / macOS / Linux)

1. Extract the ZIP and open the `KaraokeNiShanLeigh` folder in VS Code. Open Terminal > New Terminal.
2. Install packages: `npm install`
3. Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`; macOS/Linux: `cp .env.example .env`). Leave the API key empty to test link and local playback only, or configure it as below.
4. Run `npm run dev` and visit **http://localhost:5173**. Vite proxies API requests to Express on port 3001. Keep PORT=3001 during development unless you also change `vite.config.ts`.
5. Stop both processes with Ctrl+C.

Production simulation: `npm run build` then `npm start` and visit http://localhost:3001. The build runs TypeScript checking and Vite. Express serves the built frontend and API on one origin.

## YouTube search API setup

1. Visit https://console.cloud.google.com/ and create or select a Google Cloud project.
2. In APIs & Services > Library, enable **YouTube Data API v3**.
3. In APIs & Services > Credentials, create an API key. Restrict the key to YouTube Data API v3. Use server IP restrictions if your deployment has an appropriate static outbound IP; a browser referrer restriction is not suitable for server-side requests.
4. Add the key to `.env` as `YOUTUBE_API_KEY=your_key_here` (no quotes needed). Never put the key in client source, a VITE_ variable, GitHub, or screenshots.
5. Restart the server. Open `/api/health` and check `searchConfigured: true` (this confirms configuration, not that the key works). Run a real search to validate it.

The server adds karaoke to plain song/artist queries, filters for embeddable/syndicated videos, uses strict safe search, and requests results relevant to the Philippines. It caches results for 15 minutes in process memory, coalesces identical in-flight requests, rate limits each client to 12 searches/minute and caps uncached calls at 90 per Pacific calendar day by default. This cap resets when the server restarts and is per process, not a global distributed quota. Google enforces the real project quota. The documented default search allocation is 100 search calls per day; check your project's actual quota in Cloud Console. Search suggestions come from local history and do not spend quota. Explicit search submissions are throttled and previous requests canceled; typing alone makes no API calls.

Official references:
- https://developers.google.com/youtube/data/reference/rest/v3/search/list
- https://developers.google.com/youtube/data/determine_quota_cost
- https://developers.google.com/youtube/iframe_api_reference
- https://developers.google.com/youtube/terms/developer-policies

## Using the website

- Search for a song or artist, or choose a category. Press Queue to add a result, or the play icon to switch immediately. A song already playing or queued cannot be added twice. Paste a video URL or 11-character ID to bypass the search API; pasted links initially display the video ID instead of a resolved title.
- Enter a singer name before adding songs, or edit the name inline in the queue. Drag to reorder, or use the up/down buttons (including on touchscreens). Remove individual songs or clear upcoming songs. The queue, current song, history, preferences, favorites, and playlists are stored on this browser; refresh does not preserve the exact playback position.
- Toggle autoplay, repeat, theater view, or fullscreen. Repeat takes precedence over advancing. Use Space (play/pause), N (next), F (fullscreen) when focus is outside form controls. Browser autoplay policies may require a click. The native YouTube player remains visible and functional; the site does not alter the stream or its ads. If a video is blocked or unavailable, autoplay can advance to another queued video; otherwise an error and retry option are shown.
- Use Favorites, Recently played, and custom playlists. Create a playlist with the plus button, then save a song from a search or library card using its playlist selector.
- Local file: choose authorized MP4, WebM, MP3, WAV or other browser-supported media. Files are stored locally in IndexedDB, not uploaded to the server. Browser storage limitations/eviction may require importing again. Removing a song from a queue does not delete the local file; clearing site data removes the local media and saved settings. Local video playback is free of website and YouTube ads. Codec support varies by browser.
- Party mode displays the current singer, next singer/song and a larger stage. The stage view stays on the host device. A separate Party room panel enables multi-device song requests.
- Test microphone opens a visual input level meter; it does not record, send, or play back the microphone. Stop the test to release the stream. Requires localhost or HTTPS and permission. Pitch, echo and reverb effects are intentionally not implemented.
- Install the PWA from a compatible browser after running the production build over HTTPS or localhost. The app shell can load offline after caching; YouTube search and streaming require internet. Local media may work offline. The service worker does not cache YouTube media or API results. Bump the service worker cache version on deployments to refresh its precached assets.

## Deploy on Render

1. Create a GitHub repository and upload this folder's contents at the repository root. Do not commit `.env` or `node_modules`. After the first successful `npm install`, commit the generated `package-lock.json` for repeatable installs.
2. In Render, create a **Web Service** from the GitHub repository (or use the included `render.yaml` with a Blueprint). Choose Node runtime and a plan appropriate for your usage. A free plan is selected by the example Blueprint; availability and limits can change.
3. Build command: `npm install --include=dev && npm run build`
4. Start command: `npm start`
5. Environment variables: `NODE_VERSION=22.16.0` (or compatible Node 22), `YOUTUBE_API_KEY` with your real key, and optionally `YOUTUBE_SEARCH_DAILY_LIMIT=90`. Do not set PORT; Render supplies it. Health check path: `/api/health`.
6. Deploy, open the HTTPS URL, and run the manual checklist. For a public deployment, monitor quota usage and review YouTube developer policies and privacy requirements. This personal-use starter has no accounts; public visitors share the server's search quota. The free service may cold-start. No paid resources or accounts are created by the project itself.

Reference: https://render.com/docs/deploy-node-express-app

## Project structure

```
KaraokeNiShanLeigh/
  src/
    App.tsx          # Library, search, queue, party mode, persistence
    Player.tsx       # Official IFrame API and HTML5 media controls
    core.mjs         # Pure queue and URL helpers
    core.d.mts       # Type declarations for helpers
    local.ts         # IndexedDB media storage
    types.ts         # Data types
    main.tsx         # App entry and PWA registration
    style.css        # Responsive dark theme + Tailwind
    vite-env.d.ts    # Vite types
  server/
    index.mjs        # Express API and static hosting
    search.mjs       # YouTube query/cache/quota logic
  public/            # PWA icons, manifest and service worker
  tests/             # Dependency-free Node test suite
  index.html
  package.json
  tsconfig.json
  vite.config.ts
  tailwind.config.cjs
  postcss.config.cjs
  render.yaml
  .env.example
  .gitignore
  README.md
```

## Functional tests

Run `npm test` for 12 automated tests of pure queue logic, URL parsing, search ranking, error handling, quota accounting, caching and concurrent request deduplication. Search tests use mocked HTTP responses, not a live YouTube account.

After dependencies are installed, run `npm run build` and perform this browser checklist:

| Test | Expected result |
|---|---|
| Start with an empty API key | Site opens; search explains missing key; pasted links and local media available |
| Search for an artist with valid key | Karaoke results appear; no key in browser request |
| Paste a known embeddable YouTube video | Video loads in official player; user can click Play |
| Add three songs with singer names | Current and upcoming songs are visible |
| Add same video again | Duplicate is rejected |
| Drag or arrow-move a queued song | Order changes and survives refresh |
| Let a short song end | Next plays if autoplay enabled and browser permits |
| Toggle repeat | Current song repeats rather than advancing |
| Play a non-embeddable video | Error shown or next song selected |
| Use previous and next | Current and history change consistently |
| Adjust volume and seek | Actual playback changes |
| Favorite and create playlist | Library persists after refresh |
| Import a local authorized video | Local file plays; refresh restores item |
| Party, theater, fullscreen, keyboard | Layout and actual player controls respond |
| Mic test then stop | Meter moves and capture ends |
| Test at narrow viewport and TV browser | Controls remain accessible; test target TV separately |
| Production PWA install and offline refresh | Cached UI loads; locally saved media may play; YouTube unavailable offline |

## Verification status / limitations

The included Node tests passed in the creation environment, and the JavaScript files were syntax checked. npm package download was unavailable in that environment (DNS failure), so the full dependency installation, TypeScript type-check with real package types, production build, end-to-end browser tests and actual YouTube API calls have not been verified. There is no package lock yet; `npm install` will create one. The project has not been deployed. QR-code guest rooms, Supabase, and audio effects are optional features omitted from this version; the local party mode and input-level mic test are implemented instead. Search suggestions are based on recent queries, not a remote autocomplete API. Smart TV playback depends on browser compatibility and has not been tested.

## Multi-device party rooms
Create a room on the host's karaoke screen. Share its 8-character room code or copy the invite link. Guests open the website on their own devices, join with the code, search or paste a YouTube link, enter an optional singer nickname, and press Queue. The host receives requests automatically (polling about every 2 seconds); guests see the current and upcoming songs. Only the host can control the player, reorder or remove songs, or close the room. The host must keep the host page open. The room token is stored in host tab session storage, never in the guest invite. Rooms are held in memory, capped at 100 active rooms and 100 queued requests per room, expire after 6 hours without host activity, and disappear on server restart/redeploy. No database or new paid service is needed. All searches share the existing YouTube API quota. Local media remains on the host device. Test with two browsers or devices: create a room, join, request a song, verify it arrives in the host queue, reject a duplicate, then close the room and verify guest access ends. The build runs Node unit tests before compiling.
