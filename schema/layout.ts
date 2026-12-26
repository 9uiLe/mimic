import {
  ARCHETYPE_SLOTS,
  type Archetype,
  type CrapIssue,
  couplingPx,
  type LayoutNode,
  SALIENCE_RANK,
  type SalienceTier,
} from "./crap";

export function validateArchetypeSlots(
  archetype: Archetype,
  slots: readonly string[],
): CrapIssue[] {
  const expected = ARCHETYPE_SLOTS[archetype];
  const issues: CrapIssue[] = [];
  const allowed = new Set(expected);

  for (const slot of slots) {
    if (!allowed.has(slot)) {
      issues.push({
        code: "crap.repetition.slot",
        message: `${archetype} does not allow slot "${slot}"`,
      });
    }
  }

  const filtered = slots.filter((slot) => allowed.has(slot));
  let cursor = 0;
  for (const slot of filtered) {
    const index = expected.indexOf(slot);
    if (index < cursor) {
      issues.push({
        code: "crap.repetition.order",
        message: `${archetype} slots must follow ${expected.join(" → ")}; got ${slots.join(" → ")}`,
      });
      break;
    }
    cursor = index + 1;
  }

  return issues;
}

export function validateLayoutTree(node: LayoutNode, path = "root"): CrapIssue[] {
  const issues: CrapIssue[] = [];
  const children = node.children ?? [];

  if (node.archetype) {
    const slots = children
      .map((child) => child.slot)
      .filter((slot): slot is string => Boolean(slot));
    issues.push(...validateArchetypeSlots(node.archetype, slots));
  }

  if (node.coupling) {
    for (const child of children) {
      if (!child.coupling) continue;
      const inner = couplingPx(child.coupling);
      const outer = couplingPx(node.coupling);
      if (inner >= outer) {
        issues.push({
          code: "crap.proximity.nesting",
          message: `${path}: inner ${child.coupling} (${inner}px) must be strictly smaller than outer ${node.coupling} (${outer}px)`,
        });
      }
    }
  }

  issues.push(...countFocal(node, path));

  const siblingArchetypes = new Map<Archetype, string[][]>();
  for (const child of children) {
    if (!child.archetype) continue;
    const slots = (child.children ?? [])
      .map((entry) => entry.slot)
      .filter((slot): slot is string => Boolean(slot));
    const list = siblingArchetypes.get(child.archetype) ?? [];
    list.push(slots);
    siblingArchetypes.set(child.archetype, list);
  }
  for (const [archetype, orders] of siblingArchetypes) {
    const first = orders[0]?.join("|") ?? "";
    for (const order of orders.slice(1)) {
      if (order.join("|") !== first) {
        issues.push({
          code: "crap.repetition.siblings",
          message: `${path}: sibling ${archetype} instances must share slot order`,
        });
      }
    }
  }

  for (const [index, child] of children.entries()) {
    issues.push(...validateLayoutTree(child, `${path}.${child.id ?? child.archetype ?? index}`));
  }

  return issues;
}

function countFocal(node: LayoutNode, path: string): CrapIssue[] {
  const issues: CrapIssue[] = [];
  if (node.crapScreen || node.crapScope || node.coupling === "section") {
    const focals = collectFocal(node, true);
    if (focals > 1) {
      issues.push({
        code: "crap.contrast.focal",
        message: `${path}: at most 1 focal element is allowed per screen/section (found ${focals})`,
      });
    }
  }
  return issues;
}

function collectFocal(node: LayoutNode, isRoot: boolean): number {
  if (!isRoot && (node.crapScope || node.crapScreen)) return 0;
  let count = node.salience === "focal" ? 1 : 0;
  for (const child of node.children ?? []) {
    count += collectFocal(child, false);
  }
  return count;
}

export function salienceDominates(higher: SalienceTier, lower: SalienceTier): boolean {
  return SALIENCE_RANK[higher] > SALIENCE_RANK[lower];
}

export function salienceAtLeast(higher: SalienceTier, lower: SalienceTier): boolean {
  return SALIENCE_RANK[higher] >= SALIENCE_RANK[lower];
}
