import { useEffect, useRef, useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";

export default function PlacementDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [note, setNote] = useState("ボタンをタップして、親指の移動量を想像してみてください。");
  const isAfter = mode === "after";
  const dialogRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!sheetOpen) return;
    const dialog = dialogRef.current;
    const first = dialog?.querySelector<HTMLElement>("button");
    first?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setSheetOpen(false);
      setNote("シートを閉じました。");
      moreRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  return (
    <Layout.DemoRoot demoId="placement" state={mode}>
      <Content.Segmented label="メモ編集画面の配置切替">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => {
            setMode("before");
            setSheetOpen(false);
          }}
        >
          Before（上部の隅）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => {
            setMode("after");
            setSheetOpen(false);
          }}
        >
          After（下部バー＋シート）
        </button>
      </Content.Segmented>
      <Surface.Preview
        hook="phone-frame"
        data-typography-exempt={isAfter ? undefined : "before-demo"}
        data-spacing-exempt={isAfter ? undefined : "before-demo"}
      >
        <Inset.Pad inset="group" gap="pair" hook="phone-nav" row>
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
            <span className="muted" data-salience="metadata">
              ‹ 戻る
            </span>
          )}
          <strong data-salience="primary">メモ</strong>
          {!isAfter ? (
            <button
              type="button"
              className="text-accent"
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
        </Inset.Pad>
        <Inset.Pad inset="group" gap="atom" hook="phone-body">
          <h3 data-salience="primary">週末の買い物リスト</h3>
          {["牛乳", "卵", "トマト", "食パン", "コーヒー豆"].map((item) => (
            <p key={item} data-salience="secondary">
              {item}
            </p>
          ))}
        </Inset.Pad>
        {isAfter ? (
          <Inset.Pad inset="group" gap="pair" hook="phone-bottom" row>
            <button
              ref={moreRef}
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
            <Surface.PrimaryButton
              type="button"
              onClick={() =>
                setNote("下部の「保存」を押しました。親指を少し動かすだけで届く位置です。")
              }
            >
              保存
            </Surface.PrimaryButton>
          </Inset.Pad>
        ) : null}
        {isAfter && sheetOpen ? (
          <Inset.Pad
            inset="group"
            gap="pair"
            hook="sheet"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="メモの操作"
          >
            <Surface.Button
              variant="danger"
              type="button"
              onClick={() => {
                setSheetOpen(false);
                setNote(
                  "シートから「このメモを削除」を選びました。意図して開いたシートの中なので、誤操作になりにくい流れです。",
                );
                moreRef.current?.focus({ preventScroll: true });
              }}
            >
              このメモを削除
            </Surface.Button>
            <button
              type="button"
              onClick={() => {
                setSheetOpen(false);
                setNote("シートを閉じました。");
                moreRef.current?.focus({ preventScroll: true });
              }}
            >
              キャンセル
            </button>
          </Inset.Pad>
        ) : null}
      </Surface.Preview>
      <Inset.Pad as="p" inset="group" hook="status" data-salience="secondary" role="status">
        {note}
      </Inset.Pad>
      <Content.Caption salience="supporting">
        Before は保存が右上、削除が左上にあり、どちらも片手では届きにくい配置です。After
        は保存を下部バーへ移し、削除は「その他」から開くシートの中へ移しています。
      </Content.Caption>
      <Content.Caption salience="supporting">
        Before
        は、主要操作の「保存」が右上、破壊的操作の「削除」が左上にあります。どちらも片手では届きにくく、削除はナビゲーションの戻る操作と同じ高さにあるため、押し間違いの危険もあります。After
        は「保存」を下部バーの大きなボタンにし、「削除」は下部の「その他」から開くシートの中へ移しています。よく使う操作は楽に届き、取り返しのつかない操作は意図して開かないと届かない配置です。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
