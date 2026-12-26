iOS では minimumHitTarget で 44×44pt を保証し、注文確定のような主要操作は safeAreaInset(edge: .bottom) に置きます。× ボタンは見た目 13pt でも当たり判定を広げます。選択肢が多い List は Section で chunk し、Navigation の深さでヒック負荷を分散します。
