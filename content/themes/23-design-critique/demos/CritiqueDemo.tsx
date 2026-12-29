import { useState } from "react";

type DemoMode = "before" | "after";
type Scene = "filter" | "paywall";

type SceneSpec = {
  beforeNg: string;
  goal: string;
  observation: string;
  impact: string;
  question: string;
};

const SCENES = {
  filter: {
    beforeNg:
      "「ごちゃごちゃでダサいですね。フィルタボタンはもっと大きくして、目立つ青にしてください。」— 適用中の条件が見えない本質課題には触れていません。",
    goal: "30秒以内に条件を絞って商品を見つける",
    observation: "フィルタ適用中も条件が画面上に出ていない",
    impact: "0件時に在庫切れとフィルタ残りを判別できず離脱",
    question: "適用条件をチップ表示して1タップ解除する案はどうでしょう？",
  },
  paywall: {
    beforeNg:
      "「ここ、もう少しシュッとした高級感を出してほしい。あとボタンは緑の方が押されそうなので変えておいて。」— 料金と価値の階層が曖昧なまま色だけ変えろという処方箋です。",
    goal: "料金と価値を安心して理解し Pro を開始",
    observation: "見出し・特典・料金・注記が同じ強さ",
    impact: "いくらで何ができるかが頭に入らずスキップされやすい",
    question: "価格と CTA を一段強め、注記を薄くする階層はどう思いますか？",
  },
} satisfies Record<Scene, SceneSpec>;

export default function CritiqueDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [scene, setScene] = useState<Scene>("filter");
  const ng = mode === "before";
  const spec = SCENES[scene];

  return (
    <div className="demo" data-demo-id="design-critique" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="批評スタイルの切替"
      >
        <button type="button" role="tab" aria-selected={ng} onClick={() => setMode("before")}>
          Before（NGフィードバック）
        </button>
        <button type="button" role="tab" aria-selected={!ng} onClick={() => setMode("after")}>
          After（構造化 Critique）
        </button>
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="シーン"
      >
        <button
          type="button"
          role="tab"
          aria-selected={scene === "filter"}
          onClick={() => setScene("filter")}
        >
          例1：検索フィルタ
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scene === "paywall"}
          onClick={() => setScene("paywall")}
        >
          例2：課金画面
        </button>
      </div>
      <div className="a11y-panel" data-coupling="group" data-inset="group">
        {ng ? (
          <p className="text-danger">{spec.beforeNg}</p>
        ) : (
          <ul>
            <li>Goal：{spec.goal}</li>
            <li>Observation：{spec.observation}</li>
            <li>Impact：{spec.impact}</li>
            <li>Question：{spec.question}</li>
          </ul>
        )}
      </div>
      <p className="demo-note" data-salience="supporting">
        Before（曖昧なダメ出し＋処方箋押し付け）と After（4段階の構造化
        Critique）を2つの実務シーンで切り替えて比較してください。
      </p>
    </div>
  );
}
