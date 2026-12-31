import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type Flags = { inset: boolean; nums: boolean; hover: boolean; reserve: boolean };
type Version = "before" | "after";

const ROWS = [
  { name: "青山 花子", sub: "デザインレビュー", amount: "1,280", initial: "青" },
  { name: "佐藤 健", sub: "請求の確認", amount: "96", initial: "佐" },
  {
    name: "高橋 美咲の長いプロジェクト名サンプル",
    sub: "月次レポートの共有と差し戻し対応",
    amount: "12,450.5",
    initial: "高",
  },
  { name: "鈴木 蓮", sub: "アイコン差し替え", amount: "308", initial: "鈴" },
];

export default function ListCraftLabDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [flags, setFlags] = useState<Flags>({
    inset: false,
    nums: false,
    hover: false,
    reserve: false,
  });
  const [hoverRow, setHoverRow] = useState<number | null>(null);
  const [preview, setPreview] = useState(true);
  const [log, setLog] = useState("行や「…」を押すと、ここに結果が出ます。");
  const activeHover = hoverRow ?? (preview ? 1 : null);
  const onCount = [flags.inset, flags.nums, flags.hover, flags.reserve].filter(Boolean).length;
  const padX = 16;
  const avatar = 32;
  const gap = 8;
  const insetLeft = padX + avatar + gap;

  const setFlag = (key: keyof Flags, value: boolean) => {
    const next = { ...flags, [key]: value };
    setFlags(next);
  };

  let note =
    "4つとも OFF です。区切り線が左端まで伸び、数字の桁が揃わず、ホバーが強く、アクションが出ると金額が横へ動きます。";
  if (onCount === 4) {
    note =
      "4つとも ON です。線は文字の開始位置から始まり、金額の桁が縦に揃い、ホバーは控えめ、アクションが出ても金額は動きません。";
  } else if (onCount > 0) {
    note = `${onCount} / 4 が ON です。OFF の項目だけが、まだ野暮ったさを残しています。`;
  }

  return (
    <Layout.DemoRoot
      data-spacing-exempt="preview-demo"
      demoId="list-craft-lab"
      state={version}
      theme="67-list-table-micro-craft"
    >
      <Content.Switch>
        <input
          type="checkbox"
          checked={flags.inset}
          onChange={(event) => {
            setFlag("inset", event.target.checked);
            if (event.target.checked) setVersion("after");
            else if (!flags.nums && !flags.hover && !flags.reserve) setVersion("before");
          }}
        />
        インセット区切り線（テキスト開始位置に揃える）
      </Content.Switch>
      <Content.Switch>
        <input
          type="checkbox"
          checked={flags.nums}
          onChange={(event) => {
            setFlag("nums", event.target.checked);
            if (event.target.checked) setVersion("after");
            else if (!flags.inset && !flags.hover && !flags.reserve) setVersion("before");
          }}
        />
        数値右揃え＋tabular-nums
      </Content.Switch>
      <Content.Switch>
        <input
          type="checkbox"
          checked={flags.hover}
          onChange={(event) => {
            setFlag("hover", event.target.checked);
            if (event.target.checked) setVersion("after");
            else if (!flags.inset && !flags.nums && !flags.reserve) setVersion("before");
          }}
        />
        行ホバーの控えめなハイライト
      </Content.Switch>
      <Content.Switch>
        <input
          type="checkbox"
          checked={flags.reserve}
          onChange={(event) => {
            setFlag("reserve", event.target.checked);
            if (event.target.checked) setVersion("after");
            else if (!flags.inset && !flags.nums && !flags.hover) setVersion("before");
          }}
        />
        行末アクションの横ズレ防止
      </Content.Switch>
      <Surface.Button
        variant="secondary"
        type="button"
        onClick={() => setPreview((value) => !value)}
      >
        {preview ? "ホバー再現をやめる" : "2行目のホバーを再現する"}
      </Surface.Button>
      <Surface.Preview
        hook="list-mc-list"
        data-inset-line={flags.inset ? "true" : "false"}
        data-nums={flags.nums ? "true" : "false"}
      >
        <div className="list-mc-head">
          <span className="list-mc-avatar-slot" />
          <span>メンバー</span>
          <span className="list-mc-amount">金額</span>
          <span className="list-mc-slot" data-reserved="true" />
        </div>
        {ROWS.map((row, i) => {
          const hovered = activeHover === i;
          const last = i === ROWS.length - 1;
          return (
            <div
              key={row.name}
              className="list-mc-row"
              data-hover={hovered ? (flags.hover ? "soft" : "strong") : "false"}
              onPointerEnter={() => setHoverRow(i)}
              onPointerLeave={() => setHoverRow(null)}
            >
              <button
                type="button"
                className="list-mc-main"
                onClick={() => setLog(`「${row.name}」の行を開きました。`)}
              >
                <span className="list-mc-avatar" aria-hidden="true">
                  {row.initial}
                </span>
                <span className="list-mc-text">
                  <span className="list-mc-title" data-salience="primary">
                    {row.name}
                  </span>
                  <span className="list-mc-sub" data-salience="secondary">
                    {row.sub}
                  </span>
                </span>
                <span className="list-mc-amount">
                  {row.amount}
                  <span className="list-mc-yen">円</span>
                </span>
                <span
                  className="list-mc-slot"
                  data-reserved={flags.reserve || hovered ? "true" : "false"}
                />
              </button>
              <button
                type="button"
                className="list-mc-more"
                aria-label={`${row.name} の操作`}
                data-visible={hovered ? "true" : "false"}
                onClick={(event) => {
                  event.stopPropagation();
                  setLog(`「${row.name}」の行末メニューを開きました。行そのものは開きません。`);
                }}
              >
                …
              </button>
              {!(flags.inset && last) ? (
                <span className="list-mc-divider" aria-hidden="true" />
              ) : null}
            </div>
          );
        })}
      </Surface.Preview>
      <Content.Caption salience="supporting">{note}</Content.Caption>
      <Content.Caption salience="supporting">{log}</Content.Caption>
      <Content.Measurement>
        insetLeft = {padX}+ {avatar}+ {gap}= {insetLeft}px
      </Content.Measurement>
    </Layout.DemoRoot>
  );
}
