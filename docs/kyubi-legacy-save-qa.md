# c8ea 旧貝殻セーブの移行検査
旧Pages artifact の suspend.mjs Git blob 83bb72ad97cf0f173abd990a0b09f143df9c295a は GitHub の c8ea25351b5b8f0de0c48d386d37fa2b3839c52a と一致。
旧版 fieldLootTarget と claimLoot を実行、旧版 writeSuspend で1個（白妙加入前）と3個（加入済）の生セーブを生成した。新版 reader での比較・sprite glint 非表示・取得済みID判定、一度だけ報酬を受け取り、再保存/読み込み/再会時の非重複まで2/2合格。
`HANACHIGIRI_LEGACY_ARTIFACT=../kyubi-legacy-c8ea node --test tests/opening/kyubi-legacy-save.test.mjs`
生wire fixtureも収録、旧artifact非依存の通常テストも2/2（skipなし）。
`node --test tests/opening/kyubi-legacy-save.test.mjs`

Chromium縦画面で3個ケース: 旧アプリに旧writer由来の3貝殻を読み込ませ、「中断から再開」→探索→メニュー「中断」→タイトル。旧アプリが実際に書き出したセーブは3IDを保存。同一プロファイルの保存領域を維持して新版URLに移動し、通常タイトルから再開、緋月・白妙と九尾再会・8会話ページと4報酬ページ（霊水、月白の根付）を確認。実ブラウザ最終の再保存/再会はQAスクリプトがhidden要素を可視待ちしたため未確認。修正版スクリプトを保存。1個ケースの実ブラウザ通しは未実施。実機iPhoneではない。

造形承認と位置検査は別途必要。この検査では本編コードを変更しない。

## V34 採用版（2026-12-30）
- 承認されたGLBをバイト単位で連結。モデル・参照画は `authoring/kyubi/v34/` に保存。2枚の旧生wire fixtureを通常テストに収録。
- Chromium のproductionビルドで `KYUBI_LEGACY=1 CHROMIUM_BIN=/tmp/chromium node tools/kyubi-shell-browser-smoke.mjs`（port 8896）により旧3貝殻の中断データをそのままタイトルから再開、再会と交換、装備メニュー、再保存・再開・二重取得防止まで確認。旧1貝殻・加入前は自動テストで検査。
- `tools/kyubi-glb-browser-smoke.mjs` で実GLBの9本のモーフが独立して動作し、足元0、全高約2.006m（静止時2m）を確認。
- 本編と同じカメラで位置を比較し、九尾を (-1.28,11.23) に配置。乾いた足場と中央の道を確保し、鳥居とキャラクターが重なる場合は共通の前景フェードの既存設定を使い、鳥居の透明度だけ0.16に調整。通常時は元の不透明表示に戻る。縦横画像で九尾と緋月・白妙を確認。iPhone実機性能は未測定。
