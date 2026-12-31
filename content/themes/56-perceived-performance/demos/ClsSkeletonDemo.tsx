import { useEffect, useRef, useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";

const LOAD_MS = 800;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function loadDelayMs(): number {
  return prefersReducedMotion() ? 0 : LOAD_MS;
}

export default function ClsSkeletonDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [loaded, setLoaded] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);
  const [ctaNote, setCtaNote] = useState("下のボタン位置が読み込みで動かないか確認してください");
  const timerRef = useRef<number | null>(null);
  const isAfter = mode === "after";

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    },
    [],
  );

  const startLoad = () => {
    clearTimer();
    setLoaded(false);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setLoaded(true);
    }, loadDelayMs());
  };

  const reload = () => {
    setReloadCount((count) => count + 1);
    startLoad();
  };

  return (
    <Layout.DemoRoot
      data-crap-exempt="preview-demo"
      data-spacing-exempt="preview-demo"
      demoId="cls-skeleton"
      state={mode}
    >
      <Content.Segmented label="CLS とスケルトンの比較">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => {
            setMode("before");
            clearTimer();
            setLoaded(false);
          }}
        >
          Before（CLS発生）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => {
            setMode("after");
            clearTimer();
            setLoaded(false);
          }}
        >
          After（高さ予約スケルトン）
        </button>
      </Content.Segmented>

      <Surface.Preview gap="cluster" hook="perf-stage" data-reload-count={String(reloadCount)}>
        <Layout.Row gap="pair">
          <p data-salience="metadata">
            {isAfter
              ? "After：実形状と高さを合わせたスケルトン（CLS = 0）"
              : "Before：高さ未確保（読み込み後にボタンが下へズレる）"}
          </p>
          <Surface.Button variant="secondary" type="button" onClick={reload}>
            再読み込み
          </Surface.Button>
        </Layout.Row>

        <Inset.Pad inset="group" gap="section" hook="perf-banner-shell">
          {loaded ? (
            <div className="perf-banner perf-banner--loaded">
              バナー画像が読み込まれました（高さ 72px）
            </div>
          ) : isAfter ? (
            <div className="perf-banner perf-banner--skeleton" aria-hidden="true">
              スケルトン（72px を事前確保）
            </div>
          ) : null}

          <Surface.PrimaryButton
            type="button"
            onClick={() => setCtaNote("タップ成功 — ボタン位置はそのまま")}
          >
            今すぐタップしたいボタン
          </Surface.PrimaryButton>
        </Inset.Pad>

        <p data-salience="metadata">{ctaNote}</p>
      </Surface.Preview>

      <Content.Caption salience="supporting">
        『再読み込み』を押して、下のボタン位置がどう動くか比べてください。Before
        では押そうとした瞬間にボタンが逃げて誤タップを誘発します。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
