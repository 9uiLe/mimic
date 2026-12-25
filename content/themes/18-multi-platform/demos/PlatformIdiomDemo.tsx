import { useState } from "react";

export const demoContract = {
  id: "platform-idiom",
  states: ["before", "after"] as const,
};

type Platform = "web" | "ios" | "android";
type Pattern = "nav" | "action" | "dialog";

export default function PlatformIdiomDemo() {
  const [platform, setPlatform] = useState<Platform>("ios");
  const [mode, setMode] = useState<"before" | "after">("before");
  const [tab, setTab] = useState<Pattern>("nav");
  const isAfter = mode === "after";

  return (
    <div className="demo" data-demo-id="platform-idiom" data-demo-state={mode}>
      <fieldset className="demo-toolbar" aria-label="実行環境">
        {(["web", "ios", "android"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={platform === value}
            onClick={() => setPlatform(value)}
          >
            {value === "web" ? "Web" : value === "ios" ? "iOS 端末" : "Android 端末"}
          </button>
        ))}
      </fieldset>
      <fieldset className="demo-toolbar" aria-label="適応切替">
        <button type="button" aria-pressed={mode === "before"} onClick={() => setMode("before")}>
          Before（違和感ある移植）
        </button>
        <button type="button" aria-pressed={mode === "after"} onClick={() => setMode("after")}>
          After（慣習に適応）
        </button>
      </fieldset>
      <fieldset className="demo-toolbar" aria-label="パターン">
        <button type="button" aria-pressed={tab === "nav"} onClick={() => setTab("nav")}>
          ナビゲーション
        </button>
        <button type="button" aria-pressed={tab === "action"} onClick={() => setTab("action")}>
          主要アクション
        </button>
        <button type="button" aria-pressed={tab === "dialog"} onClick={() => setTab("dialog")}>
          ダイアログ
        </button>
      </fieldset>
      <div className="idiom-card">
        <p className="idiom-status">
          実行環境:{" "}
          {platform === "web" ? "Web" : platform === "ios" ? "iOS (iPhone)" : "Android (Pixel)"} ／{" "}
          {isAfter ? "慣習に適応" : "他環境の流儀を移植"}
        </p>
        {tab === "nav" ? <NavPreview platform={platform} after={isAfter} /> : null}
        {tab === "action" ? <ActionPreview platform={platform} after={isAfter} /> : null}
        {tab === "dialog" ? <DialogPreview platform={platform} after={isAfter} /> : null}
      </div>
    </div>
  );
}

function NavPreview({ platform, after }: { platform: Platform; after: boolean }) {
  if (platform === "ios") {
    return after ? (
      <Preview
        title="通知設定"
        left="‹ 設定"
        right="保存"
        note="前画面名とエッジスワイプ、中央タイトル、右上の確定。"
      />
    ) : (
      <Preview
        title="通知設定"
        left="←"
        note="左寄せタイトルと矢印だけだと、移植アプリに見えエッジスワイプも壊れやすい。"
      />
    );
  }
  if (platform === "android") {
    return after ? (
      <Preview title="通知設定" left="←" note="戻るはシステムバック、タイトルは左寄せ。" />
    ) : (
      <Preview
        title="通知設定"
        left="‹ 設定"
        right="保存"
        note="中央タイトルと前画面名は、システムバックと整合しにくい。"
      />
    );
  }
  return after ? (
    <Preview
      title="通知設定"
      left="下書き一覧"
      note="Web は URL とブラウザバックで戻る。アプリのナビバーを模写しない。"
    />
  ) : (
    <Preview
      title="通知設定"
      left="‹ 設定"
      right="保存"
      note="アプリのナビを Web に移植すると、ブラウザバックと二重になる。"
    />
  );
}

function ActionPreview({ platform, after }: { platform: Platform; after: boolean }) {
  if (platform === "ios") {
    return after ? (
      <Preview title="メモ一覧" right="＋ 新規" note="作成はナビバー右上。コンテンツを覆わない。" />
    ) : (
      <Preview
        title="メモ一覧"
        fab
        note="タブバー上の FAB はリスト末尾を隠し、iOS の操作感と衝突する。"
      />
    );
  }
  if (platform === "android") {
    return after ? (
      <Preview
        title="メモ一覧"
        fab
        note="Material 3 は右下の FAB で主要作成を親指で押せるようにする。"
      />
    ) : (
      <Preview
        title="メモ一覧"
        right="＋ 新規"
        note="作成を右上に押し込むと、大画面で親指が届きにくい。"
      />
    );
  }
  return after ? (
    <Preview
      title="メモ一覧"
      right="新規作成"
      note="Web はページ内の明確なボタン。FAB の模写は必須ではない。"
    />
  ) : (
    <Preview
      title="メモ一覧"
      fab
      note="アプリの FAB を PC 画面に浮かせると、Web の操作慣習とずれる。"
    />
  );
}

function DialogPreview({ platform, after }: { platform: Platform; after: boolean }) {
  const iosStyle = after ? platform === "ios" : platform !== "ios";
  return (
    <div className={`dialog-preview ${iosStyle ? "dialog-ios" : "dialog-material"}`}>
      <strong>下書きを削除しますか？</strong>
      <p>この操作は取り消せません。</p>
      <div className="dialog-actions">
        <button type="button">キャンセル</button>
        <button type="button" className="text-danger">
          削除する
        </button>
      </div>
      <p className="demo-note">
        {after
          ? platform === "ios"
            ? "iOS アラートは中央揃え＋均等幅ボタン。"
            : platform === "android"
              ? "Material ダイアログは左揃え＋右下のテキストボタン。"
              : "Web は dialog 要素でフォーカスを管理し、Esc で閉じられるようにする。"
          : "標準の配置を無視すると、筋肉記憶と衝突して誤削除の原因になる。"}
      </p>
    </div>
  );
}

function Preview({
  title,
  left,
  right,
  fab,
  note,
}: {
  title: string;
  left?: string;
  right?: string;
  fab?: boolean;
  note: string;
}) {
  return (
    <div>
      <div className="mini-nav">
        <span>{left ?? ""}</span>
        <strong>{title}</strong>
        <span>{right ?? ""}</span>
      </div>
      {fab ? <div className="mini-fab">＋ 新規作成</div> : null}
      <p className="demo-note">{note}</p>
    </div>
  );
}
