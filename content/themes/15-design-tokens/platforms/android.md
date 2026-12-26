Android では MaterialTheme.colorScheme を Semantic マッピングの出力先とし、Compose 内の `Color(0xFF…)` 直書きを避ける。Material Theme Builder と DTCG JSON を CI で同期し、dynamicColor と製品ブランドトークンを両立させる。役割をまたぐトークンの使い回しは Lint で検出する。
