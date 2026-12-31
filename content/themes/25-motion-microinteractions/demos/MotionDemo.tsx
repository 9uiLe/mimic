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
    <Layout.DemoRoot demoId="motion-micro" demoState={stateLabel}>
      <Content.Segmented label="モーション設定">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "instant"}
          onClick={() => setMode("instant")}
        >
          Before: 0ms 即時
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "sluggish"}
          onClick={() => setMode("sluggish")}
        >
          Before: 850ms 等速
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "purposeful"}
          onClick={() => setMode("purposeful")}
        >
          After: 220ms 適切
        </button>
      </Content.Segmented>
      <Content.Switch
        label="Reduce Motion（視差効果を減らす）をシミュレート"
        checked={reduceMotion}
        onChange={(checked) => setReduceMotion(checked)}
      ></Content.Switch>
      <Surface.Preview className="phone-frame">
        <Inset.Pad inset={"pair"} gap={"pair"}>
          <Surface.Button
            type="button"
            onClick={() => {
              setSaved((current) => {
                setLikeCount((count) => (current ? count - 1 : count + 1));
                return !current;
              });
            }}
            tone="secondary"
          >
            {saved ? "★ 保存済み" : "☆ 保存"} · {likeCount}
          </Surface.Button>
          <Surface.PrimaryButton onClick={() => setSheetOpen(true)}>
            詳細シートを開く
          </Surface.PrimaryButton>
        </Inset.Pad>
        <MotionNote mode={mode} reduceMotion={reduceMotion} />
        <Inset.Pad
          className={`sheet ${sheetClass(mode, reduceMotion)}`}
          style={{ transform: sheetOpen ? "translateY(0)" : "translateY(100%)" }}
          inert={sheetOpen ? undefined : true}
          aria-hidden={sheetOpen ? undefined : true}
          inset={"group"}
        >
          <p data-salience="primary">詳細アクションシート</p>
          <Surface.PrimaryButton onClick={() => setSheetOpen(false)}>閉じる</Surface.PrimaryButton>
        </Inset.Pad>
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
      <Content.Caption className="text-success">
        Reduce Motion 有効：移動を抑え、120ms の短いフェードで状態変化だけ伝える
      </Content.Caption>
    );
  }
  if (mode === "instant") {
    return <Content.Caption>突然出現し、元カードとのつながりが切れます。</Content.Caption>;
  }
  if (mode === "sluggish") {
    return (
      <Content.Caption className="text-danger">
        850ms 等速は毎回待たされ、操作テンポが崩れます。
      </Content.Caption>
    );
  }
  return (
    <Content.Caption className="text-success">
      220ms の ease-out：初速が速く着地が自然。指の動きと同期して軽く感じる
    </Content.Caption>
  );
}
