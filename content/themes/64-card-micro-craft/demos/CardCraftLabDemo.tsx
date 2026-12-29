import { useState } from "react";

type CraftFlags = { nested: boolean; surface: boolean; aspect: boolean; hover: boolean };
type PhotoKind = "warm" | "pale" | "cool";

function PhotoArt({ kind }: { kind: PhotoKind }) {
  return (
    <div className="card-mc-photo" data-kind={kind} aria-hidden="true">
      <span className="card-mc-photo-sun" />
      <span className="card-mc-photo-hill" />
      <span className="card-mc-photo-hill-far" />
    </div>
  );
}

function LabCard({
  crafted,
  flags,
  forcedHover,
  tallImage,
  title,
  meta,
  photo,
}: {
  crafted: boolean;
  flags: CraftFlags;
  forcedHover: boolean;
  tallImage: boolean;
  title: string;
  meta: string;
  photo: PhotoKind;
}) {
  const nested = crafted && flags.nested;
  const surface = crafted && flags.surface;
  const aspect = crafted && flags.aspect;
  const hover = crafted && flags.hover;
  const lifted = hover && forcedHover;

  return (
    <article
      className={crafted ? "card-mc-lab" : "card-mc-lab-before"}
      data-nested={nested ? "true" : undefined}
      data-surface={surface ? "true" : undefined}
      data-aspect={aspect ? "true" : undefined}
      data-hover={hover ? "true" : undefined}
      data-lifted={lifted ? "true" : undefined}
    >
      <div
        className="card-mc-lab-media"
        data-tall={!aspect && tallImage ? "true" : undefined}
        data-short={!aspect && !tallImage ? "true" : undefined}
      >
        <PhotoArt kind={photo} />
      </div>
      <div className="card-mc-lab-body">
        <p data-salience="primary">{title}</p>
        <p data-salience="secondary">{meta}</p>
      </div>
    </article>
  );
}

export default function CardCraftLabDemo() {
  const [lane, setLane] = useState<"before" | "after">("after");
  const [flags, setFlags] = useState<CraftFlags>({
    nested: true,
    surface: true,
    aspect: true,
    hover: true,
  });
  const [forcedHover, setForcedHover] = useState(false);

  const onCount = [flags.nested, flags.surface, flags.aspect, flags.hover].filter(Boolean).length;

  let note: string;
  if (onCount === 4) {
    note =
      "4つすべて ON。右側は、画像の角とカードの角の隙間が一定で、枠線が背景になじみ、上端に細い光が入り、2枚の画像の高さが揃っています。カードにカーソルを乗せるか、下の「ホバー状態を再現」で、2px だけ浮く反応も確かめられます。";
  } else if (onCount === 0) {
    note =
      "4つすべて OFF。右側は左の素のカードと同じ見た目です。トグルを1つずつ ON にして、どの細部が何を変えるかを見比べてください。";
  } else {
    const parts: string[] = [];
    parts.push(
      flags.nested
        ? "入れ子角丸 ON：内側の角丸は 20 − 8 = 12px"
        : "入れ子角丸 OFF：内側も外側と同じ 20px で、角の隙間が側面より狭く見えます",
    );
    parts.push(
      flags.surface ? "表面 ON：透過ボーダー＋多層影＋上端の光" : "表面 OFF：不透明な 1px 枠線だけ",
    );
    parts.push(
      flags.aspect
        ? "アスペクト比 ON：2枚とも 16:9"
        : "アスペクト比 OFF：画像の高さが 64px と 118px でばらばら",
    );
    parts.push(
      flags.hover
        ? "ホバー応答 ON：乗せると 2px 浮き、影が少し広がる"
        : "ホバー応答 OFF：乗せても変化しない",
    );
    note = `${parts.join("。")}。`;
  }

  return (
    <div
      className="demo"
      data-demo-id="card-craft-lab"
      data-demo-state={lane}
      data-theme="64-card-micro-craft"
    >
      <div className="card-mc-toggles" data-coupling="group">
        <label className="toggle">
          <input
            type="checkbox"
            role="switch"
            aria-checked={flags.nested}
            checked={flags.nested}
            onChange={(event) => {
              setLane("after");
              setFlags({ ...flags, nested: event.target.checked });
            }}
          />
          入れ子角丸 (r_inner = r_outer − p)
        </label>
        <label className="toggle">
          <input
            type="checkbox"
            role="switch"
            aria-checked={flags.surface}
            checked={flags.surface}
            onChange={(event) => setFlags({ ...flags, surface: event.target.checked })}
          />
          透過ボーダー＋多層影＋上端光
        </label>
        <label className="toggle">
          <input
            type="checkbox"
            role="switch"
            aria-checked={flags.aspect}
            checked={flags.aspect}
            onChange={(event) => setFlags({ ...flags, aspect: event.target.checked })}
          />
          画像アスペクト比固定
        </label>
        <label className="toggle">
          <input
            type="checkbox"
            role="switch"
            aria-checked={flags.hover}
            checked={flags.hover}
            onChange={(event) => setFlags({ ...flags, hover: event.target.checked })}
          />
          ホバー応答
        </label>
      </div>
      <div className="card-mc-compare" data-layout="row" data-coupling="cluster">
        <div
          className="preview-frame card-mc-column"
          data-preview-frame=""
          data-demo-panel="before"
          data-spacing-exempt="before-demo"
          data-typography-exempt="before-demo"
          data-coupling="group"
        >
          <span className="card-mc-kicker" data-salience="metadata">
            Before：素のカード
          </span>
          <LabCard
            crafted={false}
            flags={flags}
            forcedHover={false}
            tallImage={false}
            title="朝の味噌汁"
            meta="15分 · 2人分"
            photo="warm"
          />
          <LabCard
            crafted={false}
            flags={flags}
            forcedHover={false}
            tallImage={true}
            title="根菜の煮物"
            meta="30分 · 3人分"
            photo="pale"
          />
        </div>
        <div
          className="preview-frame card-mc-column"
          data-preview-frame=""
          data-demo-panel="after"
          data-coupling="group"
        >
          <span className="card-mc-kicker" data-salience="metadata">
            After：クラフト適用（トグルで変化）
          </span>
          <LabCard
            crafted={true}
            flags={flags}
            forcedHover={forcedHover}
            tallImage={false}
            title="朝の味噌汁"
            meta="15分 · 2人分"
            photo="warm"
          />
          <LabCard
            crafted={true}
            flags={flags}
            forcedHover={forcedHover}
            tallImage={true}
            title="根菜の煮物"
            meta="30分 · 3人分"
            photo="pale"
          />
        </div>
      </div>
      <div className="card-mc-hover-row" data-layout="row" data-coupling="pair">
        <button
          type="button"
          className="cta-secondary"
          aria-pressed={forcedHover}
          onClick={() => setForcedHover(!forcedHover)}
        >
          {forcedHover ? "ホバー状態を解除" : "ホバー状態を再現"}
        </button>
        <p className="demo-note" data-salience="secondary">
          スマホではカーソルを乗せられないので、このボタンでホバー時の見た目を再現できます。
        </p>
      </div>
      <p className="demo-note" data-salience="secondary">
        {note}
      </p>
    </div>
  );
}
