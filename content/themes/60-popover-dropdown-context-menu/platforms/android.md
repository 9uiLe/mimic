Android では `DropdownMenu` と `ModalBottomSheet` を場面で使い分け、OS が提供する配置とセマンティクスを活用する。VoiceOver / TalkBack ではメニュー先頭へフォーカスが移り、閉じたとき元のボタンへ戻る。破壊的項目の直前に `Divider` を入れ、タッチ行は 48dp 以上を目安にする。
