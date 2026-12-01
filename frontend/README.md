# Vandal site

Two parts:

- `/` is the public page: what Vandal is building, who it is for, and how to reach us. Its text
  lives in `src/lib/site.ts`.
- `/app` is the team's workspace. It is only reachable after signing in with a Google account
  whose address is on the list; everyone else is sent to `/signin`.

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev                  # http://localhost:3000
npm test
```

## How /app is kept private

- `src/auth.ts` sets up Google sign-in (Auth.js). Sign-in is refused unless Google reports the
  address as verified and it appears in `ALLOWED_EMAILS`.
- `src/proxy.ts` turns away any request under `/app` that has no member's session, before the
  page runs.
- The page checks again itself with `currentMember()`. New pages under `/app` must do the
  same: the proxy is the first gate, not the only one.
- The list is read on every request, so removing an address from `ALLOWED_EMAILS` (and
  redeploying) locks that person out even if they are still signed in.

The repository is public. This keeps the running workspace private, not the source code.

## Settings

Four environment variables, described in `.env.example`: `AUTH_SECRET`, `AUTH_GOOGLE_ID`,
`AUTH_GOOGLE_SECRET`, `ALLOWED_EMAILS`. Set them in `.env.local` for local work and in the
Vercel project for the live site. With any of them missing, nobody can sign in.

Vercel builds this folder and serves it at https://usevandal.vercel.app.
