import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";
import { BOOKS, TASK_VERBS } from "./iaBookData";

type DemoMode = "before" | "after";

export default function IaOouiCompareDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [taskMessage, setTaskMessage] = useState("メニューからやりたい操作を選んでください");

  const selectedBook = BOOKS.find((book) => book.id === selectedId) ?? null;
  const isAfter = mode === "after";

  return (
    <Layout.DemoRoot
      data-crap-exempt="preview-demo"
      data-spacing-exempt="preview-demo"
      demoId="ia-ooui-compare"
      state={mode}
    >
      <Content.Segmented label="タスク指向メニューと OOUI の比較">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => {
            setMode("before");
            setSelectedId(null);
            setTaskMessage("メニューからやりたい操作を選んでください");
          }}
        >
          Before（タスク指向・導線重複）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => {
            setMode("after");
            setTaskMessage("本を選ぶと詳細で操作をまとめられます");
          }}
        >
          After（OOUI・Collection→Single）
        </button>
      </Content.Segmented>

      <Surface.Preview
        gap="cluster"
        hook="ia-ooui-stage"
        data-spacing-exempt={isAfter ? undefined : "before-demo"}
      >
        <p className="ia-ooui-stage-label" data-salience="metadata">
          {isAfter ? "After：名詞『本』の Collection → Single" : "Before：動詞メニューと導線の重複"}
        </p>

        {!isAfter ? (
          <Layout.Stack gap="group">
            <Layout.Grid gap="pair" hook="ia-ooui-verb-grid">
              {TASK_VERBS.map((verb) => (
                <button
                  key={verb}
                  type="button"
                  className="ia-ooui-verb-btn"
                  onClick={() =>
                    setTaskMessage(`「${verb}」専用画面へ遷移 → その後また本を選び直す必要がある`)
                  }
                >
                  {verb}
                </button>
              ))}
            </Layout.Grid>
            <p className="ia-ooui-feedback" data-salience="secondary">
              {taskMessage}
            </p>
          </Layout.Stack>
        ) : (
          <Layout.Stack gap="group">
            <Layout.Row gap="atom">
              {selectedBook ? (
                <button type="button" className="ia-ooui-back" onClick={() => setSelectedId(null)}>
                  ← 本の一覧へ
                </button>
              ) : (
                <span data-salience="secondary">一覧から本（名詞）を選んでください</span>
              )}
            </Layout.Row>

            {!selectedBook ? (
              <Layout.Stack as="ul" gap="pair" hook="ia-ooui-book-list">
                {BOOKS.map((book) => (
                  <li key={book.id}>
                    <button
                      type="button"
                      className="ia-ooui-book-row"
                      onClick={() => setSelectedId(book.id)}
                    >
                      <Layout.Stack as="span" gap="atom">
                        <span data-salience="primary">{book.title}</span>
                        <span data-salience="metadata">{book.author}</span>
                      </Layout.Stack>
                      <span className="ia-ooui-book-status" data-salience="metadata">
                        {book.status} →
                      </span>
                    </button>
                  </li>
                ))}
              </Layout.Stack>
            ) : (
              <Layout.Stack as="article" gap="group" hook="ia-ooui-single">
                <p data-salience="primary">{selectedBook.title}</p>
                <p data-salience="secondary">
                  著者：{selectedBook.author} ／ 状態：{selectedBook.status}
                </p>
                <p data-salience="secondary">
                  ステータス変更・メモ・削除はこの Single
                  画面に集約でき、動詞専用画面を増やさずに済みます。
                </p>
              </Layout.Stack>
            )}
          </Layout.Stack>
        )}
      </Surface.Preview>

      <Content.Caption salience="supporting">
        Before は動詞ごとに画面が増え、同じ『本』を何度も選び直します。After は Collection → Single
        だけで往復し、操作はオブジェクト選択のあとに紐づけます。
      </Content.Caption>
      <Content.Caption salience="supporting">
        Before（動詞メニュー）と After（名詞ベース）を切り替えて操作してみてください。After
        では本をタップするだけで詳細に入り、一覧への往復だけで完結します。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
