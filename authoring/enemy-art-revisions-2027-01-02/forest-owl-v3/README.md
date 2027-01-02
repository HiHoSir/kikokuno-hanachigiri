# 森梟 V3: 承認原画から再構築
- 2027-01-02 21:13 JST 承認済みデフォルメ原画: source/approved-concept.png、SHA-256 1487eac0cb2e9c36e578b7ad0c59a44033289e3e82b451c07f01b6557a388a30
- 原画の輪郭・色面を参照して頭胴一体の立体を再構築。旧V2の造形は再利用していない。
- 原画/制作方針/測定ランドマーク/生成スクリプト/パック済テクスチャ/編集Blend/実ゲーム描画比較を保存。
- オリジナルGLBと却下V2 GLB/生成元/編集可能Blendは previous/ に別保存。original blend は原本pyから再生成した編集用モデル（歴史的なバイナリそのものではない）。
- 実装候補 game/assets/opponents/forestOwl-v3.glb を新規追加し、現行の enemyModelFile 用 revision mapping の forestOwl エントリだけ forestOwl-v3 に差し替える。論理ID、サイズ1.56m、効果、敵の強さ、出現条件は変更しない。
- 旧GLBは削除・上書きしない。ゲームの公開やmain反映は本作業で行っていない。
- 比較画像は共通の本番Three.js actor/ink passの静止姿勢、または attack clip 0.28の姿勢。通常の森の戦闘画面や物理iPhoneを確認したものではない。
- 再生成手順: source/ 内で python paint_owl_v3.py（Pillow/numpy/scipy）、blender -b -t 2 --factory-startup --python forest_owl_v3.py -- ../editable。

このリポジトリでは新GLBを game/assets/opponents/forestOwl-v3.glb に保持。以前のGLBは同ディレクトリに保持し、却下版・レビュー画像・原本と再生成された編集用モデルを含む完全な制作アーカイブは別途保全済み。公開用ゲームへのコピーは新GLBのみ。
