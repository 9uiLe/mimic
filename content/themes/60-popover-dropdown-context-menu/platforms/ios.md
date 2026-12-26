iOS では `Menu` や `.popover` が衝突回避・安全領域・アニメーションを OS 側で担うため、自作より標準部品を優先する。`ellipsis` トリガーは見た目が小さくても `frame(44×44)` と `contentShape` で当たり判定を確保する。破壊的操作は `Section` で離し、`confirmationDialog` で確認ステップを挟む。
