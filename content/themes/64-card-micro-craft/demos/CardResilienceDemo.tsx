import { useEffect, useRef, useState } from "react";

type TitleMode = "one" | "three";
type ImageMode = "loaded" | "loading" | "failed";
type MetaMode = "few" | "many";
type PhotoKind = "warm" | "pale" | "cool";

type SampleCard = {
  title: string;
  metaFew: string;
  metaMany: string[];
  photo: PhotoKind;
  footer: string;
};

const SAMPLES: SampleCard[] = [
  {
    title: "味噌汁",
    metaFew: "15分",
    metaMany: ["15分", "2人分", "和食", "保存 42"],
    photo: "warm",
    footer: "レシピを見る",
  },
  {
    title: "週末に作りたい、根菜たっぷりの具だくさん味噌汁と、だしの取り方まで丁寧にまとめたレシピ",
    metaFew: "30分",
    metaMany: ["30分", "3人分", "作り置き", "保存 1,204", "更新 12/20"],
    photo: "pale",
    footer: "レシピを見る",
  },
  {
    title: "鶏の照り焼き",
    metaFew: "20分",
    metaMany: ["20分", "2人分", "主菜"],
    photo: "cool",
    footer: "レシピを見る",
  },
];

function PhotoArt({ kind }: { kind: PhotoKind }) {
  return (
    <div className="card-mc-photo" data-kind={kind} aria-hidden="true">
      <span className="card-mc-photo-sun" />
      <span className="card-mc-photo-hill" />
      <span className="card-mc-photo-hill-far" />
    </div>
  );
}

function BrokenIcon() {
  return (
    <svg className="card-mc-broken" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M4 16 L9 11 L12 14 L15 10 L20 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M3 3 L21 21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function MediaBox({ mode, fixed, photo }: { mode: ImageMode; fixed: boolean; photo: PhotoKind }) {
  return (
    <div
      className="card-mc-res-media"
      data-fixed={fixed ? "true" : undefined}
      data-mode={mode}
      data-photo={photo}
    >
      {mode === "loaded" ? <PhotoArt kind={photo} /> : null}
      {mode === "loading" ? (
        <div className="card-mc-shimmer" role="status">
          読み込み中
        </div>
      ) : null}
      {mode === "failed" ? (
        <div className="card-mc-failed">
          <BrokenIcon />
          {fixed ? <span>画像なし</span> : null}
        </div>
      ) : null}
    </div>
  );
}

function ResilienceGrid({
  crafted,
  titleMode,
  imageMode,
  metaMode,
}: {
  crafted: boolean;
  titleMode: TitleMode;
  imageMode: ImageMode;
  metaMode: MetaMode;
}) {
  const refs = useRef<(HTMLElement | null)[]>([]);
  const [heights, setHeights] = useState<number[]>([]);

  useEffect(() => {
    const measure = () => {
      void crafted;
      void titleMode;
      void imageMode;
      void metaMode;
      const next = refs.current.map((el) =>
        el ? Math.round(el.getBoundingClientRect().height) : 0,
      );
      setHeights(next);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [crafted, titleMode, imageMode, metaMode]);

  const spread = heights.length === 3 ? Math.max(...heights) - Math.min(...heights) : 0;

  const body = (
    <>
      <span className="card-mc-kicker" data-salience="metadata">
        {crafted ? "After：aspect-ratio・line-clamp・高さ揃え" : "Before：成り行きの高さ"}
      </span>
      <div className="card-mc-res-grid" data-crafted={crafted ? "true" : undefined}>
        {SAMPLES.map((sample, index) => {
          const title = titleMode === "one" && index === 1 ? "根菜の味噌汁" : sample.title;
          return (
            <article
              key={sample.title}
              className={crafted ? "card-mc-res-after" : "card-mc-res-before"}
              ref={(el) => {
                refs.current[index] = el;
              }}
            >
              <MediaBox mode={imageMode} fixed={crafted} photo={sample.photo} />
              <div className="card-mc-res-copy">
                <p className={crafted ? "card-mc-title-clamp" : undefined} data-salience="primary">
                  {title}
                </p>
                {metaMode === "few" ? (
                  <p data-salience="secondary">{sample.metaFew}</p>
                ) : (
                  <p className="card-mc-meta-many" data-salience="secondary">
                    {sample.metaMany.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </p>
                )}
                {crafted ? null : (
                  <p className="card-mc-res-footer" data-salience="secondary">
                    {sample.footer}
                  </p>
                )}
              </div>
              {crafted ? (
                <p className="card-mc-res-footer" data-salience="secondary">
                  {sample.footer}
                </p>
              ) : null}
            </article>
          );
        })}
      </div>
      <p className="demo-measure" data-salience="secondary">
        3枚の高さの差：{spread}px
        {heights.length === 3 ? `（${heights.join(" / ")}px）` : ""}
      </p>
    </>
  );

  if (!crafted) {
    return (
      <div
        className="card-mc-res-block"
        data-demo-panel="before"
        data-spacing-exempt="before-demo"
        data-typography-exempt="before-demo"
      >
        {body}
      </div>
    );
  }

  return (
    <div className="card-mc-res-block" data-demo-panel="after">
      {body}
    </div>
  );
}

export default function CardResilienceDemo() {
  const [lane, setLane] = useState<"before" | "after">("after");
  const [titleMode, setTitleMode] = useState<TitleMode>("three");
  const [imageMode, setImageMode] = useState<ImageMode>("failed");
  const [metaMode, setMetaMode] = useState<MetaMode>("many");

  return (
    <div
      className="demo"
      data-demo-id="card-resilience"
      data-demo-state={lane}
      data-theme="64-card-micro-craft"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="タイトルの行数"
      >
        <button
          type="button"
          role="tab"
          aria-selected={titleMode === "one"}
          onClick={() => {
            setLane("after");
            setTitleMode("one");
          }}
        >
          タイトル1行
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={titleMode === "three"}
          onClick={() => setTitleMode("three")}
        >
          タイトル3行
        </button>
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="画像の状態"
      >
        <button
          type="button"
          role="tab"
          aria-selected={imageMode === "loaded"}
          onClick={() => setImageMode("loaded")}
        >
          画像あり
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={imageMode === "loading"}
          onClick={() => setImageMode("loading")}
        >
          読み込み中
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={imageMode === "failed"}
          onClick={() => setImageMode("failed")}
        >
          画像失敗
        </button>
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="メタ情報の量"
      >
        <button
          type="button"
          role="tab"
          aria-selected={metaMode === "few"}
          onClick={() => setMetaMode("few")}
        >
          メタ情報 少
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={metaMode === "many"}
          onClick={() => setMetaMode("many")}
        >
          メタ情報 多
        </button>
      </div>
      <div className="preview-frame card-mc-res-stage" data-preview-frame="" data-coupling="group">
        <ResilienceGrid
          crafted={false}
          titleMode={titleMode}
          imageMode={imageMode}
          metaMode={metaMode}
        />
        <ResilienceGrid
          crafted={true}
          titleMode={titleMode}
          imageMode={imageMode}
          metaMode={metaMode}
        />
      </div>
      <p className="demo-note" data-salience="secondary">
        Before
        は、画像の縦横比がまちまちで、失敗すると画像の場所がつぶれ、長いタイトルがそのまま伸びます。After
        は、画像の枠を 16:9
        で確保し、タイトルを2行で止めて2行分の高さを予約し、フッターを下端に寄せるので、3枚の下端とフッターの位置が揃います。
      </p>
    </div>
  );
}
