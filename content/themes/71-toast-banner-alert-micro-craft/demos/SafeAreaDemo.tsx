import { useState } from "react";

export default function SafeAreaDemo() {
  const [version, setVersion] = useState<"before" | "after">("before");
  const [place, setPlace] = useState<"bottom" | "top">("bottom");
  const [keyboard, setKeyboard] = useState(false);
  const before = version === "before";

  const scenario = `${place}-${before ? "before" : "after"}${keyboard && place === "bottom" ? "-keyboard" : ""}`;

  return (
    <div
      className="demo"
      data-demo-id="safe-area"
      data-demo-state={version}
      data-theme="71-toast-banner-alert-micro-craft"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="配置"
      >
        <button
          type="button"
          role="tab"
          aria-selected={before}
          onClick={() => setVersion("before")}
        >
          Before：下端に貼る
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => setVersion("after")}
        >
          After：操作を避ける
        </button>
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="縦位置"
      >
        <button
          type="button"
          role="tab"
          aria-selected={place === "bottom"}
          onClick={() => setPlace("bottom")}
        >
          下端
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={place === "top"}
          onClick={() => setPlace("top")}
        >
          上端
        </button>
      </div>
      <label className="tba-toggle" data-salience="supporting">
        <input
          type="checkbox"
          checked={keyboard}
          onChange={(e) => setKeyboard(e.currentTarget.checked)}
        />
        キーボードを出す
      </label>
      <div className="tba-phone" data-scenario={scenario}>
        <div className="tba-phone-content">
          <p data-salience="primary">受信トレイ</p>
          <p data-salience="secondary">デザインレビューの依頼</p>
        </div>
        <div
          className="tba-phone-toast"
          data-salience="supporting"
          data-overlap={before && place === "bottom" ? "true" : "false"}
        >
          保存しました
        </div>
        {!keyboard ? (
          <div className="tba-tabbar" aria-hidden="true" />
        ) : (
          <div className="tba-keyboard" aria-hidden="true">
            キーボード
          </div>
        )}
      </div>
      <p data-salience="secondary">
        {place === "bottom" && before
          ? "トーストがタブバーとホームインジケータに重なります。"
          : place === "bottom" && !before
            ? keyboard
              ? "キーボード表示時は、その上に隙間を置きます。"
              : "タブバーと Safe Area の上にトーストを置きます。"
            : "上端はステータスバーの下に余白を置きます。"}
      </p>
    </div>
  );
}
