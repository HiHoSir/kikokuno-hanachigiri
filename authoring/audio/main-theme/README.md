# 花の向こうへ
タイトル兼メインテーマ候補。現行「鏡の向こう」の頭の形を長調の主題に展開。Dを中心にした旋律、96 BPM、24小節、60秒ループ。
録音サンプルは Versilian Studios Chamber Orchestra 2 Community Edition（CC0）。
https://versilian-studios.com/vsco-community/
出力の音源は打ち込みによる編曲で、録音オーケストラのライブ演奏ではない。本編の音源はこの別試聴で変更していない。

## 利用方法

- `main-theme.mp3` が試聴と同じ採用候補。44.1 kHz・ステレオ、デコード後60秒。タイトル等でループ再生できる。保存のみでゲームの選曲や現行の `game/assets/bgm/menu.mp3` は変更していない。
- 編曲を直すときは `main_theme_score.py`、音色やミックスを直すときは `main_theme.py`。再生成には Python 3、NumPy、SciPy、FFmpeg（libmp3lame）を用意し、このディレクトリで以下を実行する。

```sh
curl -fL 'https://api.github.com/repos/sgossner/VSCO-2-CE/git/trees/440300901dfe9275fd84e0b7763af1f8443ae62e?recursive=1' -o vsco.json
python3 acquire.py
python3 main_theme.py
```

生成先は `out/main-theme.wav` / `out/main-theme.mp3`。取得したサンプルと生成途中のファイルはこのリポジトリに含めない。
