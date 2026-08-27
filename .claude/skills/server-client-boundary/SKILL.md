---
name: server-client-boundary
description: Decide where "use client" goes in this Next.js app and keep the JS bundle small — pushing interactivity to leaves, passing Server Components as children, choosing between Server Actions and TanStack Query. Use when adding a component, reaching for useState/useEffect, seeing a bundle grow, or reviewing a PR that adds "use client".
---

# Server and Client Components

Server Components are the default. `"use client"` is not "this component is
interactive" — it is **"everything this file imports ships to the browser."**

## The rule

Put `"use client"` on the smallest component that actually needs a browser API,
and pass server-rendered content into it as `children`.

A `"use client"` file makes every module in its import graph part of the client
bundle. One directive on a page pulls the whole page down with it.

## Lifting the directive down

Wrong — the directive is at the top, so the dish list, its data and its
formatting all ship to the browser:

```tsx
"use client";                                   // ← everything below is now client code

export function Menu({ dishes }: { dishes: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(!open)}>Filter</button>
      {dishes.map((dish) => <DishCard key={dish.id} dish={dish} />)}
    </>
  );
}
```

Right — only the button is client code:

```tsx
// menu.tsx — Server Component
export async function Menu({ restaurantId }: { restaurantId: string }) {
  const { categories } = await getRestaurantMenu(restaurantId);
  return (
    <FilterShell>                                {/* client, tiny */}
      {categories.map((c) => <Section key={c.id} category={c} />)}  {/* stays on the server */}
    </FilterShell>
  );
}
```

```tsx
// filter-shell.tsx
"use client";
export function FilterShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <>{/* toggle */}{open && children}</>;
}
```

`children` passed from a Server Component into a Client Component is rendered
on the server and handed over as an already-rendered payload. The Client
Component never imports it, so it never bundles it. **This is the single most
useful pattern in the app** — reach for it before splitting a component.

## What actually needs `"use client"`

- `useState`, `useReducer`, `useEffect`, `useRef` on a DOM node
- Event handlers: `onClick`, `onChange`, `onSubmit`
- Browser APIs: `window`, `localStorage`, `IntersectionObserver`, geolocation
- Animation libraries driven by React state (`motion`)
- Context providers, and the hooks that read them
- TanStack Query hooks

## What does *not*

- Reading data — do it in a Server Component with `src/server/*`
- Submitting a form — a Server Action works with no JavaScript at all
- Formatting, sorting, mapping over a list
- Being deep in the tree, or being reused

## Reads: server first

```tsx
// no client JS, no loading state, no waterfall
export default async function Page({ params }: PageProps<"/restaurants/[id]">) {
  const { id } = await params;
  const menu = await getRestaurantMenu(id);
  return <Menu menu={menu} />;
}
```

Use TanStack Query (`src/lib/queries/`) **only** when results change without a
navigation: search-as-you-type, infinite scroll, polling a live order. Even
then, server-render the first page and pass it as `initialData` — the user sees
content in the HTML and the hook supplies only the changes.

## Mutations: actions first

A `<form action={serverAction}>` submits before hydration and works with
JavaScript disabled. `useActionState` gives the pending flag; `useOptimistic`
gives instant feedback. None of that needs a mutation library.

Reach for a TanStack mutation only when the same change must update several
cached client queries at once.

## Keeping the bundle small

- **Never import `@/lib/api/*` (except `browser.ts`) from a Client Component.**
  Those modules are `server-only`, so it fails the build — that guard is
  deliberate, not an obstacle to work around.
- Import icons and primitives by name; `optimizePackageImports` in
  `next.config.ts` rewrites the barrel for `radix-ui`, `motion` and
  `lucide-react`.
- No HTTP client library. Native `fetch` is patched by Next.js for
  deduplication and the data cache; `axios` opts out of both and costs ~10 KB.
- A context provider is a client boundary. `QueryProvider` wraps
  `{children}` — content inside it still renders on the server. Keep it that
  way; do not move logic into the provider file.

## Reviewing a diff

Ask, in order:

1. Does this file need a browser API? If not, delete the directive.
2. If it does — is the directive on the smallest possible component?
3. Could the static part come in as `children` instead of being imported?
4. Is it fetching in a `useEffect`? That is a Server Component read.

## Current state of this repo

Client components today: `providers/query-provider.tsx`, `components/ui/sheet.tsx`,
and the landing pieces under `components/landing/` that drive scroll and
reveal animations. The landing basket (`components/landing/basket/context.tsx`)
holds an in-memory demo basket in React state — when it is wired to the real
backend it should move to `src/actions/cart.ts` and `src/server/cart.ts`, which
already exist, and keep only the sheet's open/closed state on the client.
