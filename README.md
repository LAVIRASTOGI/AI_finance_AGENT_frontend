# FinAgent Mobile

An Expo React Native client for the Express, MongoDB, and Ollama backend in `../backend`. The app formats amounts in INR and uses India time for dates and reporting months.

## Run the app

From this folder, use Node.js 22.13 or newer and run:

```sh
npm ci
npm start
```

Open the app in a compatible Expo Go client or development build. `npm run android` and `npm run ios` open the configured Android emulator and iOS Simulator respectively. The iOS Simulator requires macOS. `npm run web` opens the same interface at `http://localhost:3000`.

The app opens at sign-in. **Explore demo** shows sample records, spending charts, and sample assistant replies. Sign in or create an account to manage your own records and send messages to the live agent.

## Connect the backend

1. In `../backend`, install the dependencies and configure MongoDB with `MONGO_URI` and `NODE_ENV=development`.
2. Start the API with `npm start` in `../backend`. The default health endpoint is `http://127.0.0.1:5000/api/health`.
3. Choose **Create an account** or sign in. The sign-in screen’s gear button lets you change the API address. To configure the default address, copy `.env.example` to `.env` in `frontend` and set `EXPO_PUBLIC_API_URL` before starting Expo.
4. To use **Ask AI** with live data, run Ollama where the backend can reach it and pull the model configured by `OLLAMA_MODEL` (defaults to `qwen3:4b`). `OLLAMA_HOST` defaults to `http://localhost:11434`.

For Expo web, use `http://localhost:3000` with `http://localhost:5000/api`. Browser sign-in uses an HttpOnly cookie, so the web app and API need matching site names. For an Android emulator or USB-connected Android device, run `adb reverse tcp:5000 tcp:5000` before connecting the app to `127.0.0.1`. The iOS Simulator can use the API on its Mac host. Remote API addresses must use HTTPS.

Native sessions use Expo SecureStore. Sessions expire after seven days and signing out revokes the current session. Account settings display the active account.

## Backend behavior reflected in the app

| App area | API behavior |
| --- | --- |
| Overview | Monthly summary and category totals from `/api/analytics`. Net savings are income minus expenses. Unallocated savings subtract net investment contributions. |
| Activity | `/api/transactions` supports adding, editing, deleting, and filtering income and expenses. Server results are capped at the most recent 100 matching records. |
| Plan | `/api/budgets` sets one limit per category and month. `/api/savings-goals` requires an active investment without an existing goal. Goal contributions update the linked investment history. |
| Portfolio | `/api/investments` tracks accounts, contributions, withdrawals, and any recorded current value. Investment activity forms record ledger entries. |
| Ask AI | `/api/chat` receives `message` and `allowWrites`. Write permission starts on and follows the switch for each message. The client displays the transcript for the session. The backend processes each message independently. |

Record endpoints store money in paise. The app displays rupees and sends rupee amounts in write requests. Pull down to refresh on mobile. The browser has a **Refresh data** action at the bottom of each data screen.

## Frontend structure

| Folder | Responsibility |
| --- | --- |
| `src/pages` | Sign-in, overview, activity, planning, portfolio, and assistant screens |
| `src/components` | Shared UI controls, finance cards and forms, account dialogs, and navigation controls |
| `src/navigation` | Authentication gate and signed-in workspace |
| `src/services` | HTTP client, API endpoints, session storage, and demo data |
| `src/hooks` | Authentication state, data fetching, refresh, and retry |
| `src/constants`, `src/theme` | Finance options, navigation labels, colors, and shared styles |
| `src/utils`, `src/types` | Formatting, validation, and shared data contracts |

## Verify the build

```sh
npm run typecheck
npx expo install --check
npx expo export --platform all
```
