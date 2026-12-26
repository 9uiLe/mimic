export type BookItem = {
  id: string;
  title: string;
  author: string;
  status: string;
};

export const TASK_VERBS = [
  "本を検索する",
  "本を登録する",
  "読書ステータスを変更する",
  "お気に入りの本を見る",
  "最近追加した本を見る",
  "本を削除する",
] as const;

export const BOOKS: BookItem[] = [
  { id: "b1", title: "図書館の大魔術師 1巻", author: "泉光", status: "読書中" },
  { id: "b2", title: "オブジェクト指向UIデザイン", author: "ソシオメディア", status: "未読" },
  { id: "b3", title: "誰のためのデザイン？", author: "D.A.ノーマン", status: "読了" },
];
