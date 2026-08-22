/**
 * メインアプリケーション - すべての機能を統合
 */
class IconGuessGameApp {
    constructor() {
        this.stateManager = new GameStateManager();
        this.setupMethodSelectionUI = null;
        this.setupAnswerUI = null;
        this.setupPoolUI = null;
        this.setupPoolFirstUI = null;
        this.selectAnswerFromPoolUI = null;
        this.gamePlayUI = null;
        this.guessResultUI = null;
        this.gameClearUI = null;
        
        // 現在の作成方法を追跡
        this.currentSetupMethod = null; // 'manual' または 'from-pool'
        this.tempSelectPool = []; // 一時的に選択プールを保存
    }

    /**
     * アプリケーション初期化
     */
    initialize() {
        // URLからゲーム設定を取得
        const gameConfig = GameURLCodec.extractGameConfigFromUrl();
        
        if (gameConfig) {
            // プレイヤーBがゲームに参加
            this.startAsGuestPlayer(gameConfig);
        } else {
            // プレイヤーAがゲームをセットアップ
            this.startAsHostPlayer();
        }
    }

    /**
     * プレイヤーAのセットアップフロー開始
     */
    startAsHostPlayer() {
        this.renderMethodSelectionPhase();
    }

    /**
     * プレイヤーBのゲームスタート
     */
    startAsGuestPlayer(gameConfig) {
        this.stateManager.joinAsGuestPlayer(gameConfig);
        this.renderGamePlayPhase();
    }

    /**
     * ===== フェーズ1: 作成方法選択 =====
     */
    renderMethodSelectionPhase() {
        this.setupMethodSelectionUI = new SetupMethodSelectionUI('#app');
        this.setupMethodSelectionUI.render();
    }

    selectMethodManualInput() {
        this.currentSetupMethod = 'manual';
        this.renderSetupAnswerPhase();
    }

    selectMethodFromPool() {
        this.currentSetupMethod = 'from-pool';
        this.renderSetupPoolFirstPhase();
    }

    /**
     * ===== フェーズ2a: 手動入力（既存フロー） =====
     */
    renderSetupAnswerPhase() {
        this.setupAnswerUI = new SetupAnswerPhaseUI('#app');
        this.setupAnswerUI.render();
    }

    addAnswerIcon() {
        const input = document.getElementById('answer-icon-input');
        if (input.value.trim()) {
            this.setupAnswerUI.addIcon(input.value.trim());
            input.value = '';
            input.focus();
        }
    }

    removeAnswerIcon(index) {
        this.setupAnswerUI.removeIcon(index);
    }

    proceedToPoolSetup() {
        // 手動入力フロー: 解答リスト入力後、選択プール入力へ
        this.renderSetupPoolPhase();
    }

    /**
     * ===== フェーズ2b: 選択プール入力（新フロー） =====
     */
    renderSetupPoolFirstPhase() {
        this.setupPoolFirstUI = new SetupPoolFirstPhaseUI('#app');
        this.setupPoolFirstUI.render();
    }

    addPoolIconFirstPhase() {
        const input = document.getElementById('pool-icon-input');
        if (input.value.trim()) {
            this.setupPoolFirstUI.addIcon(input.value.trim());
            input.value = '';
            input.focus();
        }
    }

    removePoolIconFirstPhase(index) {
        this.setupPoolFirstUI.removeIcon(index);
    }

    proceedToAnswerSelectionFromPool() {
        // 選択プール入力後、そこから解答リストを選択
        this.tempSelectPool = this.setupPoolFirstUI.getSelectPool();
        this.renderSelectAnswerFromPoolPhase();
    }

    backToPoolFirstPhase() {
        this.renderSetupPoolFirstPhase();
    }

    /**
     * ===== フェーズ3a: 選択プールから解答リスト選択（新フロー） =====
     */
    renderSelectAnswerFromPoolPhase() {
        this.selectAnswerFromPoolUI = new SelectAnswerFromPoolPhaseUI('#app', this.tempSelectPool);
        this.selectAnswerFromPoolUI.render();
    }

    addToAnswerFromPool(icon) {
        this.selectAnswerFromPoolUI.addToAnswer(icon);
    }

    removeFromAnswerFromPool(index) {
        this.selectAnswerFromPoolUI.removeFromAnswer(index);
    }

    /**
     * ===== フェーズ3b: 選択プール入力（手動入力フロー） =====
     */
    renderSetupPoolPhase() {
        this.setupPoolUI = new SetupPoolPhaseUI('#app');
        this.setupPoolUI.render();
    }

    addPoolIcon() {
        const input = document.getElementById('pool-icon-input');
        if (input.value.trim()) {
            this.setupPoolUI.addIcon(input.value.trim());
            input.value = '';
            input.focus();
        }
    }

    removePoolIcon(index) {
        this.setupPoolUI.removeIcon(index);
    }

    backToAnswerSetup() {
        this.renderSetupAnswerPhase();
    }

    backToMethodSelection() {
        this.renderMethodSelectionPhase();
    }

    /**
     * ===== URL生成フェーズ =====
     */
    generateShareUrl() {
        let answerList, selectPool;

        if (this.currentSetupMethod === 'manual') {
            // 手動入力フロー
            answerList = this.setupAnswerUI.getAnswerList();
            selectPool = this.setupPoolUI.getSelectPool();
        } else if (this.currentSetupMethod === 'from-pool') {
            // 選択プールから作成フロー
            answerList = this.selectAnswerFromPoolUI.getAnswerList();
            selectPool = this.tempSelectPool;
        }

        this.stateManager.setupAsHostPlayer(answerList, selectPool);

        const gameConfig = this.stateManager.exportGameConfig();
        const baseUrl = window.location.origin + window.location.pathname;
        const gameUrl = GameURLCodec.generateGameUrl(baseUrl, gameConfig);

        this.renderShareUrlPhase(gameUrl);
    }

    proceedToShareUrl() {
        this.generateShareUrl();
    }

    renderShareUrlPhase(gameUrl) {
        document.getElementById('app').innerHTML = `
            <div class="share-phase">
                <h2>✅ ゲーム設定完了</h2>
                <p>以下のURLをプレイヤーBに共有してください:</p>
                
                <div class="url-display">
                    <input type="text" id="game-url" value="${gameUrl}" readonly>
                    <button class="btn-copy" onclick="app.copyToClipboard()">コピー</button>
                </div>

                <div class="share-note">
                    <p>💡 URLをコピーして、プレイヤーBに共有しましょう</p>
                </div>

                <div class="button-group">
                    <button class="btn-primary" onclick="app.startNewSetup()">新規ゲームをセットアップ</button>
                </div>
            </div>
        `;
    }

    copyToClipboard() {
        const urlInput = document.getElementById('game-url');
        urlInput.select();
        document.execCommand('copy');
        alert('URLをコピーしました！');
    }

    /**
     * ===== ゲームプレイフェーズ =====
     */
    renderGamePlayPhase() {
        const gameInfo = this.stateManager.getGameInfo();
        this.gamePlayUI = new GamePlayPhaseUI(
            '#app',
            gameInfo.selectPool,
            gameInfo.answerLength
        );
        this.gamePlayUI.render();
    }

    addToGuess(icon) {
        this.gamePlayUI.addToGuess(icon);
    }

    removeFromGuess(index) {
        this.gamePlayUI.removeFromGuess(index);
    }

    resetGuess() {
        this.gamePlayUI.resetGuess();
    }

    submitGuess() {
        const guess = this.gamePlayUI.getCurrentGuess();
        const result = this.stateManager.submitCurrentGuess();

        this.renderGuessResultPhase();
    }

    /**
     * ===== 判定結果フェーズ =====
     */
    renderGuessResultPhase() {
        const gameInfo = this.stateManager.getGameInfo();
        this.guessResultUI = new GuessResultUI(
            '#app',
            gameInfo.attemptHistory,
            gameInfo.attemptCount - 1
        );
        this.guessResultUI.render();
    }

    continueGame() {
        if (this.stateManager.gameLogic.isCleared()) {
            this.renderGameClearPhase();
        } else {
            this.renderGamePlayPhase();
        }
    }

    /**
     * ===== クリアフェーズ =====
     */
    renderGameClearPhase() {
        const gameInfo = this.stateManager.getGameInfo();
        this.gameClearUI = new GameClearPhaseUI(
            '#app',
            gameInfo.attemptCount,
            gameInfo.attemptHistory
        );
        this.gameClearUI.render();
    }

    /**
     * ===== ゲーム終了・リセット =====
     */
    newGame() {
        this.stateManager = new GameStateManager();
        this.currentSetupMethod = null;
        this.tempSelectPool = [];
        this.initialize();
    }

    backToHome() {
        window.location.href = window.location.origin + window.location.pathname;
    }

    startNewSetup() {
        this.newGame();
    }
}

// グローバル変数
let app;

// アプリケーション起動
document.addEventListener('DOMContentLoaded', () => {
    app = new IconGuessGameApp();
    app.initialize();
});
