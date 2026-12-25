import { useState } from "react";

export const demoContract = {
  id: "thumb-placement",
  states: ["before", "after"] as const,
};

export default function PlacementDemo() {
  const [mode, setMode] = useState<"before" | "after">("before");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [note, setNote] = useState("ボタンをタップして、親指の移動量を想像してみてください。");
  const isAfter = mode === "after";

  return (
    <div className="demo" data-demo-id="thumb-placement" data-demo-state={mode}>
      <fieldset className="demo-toolbar" aria-label="配置切替">
        <button
          type="button"
          aria-pressed={mode === "before"}
          onClick={() => {
            setMode("before");
            setSheetOpen(false);
          }}
        >
          Before（上部の隅）
        </button>
        <button
          type="button"
          aria-pressed={mode === "after"}
          onClick={() => {
            setMode("after");
            setSheetOpen(false);
          }}
        >
          After（下部バー＋シート）
        </button>
      </fieldset>
      <div className="phone-frame">
        <div className="phone-nav">
          {!isAfter ? (
            <button
              type="button"
              className="text-danger"
              onClick={() =>
                setNote(
                  "左上の「削除」を押しました。右手の親指では持ち替えないと届きにくい位置です。しかも破壊的な操作です。",
                )
              }
            >
              削除
            </button>
          ) : (
            <span>‹ 戻る</span>
          )}
          <strong>メモ</strong>
          {!isAfter ? (
            <button
              type="button"
              onClick={() =>
                setNote(
                  "右上の「保存」を押しました。主要操作なのに、片手では届きにくい上の隅にあります。",
                )
              }
            >
              保存
            </button>
          ) : (
            <span />
          )}
        </div>
        <div className="phone-body">
          <h3>週末の買い物リスト</h3>
          {["牛乳", "卵", "トマト", "食パン", "コーヒー豆"].map((item) => (
            <p key={item}>{item}</p>
          ))}
        </div>
        {isAfter ? (
          <div className="phone-bottom">
            <button
              type="button"
              onClick={() => {
                setSheetOpen(true);
                setNote(
                  "下部の「その他」からシートを開きました。削除はシートの中にあり、誤タップしにくくなっています。",
                );
              }}
            >
              その他
            </button>
            <button
              type="button"
              className="cta-primary"
              onClick={() =>
                setNote("下部の「保存」を押しました。親指を少し動かすだけで届く位置です。")
              }
            >
              保存
            </button>
          </div>
        ) : null}
        {isAfter && sheetOpen ? (
          <div className="phone-sheet" role="dialog" aria-label="メモの操作">
            <button
              type="button"
              className="text-danger"
              onClick={() => {
                setSheetOpen(false);
                setNote(
                  "シートから「このメモを削除」を選びました。意図して開いたシートの中なので、誤操作になりにくい流れです。",
                );
              }}
            >
              このメモを削除
            </button>
            <button
              type="button"
              onClick={() => {
                setSheetOpen(false);
                setNote("シートを閉じました。");
              }}
            >
              キャンセル
            </button>
          </div>
        ) : null}
      </div>
      <p className="demo-note" role="status">
        {note}
      </p>
    </div>
  );
}
