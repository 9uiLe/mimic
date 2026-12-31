import { useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type MotionMode = "instant" | "sluggish" | "purposeful";

function sheetClass(mode: MotionMode, reduce: boolean): string {
  if (reduce || mode === "instant") return "motion-sheet-instant";
  if (mode === "sluggish") return "motion-sheet-linear";
  return "motion-sheet-ease";
}

export default function MotionDemo() {
  const [mode, setMode] = useState<MotionMode>("purposeful");
  const [reduceMotion, setReduceMotion] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(42);
  const [sheetOpen, setSheetOpen] = useState(false);

  const stateLabel = mode === "purposeful" ? "after" : "before";

  return (
    <Layout.DemoRoot demoId="motion-micro" state={stateLabel}>
      <Content.Segmented
        label="モーション設定"
        value={mode}
        options={[
          { value: "instant", label: "Before: 0ms 即時" },
          { value: "sluggish", label: "Before: 850ms 等速" },
          { value: "purposeful", label: "After: 220ms 適切" },
        ]}
        onChange={setMode}
      />
      <Content.Switch
        label="Reduce Motion（視差効果を減らす）をシミュレート"
        checked={reduceMotion}
        onChange={setReduceMotion}
      />
      <Surface.Preview hook="phone-frame">
        <Inset.Pad inset="pair" gap="pair">
          <Surface.Button
            variant="secondary"
            type="button"
            onClick={() => {
              setSaved((current) => {
                setLikeCount((count) => (current ? count - 1 : count + 1));
                return !current;
              });
            }}
          >
            {saved ? "★ 保存済み" : "☆ 保存"} · {likeCount}
          </Surface.Button>
          <Surface.PrimaryButton type="button" onClick={() => setSheetOpen(true)}>
            詳細シートを開く
          </Surface.PrimaryButton>
        </Inset.Pad>
        <MotionNote mode={mode} reduceMotion={reduceMotion} />
        <div
          className={`sheet ${sheetClass(mode, reduceMotion)}`}
          style={{ transform: sheetOpen ? "translateY(0)" : "translateY(100%)" }}
          data-inset="group"
          inert={sheetOpen ? undefined : true}
          aria-hidden={sheetOpen ? undefined : true}
        >
          <p data-salience="primary">詳細アクションシート</p>
          <Surface.PrimaryButton type="button" onClick={() => setSheetOpen(false)}>
            閉じる
          </Surface.PrimaryButton>
        </div>
      </Surface.Preview>
      <Content.Caption salience="secondary">
        3つのモーション設定を切り替えながら、「保存」ボタンと「詳細シート」を何度もタップしてみてください。同じUIでも、時間とイージングだけで軽快さと分かりやすさが大きく変わります。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}

function MotionNote({ mode, reduceMotion }: { mode: MotionMode; reduceMotion: boolean }) {
  if (reduceMotion) {
    return (
      <Content.Caption salience="supporting">
        Reduce Motion 有効：移動を抑え、120ms の短いフェードで状態変化だけ伝える
      </Content.Caption>
    );
  }
  if (mode === "instant") {
    return (
      <Content.Caption salience="supporting">
        突然出現し、元カードとのつながりが切れます。
      </Content.Caption>
    );
  }
  if (mode === "sluggish") {
    return (
      <Content.Caption salience="supporting">
        850ms 等速は毎回待たされ、操作テンポが崩れます。
      </Content.Caption>
    );
  }
  return (
    <Content.Caption salience="supporting">
      220ms の ease-out：初速が速く着地が自然。指の動きと同期して軽く感じる
    </Content.Caption>
  );
}
