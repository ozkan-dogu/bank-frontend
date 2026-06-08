# bank-frontend

Frontend for the **Bank Transactions Simulator** — a React + TypeScript + Vite app that lets
you simulate multiple people depositing money into a single shared bank account at the same
time, and watch the balance and transaction history update live.

It talks to the [`bank-backend`](https://github.com/ozkan-dogu/bank-backend) API, which is
responsible for processing those deposits concurrently and safely (see that repo's README for
the concurrency strategy).

## Live Demo

Frontend:
https://bank.ozkandogu.dev

Backend:
https://api-bank.ozkandogu.dev

Swagger:
https://api-bank.ozkandogu.dev/api/docs

## Features

- Select multiple persons and enter a deposit amount for each
- Send them all in a single batch via `POST /transactions`
- Loading state while the batch is being processed, with the button disabled
- Feedback on how many transactions succeeded/failed and how long processing took
- Displays backend processing duration for each transaction batch
- Live balance, refreshed every second via polling (`GET /bank`, `refetchInterval: 1000`)
- Transaction history table (`GET /transactions`), newest first
  - Loaded on page initialization
  - Automatically refreshed after successful transaction submissions
  - Periodically synchronized in the background
- Loading / error / empty states throughout

## Architecture

- **React + TypeScript + Vite** — fast dev server and build
- **Material UI** — `Card`, `Table`, `Stack`, form controls; simple, clean, responsive layout
- **TanStack Query (React Query)** — data fetching, caching, and mutation state
  (`isPending` drives the loading/disabled button state):
  - The bank balance is polled every second (`useBank`, `refetchInterval: 1000`) so the
    displayed total stays live as other clients send transactions.
  - The transaction history is invalidated and refetched immediately after a transaction
    batch succeeds (`useSendTransactions`'s `onSuccess` calls `invalidateQueries` for both
    the bank and transactions query keys), so the user sees their own submissions right away.
  - On top of that, the transaction history is also polled in the background, but at a much
    lower frequency (`useTransactions`, `refetchInterval: 5000`) — since it's already kept
    fresh by the mutation-driven invalidation above, this slower poll only needs to catch up
    on activity from other clients, which keeps unnecessary network traffic to a minimum.
- A thin `src/api` layer: `client.ts` (fetch wrapper reading `VITE_API_BASE_URL`),
  `types.ts` (response/request shapes mirroring the backend DTOs), and `hooks.ts`
  (`usePersons`, `useBank`, `useTransactions`, `useSendTransactions`)

No routing, no global state library, no WebSockets — a single screen with polling is all this
needs.

## Setup Instructions

### 1. Configure the API base URL

```bash
cp .env.example .env
```

By default `.env.example` points at the deployed backend
(`https://api-bank.ozkandogu.dev`). To run against a local backend instead, set:

```
VITE_API_BASE_URL=http://localhost:3000
```

### 2. Install dependencies and run

```bash
npm install
npm run dev
```

The app is available at `http://localhost:5173`.

### Other scripts

```bash
npm run build     # type-check and produce a production build in dist/
npm run lint      # run ESLint
npm run preview   # preview the production build locally
```

## Environment Variables

| Variable             | Description                                  | Example                          |
| -------------------- | -------------------------------------------- | -------------------------------- |
| `VITE_API_BASE_URL`  | Base URL of the bank-backend API (no trailing slash) | `https://api-bank.ozkandogu.dev` |

Vite only exposes variables prefixed with `VITE_` to client code — see `.env.example`.

## Deployment Information

| Component | Platform | URL                        |
| --------- | -------- | -------------------------- |
| Frontend  | Vercel   | `https://bank.ozkandogu.dev` |
| Backend   | Railway  | `https://api-bank.ozkandogu.dev` |

On Vercel, set `VITE_API_BASE_URL` to the deployed backend URL as a project environment
variable (build-time, since Vite inlines `import.meta.env.*` at build).
