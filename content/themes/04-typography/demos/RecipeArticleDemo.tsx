import { useState } from "react";

type DemoMode = "before" | "after";
type Leading = "tight" | "comfortable" | "loose";
type BodySize = "sm" | "md" | "lg";
type Tracking = "tight" | "normal" | "wide";

export default function RecipeArticleDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [leading, setLeading] = useState<Leading>("comfortable");
  const [bodySize, setBodySize] = useState<BodySize>("md");
  const [tracking, setTracking] = useState<Tracking>("normal");

  const body =
    "鍋に湯を沸かし、塩をひとつまみ入れます。パスタを表示時間より1分短く茹で、茹で汁を少し取り分けておきます。フライパンでにんにくとオリーブオイルを弱火で熱し、香りが立ったら茹でたパスタと茹で汁を加えて手早く和えます。";

  return (
    <div className="demo" data-demo-id="recipe-article" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="レシピ記事の表示切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（窮屈な欧文寄り）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（日本語向け）
        </button>
      </div>
      {mode === "after" ? (
        <fieldset className="demo-vars" data-coupling="group" data-inset="group">
          <legend>行間・サイズ・字間を切り替える</legend>
          <div
            className="segmented"
            data-layout="row"
            data-coupling="pair"
            role="tablist"
            aria-label="行間"
          >
            <button
              type="button"
              role="tab"
              aria-selected={leading === "tight"}
              onClick={() => setLeading("tight")}
            >
              行間 1.2
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={leading === "comfortable"}
              onClick={() => setLeading("comfortable")}
            >
              行間 標準
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={leading === "loose"}
              onClick={() => setLeading("loose")}
            >
              行間 ゆったり
            </button>
          </div>
          <div
            className="segmented"
            data-layout="row"
            data-coupling="pair"
            role="tablist"
            aria-label="本文サイズ"
          >
            {(
              [
                ["sm", "本文 13px"],
                ["md", "本文 16px"],
                ["lg", "本文 19px"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={bodySize === value}
                onClick={() => setBodySize(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <div
            className="segmented"
            data-layout="row"
            data-coupling="pair"
            role="tablist"
            aria-label="字間"
          >
            {(
              [
                ["tight", "字間 詰め"],
                ["normal", "字間 標準"],
                ["wide", "字間 広げ"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={tracking === value}
                onClick={() => setTracking(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}
      <ArticlePanel
        panel={mode}
        body={body}
        leading={mode === "before" ? "tight" : leading}
        bodySize={mode === "before" ? "sm" : bodySize}
        tracking={mode === "before" ? "tight" : tracking}
      />
      <p className="demo-note" data-salience="supporting">
        行間 1.2 では漢字の塊が上下にくっつき、視線が同じ行に戻りやすくなります。1.75
        では行の通り道ができ、日本語の手順文が読み進めやすくなります。
      </p>
    </div>
  );
}

function titleSalience(bodySize: BodySize): "focal" | "primary" {
  return bodySize === "lg" ? "focal" : "primary";
}

function ArticlePanel({
  panel,
  body,
  leading,
  bodySize,
  tracking,
}: {
  panel: DemoMode;
  body: string;
  leading: Leading;
  bodySize: BodySize;
  tracking: Tracking;
}) {
  const before = panel === "before";

  const bodyCopy = before ? (
    <div
      data-demo-panel="before"
      data-typography-exempt="before-demo"
      data-spacing-exempt="before-demo"
    >
      <p
        data-salience="secondary"
        style={{
          fontSize: 13,
          lineHeight: 1.2,
          letterSpacing: "-0.02em",
        }}
      >
        {body}
      </p>
    </div>
  ) : (
    <p
      data-recipe-body
      data-body-size={bodySize}
      data-body-leading={leading}
      data-body-tracking={tracking}
    >
      {body}
    </p>
  );

  return (
    <article
      className="preview-card"
      data-demo-panel={panel}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-typography-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      data-coupling="group"
      data-inset="group"
    >
      <p data-salience="metadata">基本のレシピ · 15分</p>
      <p data-salience={before ? "primary" : titleSalience(bodySize)}>
        にんにくとオリーブオイルのパスタ
      </p>
      {bodyCopy}
      {!before ? (
        <p className="muted" data-salience="metadata">
          プレビュー：
          {leading === "loose"
            ? "ゆったり行間"
            : leading === "comfortable"
              ? "標準行間"
              : "詰め行間"}
          ／{bodySize === "sm" ? "小さめ本文" : bodySize === "md" ? "標準本文" : "やや大きめ本文"}／
          {tracking === "tight" ? "字間詰め" : tracking === "wide" ? "字間広げ" : "字間標準"}
          （コンパイラの役割トークンのみ）
        </p>
      ) : null}
    </article>
  );
}
