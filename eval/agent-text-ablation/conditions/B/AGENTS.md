<!-- ai-knowledge:begin -->
変更の目的と確認結果を短く説明する。共有設定 example-v1
<!-- ai-knowledge:end -->

知識の検索・参照・説明では [知識の入口](knowledge/README.md) から必要な本文と補足を読む。

設計に使う知識を選ぶときは、[設計判断に使う知識を選ぶ原則](guideline/README.md#設計判断に使う知識を選ぶ原則)から、いま決めたい問いに合う本文へ進む。

知識を説明するとき、読者が文をまたいで関係・配置・分岐・数量の傾向を組み立てる必要があれば、依頼に図の指定がなくても実際の図を回答に添える。[図を添える判断](guideline/README.md#説明に図を添える判断)に従う。

製品UIを設計するときは、配色の指定がなくても主要な操作や注目点を決め、案件のアクセントカラーを実際の画面に割り当てる。[UIの配色方針](guideline/README.md#uiの色を具体的に示すとき)に従う。

変更時は `nix develop path:. --command bun run quality:check`・`nix develop path:. --command bun run quality:test` を実行する。Bun・Python・TypeScriptはNix環境のものを使い、手元に入っている版では検査やテストを実行しない。
