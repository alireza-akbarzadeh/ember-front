export const THEME_STORAGE_KEY = "ember-theme";

/**
 * Applies the visitor's stored theme choice before the first paint.
 *
 * Without this the server renders the default (light), the browser paints it,
 * and a moment later the choice is applied — the flash of the wrong theme
 * every themed site used to have. The script is deliberately tiny and
 * synchronous so it runs ahead of the body being drawn; an external
 * `<script src>` cannot arrive early enough.
 *
 * **Render this from the root layout only.** React never executes a `<script>`
 * it renders on the client, so the same tag inside a nested layout works on a
 * hard load and quietly does nothing after a client-side navigation. The root
 * layout is written into the document once and never re-mounts, which is the
 * property this depends on.
 *
 * The attribute lands on `<html>` rather than a wrapper for the same reason:
 * one element that outlives every navigation.
 *
 * Wrapped in try/catch — `localStorage` throws outright in some privacy modes,
 * and an exception here would take the rest of the page's scripts with it.
 * Doing nothing is the right fallback: the CSS still honours the OS setting.
 *
 * On `dangerouslySetInnerHTML`: the string is a module constant assembled at
 * build time from another constant. No request data, user input, or API
 * response can reach it, and the one value read at runtime is compared against
 * two literals before it is used.
 */
const THEME_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="dark"||t==="light"){document.documentElement.dataset.theme=t}}catch(e){}`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />;
}

/**
 * The canvas the auth screens and the signed-in app sit on.
 *
 * This no longer carries the colour tokens — those live on `:root` and apply
 * to every page, marketing included, so one toggle drives the whole site. What
 * is left is the canvas treatment: a tint one step away from the page, which
 * the cards inside then lift off. The class also gives `globals.css` something
 * to hang the overscroll rule on.
 *
 * Which way the theme resolves is decided by `data-theme` on `<html>`; see
 * `globals.css`.
 */
export function ThemeSurface({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={className ? `theme-surface ${className}` : "theme-surface"}>{children}</div>;
}
