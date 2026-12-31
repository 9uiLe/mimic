import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
type BtnRole = "primary" | "secondary" | "destructive";
type BtnSize = "sm" | "md";
export default function ButtonVariantDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [isLarge, setIsLarge] = useState(true);
  const [isOutline, setIsOutline] = useState(true);
  const [isRed, setIsRed] = useState(true);
  const [isFilled, setIsFilled] = useState(true);
  const [role, setRole] = useState<BtnRole>("primary");
  const [size, setSize] = useState<BtnSize>("md");
  const isAfter = mode === "after";
  const hasConflict = isOutline && isFilled;
  return (
    <Layout.DemoRoot demoId="button-variant" demoState={mode}>
      <Content.Segmented label="ボタン API の切替">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（Boolean爆発）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（Variant制約）
        </button>
      </Content.Segmented>

      {!isAfter ? (
        <Surface.Preview data-spacing-exempt="before-demo" gap={"group"} className="preview-card">
          <p className="text-danger" data-salience="supporting">
            Before: Boolean フラグ爆発（2^4 = 16通り・矛盾状態が発生）
          </p>
          <Surface.Fieldset gap={"atom"} inset={"group"}>
            <BoolToggle label="isLarge" value={isLarge} onChange={setIsLarge} />
            <BoolToggle label="isOutline" value={isOutline} onChange={setIsOutline} />
            <BoolToggle label="isFilled" value={isFilled} onChange={setIsFilled} />
            <BoolToggle label="isRed" value={isRed} onChange={setIsRed} />
          </Surface.Fieldset>
          <Surface.Preview gap={"atom"} className="a11y-panel">
            <Surface.Button
              type="button"
              className={[
                isFilled ? (isRed ? "danger-soft" : "cta-primary") : "cta-flat",
                isOutline ? "cta-secondary" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              data-demo-intentional="preview"
              data-typography-exempt="before-demo"
              data-spacing-exempt="before-demo"
              data-before-large={isLarge ? "true" : "false"}
            >
              ボタンの描画結果{isLarge ? "（isLarge）" : "（compact）"}
            </Surface.Button>
            {hasConflict ? (
              <p className="text-danger" data-salience="supporting">
                矛盾状態：isOutline=true と isFilled=true が同時ON！さらに isLarge=
                {isLarge ? "true" : "false"}
                がサイズ軸を独立に上書きし、デザイン仕様に存在しない「謎のボタン」が量産されます。
              </p>
            ) : null}
          </Surface.Preview>
        </Surface.Preview>
      ) : (
        <Surface.Preview gap={"pair"} className="preview-card">
          <p className="text-success" data-salience="supporting">
            After: 制約された意味論的バリアント（role × size）
          </p>
          <Content.Segmented label="role">
            {(
              [
                ["primary", "primary"],
                ["secondary", "secondary"],
                ["destructive", "destructive"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={role === value}
                onClick={() => setRole(value)}
              >
                {label}
              </button>
            ))}
          </Content.Segmented>
          <Content.Segmented label="size">
            {(
              [
                ["sm", "size: sm"],
                ["md", "size: md"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={size === value}
                onClick={() => setSize(value)}
              >
                {label}
              </button>
            ))}
          </Content.Segmented>
          <Surface.Preview gap={"atom"} className="a11y-panel">
            <VariantButton role={role} size={size} />
            <p className="text-success" data-salience="supporting">
              許可された 3×2 =
              6パターンのみ表現可能。誰が書いてもデザインシステムから逸脱できません。
            </p>
          </Surface.Preview>
        </Surface.Preview>
      )}
      <Content.Caption salience="supporting">
        Before で isOutline と isFilled を同時に ON
        にしてみてください。デザイン仕様にない矛盾した見た目が簡単に作れてしまいます。After では
        enum による排他制御で安全なパターンのみ許可されます。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function BoolToggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <Content.Switch
      label={label}
      checked={value}
      onChange={(checked) => onChange(checked)}
    ></Content.Switch>
  );
}
function VariantButton({ role, size }: { role: BtnRole; size: BtnSize }) {
  const className =
    role === "primary" ? "cta-primary" : role === "destructive" ? "danger-soft" : "cta-secondary";
  const label =
    role === "primary"
      ? "保存する（Primary）"
      : role === "secondary"
        ? "キャンセル（Secondary）"
        : "削除する（Destructive）";
  return (
    <Surface.Button
      type="button"
      className={className}
      data-size={size}
      data-salience="primary"
      data-demo-intentional="preview"
    >
      {label}
    </Surface.Button>
  );
}
