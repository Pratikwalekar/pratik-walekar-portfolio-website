import { FONT_OPTIONS, FontStyle, resolveFontOption } from "@/lib/site-config";

const ACTIVE_LINK_ID = "portfolio-active-font-css";
const PREVIEW_LINK_ID = "portfolio-preview-fonts-css";

/**
 * Dynamically injects a Google Fonts stylesheet only when a non-system custom font is chosen.
 * When "system" (or unset) is active, removes any custom stylesheet so the PC OS font is used cleanly.
 */
export function loadPortfolioFont(fontStyle?: FontStyle | string) {
  if (typeof document === "undefined") return;
  const resolved = resolveFontOption(fontStyle);
  const existing = document.getElementById(ACTIVE_LINK_ID) as HTMLLinkElement | null;

  if (!resolved.googleFamily) {
    if (existing) existing.remove();
    return;
  }

  const href = `https://fonts.googleapis.com/css2?family=${resolved.googleFamily}&display=swap`;
  if (existing) {
    if (existing.href !== href) existing.href = href;
    return;
  }

  const link = document.createElement("link");
  link.id = ACTIVE_LINK_ID;
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

/**
 * Loads all selectable fonts once in the CMS Settings preview grid so every option shows its true typeface.
 */
export function loadAllPreviewFonts() {
  if (typeof document === "undefined") return;
  if (document.getElementById(PREVIEW_LINK_ID)) return;

  const families = FONT_OPTIONS.map((f) => f.googleFamily).filter(Boolean) as string[];
  if (families.length === 0) return;

  const query = families.map((f) => `family=${f}`).join("&");
  const link = document.createElement("link");
  link.id = PREVIEW_LINK_ID;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?${query}&display=swap`;
  document.head.appendChild(link);
}
