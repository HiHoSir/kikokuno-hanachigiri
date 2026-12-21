# 湖畔の村人
元データは Meshy の男女素体を使った既存の着脱衣装 Blender 試作。Library の「花契り_男性素体と着脱式の野良着_Blender.zip」と「花契り_女性素体と着脱衣装_Blender.zip」を解凍し、アーカイブの .blend を変更せずに使う。

```sh
blender -b <male-wardrobe.blend> -P authoring/lake-residents/export-residents.py -- fisherman game/assets/lake-fisherman.bin
blender -b <female-wardrobe.blend> -P authoring/lake-residents/export-residents.py -- tea-dyer game/assets/lake-tea-dyer.bin
blender -b <male-wardrobe.blend> -P authoring/lake-residents/export-residents.py -- mill-hand game/assets/lake-mill-hand.bin
```

Blender 4.3。衣装と素体を評価して傾向を保ったまま削減し、髪や仕事着の差分を加え、テクスチャ色を頂点に焼く。LNC1 は頂点位置・色とインデックスだけ。三体で約 400 KB。ゲームでは湖畔だけで一度読み込む。室内の店員や沢音の家の老夫婦は変更しない。屋外の姿勢は待機と会話距離での振り向き。歩行は未実装。
