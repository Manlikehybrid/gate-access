## Gate Access (MVP)

Modern, minimal **code-only gate access** web app:

- **Resident**: generate one-time codes with expiry + copy + countdown
- **Gate**: verify codes with instant “Granted/Denied” screens
- **Backend**: Firestore when configured, otherwise a fast local mock mode (localStorage)
- **Bonus**: sound toggle + “codes used today” analytics

## Getting Started

Install and run:

```bash
npm i
npm run dev
```

Open `http://localhost:3000`.

## Routes

- `/` — quick switcher
- `/resident` — generate access code
- `/gate` — verify access code

## Firestore setup (optional)

If you want multi-device syncing (recommended), create `.env.local` from `.env.local.example` and fill in:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

Collection used: `accessCodes` (doc id is the code string).

## Notes

- Codes are **uppercase A–Z + 2–9** (no `I/O/0/1`) and length **6–8**.
- A code is valid only if it **exists**, is **unused**, and **not expired**. Valid verification marks it **used**.

