import { useRef, useState } from "react";

type Item = { key: number; id: string; text: string; rev: number };

const PICKS = [
  { id: "comment", text: "コメントを送信しました" },
  { id: "link", text: "リンクをコピーしました" },
  { id: "follow", text: "フォローしました" },
];

const MAX = 3;

export default function StackDemo() {
  const [version, setVersion] = useState<"before" | "after">("before");
  const [items, setItems] = useState<Item[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState("通知を追加して比べてください。");
  const seq = useRef(1);
  const cycle = useRef(0);
  const before = version === "before";

  const add = (id: string, text: string) => {
    setItems((prev) => {
      if (!before) {
        const found = prev.find((item) => item.id === id);
        if (found) {
          const rev = found.rev + 1;
          setNote(`同じ「${text}」を ${rev} 回目として更新しました。`);
          return [{ ...found, rev }, ...prev.filter((item) => item.id !== id)];
        }
      }
      const key = seq.current++;
      const next = [{ key, id, text, rev: 1 }, ...prev];
      setNote(
        before
          ? `通知が ${next.length} 枚に積み上がりました。`
          : `手前最大 ${MAX} 枚を重ね表示します。`,
      );
      return next;
    });
  };

  const shown = !before && !expanded ? items.slice(0, MAX) : items;

  return (
    <div
      className="demo"
      data-demo-id="stack"
      data-demo-state={version}
      data-theme="71-toast-banner-alert-micro-craft"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="表示バージョン"
      >
        <button
          type="button"
          role="tab"
          aria-selected={before}
          onClick={() => {
            setVersion("before");
            setItems([]);
          }}
        >
          Before：全部積む
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            setVersion("after");
            setItems([]);
          }}
        >
          After：圧縮・集約
        </button>
      </div>
      <div
        className="tba-stack-stage"
        onPointerEnter={() => !before && setExpanded(true)}
        onPointerLeave={() => !before && setExpanded(false)}
      >
        {shown.map((item, index) => (
          <div
            key={item.key}
            className="tba-stack-toast"
            data-collapsed={!before && !expanded ? "true" : "false"}
            data-stack-i={String(Math.min(index, 2))}
          >
            {item.text}
            {item.rev > 1 ? `（${item.rev}回目）` : ""}
          </div>
        ))}
      </div>
      <div data-layout="row" data-coupling="group" className="tba-actions">
        <button
          type="button"
          className="tba-primary-btn"
          onClick={() => {
            const pick = PICKS[cycle.current % PICKS.length];
            if (!pick) return;
            cycle.current += 1;
            add(`${pick.id}-${cycle.current}`, pick.text);
          }}
        >
          通知を追加
        </button>
        <button type="button" className="tba-btn" onClick={() => add("save", "保存しました")}>
          保存完了を出す
        </button>
        <button
          type="button"
          className="tba-btn"
          onClick={() => {
            setItems([]);
            setNote("リセットしました。");
          }}
        >
          リセット
        </button>
      </div>
      <p data-salience="secondary">{note}</p>
    </div>
  );
}
