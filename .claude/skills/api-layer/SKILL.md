---
name: api-layer
description: Call the NestJS backend from this Next.js app — the server-only fetch client, cookie session, data-access layer, Server Actions, and BFF Route Handlers. Use when adding a screen that reads backend data, wiring a form or mutation, adding an endpoint to the contract, handling API errors, or deciding where a request belongs.
---

# Talking to the backend

`ember-front` never lets the browser call `ember-backend`. The browser talks to
this app; this app talks to NestJS with a Bearer token pulled from an
`httpOnly` cookie.

```
browser ──▶ Server Component  ──▶ src/server/*  ──┐
        ──▶ Server Action     ──▶ src/actions/* ──┤──▶ lib/api/client ──▶ NestJS
        ──▶ Route Handler     ──▶ src/server/*  ──┘        (adds Bearer)
```

Why this shape and not `fetch(NEXT_PUBLIC_API_URL)` from a component:

- **No token in the bundle.** An XSS can *use* the session; it cannot read a
  refresh token out of `localStorage` and keep it.
- **No CORS.** Same-origin requests only.
- **No client JS for reads.** A Server Component read ships zero bytes of
  fetching code and arrives in the HTML.

## Where a request goes

| Situation | Put it in | Why |
|---|---|---|
| Data the page needs to render | `src/server/*.ts`, called from a Server Component | No client JS, no round trip |
| A form, a button that changes something | `src/actions/*.ts` (`"use server"`) | Progressive enhancement, no endpoint to secure |
| Results that change with no navigation (search-as-you-type, infinite scroll, polling) | `src/app/api/**/route.ts` + a hook in `src/lib/queries/` | The only case that needs a client fetch |

**Never** call one of this app's own Route Handlers from a Server Component.
It adds an HTTP hop inside the render and fails at build time, when nothing is
listening on the port.

## The two fetch functions

From `@/lib/api/client` — both `server-only`, so importing one into a Client
Component is a build error rather than a leak.

```ts
publicFetch<T>(path, { cache: { revalidate, tags } })  // @Public() routes, cacheable
authFetch<T>(path, options)                            // requires a session, never cached
```

Pick by *who the response belongs to*, not by whether an endpoint happens to
tolerate an anonymous caller.

**Check first, because most of this backend is not public.** A global
`JwtAuthGuard` protects everything; `@Public()` opts a route out. Today only
`/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout` and the health
probes are public. The entire catalogue — `GET /restaurants`,
`/restaurants/:id`, `/restaurants/:id/menu` — answers **401** without a
session. Confirm before assuming:

```bash
grep -rn "@Public()" ../ember-backend/src/modules
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/restaurants
```

## Caching

`React.cache` wraps every by-id read. It is scoped to one request, so a page
and its `generateMetadata` asking for the same restaurant cost one call.

The **cross-request** cache is a different matter, and today nothing uses it:

```ts
publicFetch<T>(path, { cache: { revalidate: 300, tags: ["restaurant:1"] } })
```

`authFetch` does not accept a `cache` option — not an oversight. A response
fetched with a user's Bearer token must never land in a cache shared by every
user; making it impossible to express beats remembering not to. Since the
catalogue is authenticated, `src/server/restaurants.ts` is `React.cache` only.

If the backend later marks the catalogue `@Public()`, switch those reads to
`publicFetch` with `revalidate` and tags, and invalidate on mutation:

```ts
revalidateTag("restaurant:123", "max"); // the second argument is required in Next 16
```

For user-scoped data there is nothing tagged to invalidate — call `refresh()`
from `next/cache` to re-render the route instead.

## Server Actions

Every action returns `ActionResult<T>` and **never throws for an expected
failure** — React replaces a thrown error in production with an opaque digest,
which discards exactly the field detail a form needs.

```ts
"use server";

export async function addToCart(menuItemId: string, quantity = 1): Promise<ActionResult<Cart>> {
  const parsed = schema.safeParse({ menuItemId, quantity });
  if (!parsed.success) return { ok: false, kind: "validation", message: /* … */ };

  try {
    const cart = await authFetch<Cart>("/cart/items", { method: "POST", body: parsed.data });
    refresh();
    return actionOk(cart);
  } catch (error) {
    return actionError(error, FIELDS);   // maps class-validator messages onto inputs
  }
}
```

Rules:

1. **Validate inside the action.** Actions are reachable by direct POST, not
   only through your form. The zod schemas mirror the backend DTOs so the user
   gets instant feedback; the backend still validates and its answer wins.
2. **Send only what the server cannot derive.** Checkout sends a delivery
   address — never items, quantities or totals. The backend reads those from
   the stored cart and the live menu, which is what stops a client smuggling in
   a cheaper basket.
3. **`redirect()` goes outside the `try`.** It signals by throwing; catching it
   turns a success into a generic failure.
4. **`?next=` is validated** (`safeNext` in `src/actions/auth.ts`) — anything
   not starting with a single `/` becomes `/`, or the parameter is an open
   redirect.

## Errors

`lib/api/errors.ts` maps the backend's `AllExceptionsFilter` envelope
(`{ statusCode, message, error, timestamp, path }`) onto an `ApiErrorKind`:
`validation | unauthorized | forbidden | not_found | conflict | rate_limited |
server | network`.

- `userMessage(error)` — safe copy. 5xx and network failures are replaced;
  everything under 500 uses the backend's deliberate message.
- `actionError(error, fields)` — attaches `class-validator` messages to inputs
  by matching the leading property name (`"password must be longer than…"`).

## Sessions

`lib/auth/session.ts` owns two `httpOnly` cookies, `ember_at` and `ember_rt`.

The rotation happens in **`src/proxy.ts`**, before the route is matched — Next
forbids writing cookies during a render, so a Server Component that hits a 401
has nowhere to put a new token pair. Do not add 401-retry logic to the data
layer; that is the problem the proxy already solves.

The redirect in `proxy.ts` is an *optimistic* cookie-presence check. Reaching a
page is never proof of access — the backend authorises every call.

## Adding an endpoint to the contract

1. Add the response type to `src/lib/api/types.ts`, mirroring the backend DTO.
   **Type every `Date` as `string`** — JSON has no date type, and `Date` here
   compiles then explodes on `.getTime()`.
2. Check whether the route carries `@Public()`, and pick the fetch function
   from that rather than from what the response looks like.
3. Add a function to the matching `src/server/*.ts`.
4. Only add a Route Handler if a *client* component needs it.

The backend publishes OpenAPI at `/docs-json` (`SWAGGER_ENABLED=true` mounts
the UI at `/docs`) — check the DTO there rather than guessing field names.

## Environment

Variables are prefixed `EMBER_` because a bare `API_TIMEOUT_MS` collides with
whatever is already exported in a shell or CI image. `src/lib/env.ts` validates
them at module load and reads keys individually, since bundlers do not
guarantee `process.env` is enumerable.

Nothing is `NEXT_PUBLIC_`. If you find yourself adding a `NEXT_PUBLIC_API_URL`,
the request is in the wrong layer.
