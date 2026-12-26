iOS では List・Form の section spacing と listRowInsets が余白設計の中心です。VStack / LazyVStack の spacing に名前付き定数を使い、カード型セルは内側を md、セクション間を lg 以上にします。Dynamic Type が大きいときは padding を少し増やし、内側より外側が広い関係を維持します。
