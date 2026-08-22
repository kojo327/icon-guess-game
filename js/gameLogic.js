/**
 * ゲームの中核ロジック
 */
class IconGuessGame {
    constructor() {
        this.answerList = [];      // プレイヤーAの解答 [icon1, icon2, ...]
        this.selectPool = [];      // プレイヤーBが選択する候補プール
        this.attempts = [];        // 試行履歴 [{guess: [...], result: [...]}, ...]
        this.gameState = 'setup';  // 'setup' | 'playing' | 'clear'
    }

    /**
     * ゲームセットアップ（プレイヤーA）
     * @param {string[]} answerList - 解答リスト（3～20個）
     * @param {string[]} selectPool - 選択プール（最大1000個）
     */
    setupGame(answerList, selectPool) {
        if (answerList.length < 3 || answerList.length > 20) {
            throw new Error('解答リストは3～20個である必要があります');
        }
        if (selectPool.length < answerList.length) {
            throw new Error('選択プールは解答リスト以上の数が必要です');
        }
        
        this.answerList = answerList;
        this.selectPool = selectPool;
        this.attempts = [];
        this.gameState = 'playing';
    }

    /**
     * プレイヤーBの予想を判定
     * @param {string[]} guess - プレイヤーBの予想
     * @returns {string[]} 判定結果 ['○', '△', '×', ...]
     */
    judgeGuess(guess) {
        if (guess.length !== this.answerList.length) {
            throw new Error('予想の個数が解答と一致していません');
        }

        const result = [];

        for (let i = 0; i < this.answerList.length; i++) {
            if (guess[i] === this.answerList[i]) {
                // 位置と内容が完全一致
                result.push('○');
            } else if (this.answerList.includes(guess[i])) {
                // アイコンは含まれるが位置が違う
                result.push('△');
            } else {
                // アイコンが答えに含まれない
                result.push('×');
            }
        }

        return result;
    }

    /**
     * 予想を提出
     * @param {string[]} guess - プレイヤーBの予想
     * @returns {{result: string[], isCleared: boolean, score: number}}
     */
    submitGuess(guess) {
        const result = this.judgeGuess(guess);
        
        // 試行を記録
        this.attempts.push({
            guess: [...guess],
            result: [...result]
        });

        // クリア判定
        const isCleared = result.every(r => r === '○');
        
        if (isCleared) {
            this.gameState = 'clear';
        }

        return {
            result,
            isCleared,
            score: this.attempts.length
        };
    }

    /**
     * ゲームをクリアしたか判定
     * @returns {boolean}
     */
    isCleared() {
        return this.gameState === 'clear';
    }

    /**
     * 試行履歴を取得
     * @returns {Array}
     */
    getAttemptHistory() {
        return this.attempts;
    }

    /**
     * 現在の試行回数を取得
     * @returns {number}
     */
    getAttemptCount() {
        return this.attempts.length;
    }
}
