export function collectOverflowAndDemoFrame(): { overflow: number; demoIssues: string[] } {
  const INSET_MIN_PX = 8;
  const TOTAL_INSET_MIN_PX = 16;
  const GAP_MIN_PX = 8;
  const TOLERANCE = 0.5;

  const parsePx = (value: string) => {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const describe = (el: Element) => {
    const demoId = el.getAttribute("data-demo-id");
    const id = demoId ? `[data-demo-id="${demoId}"]` : "";
    const cls = el.classList.length ? `.${Array.from(el.classList).slice(0, 2).join(".")}` : "";
    return `${el.tagName.toLowerCase()}${id}${cls}`;
  };

  const isVisible = (el: Element) => {
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 || rect.height > 0;
  };

  const visibleBlockChildren = (parent: Element) =>
    Array.from(parent.children).filter((child) => {
      if (!isVisible(child)) return false;
      const style = getComputedStyle(child);
      if (style.position === "absolute" || style.position === "fixed") return false;
      if (style.display === "inline" || style.display === "contents") return false;
      return true;
    });

  const found: string[] = [];

  for (const demo of Array.from(document.querySelectorAll("[data-demo-id]"))) {
    if (!isVisible(demo)) continue;
    const preview = demo.querySelector(
      "[data-preview-frame], .preview-frame, .preview-card, .plan-card, .phone-frame, .activity-list, .a11y-panel, .uxwriting-panel, .dark-elevation-stage, .chart-preview, .search-preview, .kb-focus-stage, .kb-undo-stage, .gov-stage, .card-demo-stage, .optical-align-stage, .nested-radius-stage, .layered-shadow-stage, .icon-nav-stage, .imagery-media-stage, .ia-ooui-stage, .btn-save-stage, .field-demo-panel, .sel-demo-panel, .phone-map",
    );
    const frame = preview ?? demo;
    const demoStyle = getComputedStyle(demo);
    const frameStyle = getComputedStyle(frame);
    const frameRect = frame.getBoundingClientRect();
    const innerBox = {
      left: frameRect.left + parsePx(frameStyle.borderLeftWidth),
      right: frameRect.right - parsePx(frameStyle.borderRightWidth),
      top: frameRect.top + parsePx(frameStyle.borderTopWidth),
      bottom: frameRect.bottom - parsePx(frameStyle.borderBottomWidth),
    };

    if (demo.closest("article.demo")) {
      found.push(`${describe(demo)} still sits inside article.demo`);
    }

    if (preview) {
      const pad = parsePx(frameStyle.paddingTop);
      if (Math.abs(pad - 20) > TOLERANCE) {
        found.push(`${describe(demo)} preview frame padding is ${pad}px (need 20px)`);
      }
    }

    const totalInset = Math.min(
      parsePx(frameStyle.paddingTop) + (frame === demo ? 0 : parsePx(demoStyle.paddingTop)),
      parsePx(frameStyle.paddingRight) + (frame === demo ? 0 : parsePx(demoStyle.paddingRight)),
      parsePx(frameStyle.paddingBottom) + (frame === demo ? 0 : parsePx(demoStyle.paddingBottom)),
      parsePx(frameStyle.paddingLeft) + (frame === demo ? 0 : parsePx(demoStyle.paddingLeft)),
    );

    const children = visibleBlockChildren(frame);
    const flowChildren = visibleBlockChildren(demo);
    for (const child of children) {
      const rect = child.getBoundingClientRect();
      const distance = Math.min(
        rect.left - innerBox.left,
        innerBox.right - rect.right,
        rect.top - innerBox.top,
        innerBox.bottom - rect.bottom,
      );
      const geometricOk = distance + TOLERANCE >= INSET_MIN_PX;
      const insetOk = totalInset + TOLERANCE >= TOTAL_INSET_MIN_PX;
      if (!geometricOk && !insetOk) {
        found.push(
          `${describe(demo)} child ${describe(child)} is ${distance.toFixed(2)}px from the outer demo border (need >= ${INSET_MIN_PX}px or total inset >= ${TOTAL_INSET_MIN_PX}px)`,
        );
      }
    }

    for (let index = 0; index < flowChildren.length - 1; index += 1) {
      const current = flowChildren[index];
      const next = flowChildren[index + 1];
      if (!current || !next) continue;
      const a = current.getBoundingClientRect();
      const b = next.getBoundingClientRect();
      const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (overlapX > 1 && overlapY > 1) {
        found.push(`${describe(demo)} children ${describe(current)} and ${describe(next)} overlap`);
        continue;
      }
      let gap: number | null = null;
      if (overlapY > 1 && b.left >= a.right - TOLERANCE) {
        gap = b.left - a.right;
      } else if (overlapX > 1 && b.top >= a.bottom - TOLERANCE) {
        gap = b.top - a.bottom;
      }
      if (gap === null) continue;
      if (gap + TOLERANCE < GAP_MIN_PX) {
        found.push(
          `${describe(demo)} sibling gap ${gap.toFixed(2)}px between ${describe(current)} and ${describe(next)} is < ${GAP_MIN_PX}px`,
        );
      }
    }
  }

  return {
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    demoIssues: found,
  };
}
