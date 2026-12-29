import { useEffect, useRef, useState } from "react";

type Version = "before" | "after";

const STAGE_W = 340;
const STAGE_H = 248;
const MOVE = { x: 10, y: 78, w: 128, h: 42 };
const PARENT = { x: 10, y: 32, w: 128, h: 188 };
const SUB = { x: 176, y: 70, w: 152, h: 132 };
const SUB_TOP = { x: SUB.x, y: SUB.y };
const SUB_BOTTOM = { x: SUB.x, y: SUB.y + SUB.h };

type Pt = { x: number; y: number };

function cross(a: Pt, b: Pt, p: Pt): number {
  return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
}

function inTriangle(p: Pt, a: Pt, b: Pt, c: Pt): boolean {
  const d1 = cross(a, b, p);
  const d2 = cross(b, c, p);
  const d3 = cross(c, a, p);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

function inside(p: Pt, r: { x: number; y: number; w: number; h: number }): boolean {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

const REPLAY_PATH: Pt[] = [
  { x: 108, y: 98 },
  { x: 150, y: 118 },
  { x: 188, y: 142 },
  { x: 214, y: 168 },
  { x: 236, y: 184 },
];
const REPLAY_MS = 1400;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function SafeTriangleDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [showTri, setShowTri] = useState(true);
  const [open, setOpen] = useState(false);
  const [apex, setApex] = useState<Pt | null>(null);
  const [cursor, setCursor] = useState<Pt | null>(null);
  const [note, setNote] = useState(
    "「移動」にポインタを乗せるか、指でなぞるとサブメニューが開きます。そのあと右下のサブメニューへ斜めに動かしてください。",
  );
  const [kept, setKept] = useState(0);
  const [closed, setClosed] = useState(0);
  const apexRef = useRef<Pt | null>(null);
  const playRef = useRef<number | null>(null);
  const openRef = useRef(false);
  const versionRef = useRef<Version>("after");
  const before = version === "before";
  versionRef.current = version;

  const setOpenBoth = (next: boolean) => {
    openRef.current = next;
    setOpen(next);
  };

  useEffect(() => {
    return () => {
      if (playRef.current !== null) window.cancelAnimationFrame(playRef.current);
    };
  }, []);

  const localFromEvent = (event: { clientX: number; clientY: number }, el: HTMLDivElement): Pt => {
    const r = el.getBoundingClientRect();
    return {
      x: ((event.clientX - r.left) / r.width) * STAGE_W,
      y: ((event.clientY - r.top) / r.height) * STAGE_H,
    };
  };

  const applyPoint = (p: Pt, fromReplay: boolean) => {
    setCursor(p);
    const overMove = inside(p, MOVE);
    const overSub = inside(p, SUB);
    const overParent = inside(p, PARENT);
    const overSibling = overParent && !overMove;

    if (overMove) {
      apexRef.current = p;
      setApex(p);
      if (!openRef.current) {
        setOpenBoth(true);
        setNote("サブメニューが開きました。ここから右下へ斜めに動かします。");
      }
      return;
    }

    if (!openRef.current) return;

    if (overSub) {
      setNote(fromReplay ? "サブメニューに届きました。" : "サブメニューの中です。項目を選べます。");
      if (fromReplay) setKept((n) => n + 1);
      return;
    }

    const tri = apexRef.current;
    const safe = tri !== null && inTriangle(p, tri, SUB_TOP, SUB_BOTTOM);

    if (versionRef.current === "after" && safe) {
      setNote("三角形の中を移動中です。サブメニューは閉じません。");
      return;
    }

    setOpenBoth(false);
    setClosed((n) => n + 1);
    setNote(
      overSibling
        ? "隣の項目に触れたので、サブメニューが閉じました。"
        : versionRef.current === "before"
          ? "「移動」から外れた瞬間に、サブメニューが閉じました。"
          : "三角形の外に出たので、サブメニューを閉じました。",
    );
  };

  const onPointer = (event: {
    clientX: number;
    clientY: number;
    currentTarget: HTMLDivElement;
  }) => {
    applyPoint(localFromEvent(event, event.currentTarget), false);
  };

  const onLeave = () => {
    setCursor(null);
    if (!openRef.current) return;
    setOpenBoth(false);
    setNote("ステージの外に出たので、サブメニューを閉じました。");
  };

  const replay = () => {
    if (playRef.current !== null) window.cancelAnimationFrame(playRef.current);
    const start = REPLAY_PATH[0];
    if (!start) return;
    apexRef.current = start;
    setApex(start);
    setOpenBoth(true);
    setNote("斜め移動を再生しています。");
    if (prefersReducedMotion()) {
      const end = REPLAY_PATH[REPLAY_PATH.length - 1];
      if (end) applyPoint(end, true);
      setNote("斜め移動の再生が終わりました。Before と After を切り替えて比べてください。");
      return;
    }
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / REPLAY_MS);
      const seg = t * (REPLAY_PATH.length - 1);
      const i = Math.min(REPLAY_PATH.length - 2, Math.floor(seg));
      const f = seg - i;
      const a = REPLAY_PATH[i];
      const b = REPLAY_PATH[i + 1];
      if (!a || !b) return;
      applyPoint({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }, true);
      if (t < 1) {
        playRef.current = window.requestAnimationFrame(step);
      } else {
        playRef.current = null;
        setNote("斜め移動の再生が終わりました。Before と After を切り替えて比べてください。");
      }
    };
    playRef.current = window.requestAnimationFrame(step);
  };

  const triPoints =
    apex === null
      ? ""
      : `${apex.x},${apex.y} ${SUB_TOP.x},${SUB_TOP.y} ${SUB_BOTTOM.x},${SUB_BOTTOM.y}`;

  return (
    <div
      className="demo"
      data-demo-id="safe-triangle"
      data-demo-state={version}
      data-theme="69-popover-menu-micro-craft"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="表示バージョン"
      >
        <button
          type="button"
          role="tab"
          aria-selected={before}
          onClick={() => {
            setVersion("before");
            setOpenBoth(false);
            setNote("Before です。「移動」から斜めに出ると、すぐ閉じます。");
          }}
        >
          Before（すぐ閉じる）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            setVersion("after");
            setOpenBoth(false);
            setNote("After です。三角形の中なら、斜めでも閉じません。");
          }}
        >
          After（Safe Triangle）
        </button>
      </div>
      <div
        className="preview-frame pmc-safe-stage"
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={onLeave}
      >
        <div className="pmc-parent-menu" aria-hidden={open ? undefined : true}>
          <div className="pmc-menu-row" data-salience="supporting">
            共有
          </div>
          <div
            className="pmc-menu-row"
            data-salience="supporting"
            data-active={open ? "true" : "false"}
          >
            <span>移動</span>
            <span aria-hidden="true">›</span>
          </div>
          <div className="pmc-menu-row" data-salience="supporting">
            書き出し
          </div>
          <div className="pmc-menu-row" data-salience="supporting">
            複製
          </div>
        </div>
        {open ? (
          <div className="pmc-sub-menu">
            <div className="pmc-menu-row" data-salience="supporting">
              フォルダへ
            </div>
            <div className="pmc-menu-row" data-salience="supporting">
              プロジェクトへ
            </div>
            <div className="pmc-menu-row" data-salience="supporting">
              アーカイブ
            </div>
          </div>
        ) : null}
        <svg className="pmc-safe-overlay" viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} aria-hidden="true">
          {!before && showTri && open && apex !== null ? (
            <polygon className="pmc-triangle" points={triPoints} />
          ) : null}
          {cursor !== null ? (
            <circle className="pmc-cursor-dot" cx={cursor.x} cy={cursor.y} r={5} />
          ) : null}
        </svg>
      </div>
      <div data-layout="row" data-coupling="group" className="pmc-safe-actions">
        <button type="button" className="cta-primary" onClick={replay}>
          斜め移動を再生
        </button>
        <button type="button" className="pmc-btn" onClick={() => setShowTri((v) => !v)}>
          {showTri ? "三角形を隠す" : "三角形を表示"}
        </button>
      </div>
      <p data-salience="secondary">{note}</p>
      <p data-salience="metadata">
        再生でサブメニューに届いた回数 {kept} ／ 途中で閉じた回数 {closed}
      </p>
    </div>
  );
}
