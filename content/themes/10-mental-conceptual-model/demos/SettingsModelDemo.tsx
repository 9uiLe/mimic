import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
const IMPL_FIELDS: {
  key: string;
  value: string;
  note: string;
}[] = [
  { key: "user.notification_flags", value: "0b00000101", note: "ビットフラグ" },
  { key: "user.sync_mode", value: "2", note: "0=off 1=wifi 2=always" },
  { key: "cache_policy.ttl_sec", value: "604800", note: "秒" },
  { key: "account.plan_tier", value: "PRO_M", note: "プランコード" },
  { key: "account.renewal_epoch", value: "1798761600", note: "UNIX時刻" },
  { key: "storage.local_blob_bytes", value: "184320000", note: "バイト" },
];
const TASK_GROUPS: {
  title: string;
  rows: {
    label: string;
    value: string;
  }[];
}[] = [
  {
    title: "通知",
    rows: [
      { label: "新着レシピの通知", value: "オン" },
      { label: "キャンペーンのお知らせ", value: "オフ" },
    ],
  },
  {
    title: "オフラインと通信量",
    rows: [
      { label: "保存したレシピをオフラインでも読めるようにする", value: "オン" },
      { label: "ダウンロードは Wi-Fi のときだけ", value: "オン" },
      { label: "保存データが占める容量", value: "約176MB" },
    ],
  },
  {
    title: "プラン",
    rows: [
      { label: "現在のプラン", value: "Pro（月額）" },
      { label: "次回の更新日", value: "2027年1月1日" },
    ],
  },
];
export default function SettingsModelDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [note, setNote] = useState("項目をタップすると、ユーザーがどう受け取るかが表示されます。");
  const isAfter = mode === "after";
  return (
    <Layout.DemoRoot demoId="settings-model" demoState={mode}>
      <Content.Segmented label="設定画面の表示切替">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => {
            setMode("before");
            setNote("項目をタップすると、ユーザーがどう受け取るかが表示されます。");
          }}
        >
          Before（実装モデル）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => {
            setMode("after");
            setNote("項目をタップすると、ユーザーがどう受け取るかが表示されます。");
          }}
        >
          After（メンタルモデル）
        </button>
      </Content.Segmented>

      <FeedbackDemo isAfter={isAfter} note={note} setNote={setNote} />
      <Content.Caption salience="supporting">
        Before は内部フィールドと生値がそのまま並び、After
        は同じデータを「通知」「オフラインと通信量」「プラン」の用事単位にまとめています。
      </Content.Caption>

      <Content.Caption salience="supporting">
        Before
        は、内部のフィールド名と保存されている生の値をそのまま並べています。エンジニアには正確ですが、ユーザーにとっては「通知を止めたい」「通信量を節約したい」という目的と結びつきません。After
        は、同じデータを「通知」「オフラインと通信量」「プラン」という用事の単位にまとめ、日常の言葉と読みやすい単位（日付、MB）に直しています。ユーザーは自分の目的から、どこを見ればよいかを予測できます。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function FeedbackDemo({
  isAfter,
  note,
  setNote,
}: {
  isAfter: boolean;
  note: string;
  setNote: (value: string) => void;
}) {
  return (
    <Surface.Preview
      data-spacing-exempt={isAfter ? undefined : "before-demo"}
      data-typography-exempt={isAfter ? undefined : "before-demo"}
      gap={"cluster"}
      className="preview-card"
    >
      <h3 data-salience="primary">{isAfter ? "設定" : "User Preferences"}</h3>

      {!isAfter ? (
        <Surface.Preview gap={"pair"} className="activity-list" as="ul">
          {IMPL_FIELDS.map((field) => (
            <li key={field.key}>
              <Layout.Row
                type="button"
                className="plan-row"
                onClick={() =>
                  setNote(
                    `「${field.key}」をタップしました。内部のフィールド名と生の値（${field.value}、${field.note}）がそのまま出ているため、何を変えられるのか、変えるとどうなるのかがわかりません。`,
                  )
                }
                gap={"atom"}
                as="button"
              >
                <code data-salience="secondary">{field.key}</code>
                <span className="muted" data-salience="metadata">
                  {field.value}（{field.note}）
                </span>
              </Layout.Row>
            </li>
          ))}
        </Surface.Preview>
      ) : (
        TASK_GROUPS.map((group) => (
          <Surface.Card key={group.title} inset={"pair"} gap={"group"} as="section">
            <p className="muted" data-salience="metadata">
              {group.title}
            </p>
            <Surface.Preview gap={"pair"} className="activity-list" as="ul">
              {group.rows.map((row) => (
                <li key={row.label}>
                  <Layout.Row
                    type="button"
                    className="plan-row"
                    onClick={() =>
                      setNote(
                        `「${row.label}」をタップしました。やりたいこと単位の言葉で書かれ、「${group.title}」のまとまりにあるので、探す場所を予測できます。`,
                      )
                    }
                    gap={"atom"}
                    as="button"
                  >
                    <span data-salience="primary">{row.label}</span>
                    <span className="muted" data-salience="secondary">
                      {row.value} ›
                    </span>
                  </Layout.Row>
                </li>
              ))}
            </Surface.Preview>
          </Surface.Card>
        ))
      )}

      <Surface.Card
        data-salience="secondary"
        role="status"
        inset={"group"}
        as="p"
        className="status"
      >
        {note}
      </Surface.Card>
    </Surface.Preview>
  );
}
