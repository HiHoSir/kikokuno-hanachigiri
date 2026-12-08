# 鬼哭の花契り：戦闘試作の制作記録（2026-12-08）

既存のフィールド・屋内試作はそのまま。追加分は `prototypes/combat-lab/dist/` に独立して収録。実行版・確認用レンダーのみ。原画・参照元の素材そのもの・3Dモデル・編集プロジェクトは含めない。

| 試作 | 入口（上のディレクトリから） |
|---|---|
| 地形別戦闘（草原・荒地・雪原）、緋月と白妙のコマンド戦闘 | `?arena=3d` |
| ボス戦とコマンド選択中の呼吸 | `review/boss-battle-demo/` |
| 戦闘モーションと表情 | `review/battle-motions/`、`review/battle-expressions/`、`review/battle-idle-breath/` |
| 会話の表情 | `review/face-dialogue/` |
| セル調・輪郭の比較 | `review/boss-cel/`、`review/boss-toon-polish/` |
| すすきかぶり・化け狸 | `review/grassland-enemy/`、`review/legacy-tanuki/` |

通常敵は、正面からでも見分けやすければ正面を基本にする。化け狸は編み笠・藍の羽織・葉を保った正面版。すすきかぶりは耳と構えが伝わる斜め向き。両者は配置見本と透過素材のみで、戦闘への編成は未実装。化け狸の元絵は前作『鬼哭の花結び』を読み取り参照した。

「3D」はあらかじめレンダリングした画像・映像による表現。戦闘の操作と進行はブラウザ上で動く。会話・表情やセル調の比較には、まだ戦闘ルートへ適用していない表現を含む。

`npm test`、`node tools/verify-archive.mjs`、`npm run build`。ビルド後は試作一覧の「戦闘と敵グラフィック」から検証できる。
