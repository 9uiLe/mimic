Web PC の React コンポーネントでは `role` と `size` を string union で定義し、isRed のような見た目フラグを増やさない。スタイルの無制限 override はエスケープハッチとして限定し、Storybook で全バリアントをスナップショット管理する。矛盾する Bool は型で表現不能にする。
