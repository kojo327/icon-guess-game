/**
 * ゲーム設定をURLにエンコード/デコード
 */
class GameURLCodec {
    /**
     * ゲーム設定をURL共有用にエンコード
     * @param {{answerList: string[], selectPool: string[]}} gameConfig
     * @returns {string} 圧縮されたコード
     */
    static encodeGameConfig(gameConfig) {
        const json = JSON.stringify(gameConfig);
        // Base64エンコード
        const base64 = btoa(unescape(encodeURIComponent(json)));
        // URL安全な形式に変換
        return base64
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=/g, '');
    }

    /**
     * エンコードされたゲーム設定をデコード
     * @param {string} code エンコードされたコード
     * @returns {{answerList: string[], selectPool: string[]}}
     */
    static decodeGameConfig(code) {
        try {
            // URL安全形式から標準Base64に変換
            let base64 = code
                .replace(/-/g, '+')
                .replace(/_/g, '/');
            
            // パディング追加
            while (base64.length % 4) {
                base64 += '=';
            }

            // Base64デコード
            const json = decodeURIComponent(escape(atob(base64)));
            return JSON.parse(json);
        } catch (error) {
            throw new Error('無効なゲームコードです');
        }
    }

    /**
     * ゲーム設定を含むURLを生成
     * @param {string} baseUrl ベースURL（例: 'https://example.com/play'）
     * @param {{answerList: string[], selectPool: string[]}} gameConfig
     * @returns {string} 完全なゲームURL
     */
    static generateGameUrl(baseUrl, gameConfig) {
        const code = this.encodeGameConfig(gameConfig);
        return `${baseUrl}?game=${code}`;
    }

    /**
     * URLからゲーム設定を抽出
     * @returns {{answerList: string[], selectPool: string[]}} またはnull
     */
    static extractGameConfigFromUrl() {
        const params = new URLSearchParams(window.location.search);
        const code = params.get('game');
        
        if (!code) {
            return null;
        }

        return this.decodeGameConfig(code);
    }
}
