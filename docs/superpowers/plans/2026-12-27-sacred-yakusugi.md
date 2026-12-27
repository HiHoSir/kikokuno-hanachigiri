# 雫森の御神木専用造形 Implementation Plan

**Goal:** 承認された屋久杉風の巨大な固有御神木を本編3D地形に配置する。
**Architecture:** 既存の街道・海岸・水面・共通カメラは維持。専用の曲面幹、枝、根、杉の葉、注連縄を少数のバッチで構成し、根の実寸と衝突を同じ配置定義から作る。祠を幹の外へ移し、普通の木との重複を除く。
**Spec:** docs/art/forest-sacred-yakusugi-approved.webp
**Tests:** tests/opening/forest-region.test.mjs と sacred-yakusugi.test.mjs の実ジオメトリ・歩行・遮蔽、全テスト、build、WebKit縦横実画面。
- [ ] 実ジオメトリの寸法・固有造形・描画負荷・入口歩行のテストを先に追加
- [ ] 地形上の幹と根の占有・祠の接地を定義
- [ ] 専用3Dの幹・根・枝葉・しめ縄を描画、共通遮蔽を物体単位で適用
- [ ] 全テスト、ビルド、縦横ブラウザ画像検査、公開
