# 鬼灯村：花結びの現行本編からの再現

参照元は HiHoSir/kikokuno-hanamusubi、書き込み先は HiHoSir/kikokuno-hanachigiri。前作リポジトリには書き込んでいない。

- [現行本編の起動処理](https://github.com/HiHoSir/kikokuno-hanamusubi/blob/ca2720ac9ea4dcb82b8828e2fcee1d9668d24b3f/src/game/village/walk.mjs) が読み込む [scene.json](https://github.com/HiHoSir/kikokuno-hanamusubi/blob/ca2720ac9ea4dcb82b8828e2fcee1d9668d24b3f/data/maps/hozuki-village/scene.json) と assets/village/scene/collision.png を基準とした。正本にも旧 layout/collision JSON が残るが、現行村の読み込み先ではない。
- 2400×2240の広がり、中央の東西川と木橋、木橋南の出発位置、北の鐘撞堂、南東の宿、茶屋と兵具屋、入口9件、南口を現行の座標で再構築。旧試作の分割水路と堀の橋は撤去。座標100pxを試作の0.58世界単位へ換算。原画は同梱せず、歩行用の衝突マスクは座標の連続区間に変換。
- 立体地形・建物・木・描き下ろしメッシュと緋月C2の8方向描画。岩岸と水面・橋の床・鐘撞堂の段差を分離。俯角42度、方位−6度。建物の原本の屋根や意匠を転写したのではなく、戸口の位置と茅葺・藍瓦・宿の用途を視覚的に区別した再現試作。
- 現行の屋外動線の確認用。屋内・NPC・会話・村外への遷移は未接続。実際の iPhone Safari は未確認。
- node --test tests/hozuki-study.test.js で入口・橋・南口の往復とパース・深度を検査する。
