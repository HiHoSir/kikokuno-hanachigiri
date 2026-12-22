# 湖畔の村人
**この最初の手順は旧3人版の再現専用。新規NPCの正本は下の共通素体台帳。** 旧版の元データは Meshy の男女素体を使った既存の着脱衣装 Blender 試作。Library の「花契り_男性素体と着脱式の野良着_Blender.zip」と「花契り_女性素体と着脱衣装_Blender.zip」を解凍し、アーカイブの .blend を変更せずに使う。

```sh
blender -b <male-wardrobe.blend> -P authoring/lake-residents/export-residents.py -- fisherman game/assets/lake-fisherman.bin
blender -b <female-wardrobe.blend> -P authoring/lake-residents/export-residents.py -- tea-dyer game/assets/lake-tea-dyer.bin
blender -b <male-wardrobe.blend> -P authoring/lake-residents/export-residents.py -- mill-hand game/assets/lake-mill-hand.bin
```

Blender 4.3。衣装と素体を評価して傾向を保ったまま削減し、髪や仕事着の差分を加え、テクスチャ色を頂点に焼く。LNC1 は頂点位置・色とインデックスだけ。三体で約 400 KB。ゲームでは湖畔だけで一度読み込む。室内の店員や沢音の家の老夫婦は変更しない。屋外の姿勢は待機と会話距離での振り向き。歩行は未実装。

## 採用版：湖畔の村人4体（歩行骨格付き素体から）

- 元は提供された男女・子供の4体。編集可能な完成版は「花契り-湖畔の村人-成人2体.zip」「花契り-湖畔の村人-子供2体.zip」。歩行アクション・骨格・寸法は維持。髪を補正し、髭と染め分け、仕事着の差で役割を分けた。
- 下記の順で Blender 4.3 のエクスポーターへ渡す。旧方式と同じ LNC1、頂点色とインデックス。新規4体合計約 660 KiB、水車番は既存の約 125 KiB。フィールド全域ではなく村だけで読む。本編ではその場で会話し、歩行アクションは Blender 版にだけ収録。
- 旧版比較は `?lakeResidents=previous`（従来の3人）。`?lakeResidents=legacy`（初期の1人）も維持。沢音の家・店内・セーブや既存の会話進行は変更しない。

| Blenderファイル | 出力（game/assets） |
|---|---|
| 01-漁師.blend | lake-fisher-indigo.bin |
| 02-布染めの里人.blend | lake-dyer-rust.bin |
| 03-湖辺の男の子.blend | lake-shore-boy.bin |
| 04-おつかいの女の子.blend | lake-errand-girl.bin |

```sh
blender -b <variant.blend> -P authoring/lake-residents/export-variants.py -- game/assets/<output-name>.bin
node --test tests/opening/lake-residents.test.mjs
```


## NPC共通素体台帳

新しい一般人型NPCは、下記の採用済み共通素体を最初に確認する。色違いや小物を付ける場合は、元の素体を上書きせず別名で複製する。

| 体型 | 正本（編集用・骨格と歩行つき） | 採用済みの見た目例 |
|---|---|---|
| 成人男性 | `01-若い男性.blend` | 漁師：藍の仕事着・短い髭 |
| 成人女性 | `02-若い女性.blend` | 布染めの里人：錆朱と藍のしみのある前掛け |
| 男の子 | `03-男の子.blend` | 湖辺の男の子：青緑の仕事着 |
| 女の子 | `04-女の子.blend` | おつかいの女の子：山吹色の仕事着 |

- 元ファイルの保管名：ChatGPTの保存ファイル「花契り-NPC共通骨格-若い男女-Blender.zip」「花契り-NPC共通骨格-子供男女-Blender.zip」。現在の配色を引き継ぐときは、上の採用版ZIP（成人2体・子供2体）を使う。提供時の Meshy 原本は4体とも骨格なしなので、正本ZIPがある限り原本からリグを組み直さない。
- `game/assets/lake-*.bin` はゲーム配信用に軽くした静止モデル。骨格がないため派生制作の元にしない。歩行は正本に収録（22ボーン・24 fps、1〜30フレーム、31はループ確認用）。
- 共通素体が見つからないときは、まず保存ファイルと既存試作を確認する。それでも復元できない場合は新旧の取り違えを防ぐため、別モデルを無断で生成せず、正本の再共有を相談する。

## 本編での頭の大きさ

実際の緋月のフィールド用3Dモデルと、同じ距離・縮尺で並べて確認する。湖畔の住人には `game/lake-residents.mjs` の `fitLakeHead` が、首から上だけを滑らかに補正する。モデル、服、体の高さ、足元の位置は差し替えない。大人と子供で同じ頭の幅に揃えるのではなく、子供の頭は大人より小さく保つ。水車番は旧素体由来なので、ほかの4体より補正幅が大きい。

`?lakeResidents=unfit` で、今の配置・建物・人数のまま補正前と比較できる。編集用Blender素材およびLNC1の元データはそのまま。歩行実装の際も同じ頭の比率を維持できるよう、この数値を元の骨格に合わせて移す。

## 採用版：元テクスチャを保持（LNC2）

旧LNC1の書き出しはテクスチャ色を約6000頂点に焼いていたため、目・生え際・帯や襟の細い境界は面の途中で滲んだ。屋外の採用4体は見た目承認済みの同じBlenderからLNC2に書き出し、UVの継ぎ目を残して元の色画像をサンプリングする。輪郭用の面数・足の位置・服・ポーズは維持する。旧水車番は全表示モードから外し、水車を調べる進行は残す。旧バイナリは資料として保持する。

```sh
blender -b <variant.blend> --python-exit-code 1 -P authoring/lake-residents/export-textured.py -- game/assets/lake-<id>-uv.bin atlas.png
python -c 'from PIL import Image; im=Image.open("atlas.png").convert("RGB"); im.thumbnail((768,768),Image.Resampling.LANCZOS); im.save("game/assets/lake-<id>.webp",quality=91,method=6)'
```

LNC2: 12バイトのヘッダに頂点数、インデックス数。各頂点は1/8192mの位置 i16×3、正規化UV u16×2。インデックスは u16。色テクスチャはsRGBのWebP。湖畔の村だけで読む。4体の転送量は約890KB。頭部は横への引き延ばしを抑え、縦横・奥行きの釣り合いを取り直した。未補正との比較は従来の `lakeResidents=unfit` で可能。

### 採用済みの漁師の顔（2026-12-22）

現行の漁師だけ、既存の `fisher-indigo` 素体・藍の鉢巻・ひげ・UVを維持しつつ、
顎と鼻筋、頭部の奥行きを調整。緋月、布染めの里人、子供は変更しない。
`game/lake-residents.mjs` の `fitFisherFace` が現在の静止メッシュに適用する採用値。
漁師を歩かせる際は、この造形を共通骨格の漁師の派生データに移し、無加工の素体に戻さない。
比較は `?lakeResidents=prior-face`（直前の漁師。住人の数や活動場所は同じ）。

### 湖畔の散歩と水車番（2026-12-22）

4体は採用済みBlender共通骨格の `歩行ループ｜共通骨格・その場` を利用。
`blender -b <採用済み村人.blend> -P export-walk.py -- <lake-…-uv.bin> <lake-…-walk.bin.z>`
で、ゲームが使う頂点順に足・腕・胴の12ポーズを複製できる。素材・UV・漁師の顔補正はそのまま。
近くの人物だけ歩行を読み込む。移動距離で歩行周期を進め、足元は既存の地面に合わせる。
会話・衝突は現在位置を参照する。経路は `game/lake-resident-walk.mjs` にあり、家の入口や水車の調査地点を塞がない。
水車番は漁師のメッシュを共有し、水車のそばの持ち場に立つ。巡回せず、旧水車番も復活させない。
`?lakeResidents=prior-face` では歩行追加前の村人4人を確認できる。
水車番の苔色の仕事着、茶髪、首の手ぬぐいは `lake-mill-keeper.webp`。
`paint-mill-keeper.py` は採用済み漁師アトラスと成人男性の元アトラス（`01-若い男性.blend` の `Image_0`）から再現する。

### 湖畔の屋内
漁師の家に湖辺の男の子、茶店に布染めの里人、宿の受付脇におつかいの女の子を配置。
既存の色と形を使い、室内で会話できる。店員の接客、出入口、家具の調査は維持する。
配置は `prototypes/current/dist/lake-interior-3d/residents.mjs`。

### 待機姿勢
歩行ループの第1フレームは踏み出した足の姿勢であり、静止姿勢には使用しない。
既存の共通骨格から両足を揃えた自然な立位を作り、同じUV頂点順に差分を書き出す。
`blender -b <採用済み村人.blend> --python-exit-code 1 -P export-idle.py -- <lake-…-uv.bin> <lake-…-idle.bin.z>`
屋内・屋外・水車番は同じ待機姿勢を使用。歩行時は既存クリップに滑らかに移行し、
停止時は歩行位相に関わらず待機へ戻る。UV・顔の補正・経路・歩行速度は従来のまま。

### 屋内と屋外の住人を区別する
湖畔の村では、人のIDは住人ごとに一意にし、同一人物を複数の民家や屋外に同時配置しない。
屋内専用の5人は農家の娘、機織りの職人、漁師の息子、茶店の客、宿の旅人。
採用済みの男女・子供の共通素体、UV、待機姿勢は保存し、屋内専用の衣装配色・髪色を
`lake-interior-3d/wardrobes.mjs` に登録して視覚上も区別する。既存店員の接客動作はそのまま。
増員時は見た目を比較し、人物ID・名前・出現場所の重複検査を行う。
髪色の変更は前髪・もみあげ・後頭部の連続領域を元のUVメッシュから抽出した
`hair-masks.mjs` を使用。黒い瞳や眉を無条件に髪と扱わない。
再生成: `python authoring/lake-residents/export-hair-masks.py game/assets prototypes/current/dist/lake-interior-3d/hair-masks.mjs`。
旅人のみ菅笠、脚絆、肩掛けの風呂敷包みを装着し、既存の他NPCとは見分けられるようにする。
