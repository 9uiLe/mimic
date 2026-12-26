iOS では Asset Catalog と Swift の enum で Semantic 層を表現し、Primitive は private に隔離する。View は `DesignTokens.Text.danger` のように役割のみ参照し、ダークモードは Asset のスロットで解決する。SwiftLint で Color 直書きと Primitive 漏洩をビルド失敗にする。
