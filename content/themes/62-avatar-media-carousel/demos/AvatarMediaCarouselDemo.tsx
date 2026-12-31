import { type ReactNode, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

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
    <Layout.DemoRoot
      demoId="avatar-media-carousel"
      demoState={version}
      theme="62-avatar-media-carousel"
    >
      <Content.Segmented label="デモ種別">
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
      </Content.Segmented>
      <Content.Segmented label="表示バージョン">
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
      </Content.Segmented>
      <MediaPanel version={version} kind={kind} />

      <Content.Caption salience="supporting">
        アバター・画像コンテナ・カルーセルそれぞれの Before / After
        を切り替えて、フォールバック・比率予約・Peek 表示の違いを確認してください。
      </Content.Caption>
    </Layout.DemoRoot>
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
        <Layout.Stack gap={"group"}>
          <div className="amc-row">
            <div className="amc-avatar-bad" aria-hidden="true">
              {imgBroken ? "壊れ画像" : "縦横歪み"}
            </div>
            <Layout.Stack gap={"atom"}>
              <span data-salience="primary">小林 龍弥</span>
              <span data-salience="metadata">横長比率のまま楕円に潰れている</span>
            </Layout.Stack>
          </div>
          <button type="button" className="amc-toggle" onClick={() => setImgBroken(!imgBroken)}>
            画像状態切替：{imgBroken ? "読み込み失敗中" : "読み込み成功（歪み）"}
          </button>
        </Layout.Stack>
      );
      note =
        "Before：1:1 の比率固定がなく楕円に潰れ、読み込み失敗時には壊れ表示が露出して一覧全体が雑に見えます。";
    } else {
      panel = (
        <Layout.Stack gap={"group"}>
          <div className="amc-row">
            <div className="amc-avatar-wrap">
              <div className="amc-avatar" role="img" aria-label="小林 龍弥（オンライン）">
                <span data-salience="primary">{imgBroken ? "TK" : "●"}</span>
              </div>
              <span className="amc-status" aria-hidden="true" />
            </div>
            <Layout.Stack gap={"atom"}>
              <span data-salience="primary">小林 龍弥</span>
              <span data-salience="secondary">
                {imgBroken
                  ? "読み込み失敗 → イニシャル（TK）へ自動フォールバック"
                  : "1:1 正円＋内側極薄ボーダー＋ステータスリング"}
              </span>
            </Layout.Stack>
          </div>
          <button type="button" className="amc-toggle" onClick={() => setImgBroken(!imgBroken)}>
            フォールバック検証：{imgBroken ? "画像失敗（イニシャル表示）" : "画像表示"}
          </button>
        </Layout.Stack>
      );
      note =
        "After：直径 48px の正円と内側枠で輪郭を保ち、画像失敗時は 0.4×直径相当のイニシャルへフォールバックします。";
    }
  } else if (kind === "media") {
    if (before) {
      panel = (
        <Layout.Stack gap={"group"}>
          <div className="amc-media-bad">
            <span className="amc-media-stretch" data-salience="primary">
              被写体が横に引き伸ばされている（stretch）
            </span>
          </div>
          <p data-salience="secondary">
            aspect-ratio 未指定 → 読み込み完了時に下の本文がガクッと下にズレる（CLS 悪化）
          </p>
        </Layout.Stack>
      );
      note =
        "Before：比率を予約せず高さを固定したため被写体が歪み、読み込み遅延でページ全体がガタつきます。";
    } else {
      panel = (
        <Layout.Stack gap={"group"}>
          <div className="amc-media-good">
            <span data-salience="primary">16:9 予約コンテナ ＋ object-fit: cover</span>
            <span data-salience="secondary">object-position: center 20% で頭切れを軽減</span>
          </div>
          <p data-salience="secondary">
            読み込み前から領域を確保（CLS = 0）。白い写真でも極薄 1px 内側枠で背景に溶けません。
          </p>
        </Layout.Stack>
      );
      note = "After：aspect-ratio で先に席を確保し、cover＋焦点指定で歪みと頭切れを防ぎます。";
    }
  } else if (before) {
    panel = (
      <Layout.Stack gap={"group"}>
        <div className="amc-card-full">
          <p data-salience="primary">{cur.title}</p>
          <p data-salience="secondary">{cur.desc}</p>
        </div>
        <p data-salience="metadata">
          100% 幅で次のカードが見えず、インジケータも前後ボタンもないため横スライドに気づけない
        </p>
      </Layout.Stack>
    );
    note =
      "Before：カードが横幅 100% を占有して次カードが見えず、2 枚目以降の存在に誰も気づきません。";
  } else {
    panel = (
      <Layout.Stack gap={"group"}>
        <div className="amc-carousel-track" aria-live="polite" data-nav-stamp={navStamp}>
          <SlideCard className="amc-card-peek-main" title={cur.title} desc={cur.desc} />
          <SlideCard
            className="amc-card-peek-next"
            title={nextSlide.title}
            desc={nextSlide.desc}
            hidden
          />
        </div>
        <Layout.Row className="amc-carousel-footer">
          <div className="amc-dots">
            {SLIDES.map((s, idx) => (
              <Surface.Button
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
        </Layout.Row>
      </Layout.Stack>
    );
    note =
      "After：次カードを約 15% チラ見せ（Peek）し、ドット＋1/4 と前後操作で発見性を確保します。";
  }
  return (
    <Layout.Stack gap={"pair"}>
      {before ? (
        <Surface.Preview
          data-spacing-exempt="before-demo"
          data-demo-panel="before"
          className="phone-frame amc-stage"
        >
          {panel}
        </Surface.Preview>
      ) : (
        <Surface.Preview data-demo-panel="after" className="phone-frame amc-stage">
          {panel}
        </Surface.Preview>
      )}
      <p className="amc-note" data-salience="secondary">
        {note}
      </p>
    </Layout.Stack>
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
