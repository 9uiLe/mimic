import { useState } from "react";

type LayerMode = "before" | "after";

export default function TokenLayersDemo() {
  const [layer, setLayer] = useState<LayerMode>("before");
  const [rebrand, setRebrand] = useState(false);
  const isSemantic = layer === "after";

  return (
    <div
      className="demo"
      data-demo-id="token-layers"
      data-demo-state={layer}
      data-token-rebrand={rebrand ? "on" : "off"}
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="トークン層の切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={layer === "before"}
          onClick={() => setLayer("before")}
        >
          Before（Primitive直書き）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={layer === "after"}
          onClick={() => setLayer("after")}
        >
          After（Semantic参照）
        </button>
      </div>
      <label className="toggle" data-coupling="atom" data-inset="group">
        <input
          type="checkbox"
          checked={rebrand}
          onChange={(event) => setRebrand(event.target.checked)}
        />
        ブランドテーマを切り替える（リブランド / テーマ変更を模擬）
      </label>

      <div className="preview-card" data-coupling="pair" data-inset="group">
        <p className={isSemantic ? "text-success" : "text-danger"} data-salience="supporting">
          {isSemantic
            ? "After: Semantic Token 参照（役割で接続）"
            : "Before: Primitive 直書き（色の名前でベタ書き）"}
        </p>
        <p className="muted" data-salience="metadata">
          {rebrand ? "テーマ切替: 新ブランド適用中" : "テーマ切替: 標準"}
        </p>

        <div data-layout="row" data-coupling="pair" data-inset="group">
          {isSemantic ? (
            <>
              <button type="button" className={rebrand ? "cta-secondary" : "cta-primary"}>
                保存する（主要アクション）
              </button>
              <button type="button" className="danger-soft">
                削除する（破壊的操作）
              </button>
            </>
          ) : (
            <>
              <button type="button" className="cta-primary" data-typography-exempt="before-demo">
                保存する（主要アクション）
              </button>
              <button
                type="button"
                className="cta-secondary"
                data-typography-exempt="before-demo"
                data-spacing-exempt="before-demo"
              >
                削除する（破壊的操作）
              </button>
            </>
          )}
        </div>

        <pre data-inset="group" data-salience="secondary">
          {isSemantic ? (
            <>
              {`Button.bg = token.fill.primary → ${rebrand ? "brand.accent（自動追従）" : "neutral.ink"}`}
              {`\nAlert.fg  = token.text.danger  → danger.deep（自動追従）`}
              {`\nコンポーネント修正数: 0ファイル（トークン定義の1か所だけ変更）`}
            </>
          ) : (
            <>
              {`Button.bg = blue-500（各画面に直書き）`}
              {`\nAlert.fg  = gray-700（意図が分からず別色と混在）`}
              {`\n${
                rebrand
                  ? "リブランド切替が反映されず！全画面から blue-500 を手動検索して直す必要あり"
                  : "ダークモードやブランド変更のたびに全画面の直書きを grep 置換する地獄になる"
              }`}
            </>
          )}
        </pre>
      </div>
    </div>
  );
}