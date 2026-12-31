import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type CraftFlags = {
  optical: boolean;
  surface: boolean;
  press: boolean;
  lock: boolean;
};
function PlayIcon({ optical }: { optical: boolean }) {
  return (
    <svg
      className="btn-mc-play"
      data-optical={optical ? "true" : undefined}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
    >
      <path
        d="M4.5 2.6 L13.2 8 L4.5 13.4 Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function Spinner() {
  return <span className="btn-mc-spinner" aria-hidden="true" />;
}
export default function ButtonCraftLabDemo() {
  const [lane, setLane] = useState<"before" | "after">("after");
  const [flags, setFlags] = useState<CraftFlags>({
    optical: true,
    surface: true,
    press: true,
    lock: true,
  });
  const [loadingView, setLoadingView] = useState(false);
  const [downAfter, setDownAfter] = useState(false);
  const [pressCount, setPressCount] = useState(0);
  const onCount = [flags.optical, flags.surface, flags.press, flags.lock].filter(Boolean).length;
  let note: string;
  if (loadingView) {
    note = flags.lock
      ? "ローディング幅固定 ON：右側はラベルを visibility: hidden で残し、スピナーを中央に重ねています。ボタンの幅は通常時とまったく同じです。"
      : "ローディング幅固定 OFF：右側もラベルがスピナーに置き換わり、ボタンが縮みます。左の素のボタンと同じガタつきです。";
  } else if (onCount === 4) {
    note =
      "4つすべて ON。右側は、アイコン側の余白が詰まり、上端に細い光の線が入り、押すとわずかに沈みます。ボタンを押したまま指をずらして離すと、途中でキャンセルしたときの戻り方も確かめられます。";
  } else if (onCount === 0) {
    note =
      "4つすべて OFF。右側は左の素のボタンと同じ見た目です。トグルを1つずつ ON にして、どの細部が何を変えるかを見比べてください。";
  } else {
    note = `右側に ${onCount} 個のクラフトを適用中です。押下スケールは、右側のボタンを実際に押している間だけ効きます。`;
  }
  const releaseAfter = () => setDownAfter(false);
  return (
    <Layout.DemoRoot demoId="button-craft-lab" demoState={lane} theme="63-button-micro-craft">
      <Layout.Row className="btn-mc-compare" gap={"cluster"}>
        <Surface.Preview
          data-spacing-exempt="before-demo"
          data-typography-exempt="before-demo"
          gap={"group"}
          data-demo-panel="before"
          className="btn-mc-panel"
        >
          <span className="btn-mc-kicker" data-salience="metadata">
            Before：素のボタン
          </span>
          <button
            type="button"
            className="btn-mc-plain"
            onClick={() => setPressCount(pressCount + 1)}
          >
            {loadingView ? (
              <Spinner />
            ) : (
              <span className="btn-mc-label">
                <PlayIcon optical={false} />
                <span>再生する</span>
              </span>
            )}
          </button>
        </Surface.Preview>
        <Surface.Preview gap={"group"} data-demo-panel="after" className="btn-mc-panel">
          <span className="btn-mc-kicker" data-salience="metadata">
            After：クラフト仕上げ（{onCount}/4）
          </span>
          <button
            type="button"
            className="btn-mc-craft"
            aria-busy={loadingView}
            data-optical={flags.optical ? "true" : undefined}
            data-surface={flags.surface ? "true" : undefined}
            data-press={flags.press ? "true" : undefined}
            data-lock={flags.lock ? "true" : undefined}
            data-loading={loadingView ? "true" : undefined}
            data-pressed={flags.press && downAfter ? "true" : undefined}
            onPointerDown={() => setDownAfter(true)}
            onPointerUp={releaseAfter}
            onPointerLeave={releaseAfter}
            onPointerCancel={releaseAfter}
            onClick={() => setPressCount(pressCount + 1)}
          >
            {loadingView && !flags.lock ? (
              <Spinner />
            ) : (
              <span
                className="btn-mc-label"
                data-hidden={loadingView && flags.lock ? "true" : undefined}
              >
                <PlayIcon optical={flags.optical} />
                <span>再生する</span>
              </span>
            )}
            {loadingView && flags.lock ? (
              <span className="btn-mc-overlay">
                <Spinner />
              </span>
            ) : null}
          </button>
        </Surface.Preview>
      </Layout.Row>
      <Layout.Stack className="btn-mc-toggles" gap={"group"}>
        <Content.Switch
          label="光学パディング（アイコン側を 4px 詰める）"
          checked={flags.optical}
          onChange={(event) => {
            setLane("after");
            setFlags({ ...flags, optical: event });
          }}
        ></Content.Switch>
        <Content.Switch
          label="内側ハイライト＋透過枠"
          checked={flags.surface}
          onChange={(checked) => setFlags({ ...flags, surface: checked })}
        ></Content.Switch>
        <Content.Switch
          label="押下スケール（押すと 0.97 倍）"
          checked={flags.press}
          onChange={(checked) => setFlags({ ...flags, press: checked })}
        ></Content.Switch>
        <Content.Switch
          label="ローディング幅固定"
          checked={flags.lock}
          onChange={(checked) => setFlags({ ...flags, lock: checked })}
        ></Content.Switch>
        <Content.Switch
          label="ローディング中の見た目にする"
          checked={loadingView}
          onChange={(checked) => setLoadingView(checked)}
        ></Content.Switch>
      </Layout.Stack>
      <Content.Caption salience="secondary">{note}</Content.Caption>
    </Layout.DemoRoot>
  );
}
