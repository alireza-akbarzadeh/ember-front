# Food — Frontend

Frontend foundation for the food delivery app.

## Stack

- [Next.js](https://nextjs.org) (App Router) + React + TypeScript (strict)
- [Tailwind CSS](https://tailwindcss.com) v4
- [shadcn/ui](https://ui.shadcn.com) (Radix primitives, `neutral` base color)
- [TanStack Query](https://tanstack.com/query) — server state
- [Zustand](https://zustand.docs.pmnd.rs) — client state
- [React Hook Form](https://react-hook-form.com) + [Zod](https://zod.dev) — forms & validation

## Getting started

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

The app runs on [http://localhost:3001](http://localhost:3001) (port 3000 is used by the backend).

## Scripts

| Command          | Description                    |
| ---------------- | ------------------------------ |
| `pnpm dev`       | Start the dev server           |
| `pnpm build`     | Production build               |
| `pnpm start`     | Serve the production build     |
| `pnpm lint`      | Run ESLint                     |
| `pnpm typecheck` | Type-check without emitting    |

## Talking to the backend

The browser never calls the API directly. It calls this app; this app adds a
Bearer token from an `httpOnly` cookie and calls NestJS.

```
src/lib/api/      typed fetch client (server-only), errors, contract types
src/lib/auth/     httpOnly cookie session + token refresh
src/server/       data access layer — call these from Server Components
src/actions/      Server Actions for mutations
src/app/api/      BFF Route Handlers, for client-side reads only
src/proxy.ts      rotates an expired access token before the route renders
src/lib/queries/  TanStack Query hooks for interactive islands
```

Tokens never reach the JavaScript bundle, so there is no CORS entry to
maintain and nothing for an XSS to exfiltrate. See
`.claude/skills/api-layer/SKILL.md` for where a given request belongs.

## Conventions

- Server Components by default; add `"use client"` only where a component needs
  browser APIs, state, or effects, and keep those boundaries as small as
  possible — see `.claude/skills/server-client-boundary/SKILL.md`.
- UI primitives live in `src/components/ui` and are added with the shadcn CLI:

  ```bash
  pnpm dlx shadcn@latest add <component>
  ```

- Environment variables are prefixed `EMBER_` and validated in `src/lib/env.ts`.
  None are `NEXT_PUBLIC_`: if a value needs to reach the browser, the request is
  probably in the wrong layer. Never commit secrets.
