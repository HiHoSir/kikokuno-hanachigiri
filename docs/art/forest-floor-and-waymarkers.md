# 雫森の林床と道しるべ（2026-12-31）

ユーザー指定：一面を低草で埋めず、落ち葉の集まり、草のある部分、キノコ類を混ぜる。所々に道しるべとなる地蔵。既存の木と統一した画風、御神木3D維持、共通探索カメラ、既存道・橋・探索地点を優先する。

## 素材・描画

山裾の実素材 `forestmat.webp`、`pathmat.webp`、`sawane-middle-trees.webp` を参照して生成した俯瞰4素材（杉落ち葉、混合落ち葉、踏み固めた土、湿った沢沿い）を512pxの独立WebPに分ける。`forest-floor-style.mjs` の決定論的な広域小域ノイズと実地形の湿り・林種を使い、`sawane-ground-finish.mjs` の雫森専用オプションで混ぜる。既存斜面と岩面の投影・高さ・通行判定を保持し、別マップへの見た目変更はしない。均一の緑床ではなく、緑の群れのある部分を残す。

別の原画からキノコ3種、葉・枯れ枝集まり、低草、地蔵3種を透明独立素材へ切り出した。`forestFloorDetails` は根元・道脇の小さなパッチを地形上に配置、低い植生は通行壁にしない。`FOREST_JIZO` の4基は雫森の分岐に実座標と小さな基壇判定を持ち、石仏に近づける。ルート中心は塞がない。地蔵は装飾のみ、ナビゲーションUI・イベントフラグ・報酬は付けない。

元画像3点はユーザーLibraryに保存。以下は元画像・実素材ハッシュ。初版の姿を失わないようにGitでバージョン保持。
01ffa8882810b30c2065d31771e1b7835bf9950b24e28ce00ed3d0e28bc4f4ee  exec-830055b3-9b48-40b3-8d79-1511c0323aca.png
50fb5bd3837491db620572b1b665cd2cc08ef202112c4facc98122834672c2ac  exec-5b99df27-33d8-408b-ae8a-6ecda5e830e2.png
71c7293510427093bda46d49e7b7549a96df1d933220b325979daf2bb6f79bbe  exec-b0b59e49-58f7-4cf4-8b95-2f472286a108.png
5b3ca2b9d4fb02f1117841119b7ea90ba8a5e6a72a431a4d7ef3eeda1a52e0fe  game/assets/forest-floor-cedar-litter.webp
8cddfd35d22a1736d27d7e9e981d125d786c2fba0ba6ba9acac64f07bed165a6  game/assets/forest-floor-mixed-litter.webp
aa2f003192274e8492a6bcdd7f85fd4102d344dc579dd8b0b4e698fe46fe0b54  game/assets/forest-floor-trail.webp
7feb4158a3d0e28abf90355d2489744c8006f3b22ed8544736855a984c74753d  game/assets/forest-floor-wet-bank.webp
b4f5a123210ccb0436ed3409c8229a4c78e95c32e1001da193b874078b02b36d  game/assets/forest-plant-grass-clump.webp
5c164a42140abb44db4ac28fa9ab2d28ff291006beff3362c150138e32af6f63  game/assets/forest-plant-jizo-0.webp
4df49bf0c6e59d2252c18982d9ed9dcdf5e4bfc7023b950a290d0c5456565261  game/assets/forest-plant-jizo-1.webp
f6ca1495c20fe9a5ab4c461563f5d231ccbfbad2c8c222344d0beefe0994283d  game/assets/forest-plant-jizo-2.webp
39c2ae9ee9d596e72fc3581b5b30467a409619199ba5bb2dfce737dc99b78f79  game/assets/forest-plant-leaf-pile.webp
884364aae25c85067f37fa5d3c5220e09f25c1f5ade23ffb520fd1878b5db6f9  game/assets/forest-plant-mushroom-0.webp
c58ce30b140ec4bdc9f1ff41c1ce6d93753a728be3b6ad7fc614247881589acf  game/assets/forest-plant-mushroom-1.webp
7665cbedac8b3f0baf41713f95095ed0d2cb6eed7d317edd1a09f7e85f5858a0  game/assets/forest-plant-mushroom-2.webp
01105cefb9be589921052907e892d45b662bf3020c1d8a5ee2c53e6b1b050b38  game/assets/forest-plant-twig-pile.webp
{
  "mushroom-0": {
    "aspect": 1.4463,
    "pivot": 0.417,
    "size": [
      256,
      177
    ]
  },
  "mushroom-1": {
    "aspect": 1.2019,
    "pivot": 0.4895,
    "size": [
      256,
      213
    ]
  },
  "mushroom-2": {
    "aspect": 1.6,
    "pivot": 0.4455,
    "size": [
      256,
      160
    ]
  },
  "leaf-pile": {
    "aspect": 1.7415,
    "pivot": 0.3834,
    "size": [
      256,
      147
    ]
  },
  "twig-pile": {
    "aspect": 2.0984,
    "pivot": 0.537,
    "size": [
      256,
      122
    ]
  },
  "grass-clump": {
    "aspect": 1.8963,
    "pivot": 0.443,
    "size": [
      256,
      135
    ]
  },
  "jizo-0": {
    "aspect": 0.6328,
    "pivot": 0.4979,
    "size": [
      243,
      384
    ]
  },
  "jizo-1": {
    "aspect": 0.6745,
    "pivot": 0.499,
    "size": [
      259,
      384
    ]
  },
  "jizo-2": {
    "aspect": 1.094,
    "pivot": 0.4769,
    "size": [
      384,
      351
    ]
  }
}