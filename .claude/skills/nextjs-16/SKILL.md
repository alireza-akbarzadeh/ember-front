---
name: nextjs-16
description: Next.js 16 specifics for this app — where the bundled docs live, proxy.ts replacing middleware, async cookies/params, generated PageProps/LayoutProps/RouteContext types, the two caching models, and the routes/layout conventions in src/app. Use when adding a route, layout, loading or error file, touching proxy.ts or next.config.ts, or hitting an API that differs from older Next.js.
---

# Next.js 16 in this app

Next.js **16.3.2**, App Router, Turbopack, React 19.2, `src/` directory.

## Read the bundled docs first

`AGENTS.md` is not boilerplate. This version has breaking changes against most
training data, and the docs for *this exact version* ship in the repo:

```
node_modules/next/dist/docs/01-app/
├── 01-getting-started/     # fetching-data, caching, mutating-data, proxy, route-handlers
├── 02-guides/              # backend-for-frontend, data-security, authentication, streaming
└── 03-api-reference/       # directives/, functions/, file-conventions/, config/
```

Read the relevant page before writing routing, caching or data code. Note that
`AGENTS.md` is rewritten by `next dev`; commit it with your work rather than
reverting it.

## What changed from Next.js 15

| Was | Now |
|---|---|
| `middleware.ts`, Edge runtime | **`src/proxy.ts`**, Node.js runtime, exports `proxy` |
| `cookies()`, `headers()`, `params` sync | all **async** — `await` them |
| `revalidateTag(tag)` | **`revalidateTag(tag, "max")`** — one argument is deprecated |
| `router.refresh()` | **`refresh()`** from `next/cache` in a Server Action |
| hand-written prop types | generated **`PageProps<"/route">`**, `LayoutProps<"/">`, `RouteContext<"/api/x/[id]">` |
| `fetch` cached by default | not cached by default |

Generated route types come from `next typegen`, which `pnpm typecheck` runs.
Use them — they type `params` and `searchParams` from the actual route:

```tsx
export default async function Page({ params }: PageProps<"/restaurants/[id]">) {
  const { id } = await params;
}
```

## Two caching models — this app uses the older one

`use cache` / `cacheLife` / `cacheTag` require `cacheComponents: true` in
`next.config.ts`, which is **off** here. So caching goes through `fetch`:

```ts
fetch(url, { next: { revalidate: 300, tags: ["restaurant:123"] } });
```

wrapped by `publicFetch`'s `cache` option — see the `api-layer` skill. Do not
write a bare `"use cache"`; it will not compile.

Turning `cacheComponents` on is a worthwhile future change (it brings Partial
Prerendering by default), but it requires auditing every route for Suspense
boundaries around runtime data. Do it deliberately, not as a side effect.

## Streaming

`fetch` is uncached and blocking by default, so a slow read blocks the whole
route. Wrap it:

```tsx
export default function Page() {
  return (
    <>
      <Header />                                  {/* static, in the HTML immediately */}
      <Suspense fallback={<MenuSkeleton />}>
        <Menu />                                  {/* streams when the backend answers */}
      </Suspense>
    </>
  );
}
```

A layout that awaits `cookies()` or `params` at its top level blocks navigation
and does **not** fall back to a sibling `loading.tsx`. Push the `await` down
into a component inside a `<Suspense>` boundary instead.

## `src/proxy.ts`

One proxy file per project. Here it does one job: rotate an expired access
token before the route is matched, because Next forbids writing cookies during
a render.

- `request.cookies` / `response.cookies`, **not** `next/headers`
- `NextResponse.next({ request: { headers } })` rewrites what the render sees;
  `response.headers` is what the *client* sees — do not confuse them
- Keep it fast. It runs on every matched request.
- The `matcher` excludes `_next/*` and image extensions; widening it multiplies
  backend load for no benefit.

## File conventions in `src/app`

```
src/app/
├── layout.tsx              # root: fonts, QueryProvider
├── page.tsx
├── loading.tsx             # wraps the sibling page in Suspense
├── error.tsx               # "use client", needs { error, reset }
├── not-found.tsx
└── api/**/route.ts         # BFF handlers only — see the api-layer skill
```

`src/actions/` and `src/server/` sit outside `app/` deliberately: only routing
files belong under `app/`.

## Metadata

Static `export const metadata` where possible; `generateMetadata` when it needs
data. Wrap the data function in `React.cache` so the page and the metadata
share one call — `src/server/restaurants.ts` already does.

## Images

`next/image` with `remotePatterns` in `next.config.ts` — currently
`images.unsplash.com` only. Add a host there before using it; there is no
runtime escape hatch.

## Commands

```bash
pnpm dev         # port 3001 — the backend owns 3000
pnpm build
pnpm typecheck   # next typegen && tsc --noEmit
pnpm lint
```

Filenames are case-sensitive on Linux and not on macOS. `pnpm typecheck`
catches a mismatched import casing that a local `pnpm dev` will happily serve
and a production build will not.
