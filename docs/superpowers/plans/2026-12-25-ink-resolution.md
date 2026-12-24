# 実装・検査
1. 共通DPR、CSS固定線幅、深度変換・境界強度のテストを追加して失敗を確認。
2. 共通ink-styleと既存ink-passへ適用。CPUフォールバックにも同じ逆深度基準と俳優除外を適用。標準／試行DPRを外・室内で共通化し、iframeへ試行のみ伝達。
3. WebGLの実シェーダーをChromium/WebKitで点検。縦横とDPR差、空との境界、キャラのalpha除外、斜面、RTのサイズを検証。npm test、build、公開CIで全体確認。実機FPSは未測定のまま報告する。旧資料は開かない。
