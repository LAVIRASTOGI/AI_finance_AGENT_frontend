# FinAgent Mobile

Expo React Native client for the Express, MongoDB, and Ollama API in `../backend`. Amounts are shown in INR. Dates and reporting months use India time.

## Run the app

From this folder, use Node.js 22.13 or newer:

```sh
npm ci
npm start
```

`npm start` opens Metro. Scan the QR code with Expo Go, or press `w` to open the web app at `http://localhost:8081`.

| Command | What it opens |
| --- | --- |
| `npm start` | Expo Go and the web app on port 8081 |
| `npm run web` | Web app at `http://localhost:3000` |
| `npm run android` | Android emulator |
| `npm run ios` | iOS Simulator (macOS only) |

The app opens at sign-in. **Explore demo** shows sample records, charts, and assistant replies. Sign in or create an account to use your own records and the live agent.

## Connect the backend

1. In `../backend`, install dependencies, copy `.env.example` to `.env`, and set `MONGO_URI` and `NODE_ENV=development`.
2. Start the API with `npm start`. Health check: `http://127.0.0.1:5000/api/health`.
3. Set the API address in `src/constants/config.ts` before starting Expo:
   - `defaultWebApiUrl` is for the browser. Keep it on `http://localhost:5000/api` when the page is also opened on `localhost`.
   - `defaultNativeApiUrl` is for Expo Go. A phone cannot call `localhost` on your PC. Use an `https://….trycloudflare.com/api` tunnel, or your PC’s LAN address such as `http://192.168.1.10:5000/api`.
4. Set `FRONTEND_URL` in the backend `.env` to the exact page origin (`http://localhost:8081` for `npm start`, or `http://localhost:3000` for `npm run web`).
5. For **Ask AI**, run Ollama where the backend can reach it and pull `OLLAMA_MODEL` (default `qwen3:4b`). `OLLAMA_HOST` defaults to `http://127.0.0.1:11434`.

When you start a new Cloudflare tunnel, replace `defaultNativeApiUrl`. On the next launch the app drops a saved `localhost` address or an older `trycloudflare.com` host and uses the address in config. A LAN address you saved in the app is kept.

Public API addresses must use HTTPS.

## Sessions

Browser sign-in stores an HttpOnly cookie. The page and the API must share a host and a scheme, so `http://localhost:8081` can use `http://localhost:5000/api`. `localhost` and `127.0.0.1` are different sites, and a cookie set by one is not sent to the other.

Expo Go stores a bearer token in SecureStore. The token is tied to the API address. Sessions last seven days. Signing out revokes the current session. Account settings show the signed-in account.

## What each screen calls

| Screen | API |
| --- | --- |
| Overview | Monthly summary and category totals from `/api/analytics`. Net savings are income minus expenses. Unallocated savings subtract net investment contributions. |
| Activity | `/api/transactions` adds, edits, deletes, and filters income and expenses. Results are the most recent 100 matches. |
| Plan | `/api/budgets` sets one limit per category and month. `/api/savings-goals` needs an investment that does not already have a goal. Goal contributions update that investment’s history. |
| Portfolio | `/api/investments` tracks accounts, contributions, withdrawals, and a recorded current value. |
| Ask AI | `/api/chat` receives `message` and `allowWrites`. The write switch starts on and is sent with each message. The screen keeps the transcript. The backend handles each message on its own. |

The server stores money in paise. The app shows rupees and sends rupee amounts. Pull down to refresh on a phone. The browser has **Refresh data** at the bottom of each data screen.

## Project layout

| Folder | Responsibility |
| --- | --- |
| `src/pages` | Sign-in, overview, activity, plan, portfolio, and assistant screens |
| `src/components` | Shared controls, finance cards and forms, account dialogs, and navigation |
| `src/navigation` | Auth gate and the signed-in workspace |
| `src/services` | HTTP client, API calls, session storage, and demo data |
| `src/hooks` | Session restore, data loading, refresh, and voice input |
| `src/constants`, `src/theme` | API defaults, finance options, tab labels, colors, and shared styles |
| `src/utils`, `src/types` | URL checks, money and date formatting, and shared types |

## Check the project

```sh
npm run typecheck
npx expo install --check
npx expo export --platform all
```
