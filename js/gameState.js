/**
 * ゲーム全体の状態管理
 */
class GameStateManager {
    constructor() {
        this.phase = 'initial'; 
        // 'initial' | 'setup-answer' | 'setup-pool' | 'ready-to-share' | 
        // 'join-game' | 'playing' | 'clear' | 'view-result'
        
        this.gameLogic = new IconGuessGame();
        this.currentGuess = [];
    }

    /**
     * 現在のフェーズを取得
     */
    getCurrentPhase() {
        return this.phase;
    }

    /**
     * フェーズを遷移
     */
    transitionPhase(newPhase) {
        this.phase = newPhase;
    }

    /**
     * プレイヤーAがゲームをセットアップ
     */
    setupAsHostPlayer(answerList, selectPool) {
        this.gameLogic.setupGame(answerList, selectPool);
        this.phase = 'ready-to-share';
    }

    /**
     * プレイヤーBがゲームに参加
     */
    joinAsGuestPlayer(gameConfig) {
        this.gameLogic.setupGame(gameConfig.answerList, gameConfig.selectPool);
        this.phase = 'playing';
        this.currentGuess = [];
    }

    /**
     * 現在の予想を更新
     */
    updateCurrentGuess(guess) {
        this.currentGuess = guess;
    }

    /**
     * 予想を提出
     */
    submitCurrentGuess() {
        const result = this.gameLogic.submitGuess(this.currentGuess);
        this.currentGuess = [];
        
        if (result.isCleared) {
            this.phase = 'clear';
        }

        return result;
    }

    /**
     * ゲーム情報を取得
     */
    getGameInfo() {
        return {
            phase: this.phase,
            answerLength: this.gameLogic.answerList.length,
            selectPool: this.gameLogic.selectPool,
            attemptCount: this.gameLogic.getAttemptCount(),
            attemptHistory: this.gameLogic.getAttemptHistory(),
            currentGuess: this.currentGuess
        };
    }

    /**
     * ゲーム設定をエクスポート（プレイヤーAがURLを生成）
     */
    exportGameConfig() {
        return {
            answerList: this.gameLogic.answerList,
            selectPool: this.gameLogic.selectPool
        };
    }
}
