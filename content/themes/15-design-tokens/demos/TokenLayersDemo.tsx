import { useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type LayerMode = "before" | "after";
export default function TokenLayersDemo() {
  const [layer, setLayer] = useState<LayerMode>("before");
  const [rebrand, setRebrand] = useState(false);
  const isSemantic = layer === "after";
  return (
    <Layout.DemoRoot
      demoId="token-layers"
      demoState={layer}
      data-token-rebrand={rebrand ? "on" : "off"}
    >
      <Content.Segmented label="トークン層の切替">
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
      </Content.Segmented>
      <Inset.Pad inset={"group"}>
        <Content.Switch
          gap={"atom"}
          label="ブランドテーマを切り替える（リブランド / テーマ変更を模擬）"
          checked={rebrand}
          onChange={(checked) => setRebrand(checked)}
        ></Content.Switch>
      </Inset.Pad>

      <Surface.Preview gap={"pair"} className="preview-card">
        <p className={isSemantic ? "text-success" : "text-danger"} data-salience="supporting">
          {isSemantic
            ? "After: Semantic Token 参照（役割で接続）"
            : "Before: Primitive 直書き（色の名前でベタ書き）"}
        </p>
        <p className="muted" data-salience="metadata">
          {rebrand ? "テーマ切替: 新ブランド適用中" : "テーマ切替: 標準"}
        </p>

        <Inset.Pad inset={"group"} gap={"atom"} row>
          {isSemantic ? (
            <>
              <Surface.PrimaryButton data-demo-intentional="preview">
                保存する（主要アクション）
              </Surface.PrimaryButton>
              <button type="button" className="danger-soft" data-demo-intentional="preview">
                削除する（破壊的操作）
              </button>
            </>
          ) : (
            <>
              <Surface.PrimaryButton
                data-demo-intentional="preview"
                data-typography-exempt="before-demo"
              >
                保存する（主要アクション）
              </Surface.PrimaryButton>
              <Surface.Button
                type="button"
                data-demo-intentional="preview"
                data-typography-exempt="before-demo"
                data-spacing-exempt="before-demo"
                tone="secondary"
              >
                削除する（破壊的操作）
              </Surface.Button>
            </>
          )}
        </Inset.Pad>

        {isSemantic ? (
          <Inset.Pad inset={"group"}>
            <Content.Caption salience="secondary" as="dl">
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
            </Content.Caption>
          </Inset.Pad>
        ) : (
          <Inset.Pad inset={"group"}>
            <Content.Caption salience="secondary" as="ul">
              <li>Button.bg = blue-500（各画面に直書き）</li>
              <li>Alert.fg = gray-700（意図が分からず別色と混在）</li>
              <li>
                {rebrand
                  ? "リブランド切替が反映されず！全画面から blue-500 を手動検索して直す必要あり"
                  : "ダークモードやブランド変更のたびに全画面の直書きを grep 置換する地獄になる"}
              </li>
            </Content.Caption>
          </Inset.Pad>
        )}
        {isSemantic ? (
          <Inset.Pad inset={"group"}>
            <Content.Caption salience="secondary">
              コンポーネント修正数: 0ファイル（トークン定義の1か所だけ変更）
            </Content.Caption>
          </Inset.Pad>
        ) : null}
      </Surface.Preview>
      <Content.Caption salience="supporting">
        「Primitive 直書き」と「Semantic
        参照」を切り替えながら、下の「ブランドテーマを切り替える」トグルを動かしてみてください。Semantic
        層を挟んだ場合だけ、コンポーネントを一切触らずにテーマ変更が伝播します。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
