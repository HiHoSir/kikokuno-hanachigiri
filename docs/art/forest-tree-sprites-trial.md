# 雫森・通常樹木の透過画像試作（2026-12-31）

利用者指定：山裾の木々＋新樹種。幹・枝・葉の通常木を一体の透過素材にし、常に共通探索カメラ方向へ向ける。御神木は既存の3Dモデルを維持し、葉の隙間からのキャラの見え方は別工程。松は雫森の標準描画には採用しない。他のマップは変更しない。

## 素材契約・保存

既存：`game/assets/sawane-middle-trees.webp` と `sawane-upright-cedar.webp`。新規は杉の承認形状案 `forest-sugi-photo-shape-approved.webp` とモミジ・クヌギの提案画を参考に、単独樹木の透明PNGシートとして画像生成。シート（1536×1024 RGBA）のSHA256は `d0279b58ab7799e777ff86076570829d254225bd8736da9219438e1784eb5370`、元PNGはユーザーのLibraryに保存。上段右の松風の絵は不採用。各樹木を透過余白付きで独立クロップしWebPへ保存。

|素材（game/assets/）|画像寸法 px|幹の根元の横アンカー|SHA256|
|---|---:|---:|---|
|cedar-column.webp|122×492|0.5295|355d1753570b765144fc7902b1e724927991e67e4871dc94b14ccd738617addc|
|cedar-full.webp|272×495|0.5014|228a7ce53b604ad29ef87e85be04b7f677d22dffd146a14e6f032339169827cf|
|momiji-red.webp|449×426|0.5415|85f0728748207a43a12c1d92c510bbf6f63e7a7ff6049d6f72c4401f826c40d2|
|momiji-green.webp|485×399|0.5060|083afcbf9d0b3a4532e36dbd35a48d5edff5baf0afe841319f09ec05e6ddc29c|
|kunugi.webp|454×490|0.4943|34276f60e76c2fb4e1bc5c2c42bea56b676d401002525ba99c7968ca731aaae6|

## 試作実装

`forest-sprite-trees.mjs` は既存山裾の `regionalWoodland`, `crownSurface`, `displayComposedTrees`, `regionalClearance` を再利用。松の候補位置をモミジとクヌギに置換する描画試作、同じ座標・当たり判定・地面・カメラを維持し、人工林は杉のみ。従来の `forest-tree-form.mjs` と御神木の `sacred-yakusugi.mjs` を保持。試作は通常のWebGL山裾描画用。素材アトラス未取得/CPU描画時は従来のフォールバックが残る。葉の隙間からのキャラ視認表現は未変更。

## 試作検査

`tools/forest-tree-sprite-review.html` と `tools/forest-tree-sprite-review-run.mjs` で同じ尺度・正面と斜めの画像レビュー。実ゲームの人工林、自然林、御神木、縦画面をChromiumで確認し、人工林・自然林で観察＋セーブ成功。実機iPhone未確認。ユーザー提示後、採用可否を確認してから本編用に仕上げる。
