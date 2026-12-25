export const platformPage = {
  id: "android" as const,
  intro:
    "Android は Material Design 3、システムバックと Predictive Back、TalkBack、フォントスケール、Compose を前提にします。iOS の中央タイトルや FAB の位置をそのまま移植すると操作の筋肉記憶と衝突します。",
  principles: [
    "戻るはシステムバックに任せ、Top App Bar のタイトルは左寄せを基本にする。",
    "主要な作成操作は FAB など親指が届く位置へ置く。",
    "タップ領域は 48×48 dp 以上。アイコンが小さくても当たり判定を広げる。",
    "TalkBack 向けに contentDescription と Role を付け、装飾は読み上げから外す。",
  ],
  constraints: [
    "フォントスケール拡大時に固定高さで文字を切らない。",
    "Predictive Back を独自ジェスチャーで奪わない。",
  ],
  detection: [
    "Compose UI Test と Accessibility Scanner、Android Lint。",
    "detekt で contentDescription 欠落やクリック領域の不足を補助的に拾う。",
  ],
};
