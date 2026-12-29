import { useEffect, useRef, useState } from "react";

type Version = "before" | "after";

const ROWS = [
  { title: "請求書の確認", meta: "経理 ・ 今日", value: "12,800円" },
  { title: "アイコンの差し替え", meta: "デザイン ・ 昨日", value: "3,200円" },
  { title: "月次レポート", meta: "企画 ・ 12/20", value: "8,640円" },
  { title: "問い合わせ対応", meta: "サポート ・ 12/18", value: "1,500円" },
];

function SkeletonPane({
  crafted,
  loading,
  height,
  jump,
  paneRef,
}: {
  crafted: boolean;
  loading: boolean;
  height: number;
  jump: number | null;
  paneRef: (node: HTMLDivElement | null) => void;
}) {
  return (
    <div data-demo-panel={crafted ? "after" : "before"}>
      <p data-salience="primary">
        {crafted ? "After：行の高さを実データと一致" : "Before：スケルトンの行が低い"}
      </p>
      <div className="preview-frame skel-mc-panel" ref={paneRef}>
        {ROWS.map((row) => (
          <div
            key={row.title}
            className="skel-mc-row"
            data-variant={crafted ? "after" : "before"}
            data-loading={loading ? "true" : "false"}
          >
            {loading ? (
              <>
                <span
                  className={
                    crafted ? "skel-mc-bone skel-mc-bone-md" : "skel-mc-bone skel-mc-bone-sm"
                  }
                />
                <span className="skel-mc-copy">
                  <span className="skel-mc-bone skel-mc-bone-lg" />
                  <span className="skel-mc-bone skel-mc-bone-sub" />
                </span>
                {crafted ? <span className="skel-mc-bone skel-mc-bone-val" /> : null}
              </>
            ) : (
              <>
                <span className="skel-mc-avatar">{row.title.slice(0, 1)}</span>
                <span className="skel-mc-copy">
                  <span className="skel-mc-title">{row.title}</span>
                  <span className="skel-mc-meta">{row.meta}</span>
                </span>
                <span className="skel-mc-value">{row.value}</span>
              </>
            )}
          </div>
        ))}
      </div>
      <p className="demo-measure">
        いまの高さ {height}px
        {jump !== null ? ` ／ 読み込み中からの変化 ${jump > 0 ? "+" : ""}${jump}px` : ""}
      </p>
    </div>
  );
}

export default function SkeletonHeightDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [loading, setLoading] = useState(true);
  const beforeRef = useRef<HTMLDivElement | null>(null);
  const afterRef = useRef<HTMLDivElement | null>(null);
  const [beforeH, setBeforeH] = useState(0);
  const [afterH, setAfterH] = useState(0);
  const beforeLoad = useRef(0);
  const afterLoad = useRef(0);
  const [beforeJump, setBeforeJump] = useState<number | null>(null);
  const [afterJump, setAfterJump] = useState<number | null>(null);

  useEffect(() => {
    const before = beforeRef.current ? beforeRef.current.getBoundingClientRect().height : 0;
    const after = afterRef.current ? afterRef.current.getBoundingClientRect().height : 0;
    setBeforeH(Math.round(before));
    setAfterH(Math.round(after));
    if (!loading) {
      if (beforeLoad.current > 0) setBeforeJump(Math.round(before - beforeLoad.current));
      if (afterLoad.current > 0) setAfterJump(Math.round(after - afterLoad.current));
    } else {
      beforeLoad.current = before;
      afterLoad.current = after;
    }
  }, [loading]);

  return (
    <div
      className="demo"
      data-demo-id="skeleton-height"
      data-demo-state={version}
      data-theme="67-list-table-micro-craft"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="読み込み状態"
      >
        <button
          type="button"
          role="tab"
          aria-selected={loading}
          onClick={() => {
            setLoading(true);
            setVersion("before");
          }}
        >
          読み込み中
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!loading}
          onClick={() => {
            setLoading(false);
            setVersion("after");
          }}
        >
          実データ
        </button>
      </div>
      <SkeletonPane
        crafted={false}
        loading={loading}
        height={beforeH}
        jump={beforeJump}
        paneRef={(node) => {
          beforeRef.current = node;
        }}
      />
      <SkeletonPane
        crafted
        loading={loading}
        height={afterH}
        jump={afterJump}
        paneRef={(node) => {
          afterRef.current = node;
        }}
      />
      <p className="demo-note" data-salience="supporting">
        この線より下は、リストの高さが変わると一緒に動きます。Before
        で「実データ」に切り替えると、この位置が下がります。
      </p>
    </div>
  );
}
