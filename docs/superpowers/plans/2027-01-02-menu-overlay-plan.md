# Menu Overlay Implementation Plan
**Goal:** 道具・術・装備の選択を親一覧の上に重ねる。
**Architecture:** 共通DOM層の開閉、下層inert、階層戻り。CSSで層のスクロールを独立。
**Spec:** docs/superpowers/specs/2027-01-02-menu-overlay-design.md
- [ ] 実ブラウザで層が親の寸法を増やさず、親操作を抑止し、階層を戻れる回帰テストを作り失敗確認。
- [ ] game/exploration-menu.mjs 共通層を実装。game/app.mjs 道具・術から利用。game/equipment-menu.mjs 装備候補を選択時のみ表示。game/exploration-menu.css 共通層・短い画面レイアウト。game/index.html キャッシュ更新。
- [ ] 既存 party/readable UI 検査を階層の戻りに合わせ、術・道具・装備の選択とキャンセル、回転、再開・残高に回帰がないことを検査。

- [ ] 店の一覧を維持したまま確認・成立結果・休憩を重ねる。実売買レンダラーの5サイズで失敗→合格、取消・残高・購入・売却・休憩を確認。
