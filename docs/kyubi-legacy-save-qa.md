# c8ea 旧貝殻セーブの移行検査
旧Pages artifact の suspend.mjs Git blob 83bb72ad97cf0f173abd990a0b09f143df9c295a は GitHub の c8ea25351b5b8f0de0c48d386d37fa2b3839c52a と一致。
旧版 fieldLootTarget と claimLoot を実行、旧版 writeSuspend で1個（白妙加入前）と3個（加入済）の生セーブを生成した。新版 reader での比較・sprite glint 非表示・取得済みID判定、一度だけ報酬を受け取り、再保存/読み込み/再会時の非重複まで2/2合格。
`HANACHIGIRI_LEGACY_ARTIFACT=../kyubi-legacy-c8ea node --test tests/opening/kyubi-legacy-save.test.mjs`
生wire fixtureも収録、旧artifact非依存の通常テストも2/2（skipなし）。
`node --test tests/opening/kyubi-legacy-save.test.mjs`

Chromium縦画面で3個ケース: 旧アプリに旧writer由来の3貝殻を読み込ませ、「中断から再開」→探索→メニュー「中断」→タイトル。旧アプリが実際に書き出したセーブは3IDを保存。同一プロファイルの保存領域を維持して新版URLに移動し、通常タイトルから再開、緋月・白妙と九尾再会・8会話ページと4報酬ページ（霊水、月白の根付）を確認。実ブラウザ最終の再保存/再会はQAスクリプトがhidden要素を可視待ちしたため未確認。修正版スクリプトを保存。1個ケースの実ブラウザ通しは未実施。実機iPhoneではない。

造形承認と位置検査は別途必要。この検査では本編コードを変更しない。
