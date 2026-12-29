export type Personality = "sincere" | "warm" | "sharp";

export type PersonalityVisual = Personality | "average";

export type AxisValue = -2 | -1 | 0 | 1 | 2;

export type ProfileRadius = 2 | 6 | 8 | 16;

export type Axis = {
  left: string;
  right: string;
  value: AxisValue;
};

export type Profile = {
  name: string;
  category: string;
  emotion: string;
  axes: Axis[];
  pairs: { is: string; not: string }[];
  radius: ProfileRadius;
  chroma: string;
  motion: string;
  copyTone: string;
  spacing: string;
  tracking: string;
  border: string;
  kicker: string;
  title: string;
  detail: string;
  amountLabel: string;
  amount: string;
  button: string;
  note: string;
};

export const PROFILES: Record<Personality, Profile> = {
  sincere: {
    name: "誠実・実務的",
    category: "金融・開発ツール",
    emotion: "金額を間違えたくない。落ち着いて、短く確認したい。",
    axes: [
      { left: "フォーマル", right: "カジュアル", value: -2 },
      { left: "静か", right: "活発", value: -1 },
      { left: "安心", right: "先進", value: -1 },
      { left: "実務", right: "遊び心", value: -2 },
    ],
    pairs: [
      { is: "誠実", not: "堅苦しい" },
      { is: "静か", not: "冷たい" },
      { is: "実務的", not: "無機質" },
    ],
    radius: 6,
    chroma: "0.10（抑えたアクセント）",
    motion: "180ms・跳ねない",
    copyTone: "丁寧で短い",
    spacing: "12px・詰める",
    tracking: "0",
    border: "1px の構造線",
    kicker: "送金の確認",
    title: "山田さんへ",
    detail: "普通預金 ・ 本日中に着金",
    amountLabel: "送金額",
    amount: "¥12,000",
    button: "送金を確定する",
    note: "確定するまで送信されません",
  },
  warm: {
    name: "温かみ・日常的",
    category: "料理・家計・家族",
    emotion: "一日の終わりに、責められずに決めたい。",
    axes: [
      { left: "フォーマル", right: "カジュアル", value: 2 },
      { left: "静か", right: "活発", value: 1 },
      { left: "安心", right: "先進", value: -1 },
      { left: "実務", right: "遊び心", value: 1 },
    ],
    pairs: [
      { is: "親しみやすい", not: "馴れ馴れしい" },
      { is: "温かい", not: "子どもっぽい" },
      { is: "日常的", not: "雑" },
    ],
    radius: 16,
    chroma: "0.14（面に温かみを含める）",
    motion: "320ms・やわらかく",
    copyTone: "話し言葉・励ます",
    spacing: "18px・ゆったり",
    tracking: "0.01em",
    border: "線なし・色を含んだ面",
    kicker: "今日の献立",
    title: "鶏むね肉の香味だれ",
    detail: "調理時間 20分 ・ 2人分",
    amountLabel: "使う食材",
    amount: "鶏むね肉 1枚",
    button: "今日のごはんに決定！",
    note: "あとから献立を変えられます",
  },
  sharp: {
    name: "先進・シャープ",
    category: "創作・AIツール",
    emotion: "作業を止めずに、結果だけ早く見たい。",
    axes: [
      { left: "フォーマル", right: "カジュアル", value: -1 },
      { left: "静か", right: "活発", value: -2 },
      { left: "安心", right: "先進", value: 2 },
      { left: "実務", right: "遊び心", value: -1 },
    ],
    pairs: [
      { is: "先進的", not: "奇抜" },
      { is: "ミニマル", not: "素っ気ない" },
      { is: "大胆", not: "騒がしい" },
    ],
    radius: 2,
    chroma: "0.06（ほぼ無彩色＋一点のアクセント）",
    motion: "120ms・即座に",
    copyTone: "動詞で言い切る",
    spacing: "10px・高密度",
    tracking: "-0.02em",
    border: "強いコントラストの輪郭",
    kicker: "生成の確認",
    title: "ヒーロー画像 3案",
    detail: "モデル v3 ・ 推定 8秒",
    amountLabel: "出力",
    amount: "1024 × 1024",
    button: "生成を実行",
    note: "実行後も取り消せます",
  },
};
