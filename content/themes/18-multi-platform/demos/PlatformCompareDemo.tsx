import { useState } from "react";

type PlatformKind = "web" | "ios" | "android";
type AdaptationMode = "before" | "after";
type PatternTab = "nav" | "action" | "dialog";

export default function PlatformCompareDemo() {
  const [platform, setPlatform] = useState<PlatformKind>("ios");
  const [mode, setMode] = useState<AdaptationMode>("before");
  const [tab, setTab] = useState<PatternTab>("nav");
  const isAfter = mode === "after";

  return (
    <div className="demo" data-demo-id="platform-compare" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="実行環境"
      >
        {(
          [
            ["web", "Web"],
            ["ios", "iOS 端末"],
            ["android", "Android 端末"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={platform === value}
            onClick={() => setPlatform(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="適応の切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（違和感ある移植）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（環境の慣習に適応）
        </button>
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="比較するパターン"
      >
        {(
          [
            ["nav", "ナビゲーション"],
            ["action", "主要アクション"],
            ["dialog", "ダイアログ"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            onClick={() => setTab(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        className="platform-demo"
        data-coupling="pair"
        data-inset="group"
        data-typography-exempt={isAfter ? undefined : "before-demo"}
        data-spacing-exempt={isAfter ? undefined : "before-demo"}
      >
        <p className="demo-kicker" data-salience="metadata">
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

function NavPreview({ platform, after }: { platform: PlatformKind; after: boolean }) {
  if (!after) {
    return (
      <div className="preview-card" data-coupling="atom" data-inset="group">
        <div className="preview-nav ios-like">
          <span data-salience="metadata">‹ 設定</span>
          <strong data-salience="primary">通知設定</strong>
          <span data-salience="metadata">保存</span>
        </div>
        <p data-salience="secondary">
          どの環境でも iOS 風の「‹ 設定」と中央タイトルを移植しています。Web の戻る、Android
          のシステムバックと食い違います。
        </p>
      </div>
    );
  }
  if (platform === "web") {
    return (
      <div className="preview-card" data-coupling="atom" data-inset="group">
        <div className="preview-nav web-like">
          <a href="#settings" data-salience="secondary">
            設定へ戻る
          </a>
          <strong data-salience="primary">通知設定</strong>
        </div>
        <p data-salience="secondary">
          Web では本物のリンクとブラウザの戻るを使います。アプリの「‹ 設定」を無理に再現しません。
        </p>
      </div>
    );
  }
  if (platform === "ios") {
    return (
      <div className="preview-card" data-coupling="atom" data-inset="group">
        <div className="preview-nav ios-like">
          <span data-salience="metadata">‹ 設定</span>
          <strong data-salience="primary">通知設定</strong>
          <span data-salience="metadata">保存</span>
        </div>
        <p data-salience="secondary">
          iOS ユーザーは左端スワイプと前画面名ラベルを無意識に期待します。
        </p>
      </div>
    );
  }
  return (
    <div className="preview-card" data-coupling="atom" data-inset="group">
      <div className="preview-nav android-like">
        <span data-salience="metadata">←</span>
        <strong data-salience="primary">通知設定</strong>
      </div>
      <p data-salience="secondary">
        Android では左寄せタイトルとシステムバックに慣れているため、この配置が自然です。
      </p>
    </div>
  );
}

function ActionPreview({ platform, after }: { platform: PlatformKind; after: boolean }) {
  if (!after) {
    return (
      <div className="preview-card" data-coupling="atom" data-inset="group">
        <div className="preview-nav">
          <strong data-salience="primary">メモ一覧</strong>
          <span data-salience="metadata">＋ 新規</span>
        </div>
        <p data-salience="secondary">・デザインレビューのメモ</p>
        <p data-salience="secondary">
          どの環境でも右上の「＋ 新規」に揃えています。Android の大画面では親指が届きにくく、Web
          ではリンクではない操作に見えます。
        </p>
      </div>
    );
  }
  if (platform === "android") {
    return (
      <div className="preview-card" data-coupling="atom" data-inset="group">
        <strong data-salience="primary">メモ一覧</strong>
        <p data-salience="secondary">・デザインレビューのメモ</p>
        <p data-salience="secondary">・リリース前チェックリスト</p>
        <div className="fab" data-salience="secondary">
          ＋ 新規作成（FAB）
        </div>
        <p data-salience="secondary">
          Material 3 では画面右下の FAB で主要作成アクションを親指で押せるようにします。
        </p>
      </div>
    );
  }
  if (platform === "ios") {
    return (
      <div className="preview-card" data-coupling="atom" data-inset="group">
        <div className="preview-nav">
          <strong data-salience="primary">メモ一覧</strong>
          <span data-salience="metadata">＋ 新規</span>
        </div>
        <p data-salience="secondary">・デザインレビューのメモ</p>
        <p data-salience="secondary">
          iOS はナビゲーションバー右上に作成操作を置き、コンテンツを覆いません。
        </p>
      </div>
    );
  }
  return (
    <div className="preview-card" data-coupling="atom" data-inset="group">
      <div className="preview-nav">
        <strong data-salience="primary">メモ一覧</strong>
        <button type="button" className="cta-primary" data-demo-intentional="preview">
          新規メモ
        </button>
      </div>
      <p data-salience="secondary">・デザインレビューのメモ</p>
      <p data-salience="secondary">
        Web ではラベル付きボタンかリンクにし、hover やアイコンだけに頼らない。
      </p>
    </div>
  );
}

function DialogPreview({ platform, after }: { platform: PlatformKind; after: boolean }) {
  const iosLike = after ? platform === "ios" : true;
  return (
    <div className="preview-card" data-coupling="atom" data-inset="group">
      <div className={`dialog-preview ${iosLike && after ? "center" : "start"}`}>
        <strong data-salience="primary">下書きを削除しますか？</strong>
        <p data-salience="secondary">この操作は取り消せません。</p>
        <div className="dialog-actions">
          <button type="button" data-demo-intentional="preview">
            キャンセル
          </button>
          <button type="button" className="danger-soft" data-demo-intentional="preview">
            削除する
          </button>
        </div>
      </div>
      <p data-salience="secondary">
        {!after
          ? "OS やブラウザの標準ダイアログ規約を無視した配置は、筋肉記憶と衝突して誤削除の原因になります。"
          : platform === "ios"
            ? "iOS アラートは中央揃えと均等幅の左右ボタンが基本です。"
            : platform === "android"
              ? "Material ダイアログは左揃えテキストと右下のテキストボタンが基本です。"
              : "Web では dialog 要素とキーボード操作、Esc で閉じられることを優先します。"}
      </p>
    </div>
  );
}
