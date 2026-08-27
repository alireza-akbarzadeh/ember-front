import { THEME_STORAGE_KEY } from "@/components/auth/theme-toggle";

/**
 * Applies the visitor's stored theme choice before the first paint.
 *
 * Without this the server renders the default (light), the browser paints it,
 * and a moment later React swaps to dark — the white flash every themed site
 * used to have. The script is deliberately tiny and synchronous so it runs
 * ahead of the body being drawn.
 *
 * Wrapped in try/catch: `localStorage` throws outright in some privacy modes,
 * and an exception here would take the rest of the page's scripts with it.
 * Doing nothing is the correct fallback — the CSS still honours the OS setting.
 *
 * On `dangerouslySetInnerHTML`: the string is a module constant assembled at
 * build time from another constant. No request data, user input, or API
 * response can reach it, and the only value read at runtime is compared
 * against two literals before use. This is the documented Next.js approach to
 * theme flash; an external `<script src>` cannot run early enough.
 */
const THEME_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="dark"||t==="light"){document.currentScript.parentElement.dataset.theme=t}}catch(e){}`;

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="auth-theme">
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      {children}
    </div>
  );
}
