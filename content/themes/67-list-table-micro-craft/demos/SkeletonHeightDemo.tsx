import { useState } from "react";

type Version = "before" | "after";

const ROWS = [
  { title: "請求書の確認", meta: "経理 · 今日", value: "12,800円" },
  { title: "アイコンの差し替え", meta: "デザイン · 昨日", value: "3,200円" },
  { title: "月次レポート", meta: "企画 · 12/20", value: "8,640円" },
];

export default function SkeletonHeightDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [loading, setLoading] = useState(true);

  return (
    <div
      className="demo"
      data-demo-id="skeleton-height"
      data-demo-state={version}
      data-theme="67-list-table-micro-craft"
    >
      <div className="segmented" data-layout="row" role="tablist" aria-label="表示バージョン">
        <button
          type="button"
          role="tab"
          aria-selected={version === "before"}
          onClick={() => setVersion("before")}
        >
          Before（行が伸びる）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => setVersion("after")}
        >
          After（56px 固定）
        </button>
      </div>
      <div className="segmented" data-layout="row" role="tablist" aria-label="読み込み状態">
        <button type="button" role="tab" aria-selected={loading} onClick={() => setLoading(true)}>
          読み込み中
        </button>
        <button type="button" role="tab" aria-selected={!loading} onClick={() => setLoading(false)}>
          実データ
        </button>
      </div>
      {version === "before" ? (
        <>
          <p data-salience="primary">Before：低いスケルトン行</p>
          <div className="skel-mc-panel">
            {ROWS.map((row) => (
              <div
                key={row.title}
                className="skel-mc-row"
                data-variant="before"
                data-loading={loading ? "true" : "false"}
              >
                {loading ? (
                  <>
                    <span className="skel-mc-bone skel-mc-bone-sm" />
                    <span className="skel-mc-bone skel-mc-bone-lg" />
                  </>
                ) : (
                  <>
                    <span className="skel-mc-avatar">{row.title.slice(0, 1)}</span>
                    <span>
                      <span className="skel-mc-title">{row.title}</span>
                      <span className="skel-mc-meta">{row.meta}</span>
                    </span>
                    <span className="skel-mc-value">{row.value}</span>
                  </>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <p data-salience="primary">After：行高 56px 固定</p>
          <div className="skel-mc-panel">
            {ROWS.map((row) => (
              <div
                key={row.title}
                className="skel-mc-row"
                data-variant="after"
                data-loading={loading ? "true" : "false"}
              >
                {loading ? (
                  <>
                    <span className="skel-mc-bone skel-mc-bone-md" />
                    <span className="skel-mc-bone skel-mc-bone-lg" />
                    <span className="skel-mc-bone skel-mc-bone-val" />
                  </>
                ) : (
                  <>
                    <span className="skel-mc-avatar">{row.title.slice(0, 1)}</span>
                    <span>
                      <span className="skel-mc-title">{row.title}</span>
                      <span className="skel-mc-meta">{row.meta}</span>
                    </span>
                    <span className="skel-mc-value">{row.value}</span>
                  </>
                )}
              </div>
            ))}
          </div>
        </>
      )}
      <p className="demo-note" data-salience="supporting">
        Before は実データで各行が伸び（約 +20px/行）、After は 56px のまま中身だけ入れ替わります。
      </p>
    </div>
  );
}
