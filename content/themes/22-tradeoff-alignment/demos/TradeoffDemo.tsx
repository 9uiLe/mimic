import { useState } from "react";

type DemoMode = "before" | "after";

type OptionTab = "optA" | "optB";

export default function TradeoffDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [option, setOption] = useState<OptionTab>("optB");
  const structured = mode === "after";

  return (
    <div className="demo" data-demo-id="tradeoff-ddr" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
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
          After（DDR で合意）
        </button>
      </div>
      {structured ? (
        <div
          className="segmented"
          data-layout="row"
          data-coupling="group"
          role="tablist"
          aria-label="採用案と不採用案"
        >
          <button
            type="button"
            role="tab"
            aria-selected={option === "optB"}
            onClick={() => setOption("optB")}
          >
            採用案 B（ゲスト体験）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={option === "optA"}
            onClick={() => setOption("optA")}
          >
            不採用案 A（必須壁）
          </button>
        </div>
      ) : null}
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
            <p className="text-success">
              Design Decision Record（
              {option === "optB" ? "採用案 B：ゲスト体験" : "不採用案 A：必須壁"}）
            </p>
            <ul>
              <li>目標：初回30秒で検索と保存の価値を体験</li>
              <li>制約：App Review 5.1.1、開発最大5営業日</li>
              {option === "optA" ? (
                <li>案A 必須ログイン：得る＝実装0日 / 捨てる＝初回離脱62%改善機会</li>
              ) : (
                <li>案B ゲスト後ログイン（採用）：得る＝納得登録 / 捨てる＝データ引き継ぎ+3日</li>
              )}
              <li>撤回条件：14日後に Day7 継続が改善せず登録完了率 −10% なら案Aへ戻す</li>
            </ul>
          </>
        )}
      </div>
      <p className="demo-note" data-salience="supporting">
        Before（主観のぶつけ合い）と After（DDR
        によるトレードオフの構造化）を切り替えて、議論の解像度と合意しやすさの違いを比較してください。
      </p>
    </div>
  );
}
