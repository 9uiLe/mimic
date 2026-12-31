import { type KeyboardEvent, useRef, useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
const INITIAL_TASKS = ["仕様書レビュー", "デザインシステム整理", "週次レポート"] as const;
type TaskId = (typeof INITIAL_TASKS)[number];
type Snapshot = readonly TaskId[];
export default function UndoCommandDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const isAfter = mode === "after";
  return (
    <Layout.DemoRoot demoId="keyboard-undo-command" demoState={mode} theme="57-keyboard-focus-undo">
      <Content.Segmented label="Undo 設計の比較">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（毎回確認モーダル）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（即削除＋Undo）
        </button>
      </Content.Segmented>
      <UndoPanel isAfter={isAfter} />

      <Content.Caption salience="supporting">
        タスクを削除してみてください。確認ダイアログは慣れると「読まずにOKを押す癖（確認慣れ）」を生むため、元に戻せる操作は
        Undo 設計が安全かつ快適です。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function UndoPanel({ isAfter }: { isAfter: boolean }) {
  const [tasks, setTasks] = useState<TaskId[]>([...INITIAL_TASKS]);
  const [past, setPast] = useState<Snapshot[]>([]);
  const [confirmTarget, setConfirmTarget] = useState<TaskId | null>(null);
  const [toastTask, setToastTask] = useState<TaskId | null>(null);
  const [status, setStatus] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const pushHistory = (nextTasks: TaskId[]) => {
    setPast((current) => [...current, tasks]);
    setTasks(nextTasks);
  };
  const deleteTask = (task: TaskId) => {
    if (isAfter) {
      const next = tasks.filter((item) => item !== task);
      pushHistory(next);
      setToastTask(task);
      setStatus(`「${task}」を削除しました。⌘Z / Ctrl+Z で元に戻せます。`);
      return;
    }
    setConfirmTarget(task);
    setStatus("毎回確認が出て手が止まります。読まずに OK する癖がつきやすい状態です。");
  };
  const confirmDelete = () => {
    if (!confirmTarget) return;
    const next = tasks.filter((item) => item !== confirmTarget);
    setTasks(next);
    setConfirmTarget(null);
    setStatus(`「${confirmTarget}」を削除しました（取り消し不可と表示）。`);
  };
  const undo = () => {
    const previous = past.at(-1);
    if (!previous) {
      setStatus("これ以上元に戻せません。");
      return;
    }
    setPast((current) => current.slice(0, -1));
    setTasks([...previous]);
    setToastTask(null);
    setStatus("元に戻しました（Undo）。");
  };
  const reset = () => {
    setTasks([...INITIAL_TASKS]);
    setPast([]);
    setConfirmTarget(null);
    setToastTask(null);
    setStatus("一覧を初期状態に戻しました。");
    panelRef.current?.focus({ preventScroll: true });
  };
  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const mod = event.metaKey || event.ctrlKey;
    if (!mod) return;
    const key = event.key.toLowerCase();
    if (key === "z" && !event.shiftKey && isAfter) {
      event.preventDefault();
      undo();
    }
  };
  const stageProps = {
    ref: panelRef,
    className: "kb-undo-stage",
    inset: "group" as const,
    gap: "group" as const,
    tabIndex: 0,
    onKeyDown: onPanelKeyDown,
    "aria-label": "タスク一覧。After では Ctrl+Z で元に戻せます。",
  };
  const body = (
    <>
      <Layout.Row
        style={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}
        gap={"pair"}
      >
        <p className="muted" data-salience="metadata">
          {isAfter
            ? "即削除＋Undo トースト。履歴スタック深度は past.length で確認できます。"
            : "毎回『本当に削除しますか？』でフローが止まります。"}
        </p>
        <Surface.Button type="button" onClick={reset}>
          リセット
        </Surface.Button>
      </Layout.Row>

      <Layout.Stack className="plain-list kb-task-list" gap={"atom"} as="ul">
        {tasks.map((task) => (
          <Inset.Pad key={task} className="kb-task-row" as="li" inset={"group"} row>
            <span data-salience="secondary">{task}</span>
            <button type="button" className="kb-delete-btn" onClick={() => deleteTask(task)}>
              削除
            </button>
          </Inset.Pad>
        ))}
        {tasks.length === 0 ? <li data-salience="supporting">タスクはありません。</li> : null}
      </Layout.Stack>

      {confirmTarget && !isAfter ? (
        <div className="kb-confirm" role="alertdialog" aria-label="削除の確認">
          <p data-salience="primary">
            「{confirmTarget}」を本当に削除しますか？この操作は取り消せません。
          </p>
          <Layout.Row style={{ flexWrap: "wrap" }} gap={"pair"}>
            <Surface.Button type="button" onClick={() => setConfirmTarget(null)}>
              キャンセル
            </Surface.Button>
            <button type="button" className="kb-delete-confirm" onClick={confirmDelete}>
              削除する
            </button>
          </Layout.Row>
        </div>
      ) : null}

      {toastTask && isAfter ? (
        <Layout.Row className="kb-toast" role="status" gap={"pair"}>
          <span data-salience="secondary">「{toastTask}」を削除しました</span>
          <Surface.PrimaryButton onClick={undo} className="kb-undo-btn">
            元に戻す（⌘Z）
          </Surface.PrimaryButton>
        </Layout.Row>
      ) : null}

      {status ? (
        <p className="status" data-salience="secondary" role="status">
          {status}
        </p>
      ) : null}

      <Content.Caption salience="supporting">
        {isAfter
          ? "After は破壊的操作を即実行し、コマンドスタックで安全に戻せます。確認は不可逆操作だけに残します。"
          : "Before は取り消せる削除にも毎回ブロックするため、確認慣れで本当に危険な操作を防げなくなります。"}
      </Content.Caption>
    </>
  );
  if (isAfter) {
    return (
      <Inset.Pad {...stageProps} data-demo-panel="after">
        {body}
      </Inset.Pad>
    );
  }
  return (
    <Inset.Pad {...stageProps} data-demo-panel="before" data-spacing-exempt="before-demo">
      {body}
    </Inset.Pad>
  );
}
