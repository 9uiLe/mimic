import { forwardRef, useEffect, useRef, useState } from "react";

type Version = "before" | "after";
type OverlayKind = "dialog" | "sheet" | "fullscreen";

export default function ModalOverlayDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [kind, setKind] = useState<OverlayKind>("sheet");
  const [open, setOpen] = useState(true);
  const [detent, setDetent] = useState<"medium" | "large">("medium");
  const [log, setLog] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);
  const skipMountFocusRef = useRef(true);
  const before = version === "before";

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) triggerRef.current?.focus({ preventScroll: true });
      return;
    }
    wasOpenRef.current = true;
    if (skipMountFocusRef.current) {
      skipMountFocusRef.current = false;
    } else {
      const panel = dialogRef.current;
      const focusable = panel?.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      focusable?.focus({ preventScroll: true });
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      setLog("Escape でオーバーレイを閉じました。");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const openOverlay = () => {
    setOpen(true);
    setLog(`${kind} のオーバーレイを開きました。`);
  };

  const closeOverlay = (message: string) => {
    setOpen(false);
    setLog(message);
  };

  return (
    <div
      className="demo"
      data-demo-id="modal-overlay"
      data-demo-state={version}
      data-theme="47-modal-dialog-sheet"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="オーバーレイ種別"
      >
        {(
          [
            ["dialog", "アラートダイアログ"],
            ["sheet", "ハーフシート"],
            ["fullscreen", "フルスクリーン"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={kind === key}
            onClick={() => {
              setKind(key);
              setOpen(true);
            }}
          >
            {label}
          </button>
        ))}
      </div>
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
          aria-selected={version === "before"}
          onClick={() => {
            setVersion("before");
            setOpen(true);
          }}
        >
          Before（破綻例）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => {
            setVersion("after");
            setOpen(true);
          }}
        >
          After（設計済み）
        </button>
      </div>
      <div className="phone-frame md-overlay-stage">
        <div
          className="md-underlay"
          inert={open ? true : undefined}
          aria-hidden={open ? true : undefined}
        >
          <p data-salience="primary">プロジェクト一覧</p>
          <ul className="md-project-list" data-layout="stack" data-coupling="pair">
            {["デザインシステム刷新", "決済フロー改善", "オンボーディング検証"].map((name) => (
              <li key={name} data-salience="secondary">
                {name}
              </li>
            ))}
          </ul>
          <button ref={triggerRef} type="button" className="md-open-trigger" onClick={openOverlay}>
            オーバーレイを開く
          </button>
        </div>
        {open ? (
          <button
            type="button"
            className="md-scrim"
            aria-label="オーバーレイの背面をタップして閉じる"
            onClick={() => {
              if (before && kind === "sheet") {
                closeOverlay("Before：スクリムタップで閉じましたが、閉じる手段が不明瞭でした。");
                return;
              }
              if (!before && kind !== "dialog") {
                closeOverlay("スクリムをタップしてシートを閉じました。");
              }
            }}
          />
        ) : null}
        {open ? (
          <OverlayPanel
            ref={dialogRef}
            before={before}
            kind={kind}
            detent={detent}
            onToggleDetent={() => setDetent((d) => (d === "medium" ? "large" : "medium"))}
            onClose={closeOverlay}
          />
        ) : null}
      </div>
      {log ? (
        <p className="demo-note" data-salience="supporting">
          {log}
        </p>
      ) : null}
      <p className="demo-note" data-salience="supporting">
        {before
          ? "Before：曖昧な OK・モーダル重ね・閉じる手段の欠如・上部に退いた操作。"
          : "After：割り込み強度に応じた部品、inert で背後を遮断、具体的動詞と Escape で閉じてトリガーへフォーカス復帰。"}
      </p>

      <p className="demo-note" data-salience="supporting">
        3種類のオーバーレイ（アラートダイアログ / ハーフシート /
        フルスクリーンモーダル）を切り替え、Before の破綻と After
        の適切な割り込み設計を比較してください。
      </p>
    </div>
  );
}

const OverlayPanel = forwardRef<
  HTMLDivElement,
  {
    before: boolean;
    kind: OverlayKind;
    detent: "medium" | "large";
    onToggleDetent: () => void;
    onClose: (msg: string) => void;
  }
>(function OverlayPanel({ before, kind, detent, onToggleDetent, onClose }, ref) {
  if (kind === "dialog") {
    return (
      <div
        ref={ref}
        className="md-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="md-dialog-title"
        data-spacing-exempt={before ? "before-demo" : undefined}
      >
        {before ? (
          <>
            <p id="md-dialog-title" data-salience="primary">
              お知らせ
            </p>
            <p data-salience="supporting">
              保存が完了しました。さらに詳細設定を開く場合は下のモーダルを押してください。
            </p>
            <div data-layout="row" data-coupling="pair">
              <button type="button" onClick={() => onClose("OK を押しました。")}>
                OK
              </button>
              <button
                type="button"
                onClick={() => onClose("別モーダルを開くを押しました（重ね表示の悪例）。")}
              >
                別モーダルを開く
              </button>
            </div>
          </>
        ) : (
          <>
            <p id="md-dialog-title" data-salience="primary">
              プロジェクトを削除しますか？
            </p>
            <p data-salience="supporting">
              「決済フロー改善」と関連する12件の履歴が完全に削除され、元に戻せません。
            </p>
            <div data-layout="row" data-coupling="pair">
              <button type="button" onClick={() => onClose("キャンセルしました。")}>
                キャンセル
              </button>
              <button
                type="button"
                className="md-destructive"
                onClick={() => onClose("削除するを実行しました。")}
              >
                削除する
              </button>
            </div>
          </>
        )}
      </div>
    );
  }
  if (kind === "sheet") {
    return (
      <div
        ref={ref}
        className={`md-sheet md-sheet-${detent}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="md-sheet-title"
      >
        {!before ? <span className="md-grabber" aria-hidden="true" id="sheet-grabber" /> : null}
        <div className="md-sheet-head" data-layout="row" data-coupling="pair">
          <p id="md-sheet-title" data-salience="primary">
            {before
              ? "並び替え（閉じるUIなし・グラバーなし）"
              : `並び替え（Detent: ${detent === "medium" ? "45%" : "90%"}）`}
          </p>
          {!before ? (
            <>
              <button type="button" onClick={onToggleDetent}>
                高さ切替
              </button>
              <button type="button" onClick={() => onClose("閉じるを押しました。")}>
                閉じる
              </button>
            </>
          ) : null}
        </div>
        {before ? (
          <>
            <p data-salience="supporting">
              角丸がなく全画面と見分けがつかず、下にスワイプできるアフォーダンスも閉じるボタンも見当たらない。
            </p>
            <button type="button" onClick={() => onClose("適用（閉じる）を押しました。")}>
              適用（閉じる）
            </button>
          </>
        ) : (
          <>
            <p data-salience="supporting">
              背景コンテキストが見えたまま親指の届く下部に選択肢を配置。
            </p>
            <button type="button" onClick={() => onClose("更新日順で適用しました。")}>
              更新日順で適用
            </button>
          </>
        )}
      </div>
    );
  }
  return (
    <div
      ref={ref}
      className="md-fullscreen"
      role="dialog"
      aria-modal="true"
      aria-labelledby="md-full-title"
      data-spacing-exempt={before ? "before-demo" : undefined}
    >
      {before ? (
        <>
          <div data-layout="row" data-coupling="pair">
            <button type="button" onClick={() => onClose("← 戻る（ナビ風の悪例）。")}>
              ← 戻る
            </button>
            <p id="md-full-title" data-salience="primary">
              新規作成
            </p>
          </div>
          <p data-salience="supporting">
            入力破棄の確認なしで別シートを重ねる悪例を想定しています。
          </p>
          <button type="button" onClick={() => onClose("次へを押しました。")}>
            次へ
          </button>
        </>
      ) : (
        <FullscreenForm onClose={onClose} />
      )}
    </div>
  );
});

function FullscreenForm({ onClose }: { onClose: (msg: string) => void }) {
  return (
    <div data-layout="stack" data-coupling="group">
      <div data-layout="row" data-coupling="pair">
        <button type="button" onClick={() => onClose("キャンセルして一覧へ戻りました。")}>
          キャンセル
        </button>
        <p id="md-full-title" data-salience="primary">
          新規タスク作成
        </p>
        <button type="button" onClick={() => onClose("保存しました。")}>
          保存
        </button>
      </div>
      <label data-layout="stack" data-coupling="atom">
        <span data-salience="metadata">タイトル</span>
        <input type="text" defaultValue="請求フローの文言修正" />
      </label>
    </div>
  );
}
