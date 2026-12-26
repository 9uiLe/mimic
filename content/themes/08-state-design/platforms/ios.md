iOS では LoadableState を switch で網羅し、loading に redacted skeleton、empty / error に ContentUnavailableView を使います。URLError などを UserFacingError に変換して英語の例外名を出さず、partial ではリストを残してインラインバナーと更新アクションを付けます。
