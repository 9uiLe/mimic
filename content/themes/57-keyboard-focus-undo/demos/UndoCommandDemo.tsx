import { type KeyboardEvent, useRef, useState } from "react";

type DemoMode = "before" | "after";

const INITIAL_TASKS = ["仕様書レビュー", "デザインシステム整理", "週次レポート"] as const;

type TaskId = (typeof INITIAL_TASKS)[number];

type Snapshot = readonly TaskId[];

export default function UndoCommandDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const isAfter = mode === "after";

  return (
    <div
      className="demo"
      data-demo-id="keyboard-undo-command"
      data-demo-state={mode}
      data-theme="57-keyboard-focus-undo"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="Undo 設計の比較"
      >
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
      </div>
      <UndoPanel isAfter={isAfter} />

      <p className="demo-note" data-salience="supporting">
        タスクを削除してみてください。確認ダイアログは慣れると「読まずにOKを押す癖（確認慣れ）」を生むため、元に戻せる操作は
        Undo 設計が安全かつ快適です。
      </p>
    </div>
  );
}

function UndoPanel({ isAfter }: { isAfter: boolean }) {
  const [tasks, setTasks] = useState<TaskId[]>([...INITIAL_TASKS]);
  const [past, setPast] = useState<Snapshot[]>([]);
  const [future, setFuture] = useState<Snapshot[]>([]);
  const [confirmTarget, setConfirmTarget] = useState<TaskId | null>(null);
  const [toastTask, setToastTask] = useState<TaskId | null>(null);
  const [status, setStatus] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);

  const pushHistory = (nextTasks: TaskId[]) => {
    setPast((current) => [...current, tasks]);
    setFuture([]);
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
    setFuture((current) => [...current, tasks]);
    setPast((current) => current.slice(0, -1));
    setTasks([...previous]);
    setToastTask(null);
    setStatus("元に戻しました（Undo）。");
  };

  const redo = () => {
    const next = future.at(-1);
    if (!next) {
      setStatus("やり直せる操作がありません。");
      return;
    }
    setPast((current) => [...current, tasks]);
    setFuture((current) => current.slice(0, -1));
    setTasks([...next]);
    setStatus("やり直しました（Redo）。");
  };

  const reset = () => {
    setTasks([...INITIAL_TASKS]);
    setPast([]);
    setFuture([]);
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
    if ((key === "z" && event.shiftKey) || key === "y") {
      if (!isAfter) return;
      event.preventDefault();
      redo();
    }
  };

  const stageProps = {
    ref: panelRef,
    className: "kb-undo-stage",
    "data-coupling": "group" as const,
    "data-inset": "group" as const,
    tabIndex: 0,
    onKeyDown: onPanelKeyDown,
    "aria-label": "タスク一覧。After では Ctrl+Z と Ctrl+Shift+Z が使えます。",
  };

  const body = (
    <>
      <div
        data-layout="row"
        data-coupling="pair"
        style={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}
      >
        <p className="muted" data-salience="metadata">
          {isAfter
            ? "即削除＋Undo トースト。履歴スタック深度は past.length で確認できます。"
            : "毎回『本当に削除しますか？』でフローが止まります。"}
        </p>
        <button type="button" onClick={reset}>
          リセット
        </button>
      </div>

      <ul className="plain-list kb-task-list" data-coupling="atom">
        {tasks.map((task) => (
          <li key={task} data-layout="row" data-inset="group" className="kb-task-row">
            <span data-salience="secondary">{task}</span>
            <button type="button" className="kb-delete-btn" onClick={() => deleteTask(task)}>
              削除
            </button>
          </li>
        ))}
        {tasks.length === 0 ? <li data-salience="supporting">タスクはありません。</li> : null}
      </ul>

      {confirmTarget && !isAfter ? (
        <div className="kb-confirm" role="alertdialog" aria-label="削除の確認">
          <p data-salience="primary">
            「{confirmTarget}」を本当に削除しますか？この操作は取り消せません。
          </p>
          <div data-layout="row" data-coupling="pair" style={{ flexWrap: "wrap" }}>
            <button type="button" onClick={() => setConfirmTarget(null)}>
              キャンセル
            </button>
            <button type="button" className="kb-delete-confirm" onClick={confirmDelete}>
              削除する
            </button>
          </div>
        </div>
      ) : null}

      {toastTask && isAfter ? (
        <div className="kb-toast" role="status" data-layout="row" data-coupling="pair">
          <span data-salience="secondary">「{toastTask}」を削除しました</span>
          <button type="button" className="cta-primary kb-undo-btn" onClick={undo}>
            元に戻す（⌘Z）
          </button>
        </div>
      ) : null}

      {isAfter ? (
        <p className="muted" data-salience="metadata">
          履歴：Undo {past.length} 段 / Redo {future.length} 段
        </p>
      ) : null}

      {status ? (
        <p className="status" data-salience="secondary" role="status">
          {status}
        </p>
      ) : null}

      <p className="demo-note" data-salience="supporting">
        {isAfter
          ? "After は破壊的操作を即実行し、コマンドスタックで安全に戻せます。確認は不可逆操作だけに残します。"
          : "Before は取り消せる削除にも毎回ブロックするため、確認慣れで本当に危険な操作を防げなくなります。"}
      </p>
    </>
  );

  if (isAfter) {
    return (
      <div {...stageProps} data-demo-panel="after">
        {body}
      </div>
    );
  }

  return (
    <div {...stageProps} data-demo-panel="before" data-spacing-exempt="before-demo">
      {body}
    </div>
  );
}
