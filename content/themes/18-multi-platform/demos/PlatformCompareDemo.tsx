import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type PlatformKind = "ios" | "android";
type AdaptationMode = "before" | "after";
type PatternTab = "nav" | "action" | "dialog";
export default function PlatformCompareDemo() {
  const [platform, setPlatform] = useState<PlatformKind>("ios");
  const [mode, setMode] = useState<AdaptationMode>("before");
  const [tab, setTab] = useState<PatternTab>("nav");
  const isAfter = mode === "after";
  return (
    <Layout.DemoRoot demoId="platform-compare" demoState={mode}>
      <Content.Segmented label="実行環境">
        {(
          [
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
      </Content.Segmented>
      <Content.Segmented label="適応の切替">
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
          After（OS準拠）
        </button>
      </Content.Segmented>
      <Content.Segmented label="比較するパターン">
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
      </Content.Segmented>
      <Surface.Card
        data-typography-exempt={isAfter ? undefined : "before-demo"}
        data-spacing-exempt={isAfter ? undefined : "before-demo"}
        inset={"group"}
        gap={"pair"}
        className="platform-demo"
      >
        <Content.Caption className="demo-kicker" salience="metadata">
          実行環境: {platform === "ios" ? "iOS (iPhone)" : "Android (Pixel)"} ／{" "}
          {isAfter ? "慣習に適応" : "他環境の流儀を移植"}
        </Content.Caption>
        {tab === "nav" ? <NavPreview platform={platform} after={isAfter} /> : null}
        {tab === "action" ? <ActionPreview platform={platform} after={isAfter} /> : null}
        {tab === "dialog" ? <DialogPreview platform={platform} after={isAfter} /> : null}
      </Surface.Card>

      <Content.Caption salience="supporting">
        実行環境（iOS / Android）と、Before（他OSの流儀をそのまま移植）/
        After（OS慣習に適応）を切り替えて、ナビゲーション・主要アクション・ダイアログの違和感を比較してください。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function NavPreview({ platform, after }: { platform: PlatformKind; after: boolean }) {
  const isIOS = platform === "ios";
  const useIOSIdiom = after ? isIOS : !isIOS;
  return (
    <Surface.Preview gap={"atom"} className="preview-card">
      <div className={useIOSIdiom ? "preview-nav ios-like" : "preview-nav android-like"}>
        <span data-salience="metadata">{useIOSIdiom ? "‹ 設定" : "←"}</span>
        <strong data-salience="primary">通知設定</strong>
        {useIOSIdiom ? <span data-salience="metadata">保存</span> : null}
      </div>
      <p data-salience="secondary">
        {useIOSIdiom
          ? "戻るボタンに前画面名を表示し、左端からのエッジスワイプで戻る。タイトルは中央寄せ、確定操作は右上に配置。"
          : "戻るは左向きの矢印アイコンとシステムバックジェスチャー（左右両端）に委ねる。タイトルは左寄せ、補助操作は右端アイコン。"}
      </p>
    </Surface.Preview>
  );
}
function ActionPreview({ platform, after }: { platform: PlatformKind; after: boolean }) {
  const isIOS = platform === "ios";
  const useIOSIdiom = after ? isIOS : !isIOS;
  return (
    <Surface.Preview gap={"atom"} className="preview-card">
      <div className="preview-nav">
        <strong data-salience="primary">メモ一覧</strong>
        {useIOSIdiom ? <span data-salience="metadata">＋ 新規</span> : null}
      </div>
      <p data-salience="secondary">・デザインレビューのメモ</p>
      <p data-salience="secondary">・リリース前チェックリスト</p>
      {useIOSIdiom ? null : (
        <div className="fab" data-salience="secondary">
          ＋ 新規作成（FAB）
        </div>
      )}
      <p data-salience="secondary">
        {after
          ? isIOS
            ? "iOS はナビゲーションバー右上またはボトムツールバーに作成操作を置き、コンテンツを覆わない。"
            : "Android (Material 3) は画面右下の FAB で主要作成アクションを即座に親指で押せるようにする。"
          : isIOS
            ? "iOS のタブバー上に FAB を浮かせると、リスト末尾の要素を隠し、iOS 標準の操作感と衝突する。"
            : "Android で主要作成ボタンを画面右上に押し込むと、大画面端末で親指が届かず Material の原則に反する。"}
      </p>
    </Surface.Preview>
  );
}
function DialogPreview({ platform, after }: { platform: PlatformKind; after: boolean }) {
  const iosLike = after ? platform === "ios" : platform !== "ios";
  return (
    <Surface.Preview gap={"atom"} className="preview-card">
      <div className={`dialog-preview ${iosLike && after ? "center" : "start"}`}>
        <strong data-salience="primary">下書きを削除しますか？</strong>
        <p data-salience="secondary">この操作は取り消せません。</p>
        <div className="dialog-actions">
          <Surface.Button type="button" data-demo-intentional="preview">
            キャンセル
          </Surface.Button>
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
            : "Material ダイアログは左揃えテキストと右下のテキストボタンが基本です。"}
      </p>
    </Surface.Preview>
  );
}
