import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";
export default function SafeAreaDemo() {
  const [version, setVersion] = useState<"before" | "after">("before");
  const [place, setPlace] = useState<"bottom" | "top">("bottom");
  const [keyboard, setKeyboard] = useState(false);
  const before = version === "before";
  const scenario = `${place}-${before ? "before" : "after"}${keyboard && place === "bottom" ? "-keyboard" : ""}`;
  return (
    <Layout.DemoRoot
      demoId="safe-area"
      demoState={version}
      theme="71-toast-banner-alert-micro-craft"
    >
      <Content.Segmented label="配置">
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
      </Content.Segmented>
      <Content.Segmented label="縦位置">
        <button
          type="button"
          role="tab"
          aria-selected={place === "bottom"}
          onClick={() => setPlace("bottom")}
        >
          下端に出す
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={place === "top"}
          onClick={() => setPlace("top")}
        >
          上端に出す
        </button>
      </Content.Segmented>
      <Content.Switch
        label="キーボードを出す"
        checked={keyboard}
        onChange={(checked) => setKeyboard(checked)}
      ></Content.Switch>
      <Surface.Preview gap={"group"} className="tba-phone-wrap">
        <div className="tba-phone" data-scenario={scenario}>
          <div className="tba-phone-status" data-salience="tertiary">
            9:41
          </div>
          <div className="tba-phone-content">
            <p data-salience="primary">受信トレイ</p>
            <p data-salience="secondary">デザインレビューの依頼</p>
            <p data-salience="secondary">週次レポート</p>
            <p data-salience="secondary">コメントへの返信</p>
          </div>
          {!keyboard ? (
            <div className="tba-fab" aria-hidden="true">
              ＋
            </div>
          ) : null}
          <div
            className="tba-phone-toast"
            data-salience="supporting"
            data-overlap={before && place === "bottom" ? "true" : "false"}
          >
            保存しました
          </div>
          {!keyboard ? (
            <div className="tba-tabbar" aria-hidden="true">
              <span>ホーム</span>
              <span>検索</span>
              <span>通知</span>
              <span>設定</span>
            </div>
          ) : (
            <div className="tba-keyboard" aria-hidden="true">
              キーボード
            </div>
          )}
        </div>
      </Surface.Preview>
      <p data-salience="secondary">
        {place === "top"
          ? before
            ? "上端でも、ステータスバーの時刻に重なると読みにくくなります。"
            : "上端に出す場合は、ステータスバーとナビゲーションの下に置きます。下部のタブバーとはぶつかりません。"
          : before
            ? "トーストがタブバーとホームインジケータに重なり、タブを押せません。"
            : keyboard
              ? "キーボードが出ているので、その高さの上に隙間を置きます。タブバーはキーボードの下に隠れています。"
              : "タブバーと Safe Area の上にトーストを置きます。タブも右下の追加ボタンも押せます。"}
      </p>
    </Layout.DemoRoot>
  );
}
