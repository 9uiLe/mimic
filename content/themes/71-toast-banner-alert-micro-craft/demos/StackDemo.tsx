import { useRef, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type Item = { key: number; id: string; text: string; rev: number };

const PICKS = [
  { id: "comment", text: "コメントを送信しました" },
  { id: "link", text: "リンクをコピーしました" },
  { id: "follow", text: "フォローしました" },
  { id: "archive", text: "アーカイブしました" },
];

const MAX = 3;

export default function StackDemo() {
  const [version, setVersion] = useState<"before" | "after">("before");
  const [items, setItems] = useState<Item[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState(
    "「通知を追加」を連打するか、「保存完了を出す」を何度か押してください。",
  );
  const seq = useRef(1);
  const cycle = useRef(0);
  const before = version === "before";

  const add = (id: string, text: string) => {
    setItems((prev) => {
      if (!before) {
        const found = prev.find((item) => item.id === id);
        if (found) {
          const rev = found.rev + 1;
          setNote(
            `同じ「${text}」なので、新しい1枚は足さず、既存の1枚を ${rev} 回目として更新しました。`,
          );
          return [{ ...found, rev }, ...prev.filter((item) => item.id !== id)];
        }
      }
      const key = seq.current;
      seq.current += 1;
      const next = [{ key, id, text, rev: 1 }, ...prev];
      if (before) {
        setNote(`通知が ${next.length} 枚になりました。同じ内容でも、縦に積み上がります。`);
      } else {
        const hidden = Math.max(0, next.length - MAX);
        setNote(
          hidden > 0
            ? `通知は ${next.length} 件ですが、見えるのは手前の ${MAX} 枚です。残り ${hidden} 件は後ろで待っています。`
            : `通知が ${next.length} 枚です。3枚までは奥行きをつけて重ねます。`,
        );
      }
      return next;
    });
  };

  const shown = !before && !expanded ? items.slice(0, MAX) : items;

  return (
    <Layout.DemoRoot
      data-spacing-exempt="preview-demo"
      demoId="stack"
      state={version}
      theme="71-toast-banner-alert-micro-craft"
    >
      <Content.Segmented label="表示バージョン">
        <button
          type="button"
          role="tab"
          aria-selected={before}
          onClick={() => {
            setVersion("before");
            setItems([]);
            setExpanded(false);
            cycle.current = 0;
            setNote("モードを切り替えました。通知を追加して比べてください。");
          }}
        >
          Before：全部縦に積む
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            setVersion("after");
            setItems([]);
            setExpanded(false);
            cycle.current = 0;
            setNote("モードを切り替えました。通知を追加して比べてください。");
          }}
        >
          After：圧縮して集約
        </button>
      </Content.Segmented>
      <Surface.Preview
        gap="pair"
        hook="tba-stack-stage"
        onPointerEnter={() => !before && setExpanded(true)}
        onPointerLeave={() => !before && setExpanded(false)}
      >
        <p className="tba-stack-caption" data-salience="tertiary">
          作業中の画面
        </p>
        {shown.map((item, index) => (
          <div
            key={item.key}
            className="tba-stack-toast"
            data-collapsed={!before && !expanded ? "true" : "false"}
            data-stack-i={String(Math.min(index, 5))}
          >
            {item.text}
            {item.rev > 1 ? `（${item.rev}回目）` : ""}
          </div>
        ))}
      </Surface.Preview>
      <Layout.Row gap="pair" hook="tba-actions">
        <Surface.PrimaryButton
          type="button"
          onClick={() => {
            const pick = PICKS[cycle.current % PICKS.length];
            if (!pick) return;
            cycle.current += 1;
            add(`${pick.id}-${cycle.current}`, pick.text);
          }}
        >
          通知を追加
        </Surface.PrimaryButton>
        <Surface.Button
          variant="secondary"
          type="button"
          onClick={() => add("save", "保存しました")}
        >
          保存完了を出す
        </Surface.Button>
        {!before ? (
          <Surface.Button variant="secondary" type="button" onClick={() => setExpanded((v) => !v)}>
            {expanded ? "重ねて圧縮" : "タップで展開"}
          </Surface.Button>
        ) : null}
        <Surface.Button
          variant="secondary"
          type="button"
          onClick={() => {
            setItems([]);
            setExpanded(false);
            setNote("消しました。");
          }}
        >
          リセット
        </Surface.Button>
      </Layout.Row>
      <p data-salience="secondary">{note}</p>
    </Layout.DemoRoot>
  );
}
