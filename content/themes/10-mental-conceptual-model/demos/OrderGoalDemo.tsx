import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
type Task = "buy" | "track" | "return";
const TASK_LABEL: Record<Task, string> = {
  buy: "もう一度買う",
  track: "配達状況を見る",
  return: "返品したい",
};
export default function OrderGoalDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [task, setTask] = useState<Task>("track");
  const [note, setNote] = useState("やりたいことを選んでから、画面の項目をタップしてください。");
  const isAfter = mode === "after";
  const implTap = (field: string) => {
    if (task === "track") {
      setNote(
        `「${field}」を見ました。配達状況は fulfillment_state にありますが、値が SHIPPED_2 なので、今どこにあるのか読み取れません。`,
      );
    } else if (task === "buy") {
      setNote(
        `「${field}」を見ました。同じ商品を買うには sku_id を控えて検索し直す必要があり、画面から直接は始められません。`,
      );
    } else {
      setNote(
        `「${field}」を見ました。返品できる期限は return_window_end の UNIX時刻で、自分で日付に直さないと判断できません。`,
      );
    }
  };
  const taskTap = (label: string) => {
    const action =
      label.includes("配達") || label.includes("もう一度") || label.includes("返品")
        ? "そのまま次の行動に進めます。"
        : "必要な情報が言葉で読めるので、判断できます。";
    setNote(`「${label}」をタップしました。「${TASK_LABEL[task]}」という目的に対して、${action}`);
  };
  return (
    <Layout.DemoRoot demoId="order-goal" demoState={mode}>
      <Content.Segmented label="注文詳細の表示切替">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => {
            setMode("before");
            setNote("やりたいことを選んでから、画面の項目をタップしてください。");
          }}
        >
          Before（注文レコード）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => {
            setMode("after");
            setNote("やりたいことを選んでから、画面の項目をタップしてください。");
          }}
        >
          After（用事に合わせる）
        </button>
      </Content.Segmented>

      <p className="muted" data-salience="secondary">
        ユーザーのやりたいこと
      </p>
      <Content.Segmented label="ユーザーの目的">
        {(
          [
            { value: "track" as const, label: "配達状況を見る" },
            { value: "buy" as const, label: "もう一度買う" },
            { value: "return" as const, label: "返品したい" },
          ] as const
        ).map((option) => (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={task === option.value}
            onClick={() => {
              setTask(option.value);
              setNote(
                `「${TASK_LABEL[option.value]}」をしたいユーザーとして、画面の項目をタップしてください。`,
              );
            }}
          >
            {option.label}
          </button>
        ))}
      </Content.Segmented>

      <Surface.Preview
        data-spacing-exempt={isAfter ? undefined : "before-demo"}
        data-typography-exempt={isAfter ? undefined : "before-demo"}
        gap={"group"}
        className="preview-card"
      >
        {!isAfter ? (
          <>
            <h4 data-salience="primary">Order #A-10293</h4>
            <Layout.Stack gap={"pair"}>
              {(
                [
                  ["order_status", "PAID"],
                  ["fulfillment_state", "SHIPPED_2"],
                  ["sku_id", "SKU-88213"],
                  ["line_items.count", "2"],
                  ["return_window_end", "1799366400"],
                  ["payment_txn_ref", "txn_7f3a"],
                ] as const
              ).map((kv) => (
                <Layout.Row
                  key={kv[0]}
                  type="button"
                  className="plan-row"
                  onClick={() => implTap(kv[0])}
                  gap={"atom"}
                  as="button"
                >
                  <code data-salience="secondary">{kv[0]}</code>
                  <code className="muted" data-salience="metadata">
                    {kv[1]}
                  </code>
                </Layout.Row>
              ))}
            </Layout.Stack>
          </>
        ) : (
          <>
            <Layout.Row gap={"pair"}>
              <h4 data-salience="primary">12月20日の注文</h4>
              <span className="text-accent" data-salience="secondary">
                配達中
              </span>
            </Layout.Row>
            <Surface.Card
              type="button"
              onClick={() => taskTap("配達状況")}
              inset={"pair"}
              gap={"pair"}
              as="button"
              className="plan-row"
            >
              <span data-salience="primary">配達状況：配送センターから出荷済み</span>
              <span className="muted" data-salience="secondary">
                お届け予定：12月27日（日）
              </span>
            </Surface.Card>
            <Layout.Stack
              type="button"
              className="plan-row"
              onClick={() => taskTap("商品")}
              gap={"pair"}
              as="button"
            >
              <span data-salience="secondary">
                コーヒー豆 200g × 1、マグカップ × 1 ・ 合計 ¥3,480
              </span>
            </Layout.Stack>
            <p className="muted" data-salience="metadata">
              返品できる期限：2027年1月3日まで
            </p>
            <Layout.Row gap={"pair"}>
              <Surface.PrimaryButton onClick={() => taskTap("もう一度買う")}>
                もう一度買う
              </Surface.PrimaryButton>
              <Surface.Button type="button" onClick={() => taskTap("返品を申し込む")}>
                返品を申し込む
              </Surface.Button>
            </Layout.Row>
          </>
        )}
      </Surface.Preview>

      <Surface.Card
        data-salience="secondary"
        role="status"
        inset={"group"}
        as="p"
        className="status"
      >
        {note}
      </Surface.Card>
      <Content.Caption salience="supporting">
        Before は注文レコードの列をそのまま見せ、After
        は配達・再購入・返品の目的に直結する言葉と操作に組み直しています。
      </Content.Caption>
      <Content.Caption salience="supporting">
        Before は注文レコードの列をそのまま表示しています。配達状況を知りたいユーザーは SHIPPED_2
        を解読できず、返品したいユーザーは期限を UNIX時刻から計算しなければなりません。After
        は、配達状況と到着予定、返品期限を言葉と日付で示し、「もう一度買う」「返品を申し込む」という目的に直結する操作を用意しています。内部の状態は同じでも、見せ方をユーザーの目的に合わせることで、実行の淵と評価の淵が狭まります。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
