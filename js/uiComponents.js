/**
 * UI コンポーネント群
 */

/**
 * 解答リストの作成方法を選択
 */
class SetupMethodSelectionUI {
    constructor(containerSelector) {
        this.container = document.querySelector(containerSelector);
    }

    render() {
        this.container.innerHTML = `
            <div class="method-selection-phase">
                <h2>解答リストの作成方法を選択</h2>
                <p>プレイヤーAが解答リストを作成する方法を選んでください</p>

                <div class="method-options">
                    <div class="method-card">
                        <h3>📝 手動入力で作成</h3>
                        <p>直接アイコンを入力して解答リストを作成します</p>
                        <button onclick="app.selectMethodManualInput()">この方法を選ぶ</button>
                    </div>

                    <div class="method-card">
                        <h3>📋 選択プールから作成</h3>
                        <p>先に選択プールを登録し、そこから解答リストを選択します</p>
                        <button onclick="app.selectMethodFromPool()">この方法を選ぶ</button>
                    </div>
                </div>
            </div>
        `;
    }
}

/**
 * フェーズ1: プレイヤーAが解答リストを入力
 */
class SetupAnswerPhaseUI {
    constructor(containerSelector) {
        this.container = document.querySelector(containerSelector);
        this.answerList = [];
    }

    addIcon(icon) {
        this.answerList.push(icon);
        this.render();
    }

    removeIcon(index) {
        this.answerList.splice(index, 1);
        this.render();
    }

    getAnswerList() {
        return this.answerList;
    }

    render() {
        this.container.innerHTML = `
            <div class="setup-phase">
                <h2>ステップ1: 解答リストを登録</h2>
                <p>tiermaker.comで作成した表を参考に、左から順に3～20個のアイコンを入力してください</p>
                
                <div class="input-section">
                    <input type="text" id="answer-icon-input" placeholder="アイコン（絵文字やテキスト）を入力" autofocus>
                    <button onclick="app.addAnswerIcon()">追加</button>
                </div>

                <div class="icon-list-section">
                    <h3>登録済み解答:</h3>
                    <div class="icon-list">
                        ${this.answerList.map((icon, i) => `
                            <div class="icon-item">
                                <span class="icon-index">${i + 1}</span>
                                <span class="icon-value">${icon}</span>
                                <button class="remove-btn" onclick="app.removeAnswerIcon(${i})">削除</button>
                            </div>
                        `).join('')}
                    </div>
                    <p class="icon-count">登録済み: ${this.answerList.length}/20</p>
                </div>

                <div class="button-group">
                    <button class="btn-secondary" onclick="app.backToMethodSelection()">戻る</button>
                    <button class="btn-primary" onclick="app.proceedToPoolSetup()" ${this.answerList.length < 3 ? 'disabled' : ''}>
                        次へ（選択プール登録）
                    </button>
                </div>
            </div>
        `;
    }
}

/**
 * 選択プール作成画面（新フロー用）
 */
class SetupPoolFirstPhaseUI {
    constructor(containerSelector) {
        this.container = document.querySelector(containerSelector);
        this.selectPool = [];
    }

    addIcon(icon) {
        this.selectPool.push(icon);
        this.render();
    }

    removeIcon(index) {
        this.selectPool.splice(index, 1);
        this.render();
    }

    getSelectPool() {
        return this.selectPool;
    }

    render() {
        this.container.innerHTML = `
            <div class="setup-phase">
                <h2>ステップ1: 選択プールを登録</h2>
                <p>プレイヤーBが選択する候補のアイコンを入力してください（上限1000個）</p>

                <div class="input-section">
                    <input type="text" id="pool-icon-input" placeholder="アイコン（絵文字やテキスト）を入力" autofocus>
                    <button onclick="app.addPoolIconFirstPhase()">追加</button>
                </div>

                <div class="icon-list-section">
                    <h3>登録済みプール:</h3>
                    <div class="icon-list scrollable">
                        ${this.selectPool.map((icon, i) => `
                            <div class="icon-item">
                                <span class="icon-value">${icon}</span>
                                <button class="remove-btn" onclick="app.removePoolIconFirstPhase(${i})">削除</button>
                            </div>
                        `).join('')}
                    </div>
                    <p class="icon-count">登録済み: ${this.selectPool.length}/1000</p>
                </div>

                <div class="button-group">
                    <button class="btn-secondary" onclick="app.backToMethodSelection()">戻る</button>
                    <button class="btn-primary" onclick="app.proceedToAnswerSelectionFromPool()" ${this.selectPool.length > 0 ? '' : 'disabled'}>
                        次へ（解答リスト作成）
                    </button>
                </div>
            </div>
        `;
    }
}

/**
 * 選択プールから解答リストを選択
 */
class SelectAnswerFromPoolPhaseUI {
    constructor(containerSelector, selectPool) {
        this.container = document.querySelector(containerSelector);
        this.selectPool = selectPool;
        this.answerList = [];
    }

    addToAnswer(icon) {
        if (this.answerList.length < 20) {
            this.answerList.push(icon);
            this.render();
        }
    }

    removeFromAnswer(index) {
        this.answerList.splice(index, 1);
        this.render();
    }

    getAnswerList() {
        return this.answerList;
    }

    render() {
        this.container.innerHTML = `
            <div class="setup-phase">
                <h2>ステップ2: 解答リストを選択</h2>
                <p>選択プール内から3～20個のアイコンを左から順に選んで、解答リストを作成してください</p>

                <div class="pool-section">
                    <h3>選択可能なアイコン（選択プール）:</h3>
                    <div class="icon-pool">
                        ${this.selectPool.map((icon, i) => `
                            <button 
                                class="pool-icon ${this.answerList.includes(icon) ? 'selected' : ''}"
                                onclick="app.addToAnswerFromPool('${icon.replace(/'/g, "\\'")}')"
                            >
                                ${icon}
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div class="answer-section">
                    <h3>選択済み解答リスト:</h3>
                    <div class="icon-list">
                        ${this.answerList.map((icon, i) => `
                            <div class="icon-item">
                                <span class="icon-index">${i + 1}</span>
                                <span class="icon-value">${icon}</span>
                                <button class="remove-btn" onclick="app.removeFromAnswerFromPool(${i})">削除</button>
                            </div>
                        `).join('')}
                    </div>
                    <p class="icon-count">選択済み: ${this.answerList.length}/20</p>
                </div>

                <div class="button-group">
                    <button class="btn-secondary" onclick="app.backToPoolFirstPhase()">戻る</button>
                    <button class="btn-primary" onclick="app.proceedToShareUrl()" ${this.answerList.length >= 3 && this.answerList.length <= 20 ? '' : 'disabled'}>
                        ゲーム開始・URL生成
                    </button>
                </div>
            </div>
        `;
    }
}

/**
 * フェーズ3b: 選択プール入力（手動入力フロー）
 */
class SetupPoolPhaseUI {
    constructor(containerSelector) {
        this.container = document.querySelector(containerSelector);
        this.selectPool = [];
    }

    addIcon(icon) {
        this.selectPool.push(icon);
        this.render();
    }

    removeIcon(index) {
        this.selectPool.splice(index, 1);
        this.render();
    }

    getSelectPool() {
        return this.selectPool;
    }

    render() {
        this.container.innerHTML = `
            <div class="setup-phase">
                <h2>ステップ2: 選択プールを登録</h2>
                <p>プレイヤーBが選択する候補のアイコンを入力してください（上限1000個）</p>

                <div class="input-section">
                    <input type="text" id="pool-icon-input" placeholder="アイコン（絵文字やテキスト）を入力" autofocus>
                    <button onclick="app.addPoolIcon()">追加</button>
                </div>

                <div class="icon-list-section">
                    <h3>登録済みプール（これらが選択肢として表示されます）:</h3>
                    <div class="icon-list scrollable">
                        ${this.selectPool.map((icon, i) => `
                            <div class="icon-item">
                                <span class="icon-value">${icon}</span>
                                <button class="remove-btn" onclick="app.removePoolIcon(${i})">削除</button>
                            </div>
                        `).join('')}
                    </div>
                    <p class="icon-count">登録済み: ${this.selectPool.length}/1000</p>
                </div>

                <div class="button-group">
                    <button class="btn-secondary" onclick="app.backToAnswerSetup()">戻る</button>
                    <button class="btn-primary" onclick="app.generateShareUrl()" ${this.selectPool.length > 0 ? '' : 'disabled'}>
                        ゲーム開始・URL生成
                    </button>
                </div>
            </div>
        `;
    }
}

/**
 * フェーズ: プレイヤーBがゲームをプレイ
 */
class GamePlayPhaseUI {
    constructor(containerSelector, selectPool, answerLength) {
        this.container = document.querySelector(containerSelector);
        this.selectPool = selectPool;
        this.answerLength = answerLength;
        this.currentGuess = [];
    }

    addToGuess(icon) {
        if (this.currentGuess.length < this.answerLength) {
            this.currentGuess.push(icon);
            this.render();
        }
    }

    removeFromGuess(index) {
        this.currentGuess.splice(index, 1);
        this.render();
    }

    getCurrentGuess() {
        return this.currentGuess;
    }

    resetGuess() {
        this.currentGuess = [];
        this.render();
    }

    render() {
        this.container.innerHTML = `
            <div class="gameplay-phase">
                <h2>予想を選択</h2>
                
                <div class="pool-section">
                    <h3>選択プール:</h3>
                    <div class="icon-pool">
                        ${this.selectPool.map((icon, i) => `
                            <button 
                                class="pool-icon ${this.currentGuess.includes(icon) ? 'selected' : ''}"
                                onclick="app.addToGuess('${icon.replace(/'/g, "\\'")}')"
                            >
                                ${icon}
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div class="guess-section">
                    <h3>現在の予想:</h3>
                    <div class="icon-list">
                        ${this.currentGuess.map((icon, i) => `
                            <div class="icon-item">
                                <span class="icon-index">${i + 1}</span>
                                <span class="icon-value">${icon}</span>
                                <button class="remove-btn" onclick="app.removeFromGuess(${i})">削除</button>
                            </div>
                        `).join('')}
                    </div>
                    <p class="icon-count">選択済み: ${this.currentGuess.length}/${this.answerLength}</p>
                </div>

                <div class="button-group">
                    <button class="btn-secondary" onclick="app.resetGuess()">リセット</button>
                    <button class="btn-primary" onclick="app.submitGuess()" ${this.currentGuess.length === this.answerLength ? '' : 'disabled'}>
                        予想を提出
                    </button>
                </div>
            </div>
        `;
    }
}

/**
 * フェーズ: 試行結果表示
 */
class GuessResultUI {
    constructor(containerSelector, attemptHistory, currentAttemptIndex) {
        this.container = document.querySelector(containerSelector);
        this.attemptHistory = attemptHistory;
        this.currentAttemptIndex = currentAttemptIndex;
    }

    render() {
        const currentAttempt = this.attemptHistory[this.currentAttemptIndex];
        
        this.container.innerHTML = `
            <div class="result-phase">
                <h2>判定結果 - 試行 ${this.currentAttemptIndex + 1}</h2>
                
                <div class="result-grid">
                    ${currentAttempt.result.map((result, i) => `
                        <div class="result-item">
                            <span class="guess-value">${currentAttempt.guess[i]}</span>
                            <span class="result-badge result-${result === '○' ? 'correct' : result === '△' ? 'partial' : 'wrong'}">
                                ${result}
                            </span>
                        </div>
                    `).join('')}
                </div>

                <div class="result-info">
                    <p><span class="badge correct">○</span> 位置と内容が完全一致</p>
                    <p><span class="badge partial">△</span> アイコンは含まれるが位置が違う</p>
                    <p><span class="badge wrong">×</span> アイコンが答えに含まれない</p>
                </div>

                <div class="button-group">
                    <button class="btn-primary" onclick="app.continueGame()">次の試行へ</button>
                </div>
            </div>
        `;
    }
}

/**
 * フェーズ: ゲームクリア
 */
class GameClearPhaseUI {
    constructor(containerSelector, score, attemptHistory) {
        this.container = document.querySelector(containerSelector);
        this.score = score;
        this.attemptHistory = attemptHistory;
    }

    render() {
        this.container.innerHTML = `
            <div class="clear-phase">
                <h2>🎉 ゲームクリア！ 🎉</h2>
                
                <div class="score-display">
                    <h3>スコア</h3>
                    <p class="score-number">${this.score} 回</p>
                </div>

                <div class="attempt-history">
                    <h3>試行履歴:</h3>
                    <div class="history-list">
                        ${this.attemptHistory.map((attempt, i) => `
                            <div class="history-item">
                                <span class="history-number">試行 ${i + 1}</span>
                                <span class="result-summary">
                                    ${attempt.result.map(r => `<span class="result-badge result-${r === '○' ? 'correct' : r === '△' ? 'partial' : 'wrong'}">${r}</span>`).join('')}
                                </span>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="button-group">
                    <button class="btn-secondary" onclick="app.newGame()">新規ゲーム</button>
                    <button class="btn-primary" onclick="app.backToHome()">ホームに戻る</button>
                </div>
            </div>
        `;
    }
}
