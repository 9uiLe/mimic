import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type Mode = "before" | "after";
export default function LayeredShadowDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const isAfter = mode === "after";
  return (
    <Layout.DemoRoot demoId="layered-shadow" demoState={mode} theme="53-optical-alignment-detail">
      <Content.Segmented label="単一シャドウと多層シャドウ">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（単一の濃い影）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（3層の薄い影）
        </button>
      </Content.Segmented>
      <Surface.Preview gap={"cluster"} className="layered-shadow-stage">
        <article
          className={
            isAfter
              ? "layered-shadow-card layered-shadow-card--layered"
              : "layered-shadow-card layered-shadow-card--harsh"
          }
        >
          <p data-salience="primary">
            {isAfter ? "多層シャドウで自然な浮き上がり" : "1層の濃い影で周囲が汚れて見える"}
          </p>
          <p data-salience="secondary">
            {isAfter
              ? "接地影（1〜2px）＋中間影（6〜16px）＋拡散影（16〜32px）を低不透明度で重ね、環境光に近い奥行きを作ります。"
              : "不透明度を上げた単一 box-shadow は、特にライトモードでカード周辺が黒く滲み、安っぽい印象になります。"}
          </p>
        </article>
      </Surface.Preview>
      <Content.Caption salience="supporting">
        After では elevation トークン相当の3層を CSS
        で重ねています。ダークモードでは影の代わりに面輝度差とヘアライン境界を優先します（テーマ27と併用）。
      </Content.Caption>
      <Content.Caption salience="supporting">
        同じカードでも、影の重ね方で「汚れ」に見えるか「自然な高さ」に見えるかが変わります。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
