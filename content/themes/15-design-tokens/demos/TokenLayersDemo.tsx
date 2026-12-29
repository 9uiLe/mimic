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
        data-coupling="group"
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
          role="switch"
          aria-checked={rebrand}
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

        <div data-layout="row" data-coupling="atom" data-inset="group">
          {isSemantic ? (
            <>
              <button type="button" className="cta-primary" data-demo-intentional="preview">
                保存する（主要アクション）
              </button>
              <button type="button" className="danger-soft" data-demo-intentional="preview">
                削除する（破壊的操作）
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="cta-primary"
                data-demo-intentional="preview"
                data-typography-exempt="before-demo"
              >
                保存する（主要アクション）
              </button>
              <button
                type="button"
                className="cta-secondary"
                data-demo-intentional="preview"
                data-typography-exempt="before-demo"
                data-spacing-exempt="before-demo"
              >
                削除する（破壊的操作）
              </button>
            </>
          )}
        </div>

        {isSemantic ? (
          <dl className="demo-note" data-inset="group" data-salience="secondary">
            <div>
              <dt>Button.bg</dt>
              <dd>
                token.fill.primary →{" "}
                {rebrand ? "success.accent（Semantic マッピング差替）" : "neutral.ink（標準）"}
              </dd>
            </div>
            <div>
              <dt>Alert.fg</dt>
              <dd>token.text.danger → danger.deep（自動追従）</dd>
            </div>
          </dl>
        ) : (
          <ul className="demo-note" data-inset="group" data-salience="secondary">
            <li>Button.bg = blue-500（各画面に直書き）</li>
            <li>Alert.fg = gray-700（意図が分からず別色と混在）</li>
            <li>
              {rebrand
                ? "リブランド切替が反映されず！全画面から blue-500 を手動検索して直す必要あり"
                : "ダークモードやブランド変更のたびに全画面の直書きを grep 置換する地獄になる"}
            </li>
          </ul>
        )}
        {isSemantic ? (
          <p className="demo-note" data-inset="group" data-salience="secondary">
            コンポーネント修正数: 0ファイル（トークン定義の1か所だけ変更）
          </p>
        ) : null}
      </div>
      <p className="demo-note" data-salience="supporting">
        「Primitive 直書き」と「Semantic
        参照」を切り替えながら、下の「ブランドテーマを切り替える」トグルを動かしてみてください。Semantic
        層を挟んだ場合だけ、コンポーネントを一切触らずにテーマ変更が伝播します。
      </p>
    </div>
  );
}
