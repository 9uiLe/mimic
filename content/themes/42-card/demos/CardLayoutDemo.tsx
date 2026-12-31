import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type Version = "before" | "after";

const METRICS = [
  "20分",
  "和食",
  "保存 128",
  "★ 4.6",
  "320kcal",
  "簡単",
  "2人前",
  "殿堂入り",
] as const;

export default function CardLayoutDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [log, setLog] = useState("");
  const before = version === "before";

  const note = before
    ? "Before：余白が狭く、文字と画像が縁に張り付いています。8つの指標が同じ強さで並び、タイトル、画像上のボタン、保存、作り方、共有、献立追加と小さなタップ対象が重なります。"
    : "After：画像 → タイトル → 補助情報 → ひとつの行動、の順に視線が流れます。カード全体がひとつのタップ対象で、内側の角丸は外側の角丸から余白を引いた値です。";

  return (
    <Layout.DemoRoot
      data-spacing-exempt="preview-demo"
      demoId="card-layout"
      state={version}
      theme="42-card"
    >
      <Content.Segmented label="表示バージョン">
        <button
          type="button"
          role="tab"
          aria-selected={before}
          onClick={() => {
            setVersion("before");
            setLog("");
          }}
        >
          Before（詰め込み）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            setVersion("after");
            setLog("");
          }}
        >
          After（階層あり）
        </button>
      </Content.Segmented>
      {before ? (
        <Surface.Preview
          gap="pair"
          panel="before"
          hook="card-demo-stage"
          data-spacing-exempt="before-demo"
          data-typography-exempt="before-demo"
        >
          <BeforeCard onLog={setLog} />
        </Surface.Preview>
      ) : (
        <Surface.Preview gap="pair" panel="after" hook="card-demo-stage">
          <AfterCard onLog={setLog} />
        </Surface.Preview>
      )}
      {log ? (
        <Content.Caption salience="supporting" role="status">
          {log}
        </Content.Caption>
      ) : null}
      <Content.Caption salience="supporting">{note}</Content.Caption>
    </Layout.DemoRoot>
  );
}

function BeforeHeart({ onLog }: { onLog: (msg: string) => void }) {
  const [saved, setSaved] = useState(false);
  return (
    <button
      type="button"
      className="card-before-heart"
      aria-pressed={saved}
      aria-label={saved ? "保存を解除" : "保存"}
      onClick={() => {
        setSaved((value) => !value);
        onLog(
          saved
            ? "ハートを外しました。保存だけが切り替わります。"
            : "ハートを押しました。保存だけが切り替わります。",
        );
      }}
    >
      {saved ? "♥" : "♡"}
    </button>
  );
}

function BeforeCard({ onLog }: { onLog: (msg: string) => void }) {
  return (
    <article className="card-before">
      <div className="card-before-media">
        <button
          type="button"
          className="card-before-chip"
          onClick={() => onLog("画像の上の「NEW」を押しました。画像とは別の操作です。")}
        >
          NEW
        </button>
        <BeforeHeart onLog={onLog} />
      </div>
      <Layout.Row gap="atom">
        <button
          type="button"
          className="card-before-title"
          onClick={() => onLog("タイトルを押しました。詳細へ移動します。")}
        >
          鶏の照り焼き
        </button>
        <button
          type="button"
          className="card-before-save"
          onClick={() => onLog("「保存」を押しました。")}
        >
          保存
        </button>
      </Layout.Row>
      <Layout.Row gap="atom" hook="card-before-metrics">
        {METRICS.map((metric) => (
          <span key={metric} data-salience="metadata">
            {metric}
          </span>
        ))}
      </Layout.Row>
      <Layout.Row gap="atom" hook="card-before-actions">
        <button
          type="button"
          className="card-before-action"
          onClick={() => onLog("「作り方を見る」を押しました。詳細へ移動します。")}
        >
          作り方を見る
        </button>
        <button
          type="button"
          className="card-before-action"
          onClick={() => onLog("「共有」を押しました。")}
        >
          共有
        </button>
        <button
          type="button"
          className="card-before-action wide"
          onClick={() => onLog("「献立に追加」を押しました。")}
        >
          献立に追加
        </button>
      </Layout.Row>
    </article>
  );
}

function AfterCard({ onLog }: { onLog: (msg: string) => void }) {
  return (
    <button
      type="button"
      className="card-after"
      onClick={() =>
        onLog(
          "カード全体を押しました。レシピの詳細を開きます。保存などの操作は詳細画面に置きます。",
        )
      }
    >
      <span className="card-after-media" aria-hidden="true" />
      <span className="card-after-title" data-salience="primary">
        鶏むね肉と長ねぎの照り焼き
      </span>
      <span className="card-after-meta" data-salience="metadata">
        20分 · 和食 · 保存 128
      </span>
      <span className="card-after-cta" data-salience="secondary">
        レシピを見る ›
      </span>
    </button>
  );
}
