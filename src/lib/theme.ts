// Theme state model (three modes). The user picks one of:
//   "light" | "dark"  explicit, fixed
//   "auto"            default; resolves by the device clock and OS setting
//
// Two things are tracked on <html>:
//   data-theme       the RESOLVED theme ("light" | "dark"), drives all CSS
//   data-theme-mode  the chosen MODE ("light" | "dark" | "auto"), drives the
//                    toggle's icon and its knowledge of what to cycle to
//
// Auto resolution (see resolveMode) is intentionally monotonic toward dark:
// an explicit OS dark preference always wins, otherwise the clock decides
// (dark 18:00–06:00). So the site only ever gets darker at night, never
// brighter against someone's OS dark setting.
//
// IMPORTANT: the no-flash inline script in src/app/layout.tsx duplicates
// readMode + resolveMode so the theme is applied before first paint. Keep the
// two in sync; there is no way to share a module into that inline string.

export type ThemeMode = "light" | "dark" | "auto";

export const THEME_KEY = "theme";

/** Browser-chrome colour per resolved theme (the --paper token of each). */
export const THEME_COLOR = { light: "#fbfaf7", dark: "#131210" } as const;
export const THEME_EVENT = "themechange";

/** Night is 18:00–05:59 on the visitor's own device clock (their timezone). */
function isNight(date = new Date()): boolean {
  const h = date.getHours();
  return h < 6 || h >= 18;
}

function prefersDark(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

/** The stored mode, or "auto" when nothing is saved (the default). */
export function readMode(): ThemeMode {
  try {
    const m = localStorage.getItem(THEME_KEY);
    if (m === "light" || m === "dark" || m === "auto") return m;
  } catch {
    // storage unavailable: fall through to the default
  }
  return "auto";
}

/** The mode currently reflected on <html>, for cheap useSyncExternalStore reads. */
export function readModeAttr(): ThemeMode {
  const m = document.documentElement.getAttribute("data-theme-mode");
  if (m === "light" || m === "dark" || m === "auto") return m;
  return "auto";
}

/** Resolve a mode to the concrete theme that CSS consumes. */
export function resolveMode(mode: ThemeMode): "light" | "dark" {
  if (mode === "light" || mode === "dark") return mode;
  return prefersDark() || isNight() ? "dark" : "light";
}

/**
 * Point every theme-color meta at the resolved theme. The metas are keyed to
 * prefers-color-scheme (right with JS off), but the site's theme can differ
 * from the OS (auto goes dark at night; the toggle overrides), and Chrome on
 * Android then painted a light address bar over a dark page or the reverse.
 */
export function syncThemeColor(resolved: "light" | "dark"): void {
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute("content", THEME_COLOR[resolved]));
}

/** Reflect a mode onto <html> (both attributes). Does not persist. */
export function applyMode(mode: ThemeMode): void {
  const d = document.documentElement;
  const resolved = resolveMode(mode);
  d.setAttribute("data-theme", resolved);
  d.setAttribute("data-theme-mode", mode);
  syncThemeColor(resolved);
}

/** Persist a mode, apply it, and notify listeners (toggle, other components). */
export function setThemeMode(mode: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch {
    // storage unavailable: the mode still applies for this session
  }
  applyMode(mode);
  window.dispatchEvent(new Event(THEME_EVENT));
}
