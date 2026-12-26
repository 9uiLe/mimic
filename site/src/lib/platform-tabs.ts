export function bindPlatformTabs(root: ParentNode = document): void {
  const containers = Array.from(root.querySelectorAll<HTMLElement>("[data-static-tabs]"));
  for (const container of containers) {
    const tabs = Array.from(container.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const panels = Array.from(container.querySelectorAll<HTMLElement>('[role="tabpanel"]'));
    if (!tabs.length || !panels.length) continue;

    const activate = (index: number, shouldFocus: boolean) => {
      const targetTab = tabs[index];
      if (!targetTab) return;
      const targetId = targetTab.getAttribute("aria-controls");
      for (const [i, tab] of tabs.entries()) {
        const selected = i === index;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
      }
      for (const panel of panels) {
        panel.hidden = panel.id !== targetId;
      }
      if (shouldFocus) targetTab.focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(index, false));
      tab.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          activate((index + 1) % tabs.length, true);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          activate((index - 1 + tabs.length) % tabs.length, true);
        } else if (event.key === "Home") {
          event.preventDefault();
          activate(0, true);
        } else if (event.key === "End") {
          event.preventDefault();
          activate(tabs.length - 1, true);
        }
      });
    });

    container.dataset.platformTabs = "ready";
  }
}
