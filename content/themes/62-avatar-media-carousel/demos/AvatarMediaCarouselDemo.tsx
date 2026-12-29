import { type ReactNode, useState } from "react";

type Version = "before" | "after";
type DemoKind = "avatar" | "media" | "carousel";

const SLIDES = [
  { id: 0, title: "01. 光学補正の基本", desc: "数値揃えと視覚揃えのズレを直す" },
  { id: 1, title: "02. 入れ子角丸の公式", desc: "R_in = R_out - padding の法則" },
  { id: 2, title: "03. 余白のリズム", desc: "線ではなく近接でグループ化する" },
  { id: 3, title: "04. 状態の網羅", desc: "Loading / Empty / Error を設計する" },
] as const;

export default function AvatarMediaCarouselDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [kind, setKind] = useState<DemoKind>("avatar");

  return (
    <div
      className="demo"
      data-demo-id="avatar-media-carousel"
      data-demo-state={version}
      data-theme="62-avatar-media-carousel"
      data-layout="stack"
      data-coupling="cluster"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="デモ種別"
      >
        {(
          [
            ["avatar", "Avatar"],
            ["media", "Media Container"],
            ["carousel", "Carousel"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={kind === key}
            onClick={() => setKind(key)}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="表示バージョン"
      >
        <button
          type="button"
          role="tab"
          aria-selected={version === "before"}
          onClick={() => setVersion("before")}
        >
          Before（崩れ・無案内）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => setVersion("after")}
        >
          After（予約・フォールバック・Peek）
        </button>
      </div>
      <MediaPanel version={version} kind={kind} />

      <p className="demo-note" data-salience="supporting">
        アバター・画像コンテナ・カルーセルそれぞれの Before / After
        を切り替えて、フォールバック・比率予約・Peek 表示の違いを確認してください。
      </p>
    </div>
  );
}

function MediaPanel({ version, kind }: { version: Version; kind: DemoKind }) {
  const before = version === "before";
  const [imgBroken, setImgBroken] = useState(true);
  const [slideIdx, setSlideIdx] = useState(0);
  const [navStamp, setNavStamp] = useState(0);

  const goSlide = (idx: number) => {
    setSlideIdx(idx);
    setNavStamp((value) => value + 1);
  };

  const cur = SLIDES[slideIdx] ?? SLIDES[0];
  const nextSlide = SLIDES[(slideIdx + 1) % SLIDES.length] ?? SLIDES[0];

  let panel: ReactNode;
  let note: string;

  if (kind === "avatar") {
    if (before) {
      panel = (
        <div data-layout="stack" data-coupling="group">
          <div className="amc-row">
            <div className="amc-avatar-bad" aria-hidden="true">
              {imgBroken ? "壊れ画像" : "縦横歪み"}
            </div>
            <div data-layout="stack" data-coupling="atom">
              <span data-salience="primary">小林 龍弥</span>
              <span data-salience="metadata">横長比率のまま楕円に潰れている</span>
            </div>
          </div>
          <button type="button" className="amc-toggle" onClick={() => setImgBroken(!imgBroken)}>
            画像状態切替：{imgBroken ? "読み込み失敗中" : "読み込み成功（歪み）"}
          </button>
        </div>
      );
      note =
        "Before：1:1 の比率固定がなく楕円に潰れ、読み込み失敗時には壊れ表示が露出して一覧全体が雑に見えます。";
    } else {
      panel = (
        <div data-layout="stack" data-coupling="group">
          <div className="amc-row">
            <div className="amc-avatar-wrap">
              <div className="amc-avatar" role="img" aria-label="小林 龍弥（オンライン）">
                <span data-salience="primary">{imgBroken ? "TK" : "●"}</span>
              </div>
              <span className="amc-status" aria-hidden="true" />
            </div>
            <div data-layout="stack" data-coupling="atom">
              <span data-salience="primary">小林 龍弥</span>
              <span data-salience="secondary">
                {imgBroken
                  ? "読み込み失敗 → イニシャル（TK）へ自動フォールバック"
                  : "1:1 正円＋内側極薄ボーダー＋ステータスリング"}
              </span>
            </div>
          </div>
          <button type="button" className="amc-toggle" onClick={() => setImgBroken(!imgBroken)}>
            フォールバック検証：{imgBroken ? "画像失敗（イニシャル表示）" : "画像表示"}
          </button>
        </div>
      );
      note =
        "After：直径 48px の正円と内側枠で輪郭を保ち、画像失敗時は 0.4×直径相当のイニシャルへフォールバックします。";
    }
  } else if (kind === "media") {
    if (before) {
      panel = (
        <div data-layout="stack" data-coupling="group">
          <div className="amc-media-bad">
            <span className="amc-media-stretch" data-salience="primary">
              被写体が横に引き伸ばされている（stretch）
            </span>
          </div>
          <p data-salience="secondary">
            aspect-ratio 未指定 → 読み込み完了時に下の本文がガクッと下にズレる（CLS 悪化）
          </p>
        </div>
      );
      note =
        "Before：比率を予約せず高さを固定したため被写体が歪み、読み込み遅延でページ全体がガタつきます。";
    } else {
      panel = (
        <div data-layout="stack" data-coupling="group">
          <div className="amc-media-good">
            <span data-salience="primary">16:9 予約コンテナ ＋ object-fit: cover</span>
            <span data-salience="secondary">object-position: center 20% で頭切れを軽減</span>
          </div>
          <p data-salience="secondary">
            読み込み前から領域を確保（CLS = 0）。白い写真でも極薄 1px 内側枠で背景に溶けません。
          </p>
        </div>
      );
      note = "After：aspect-ratio で先に席を確保し、cover＋焦点指定で歪みと頭切れを防ぎます。";
    }
  } else if (before) {
    panel = (
      <div data-layout="stack" data-coupling="group">
        <div className="amc-card-full">
          <p data-salience="primary">{cur.title}</p>
          <p data-salience="secondary">{cur.desc}</p>
        </div>
        <p data-salience="metadata">
          100% 幅で次のカードが見えず、インジケータも前後ボタンもないため横スライドに気づけない
        </p>
      </div>
    );
    note =
      "Before：カードが横幅 100% を占有して次カードが見えず、2 枚目以降の存在に誰も気づきません。";
  } else {
    panel = (
      <div data-layout="stack" data-coupling="group">
        <div className="amc-carousel-track" aria-live="polite" data-nav-stamp={navStamp}>
          <SlideCard className="amc-card-peek-main" title={cur.title} desc={cur.desc} />
          <SlideCard
            className="amc-card-peek-next"
            title={nextSlide.title}
            desc={nextSlide.desc}
            hidden
          />
        </div>
        <div className="amc-carousel-footer" data-layout="row">
          <div className="amc-dots">
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className={idx === slideIdx ? "amc-dot amc-dot-on" : "amc-dot amc-dot-off"}
                aria-label={`スライド ${idx + 1}`}
                aria-current={idx === slideIdx ? "true" : undefined}
                onClick={() => goSlide(idx)}
              />
            ))}
            <span className="amc-count" data-salience="secondary">
              {slideIdx + 1} / {SLIDES.length}
            </span>
          </div>
          <div className="amc-nav-group">
            <button
              type="button"
              className="amc-nav-btn"
              aria-label="前のスライド"
              onClick={() => goSlide((slideIdx - 1 + SLIDES.length) % SLIDES.length)}
            >
              ←
            </button>
            <button
              type="button"
              className="amc-nav-btn"
              aria-label="次のスライド"
              onClick={() => goSlide((slideIdx + 1) % SLIDES.length)}
            >
              →
            </button>
          </div>
        </div>
      </div>
    );
    note =
      "After：次カードを約 15% チラ見せ（Peek）し、ドット＋1/4 と前後操作で発見性を確保します。";
  }

  return (
    <div data-layout="stack" data-coupling="pair">
      {before ? (
        <div
          className="phone-frame amc-stage"
          data-layout="stack"
          data-demo-panel="before"
          data-spacing-exempt="before-demo"
        >
          {panel}
        </div>
      ) : (
        <div className="phone-frame amc-stage" data-layout="stack" data-demo-panel="after">
          {panel}
        </div>
      )}
      <p className="amc-note" data-salience="secondary">
        {note}
      </p>
    </div>
  );
}

function SlideCard({
  className,
  title,
  desc,
  hidden,
}: {
  className: string;
  title: string;
  desc: string;
  hidden?: boolean;
}) {
  return (
    <div className={className} aria-hidden={hidden ? true : undefined}>
      <p data-salience="primary">{title}</p>
      <p data-salience="secondary">{desc}</p>
    </div>
  );
}
