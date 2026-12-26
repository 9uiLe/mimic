iOS では SwiftUI の enum で Role と Size を定義し、矛盾する Bool を View に露出しない。ButtonStyle を role にマップし、HIG の borderedProminent 等と API を1対1で揃える。Preview の CaseIterable で全組み合わせを視覚確認し、エスケープハッチの `AnyView` 乱用を避ける。
