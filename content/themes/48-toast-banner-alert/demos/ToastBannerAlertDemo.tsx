import { useEffect, useRef, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type Version = "before" | "after";
type AfterSurface = "toast" | "banner" | "inline";
export default function ToastBannerAlertDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [surface, setSurface] = useState<AfterSurface>("inline");
  const [toastVisible, setToastVisible] = useState(false);
  const [undoToast, setUndoToast] = useState(false);
  const [bannerOn, setBannerOn] = useState(true);
  const [inlineError, setInlineError] = useState(true);
  const [log, setLog] = useState("");
  const undoTimerRef = useRef<number | null>(null);
  const before = version === "before";
  useEffect(
    () => () => {
      if (undoTimerRef.current !== null) window.clearTimeout(undoTimerRef.current);
    },
    [],
  );
  useEffect(() => {
    if (!before || !toastVisible) return;
    const t = window.setTimeout(() => {
      setToastVisible(false);
      setLog("Before：2秒でトーストが消え、エラー理由を読み切れませんでした。");
    }, 2000);
    return () => window.clearTimeout(t);
  }, [before, toastVisible]);
  const fireBeforeError = () => {
    setToastVisible(true);
    setLog("決済エラーを2秒トーストで表示しています…");
  };
  const fireAfter = () => {
    if (surface === "toast") {
      setUndoToast(true);
      setLog("軽微な完了を Undo 付きトーストで表示（5秒以上）。");
      if (undoTimerRef.current !== null) window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = window.setTimeout(() => {
        setUndoToast(false);
        undoTimerRef.current = null;
      }, 6000);
    } else if (surface === "banner") {
      setBannerOn(true);
      setLog("オフライン状態を上部バナーで常駐表示します。");
    } else {
      setInlineError(true);
      setLog("修正必須エラーをインラインアラートに固定しました。");
    }
  };
  return (
    <Layout.DemoRoot demoId="toast-banner-alert" demoState={version} theme="48-toast-banner-alert">
      <Content.Segmented label="表示バージョン">
        <button
          type="button"
          role="tab"
          aria-selected={version === "before"}
          onClick={() => setVersion("before")}
        >
          Before（破綻例）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => setVersion("after")}
        >
          After（設計済み）
        </button>
      </Content.Segmented>
      {!before ? (
        <Content.Segmented label="After の部品">
          {(
            [
              ["inline", "Inline Alert"],
              ["banner", "Top Banner"],
              ["toast", "Toast + Undo"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={surface === key}
              onClick={() => setSurface(key)}
            >
              {label}
            </button>
          ))}
        </Content.Segmented>
      ) : null}
      <Surface.Preview className="phone-frame fb-stage">
        {bannerOn && !before && surface === "banner" ? (
          <Layout.Row className="fb-banner" role="status" gap={"pair"}>
            <span>オフラインです。変更はローカル保存され、接続復帰後に自動同期します。</span>
            <Surface.Button type="button" onClick={() => setBannerOn(false)}>
              再接続
            </Surface.Button>
          </Layout.Row>
        ) : null}
        <Surface.Card inset={"group"} gap={"group"} as="article">
          <p data-salience="primary">お支払い確認</p>
          <p data-salience="supporting">カード番号: •••• 4242</p>
          {inlineError && !before && surface === "inline" ? (
            <div className="fb-inline-alert" role="alert">
              <p data-salience="primary">カードの有効期限が切れています</p>
              <p data-salience="supporting">
                別のカードを登録するか、有効期限を更新してから決済をやり直してください。
              </p>
              <Surface.Button type="button" onClick={() => setInlineError(false)}>
                カード情報を更新する
              </Surface.Button>
            </div>
          ) : null}
          <Surface.PrimaryButton onClick={before ? fireBeforeError : fireAfter}>
            {before ? "決済を実行する（エラー再現）" : "フィードバックを表示"}
          </Surface.PrimaryButton>
        </Surface.Card>
        {before && toastVisible ? (
          <div className="fb-toast-bad" role="status" aria-live="assertive">
            エラーコード E-4021:
            決済に失敗しました。カードの有効期限またはセキュリティコードを確認してください。
          </div>
        ) : null}
        {!before && undoToast && surface === "toast" ? (
          <button type="button" className="fb-toast-good" onClick={() => setUndoToast(false)}>
            <span>1件をアーカイブしました</span>
            <span className="fb-undo">元に戻す</span>
          </button>
        ) : null}
      </Surface.Preview>
      {log ? <Content.Caption salience="supporting">{log}</Content.Caption> : null}
      <Content.Caption salience="supporting">
        {before
          ? "Before：対応必須エラーを自動消滅トーストに出し、読み切る前に消えます。"
          : "After：修正必須＝Inline、継続状態＝Banner、軽微完了＝Undo付きToast（4秒以上）。"}
      </Content.Caption>
      <Content.Caption salience="supporting">
        Before では決済エラーが2秒で消えてしまう危険なトーストを再現しています。After に切り替えて
        Toast / Banner / Inline Alert の役割分担を比較してください。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
