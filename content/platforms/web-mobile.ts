export const platformPage = {
  id: "web-mobile" as const,
  intro:
    "Web モバイルは、タッチ、狭いビューポート、ブラウザのアドレスバー、hover 不可、通信の揺れを前提にします。PC 向けの hover メニューや小さなヒット領域はそのまま持ち込めません。",
  principles: [
    "主要操作は親指が届く画面下部寄りに置き、タップ領域を十分に取る。",
    "hover に依存せず、タップで状態が分かること。",
    "ビューポート幅 320 CSS px でも横スクロールなしで主要タスクが完了すること。",
    "アドレスバーの出入りで高さが変わる前提で、下部固定ボタンが隠れないこと。",
  ],
  constraints: [
    "WCAG 2.5.8 の最小ターゲットは 24×24 CSS px。実務では 44 CSS px 前後を推奨する。",
    "position: fixed の下部バーはセーフエリアとキーボードに重ねない。",
  ],
  detection: [
    "Playwright のモバイルビューポートでリフロー、はみ出し、タップ領域を測る。",
    "axe-core の target-size と contrast をモバイル幅でも実行する。",
  ],
};
