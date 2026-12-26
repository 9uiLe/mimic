export function bindReferenceFilter(root: ParentNode = document): void {
  const groups = Array.from(root.querySelectorAll<HTMLDetailsElement>("[data-ref-group]"));
  if (!groups.length) return;

  const search = root.querySelector<HTMLInputElement>("[data-ref-search]");
  const expandBtn = root.querySelector<HTMLButtonElement>("[data-ref-expand]");
  const collapseBtn = root.querySelector<HTMLButtonElement>("[data-ref-collapse]");
  const countEl = root.querySelector<HTMLElement>("[data-ref-count]");
  const emptyEl = root.querySelector<HTMLElement>("[data-ref-empty]");
  const jumpLinks = Array.from(root.querySelectorAll<HTMLAnchorElement>("[data-ref-jump]"));
  const roleButtons = Array.from(
    root.querySelectorAll<HTMLButtonElement>("[data-ref-role-filter]"),
  );

  const items = groups.flatMap((group) =>
    Array.from(group.querySelectorAll<HTMLElement>("[data-ref-item]")).map((el) => ({
      group,
      el,
      role: el.dataset.refRole ?? "",
      haystack: (el.textContent ?? "").toLowerCase(),
    })),
  );
  const total = items.length;
  const unit = countEl?.dataset.refUnit ?? "件";
  let activeRole = "all";

  const openGroupForHash = () => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    const target = document.getElementById(hash);
    if (!target) return;
    const parentGroup = target.closest<HTMLDetailsElement>("[data-ref-group]");
    if (parentGroup) parentGroup.open = true;
  };

  openGroupForHash();
  window.addEventListener("hashchange", openGroupForHash);

  for (const link of jumpLinks) {
    link.addEventListener("click", () => {
      const targetId = link.dataset.refJump;
      if (!targetId) return;
      const target = document.getElementById(targetId);
      if (target instanceof HTMLDetailsElement) target.open = true;
    });
  }

  expandBtn?.addEventListener("click", () => {
    for (const group of groups) {
      if (!group.hidden) group.open = true;
    }
  });

  collapseBtn?.addEventListener("click", () => {
    for (const group of groups) group.open = false;
  });

  const applyFilter = () => {
    const query = (search?.value ?? "").trim().toLowerCase();
    const tokens = query ? query.split(/\s+/) : [];
    const filtering = tokens.length > 0 || activeRole !== "all";
    let visibleCount = 0;

    for (const group of groups) {
      let groupMatches = 0;
      for (const item of items) {
        if (item.group !== group) continue;
        const roleMatch = activeRole === "all" || item.role === activeRole;
        const textMatch = tokens.every((token) => item.haystack.includes(token));
        const matched = roleMatch && textMatch;
        item.el.hidden = !matched;
        if (matched) {
          groupMatches += 1;
          visibleCount += 1;
        }
      }
      if (!filtering) {
        group.hidden = false;
        group.open = group === groups[0];
      } else {
        group.hidden = groupMatches === 0;
        if (groupMatches > 0) group.open = true;
      }
    }

    if (countEl) {
      countEl.textContent = filtering ? `${visibleCount} / ${total}${unit}` : `${total}${unit}`;
    }
    if (emptyEl) {
      emptyEl.hidden = visibleCount > 0;
    }
  };

  search?.addEventListener("input", applyFilter);

  for (const btn of roleButtons) {
    btn.addEventListener("click", () => {
      activeRole = btn.dataset.refRoleFilter ?? "all";
      for (const b of roleButtons) {
        b.setAttribute("aria-pressed", String(b === btn));
      }
      applyFilter();
    });
  }
}
