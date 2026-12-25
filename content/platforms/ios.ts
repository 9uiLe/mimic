export const platformPage = {
  id: "ios" as const,
  intro:
    "iOS は Human Interface Guidelines、Dynamic Type、VoiceOver、セーフエリア、左端エッジスワイプを前提にします。独自ナビでシステムジェスチャーを壊すと、学習済みの操作が使えなくなります。",
  principles: [
    "戻るは前画面名付きの標準ナビとエッジスワイプに委ねる。",
    "文字は Text Style を使い、固定高さではなく minHeight で組む。",
    "主要ボタンは 44×44 pt 以上。破壊的操作は confirmation を挟む。",
    "VoiceOver ではカードを1フォーカスにまとめ、意味のある label を付ける。",
  ],
  constraints: [
    "セーフエリアとホームインジケータに主要操作を重ねない。",
    "Dynamic Type の Accessibility サイズで横並びが破綻するなら縦積みへ切り替える。",
  ],
  detection: [
    "Xcode Accessibility Audit（hit region、contrast、Dynamic Type）。",
    "XCUITest と SwiftLint で固定 font size やラベル欠落を拾う。",
  ],
};
