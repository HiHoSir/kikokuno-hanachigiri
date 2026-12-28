# 本編の実行時依存移管（P1-4）
基準: main 4eb29508f01aa825653c8195f8a067e13ad560b1。正本は game/。旧試作は検査用として保存し、以後の本編修正を試作側へ逆流させない。

## 依存台帳（移管前）
| 依存元 | 試作dist由来の依存 | 移管先・範囲 |
|---|---|---|
| app, field-recovery, party-field-commands, shirotae-battle-motion, field-leap-brush | combat-lab/dist/state, battle-clock, new-motions, motion-effects, white-rank-data, rank-up-timing, white-guard-timing, white-hit-timing, slash-timing, guard-timing | game/runtime/combat-lab/ に現行リデューサー・タイミングを保持 |
| app, opening-encounter-actor | combat-lab/dist/assets/face-camera の緋月・白妙、review/grassland-enemy のススキ、review/legacy-tanuki の化け狸 | game/runtime/combat-lab/ 内の必要な4画像のみ |
| equipment | current/dist/gear-study/shop, equipment-menu-study/equipment | game/runtime/ 同名ディレクトリに移管 |
| hanagasumino-return, hanagasumino-return-scene | world-study/hanamusubi, hanamusubi-data | game/runtime/world-study/ 既存地形をそのまま移管 |
| field-combat-plan | world-study/springs-encounter | 同上、既存戦闘カメラの値・計算を変更しない |
| daylight-sky, tree-cards | field-study/clouds、webgl/assets/tree.webp | game/runtime/ 必須2ファイル |
| tenyo-shirotae-story | shrine-study/shrine-cast の castLayout のみ | game/runtime/shrine-study/cast-layout.mjs に座標・データ宣言のみ移管。不要な試作レンダラーは移さない |
| lake-rooms, wind-village-scene, earth-scene | current/dist/lake-interior-3d の iframe と全11ファイル、inn-study の layout,space,nakai-gaze,counter-facing、tea-study/layout、gear-study/layout,staff、home-study/plan,plans.json、shop-common/walk、旧スタッフの4画像・2 atlasデータ | game/runtime/ に相対階層を保つ。iframe は game/runtime/lake-interior-3d/。既存の同一オリジン・橋渡し・室内外の動作を維持。 |

## 変更計画
1. 戦闘・装備、空と樹、花霞野の必須依存を現行内容で移管。キャッシュキーを変更するが素材・数式・座標・既存のセーブ識別子は変えない。
2. 室内の必須モジュール、間取り、必要画像のみ移管し相対パスを修正。旧試作閲覧を壊さない。室内iframeの入口と親の連携、店員・帰還・宿泊・同行者を実動作確認。
3. 本編回帰のテストや関連オフライン生成・検証ツールの参照を正本へ向け、旧試作専用のテストは保存。game/ 内に prototypes/ への参照を残さない検査を追加。prototypes/ を含まない隔離公開物で実操作を検査。
4. 全テスト、archive、build、CI（test/world-browser/party-browser 両エンジン）、公開のファイル一致を確認した後に P1-5 へ進む。
5. 既存 authoring/hizuki-c2 の厳選済みバイナリは試作dist依存ではなく採用済み原本。本項目では移動せずビルドで選出する現行の契約を維持する。

## 後続項目（利用者追加指示 17:42）
P1-6 で保存の版移行・失敗通知とともに複数スロット化する。既存の中断・記録は失わず移行し、保存確認はブラウザーの alert/confirm を使わずゲーム内UIとする（音声停止を防ぐ）。P1-4 の範囲外なので現時点ではセーブ仕様に手を加えない。

## 検査結果
- 採用済み48ファイルを移管（36ファイルは原本と同一バイト、12ファイルは参照URLのみ変更）。社のキャスト座標宣言1ファイルを別途抽出。約1.3 MiB。元の prototypes/ と old/ は変更していない。
- 依存境界の2テストは移管前に失敗、移管後に成功。戦闘カメラの固定ハッシュ検査は移管したimport URLのみ正規化し、元の計算・画角のハッシュを維持。全1136テスト成功、archive244件と採用済み緋月PNG不変、build成功。
- dist から game/ と採用済み authoring/、正規入口のみを別ディレクトリへ複製（prototypes/ は存在しない）。WebKitで実ゲームの7室（沢音の家・宿・茶店・兵具屋・漁師の家・里の農家・機織りの家）を既存中断から再開、共通カメラと同行者、戸口退出・座標一致・中断データ不変を縦横交互に確認。すすきかぶり・化け狸との2人戦闘、コマンド選択からターン進行を確認。試作へのネットワーク要求、HTTPエラー、ページエラーなし。iPhone実機は別途確認。
- 分離環境は game/ 48 MiB + authoring/ 37 MiB（既存の承認済みモデル・モーション原本から選出）。P1-5で試作公開物の分離を行う際、この必要バイナリを無断削除しない。公開容量の目標値は計測した実ファイルに基づき再判断。
