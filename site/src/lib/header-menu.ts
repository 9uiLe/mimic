export const NAV_TOGGLE_SELECTOR = "[data-nav-toggle]";
export const PRIMARY_NAV_ID = "primary-nav";
export const MOBILE_HEADER_QUERY = "(max-width: 640px)";

export function bindHeaderMenu(
  root: Document = document,
  media: MediaQueryList | null = safeMobileMedia(),
): void {
  const header = root.querySelector(".site-header");
  const toggle = root.querySelector(NAV_TOGGLE_SELECTOR);
  const nav = root.getElementById(PRIMARY_NAV_ID);
  if (!(header instanceof HTMLElement) || !(toggle instanceof HTMLElement) || !nav) return;
  if (toggle.dataset.navBound === "true") return;
  toggle.dataset.navBound = "true";

  const setOpen = (open: boolean) => {
    header.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
  };

  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

  const syncForViewport = () => {
    if (!media?.matches) setOpen(false);
  };

  toggle.addEventListener("click", () => {
    setOpen(!isOpen());
  });

  root.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!isOpen()) return;
    setOpen(false);
    toggle.focus();
  });

  nav.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (!target.closest("a")) return;
    if (!media?.matches) return;
    setOpen(false);
  });

  media?.addEventListener("change", syncForViewport);
  setOpen(false);
  syncForViewport();
}

function safeMobileMedia(): MediaQueryList | null {
  try {
    return window.matchMedia(MOBILE_HEADER_QUERY);
  } catch {
    return null;
  }
}
