Android の設定や詳細画面では、Preference グループと summary にユーザー語を書き、API の列名を出さない。ViewModel の UiState が画面用の文言だけを保持し、Composable は DTO を知らない。未知の enum 値でも内部コードを表示せず、フォールバック文言を用意する。TalkBack の読み上げ順はタスクの流れに沿う。
