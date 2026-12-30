# 笹・竹・茂みの配置試作（2026-12-31）

利用者指定：笹ねずみの生息環境が伝わる笹、竹、単純な茂みを要所に配置。画風は山裾の既存の樹木と統一し、樹木から林床まで中間層を持たせる。通常樹木と同じくカメラ方向に正対、御神木の3Dは保持する。

- 山裾／雫森：低い笹と茂みを斜面や林道の縁・沢の周辺へ集団配置。林道、橋、沢の水面、到達可能な探索経路、宝箱等のイベント物、神域の御神木近傍は回避。
- 竹の群生は既存木の根元座標・コライダーを引き継ぐ。人工林、幼木、外周の木は置換しない。林道の通行面は変えない。
- 笹・茂みは低い景物で歩行判定の壁を新設しない。地面に既存の接地陰影処理を使う。画像の大きさと歩行判定を分離する。
- `game/forest-understory-layout.mjs`: 決定論的なパッチ配置と竹の既存幹置換。`game/forest-understory.mjs`: 山裾樹木と同じ曲面透過素材の合成、接地陰影。
- 元透過PNGはユーザーのLibraryに保存。樹木画風統一版を参照して作成。10素材へ透明余白つきで切り出し、竹は高さ512px以下、低い植生は幅320px以下に縮小。元画像のハッシュと各素材のハッシュを以下に記録。
d81387dfc5acc190445474b3b2a3de6fb7d432f16c3b7543a935c186fbe384a2  exec-04628a27-7880-4f8f-b50a-627421103ead.png
c3d207d2f0be6708c265899f1bdc2f3c50c30019252f43e03f3d81ee31d16963  exec-829c4d0b-770d-475f-981c-4f878121bf95.png
4fa960e56d73d677f008642a90e282215e9f1a191db1659834e51c0ed9496edd  game/assets/forest-plant-bamboo-0.webp
ac89e08e0c786f851002409fcd4e4dd4bd3beef3e53e130e141b5374d5fcba2d  game/assets/forest-plant-bamboo-1.webp
eedcaf2dccb50c997a08f66deedfdb94859ced6e23e76f789925696c2c826469  game/assets/forest-plant-bamboo-2.webp
c2d9d356d6e0017693fbab909104c7095968b0c0b5c48aff2c39b7b897ec2a5e  game/assets/forest-plant-bush-0.webp
6a65234c81811370208c3461ffb9666d15558c9e24849ed222904884613d1fab  game/assets/forest-plant-bush-1.webp
120be545a34a9438403968a0084be020af2988880d621b29858002323c4ac94c  game/assets/forest-plant-bush-2.webp
3e2ddef5173db952c01a18835b5103a3b324d2bfa4906edea3b189ab4f08d3c6  game/assets/forest-plant-bush-3.webp
a0f2004361c50c32ee231241c010324201b6f8f40fb8a9142b1f413ade03a448  game/assets/forest-plant-sasa-0.webp
a623fb950bbce3039722a31cf3129dbf4a497562000ef0fc234e050023c1683a  game/assets/forest-plant-sasa-1.webp
e02f0cc4db2feb822717bf8e54fb1b16d7266de896d0ae85b57cb15c1a2891b7  game/assets/forest-plant-sasa-2.webp
{
  "bamboo-0": {
    "aspect": 0.4629,
    "pivot": 0.4796,
    "base": 0.329,
    "size": [
      237,
      512
    ]
  },
  "bamboo-1": {
    "aspect": 0.7812,
    "pivot": 0.5053,
    "base": 0.29,
    "size": [
      400,
      512
    ]
  },
  "bamboo-2": {
    "aspect": 0.8457,
    "pivot": 0.3749,
    "base": 0.203,
    "size": [
      433,
      512
    ]
  },
  "sasa-0": {
    "aspect": 1.5311,
    "pivot": 0.4829,
    "base": 0.322,
    "size": [
      320,
      209
    ]
  },
  "sasa-1": {
    "aspect": 1.6244,
    "pivot": 0.5099,
    "base": 0.675,
    "size": [
      320,
      197
    ]
  },
  "sasa-2": {
    "aspect": 1.5459,
    "pivot": 0.477,
    "base": 0.347,
    "size": [
      320,
      207
    ]
  },
  "bush-0": {
    "aspect": 2.3704,
    "pivot": 0.5044,
    "base": 0.809,
    "size": [
      320,
      135
    ]
  },
  "bush-1": {
    "aspect": 1.4414,
    "pivot": 0.5001,
    "base": 0.756,
    "size": [
      320,
      222
    ]
  },
  "bush-2": {
    "aspect": 1.9277,
    "pivot": 0.4489,
    "base": 0.872,
    "size": [
      320,
      166
    ]
  },
  "bush-3": {
    "aspect": 2.3188,
    "pivot": 0.6246,
    "base": 0.519,
    "size": [
      320,
      138
    ]
  }
}