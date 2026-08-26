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

## Conventions

- Server Components by default; add `"use client"` only where a component needs
  browser APIs, state, or effects, and keep those boundaries as small as possible.
- UI primitives live in `src/components/ui` and are added with the shadcn CLI:

  ```bash
  pnpm dlx shadcn@latest add <component>
  ```

- Environment variables exposed to the browser must be prefixed `NEXT_PUBLIC_`
  and declared in `.env.example`. Never commit secrets.
