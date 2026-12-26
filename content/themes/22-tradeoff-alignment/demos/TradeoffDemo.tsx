import { useState } from "react";

type DemoMode = "before" | "after";

export default function TradeoffDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const structured = mode === "after";

  return (
    <div className="demo" data-demo-id="tradeoff-ddr" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="合意形成の切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!structured}
          onClick={() => setMode("before")}
        >
          Before（主観バトル）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={structured}
          onClick={() => setMode("after")}
        >
          After（DDR で構造化）
        </button>
      </div>
      <div
        className="a11y-panel"
        data-coupling="group"
        data-inset="group"
        data-spacing-exempt={!structured ? "before-demo" : undefined}
      >
        <p className="demo-kicker">議題：初回起動のログイン壁をスキップ可能にするか</p>
        {!structured ? (
          <>
            <p>PM：「登録数を増やしたいからログイン必須に」</p>
            <p>デザイナー：「今どきスキップの方がおしゃれ」</p>
            <p>エンジニア：「ゲスト対応は工数が…早く決めて」</p>
            <p className="text-danger">
              好みと立場が混ざり、声の大きい人の案で決まって後日蒸し返し。
            </p>
          </>
        ) : (
          <>
            <p className="text-success">Design Decision Record（採用案 B）</p>
            <ul>
              <li>目標：初回30秒で検索と保存の価値を体験</li>
              <li>制約：App Review 5.1.1、開発最大5営業日</li>
              <li>案A 必須ログイン：得る＝実装0日 / 捨てる＝初回離脱62%改善機会</li>
              <li>案B ゲスト後ログイン（採用）：得る＝納得登録 / 捨てる＝データ引き継ぎ+3日</li>
              <li>撤回条件：14日後に Day7 継続が改善せず登録完了率 −10% なら案Aへ戻す</li>
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
