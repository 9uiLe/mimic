import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type Leading = "tight" | "comfortable";
type BodySize = "sm" | "md" | "lg";
type Tracking = "tight" | "normal" | "wide";
const BODY =
  "鍋に湯を沸かし、塩をひとつまみ入れます。パスタを表示時間より1分短く茹で、茹で汁を少し取り分けておきます。フライパンでにんにくとオリーブオイルを弱火で熱し、香りが立ったら茹でたパスタと茹で汁を加えて手早く和えます。";
export default function RecipeArticleDemo() {
  const [leading, setLeading] = useState<Leading>("comfortable");
  const [bodySize, setBodySize] = useState<BodySize>("md");
  const [tracking, setTracking] = useState<Tracking>("normal");
  return (
    <Layout.DemoRoot demoId="recipe-article" demoState="after" theme="04-typography">
      <Content.Segmented label="行間">
        <button
          type="button"
          role="tab"
          aria-selected={leading === "tight"}
          onClick={() => setLeading("tight")}
        >
          行間 1.2
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={leading === "comfortable"}
          onClick={() => setLeading("comfortable")}
        >
          行間 1.75
        </button>
      </Content.Segmented>
      <Content.Segmented label="本文サイズ">
        {(
          [
            ["sm", "本文 13px"],
            ["md", "本文 16px"],
            ["lg", "本文 19px"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={bodySize === value}
            onClick={() => setBodySize(value)}
          >
            {label}
          </button>
        ))}
      </Content.Segmented>
      <Content.Segmented label="字間">
        {(
          [
            ["tight", "字間 詰め"],
            ["normal", "字間 標準"],
            ["wide", "字間 広げ"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tracking === value}
            onClick={() => setTracking(value)}
          >
            {label}
          </button>
        ))}
      </Content.Segmented>
      <Surface.Preview
        data-typography-exempt="typography-demo"
        gap={"group"}
        className="preview-card"
        as="article"
      >
        <p data-salience="metadata">基本のレシピ · 15分</p>
        <p data-salience="primary">にんにくとオリーブオイルのパスタ</p>
        <p
          data-recipe-body
          data-body-size={bodySize}
          data-body-leading={leading}
          data-body-tracking={tracking}
        >
          {BODY}
        </p>
        <p className="muted" data-salience="metadata">
          本文 {bodySize === "sm" ? "13" : bodySize === "lg" ? "19" : "16"}px ／ 行間{" "}
          {leading === "tight" ? "1.2" : "1.75"} ／ 字間{" "}
          {tracking === "tight" ? "詰め" : tracking === "wide" ? "広げ" : "標準"}
        </p>
      </Surface.Preview>
      <Content.Caption salience="secondary">
        行間 1.2 では、行と行の隙間がほとんどなく、漢字の塊が上下にくっついて見えます。1.75
        にすると行の通り道ができ、目が自然に次の行へ進みます。
      </Content.Caption>
      <Content.Caption salience="supporting">
        行間 1.2
        では、行と行の隙間がほとんどなく、漢字の塊が上下にくっついて見えます。次の行へ視線を移すときに、同じ行を読み返したり行を飛ばしたりしやすくなります。1.75
        にすると行の通り道ができ、目が自然に次の行へ進みます。
      </Content.Caption>
      <Content.Caption salience="supporting">
        本文 13px
        は一覧の補足なら使えますが、手順を読む文章としては小さく、行間を広げても疲れやすくなります。字間を詰めると漢字同士が窮屈になり、広げすぎると一文字ずつ拾う読み方になって、文章のまとまりが弱くなります。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
