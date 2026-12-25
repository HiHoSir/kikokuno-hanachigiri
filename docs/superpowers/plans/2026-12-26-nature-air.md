# 自然景観の統一 Implementation Plan
> Use test-driven implementation and verify each stage.
**Goal:** 実地形に連続した岩盤と植生の自然な境界、各地域の空気感を改善する。
**Architecture:** 共通自然表面サンプル naturalBedrock と材質の opt-in bedrockPaint。既存の地形属性と勾配で決定し、風地域チャンクと旧地域の塗りを連続させる。新たな地形や影・反射パスを作らない。
**Spec:** docs/superpowers/specs/2026-12-26-nature-air-design.md
- [ ] RED: 露出岩盤・道・湿地・植生マスクの値域と実地形比較、チャンクの属性、沢音の既存材質不変を検査する。
- [ ] 共通 `naturalBedrock({x,z,y,dx,dz,road,shore,forest,protectedLand,moisture,color})` → {rock,soil,forest,color}。露出は勾配・不規則な大規模帯・地面の高さ。道や保護面は除外。
- [ ] `groundFinishMaterial({forest:true,bedrock:true})` は既存地面材質に岩盤テクスチャのみ条件付き合成する。旧材料・沢音のデフォルトは変更しない。
- [ ] `world-expedition-scene` に風地域のみ opt-in。既存広域・山裾・湖畔は `regionalGroundSample` / `finishRegionalGround` の同じマスク、実際の地形を変えない。
- [ ] 既存草バッチの配置と濃淡で植生のまとまりを増し、根元を実地形に固定する。描画上限は検査する。風既存処理継承。
- [ ] 里・洞窟では既存地形・壁・松明の描画を改良。同じ地形高・遮蔽・安全な動線、既存水面。独立担当。
- [ ] Node全関連テスト、変更ソースハッシュ、ブラウザ縦横、既存セーブ・風の街道、GPU負荷比較（実機負荷未計測は明記）。公開待ちのCIを追跡する。
