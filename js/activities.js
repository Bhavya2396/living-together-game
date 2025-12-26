// ==================== ENHANCED ACTIVITIES ====================
// Interactive mini-games with better visuals

const Activities = {
    // Initialize activities
    init() {
        console.log('🎯 Activities Module Initialized');
    },
    
    // Tree Planting Activity with enhanced visuals
    treePlanting: {
        planted: 0,
        target: 5,
        treeTypes: ['🌲', '🌳', '🌴', '🎄', '🌿'],
        
        start() {
            // Pause the story while doing the activity
            if (typeof StoryMode !== 'undefined') {
                StoryMode.pause();
            }
            
            const content = `
                <div class="tree-game">
                    <div class="tree-scene">
                        <div class="tree-ground"></div>
                        <div class="tree-sky">
                            <div class="sun">☀️</div>
                            <div class="cloud cloud1">☁️</div>
                            <div class="cloud cloud2">☁️</div>
                        </div>
                        <div class="planting-area" id="planting-area">
                            <div class="planting-spots">
                                ${[1,2,3,4,5].map(i => `
                                    <div class="plant-spot" id="spot-${i}">
                                        <div class="soil-mound">🟤</div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                    
                    <div class="tree-controls">
                        <div class="tree-counter">
                            <span class="tree-icon">🌱</span>
                            <span class="tree-count" id="tree-count">0</span>
                            <span class="tree-separator">/</span>
                            <span class="tree-target">5</span>
                        </div>
                        
                        <p class="tree-message" id="tree-message">Tap a soil mound to plant a tree!</p>
                        
                        <div class="tree-selector" id="tree-selector">
                            ${this.treeTypes.map((tree, i) => `
                                <button class="tree-type-btn ${i === 0 ? 'selected' : ''}" 
                                        data-tree="${tree}" 
                                        onclick="Activities.treePlanting.selectTree(this, '${tree}')">
                                    ${tree}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="tree-facts" id="tree-facts">
                        <div class="fact-title">🌿 Tree Benefits:</div>
                        <div class="fact-list">
                            <span class="fact-item">🌬️ Clean Air</span>
                            <span class="fact-item">☀️ Shade</span>
                            <span class="fact-item">🐦 Bird Homes</span>
                            <span class="fact-item">🌧️ Rain Water</span>
                        </div>
                    </div>
                </div>
            `;
            
            UI.showModal('🌳 Van Mahotsav - Plant Trees!', content);
            this.planted = 0;
            this.selectedTree = '🌳';
            this.setupPlantingSpots();
            this.updateDisplay();
        },
        
        setupPlantingSpots() {
            for (let i = 1; i <= 5; i++) {
                const spot = document.getElementById(`spot-${i}`);
                if (spot) {
                    spot.onclick = () => this.plantAt(i);
                }
            }
        },
        
        selectTree(btn, tree) {
            document.querySelectorAll('.tree-type-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            this.selectedTree = tree;
        },
        
        plantAt(spotId) {
            const spot = document.getElementById(`spot-${spotId}`);
            if (!spot || spot.classList.contains('planted') || this.planted >= this.target) return;
            
            // Plant the tree
            spot.classList.add('planted');
            spot.innerHTML = `
                <div class="growing-tree">
                    <div class="tree-sapling">🌱</div>
                    <div class="tree-grown">${this.selectedTree}</div>
                </div>
            `;
            
            this.planted++;
            GameState.plantTree();
            Activities.playSuccessSound();
            this.updateDisplay();
            this.showTreeFact(this.planted);
            
            // Check completion
            if (this.planted >= this.target) {
                setTimeout(() => {
                    document.getElementById('tree-message').innerHTML = 
                        '🎉 Wonderful! You planted all 5 trees!';
                    document.getElementById('tree-message').classList.add('success');
                    Activities.celebrate();
                }, 800);
            }
        },
        
        updateDisplay() {
            const count = document.getElementById('tree-count');
            if (count) {
                count.textContent = this.planted;
            }
            
            const messages = [
                'Tap a soil spot to plant your first tree! 🌱',
                'Great! Keep planting! 🌿',
                'Halfway there! Trees love the rain! 🌧️',
                'Almost done! 🌳',
                'One more tree! 🎄'
            ];
            
            const msg = document.getElementById('tree-message');
            if (msg && this.planted < this.target && !msg.classList.contains('success')) {
                msg.textContent = messages[this.planted];
            }
        },
        
        showTreeFact(num) {
            const facts = [
                '🌬️ One tree produces enough oxygen for 2 people!',
                '🐦 A single tree can be home to hundreds of birds!',
                '💧 Trees help prevent soil erosion and floods.',
                '🌡️ Trees cool the air like natural air conditioners!',
                '🌍 Trees absorb CO2 and fight climate change!'
            ];
            
            const factsEl = document.getElementById('tree-facts');
            if (factsEl && num <= facts.length) {
                factsEl.innerHTML = `
                    <div class="fact-popup">${facts[num - 1]}</div>
                `;
            }
        }
    },
    
    // Cleaning Activity with better visuals
    cleaning: {
        collected: 0,
        target: 8,
        trashItems: [],
        
        start() {
            // Pause the story while doing the activity
            if (typeof StoryMode !== 'undefined') {
                StoryMode.pause();
            }
            
            this.trashItems = this.generateTrash();
            
            const content = `
                <div class="cleaning-game">
                    <div class="park-scene">
                        <div class="park-ground"></div>
                        <div class="park-trees">
                            <span class="bg-tree">🌳</span>
                            <span class="bg-tree">🌲</span>
                            <span class="bg-tree">🌳</span>
                        </div>
                        <div class="dustbin-area">
                            <div class="dustbin" id="dustbin">
                                <div class="bin-body">🗑️</div>
                                <div class="bin-count" id="bin-count">0</div>
                            </div>
                        </div>
                        <div class="cleaning-area" id="cleaning-area">
                            ${this.trashItems.map((item, i) => `
                                <div class="trash-item" id="trash-${i}" 
                                     style="left: ${item.x}%; top: ${item.y}%"
                                     onclick="Activities.cleaning.collect(${i})">
                                    <span class="trash-emoji">${item.emoji}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="clean-controls">
                        <div class="clean-progress">
                            <div class="progress-bar">
                                <div class="progress-fill" id="clean-progress-fill" style="width: 0%"></div>
                            </div>
                            <span class="progress-text" id="clean-progress-text">0 / 8 collected</span>
                        </div>
                        
                        <p class="clean-message" id="clean-message">Tap the trash to clean the park!</p>
                    </div>
                    
                    <div class="clean-tips">
                        <div class="tip-badge">💡 Remember:</div>
                        <span>Always use dustbins to keep our community clean!</span>
                    </div>
                </div>
            `;
            
            UI.showModal('🧹 Help Clean the Park!', content);
            this.collected = 0;
            this.updateDisplay();
        },
        
        generateTrash() {
            const trashTypes = [
                { emoji: '📦', name: 'box' },
                { emoji: '🥤', name: 'cup' },
                { emoji: '📰', name: 'paper' },
                { emoji: '🍂', name: 'leaves' },
                { emoji: '📄', name: 'wrapper' },
                { emoji: '🧴', name: 'bottle' },
                { emoji: '🛍️', name: 'bag' },
                { emoji: '🍃', name: 'leaves' }
            ];
            
            return trashTypes.map((type, i) => ({
                emoji: type.emoji,
                name: type.name,
                x: 10 + Math.random() * 75,
                y: 20 + Math.random() * 55
            }));
        },
        
        collect(index) {
            const item = document.getElementById(`trash-${index}`);
            if (!item || item.classList.contains('collected')) return;
            
            // Animate to dustbin
            item.classList.add('collecting');
            
            setTimeout(() => {
                item.classList.add('collected');
                this.collected++;
                GameState.cleanTrash();
                Activities.playSuccessSound();
                
                // Animate dustbin
                const dustbin = document.getElementById('dustbin');
                if (dustbin) {
                    dustbin.classList.add('bounce');
                    setTimeout(() => dustbin.classList.remove('bounce'), 300);
                }
                
                this.updateDisplay();
                
                // Check completion
                if (this.collected >= this.target) {
                    setTimeout(() => {
                        document.getElementById('clean-message').innerHTML = 
                            '🎉 The park is sparkling clean! Great job!';
                        document.getElementById('clean-message').classList.add('success');
                        Activities.celebrate();
                    }, 500);
                }
            }, 400);
        },
        
        updateDisplay() {
            const count = document.getElementById('bin-count');
            if (count) {
                count.textContent = this.collected;
            }
            
            const progressFill = document.getElementById('clean-progress-fill');
            const progressText = document.getElementById('clean-progress-text');
            
            if (progressFill) {
                progressFill.style.width = `${(this.collected / this.target) * 100}%`;
            }
            
            if (progressText) {
                progressText.textContent = `${this.collected} / ${this.target} collected`;
            }
            
            const msg = document.getElementById('clean-message');
            if (msg && this.collected < this.target && !msg.classList.contains('success')) {
                const remaining = this.target - this.collected;
                msg.textContent = remaining === 1 
                    ? 'Just one more piece! You can do it!' 
                    : `${remaining} items left to collect!`;
            }
        }
    },
    
    // Quiz Activity with better visuals
    quiz: {
        questions: [
            {
                question: "A community is a group of people who...",
                options: [
                    "Live alone in different places",
                    "Live together and help each other",
                    "Never talk to each other",
                    "Work only for themselves"
                ],
                correct: 1,
                explanation: "A community is people living together, sharing places and helping each other!",
                emoji: "🏘️"
            },
            {
                question: "Who delivers letters and parcels to our homes?",
                options: ["Doctor 👨‍⚕️", "Postman 📮", "Teacher 👩‍🏫", "Carpenter 🪚"],
                correct: 1,
                explanation: "The postman delivers letters, parcels, and important messages to people's homes.",
                emoji: "📬"
            },
            {
                question: "When is Van Mahotsav celebrated?",
                options: [
                    "January 1-7 ❄️",
                    "March 1-7 🌸",
                    "July 1-7 🌧️",
                    "October 1-7 🍂"
                ],
                correct: 2,
                explanation: "Van Mahotsav is celebrated from July 1st to 7th - during the rainy season!",
                emoji: "🌳"
            },
            {
                question: "What should we do with waste?",
                options: [
                    "Throw it anywhere ❌",
                    "Put it in dustbins ✅",
                    "Leave it on the road 🚫",
                    "Hide it under things 🙈"
                ],
                correct: 1,
                explanation: "Always put waste in dustbins to keep our community clean!",
                emoji: "🗑️"
            },
            {
                question: "Why should we respect others in a community?",
                options: [
                    "To make enemies 😠",
                    "To start fights 👊",
                    "To live happily together 😊",
                    "To stay alone 😔"
                ],
                correct: 2,
                explanation: "Respecting others helps us live happily together and build a peaceful community!",
                emoji: "🤝"
            }
        ],
        currentQuestion: 0,
        score: 0,
        
        start() {
            // Pause the story while taking the quiz
            if (typeof StoryMode !== 'undefined') {
                StoryMode.pause();
            }
            
            this.currentQuestion = 0;
            this.score = 0;
            this.showQuestion();
            
            document.getElementById('quiz-panel').classList.remove('hidden');
            document.getElementById('backdrop').classList.add('visible');
        },
        
        showQuestion() {
            const q = this.questions[this.currentQuestion];
            
            document.getElementById('quiz-current').textContent = this.currentQuestion + 1;
            document.getElementById('quiz-total').textContent = this.questions.length;
            
            document.getElementById('quiz-question').innerHTML = `
                <span class="question-emoji">${q.emoji}</span>
                <span class="question-text">${q.question}</span>
            `;
            
            document.getElementById('quiz-feedback').innerHTML = '';
            document.getElementById('quiz-result').innerHTML = '';
            
            const optionsEl = document.getElementById('quiz-options');
            optionsEl.innerHTML = q.options.map((opt, i) => `
                <button class="quiz-option" onclick="Activities.quiz.answer(${i})">
                    <span class="option-letter">${['A', 'B', 'C', 'D'][i]}</span>
                    <span class="option-text">${opt}</span>
                </button>
            `).join('');
        },
        
        answer(index) {
            const q = this.questions[this.currentQuestion];
            const buttons = document.querySelectorAll('.quiz-option');
            const feedback = document.getElementById('quiz-feedback');
            
            // Disable all buttons
            buttons.forEach(btn => btn.disabled = true);
            
            // Show correct/wrong with animation
            buttons[index].classList.add(index === q.correct ? 'correct' : 'wrong');
            buttons[q.correct].classList.add('correct');
            
            // Update score
            if (index === q.correct) {
                this.score++;
                Activities.playSuccessSound();
                feedback.innerHTML = `
                    <div class="feedback-correct">
                        <span class="feedback-icon">✅</span>
                        <span class="feedback-text">Correct! ${q.explanation}</span>
                    </div>
                `;
            } else {
                feedback.innerHTML = `
                    <div class="feedback-wrong">
                        <span class="feedback-icon">💡</span>
                        <span class="feedback-text">Not quite! ${q.explanation}</span>
                    </div>
                `;
            }
            
            // Next question or finish
            setTimeout(() => {
                this.currentQuestion++;
                if (this.currentQuestion < this.questions.length) {
                    this.showQuestion();
                } else {
                    this.showResults();
                }
            }, 3000);
        },
        
        showResults() {
            GameState.quizScore = this.score;
            
            const percentage = Math.round((this.score / this.questions.length) * 100);
            const stars = this.score >= 4 ? '⭐⭐⭐' : this.score >= 3 ? '⭐⭐' : '⭐';
            const message = this.score >= 4 
                ? { text: 'Excellent! You know your community well!', emoji: '🎉' }
                : this.score >= 3 
                    ? { text: 'Good job! Keep learning!', emoji: '👍' }
                    : { text: 'Keep exploring to learn more!', emoji: '📚' };
            
            document.getElementById('quiz-question').innerHTML = '';
            document.getElementById('quiz-options').innerHTML = '';
            document.getElementById('quiz-feedback').innerHTML = '';
            
            document.getElementById('quiz-result').innerHTML = `
                <div class="quiz-complete">
                    <div class="result-celebration">${message.emoji}</div>
                    <div class="result-stars">${stars}</div>
                    <h3 class="result-title">Quiz Complete!</h3>
                    <div class="result-score-ring">
                        <svg viewBox="0 0 100 100">
                            <circle class="ring-bg" cx="50" cy="50" r="45"/>
                            <circle class="ring-fill" cx="50" cy="50" r="45" 
                                    style="stroke-dasharray: ${percentage * 2.83}, 283"/>
                        </svg>
                        <div class="score-text">
                            <span class="score-number">${this.score}</span>
                            <span class="score-total">/${this.questions.length}</span>
                        </div>
                    </div>
                    <p class="result-message">${message.text}</p>
                    <button class="action-btn primary" onclick="Activities.close()">
                        ✨ Continue
                    </button>
                </div>
            `;
            
            // Achievement
            if (this.score === this.questions.length) {
                GameState.unlockAchievement('quizMaster');
            }
            
            Activities.celebrate();
        }
    },
    
    // Close activity panels
    close() {
        document.getElementById('activity-panel')?.classList.add('hidden');
        document.getElementById('quiz-panel')?.classList.add('hidden');
        document.getElementById('backdrop')?.classList.remove('visible');
        
        if (StoryMode.isPaused) {
            StoryMode.resume();
        }
    },
    
    // Celebration effect
    celebrate() {
        const overlay = document.getElementById('celebration-overlay');
        const container = document.getElementById('confetti-container');
        
        if (!overlay || !container) return;
        
        overlay.classList.remove('hidden');
        container.innerHTML = '';
        
        // Create confetti
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
        const emojis = ['🎉', '🌟', '🎊', '✨', '🌈', '💫', '🎈', '🌳', '🧹'];
        
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.animationDelay = Math.random() * 2 + 's';
            confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
            
            if (Math.random() > 0.4) {
                confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.width = (Math.random() * 10 + 5) + 'px';
                confetti.style.height = confetti.style.width;
            } else {
                confetti.textContent = emojis[Math.floor(Math.random() * emojis.length)];
                confetti.style.fontSize = (Math.random() * 20 + 15) + 'px';
            }
            
            container.appendChild(confetti);
        }
        
        // Hide after animation
        setTimeout(() => {
            overlay.classList.add('hidden');
        }, 4000);
    },
    
    // Play success sound
    playSuccessSound() {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(523.25, audioCtx.currentTime);
            osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1);
            osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.2);
            
            gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
            
            osc.start(audioCtx.currentTime);
            osc.stop(audioCtx.currentTime + 0.4);
        } catch (e) {
            // Audio not supported
        }
    }
};

// Add enhanced activity styles
const activityStyles = document.createElement('style');
activityStyles.textContent = `
    /* Tree Planting Game */
    .tree-game {
        text-align: center;
    }
    
    .tree-scene {
        position: relative;
        height: 200px;
        background: linear-gradient(180deg, #87CEEB 0%, #87CEEB 60%, #90EE90 60%, #228B22 100%);
        border-radius: 20px;
        overflow: hidden;
        margin-bottom: 20px;
    }
    
    .tree-sky {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 60%;
    }
    
    .sun {
        position: absolute;
        top: 15px;
        right: 20px;
        font-size: 2.5rem;
        animation: pulse 2s infinite;
    }
    
    .cloud {
        position: absolute;
        font-size: 2rem;
        opacity: 0.9;
    }
    
    .cloud1 { top: 20px; left: 20%; animation: float 6s infinite; }
    .cloud2 { top: 40px; left: 60%; animation: float 8s infinite reverse; }
    
    @keyframes float {
        0%, 100% { transform: translateX(0); }
        50% { transform: translateX(20px); }
    }
    
    .planting-spots {
        position: absolute;
        bottom: 20px;
        left: 0;
        right: 0;
        display: flex;
        justify-content: space-around;
        padding: 0 20px;
    }
    
    .plant-spot {
        width: 60px;
        height: 70px;
        cursor: pointer;
        transition: transform 0.2s;
        display: flex;
        align-items: flex-end;
        justify-content: center;
    }
    
    .plant-spot:hover:not(.planted) {
        transform: scale(1.1);
    }
    
    .soil-mound {
        font-size: 1.5rem;
        animation: wiggle 0.5s ease-in-out infinite;
    }
    
    @keyframes wiggle {
        0%, 100% { transform: rotate(-3deg); }
        50% { transform: rotate(3deg); }
    }
    
    .plant-spot.planted .soil-mound {
        display: none;
    }
    
    .growing-tree {
        position: relative;
        height: 100%;
    }
    
    .tree-sapling {
        font-size: 1.5rem;
        animation: growToTree 0.8s forwards;
    }
    
    .tree-grown {
        font-size: 2.5rem;
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%) scale(0);
        animation: treeAppear 0.8s 0.4s forwards;
    }
    
    @keyframes growToTree {
        0% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.5); opacity: 1; }
        100% { transform: scale(0); opacity: 0; }
    }
    
    @keyframes treeAppear {
        0% { transform: translateX(-50%) scale(0); }
        60% { transform: translateX(-50%) scale(1.2); }
        100% { transform: translateX(-50%) scale(1); }
    }
    
    .tree-controls {
        margin-bottom: 15px;
    }
    
    .tree-counter {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        font-size: 1.5rem;
        margin-bottom: 10px;
    }
    
    .tree-icon { font-size: 2rem; }
    .tree-count { font-family: 'Fredoka One', cursive; color: #4CAF50; }
    .tree-separator { color: #9E9E9E; }
    
    .tree-message {
        font-size: 1.1rem;
        color: #333;
        margin: 10px 0;
        transition: all 0.3s;
    }
    
    .tree-message.success {
        color: #4CAF50;
        font-weight: 700;
    }
    
    .tree-selector {
        display: flex;
        justify-content: center;
        gap: 10px;
        margin: 15px 0;
    }
    
    .tree-type-btn {
        width: 50px;
        height: 50px;
        font-size: 1.8rem;
        border: 3px solid #E0E0E0;
        border-radius: 15px;
        background: white;
        cursor: pointer;
        transition: all 0.2s;
    }
    
    .tree-type-btn:hover {
        transform: scale(1.1);
        border-color: #4CAF50;
    }
    
    .tree-type-btn.selected {
        border-color: #4CAF50;
        background: #E8F5E9;
        transform: scale(1.1);
    }
    
    .tree-facts {
        background: #FFF8E1;
        padding: 15px;
        border-radius: 15px;
        margin-top: 15px;
    }
    
    .fact-title {
        font-weight: 700;
        color: #F57C00;
        margin-bottom: 8px;
    }
    
    .fact-list {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        justify-content: center;
    }
    
    .fact-item {
        background: white;
        padding: 5px 12px;
        border-radius: 20px;
        font-size: 0.85rem;
    }
    
    .fact-popup {
        animation: slideUp 0.5s ease;
        font-weight: 600;
        color: #2E7D32;
    }
    
    @keyframes slideUp {
        from { transform: translateY(10px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
    }
    
    /* Cleaning Game */
    .cleaning-game {
        text-align: center;
    }
    
    .park-scene {
        position: relative;
        height: 220px;
        background: linear-gradient(180deg, #87CEEB 0%, #87CEEB 40%, #90EE90 40%, #228B22 100%);
        border-radius: 20px;
        overflow: hidden;
        margin-bottom: 20px;
    }
    
    .park-trees {
        position: absolute;
        top: 30%;
        left: 0;
        right: 0;
        display: flex;
        justify-content: space-around;
        font-size: 3rem;
        opacity: 0.6;
    }
    
    .dustbin-area {
        position: absolute;
        bottom: 10px;
        right: 20px;
    }
    
    .dustbin {
        position: relative;
        transition: transform 0.2s;
    }
    
    .dustbin.bounce {
        animation: binBounce 0.3s ease;
    }
    
    @keyframes binBounce {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.2); }
    }
    
    .bin-body {
        font-size: 3rem;
    }
    
    .bin-count {
        position: absolute;
        top: -5px;
        right: -5px;
        background: #4CAF50;
        color: white;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        font-size: 0.9rem;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .cleaning-area {
        position: absolute;
        top: 40%;
        left: 5%;
        right: 25%;
        bottom: 10%;
    }
    
    .trash-item {
        position: absolute;
        font-size: 1.8rem;
        cursor: pointer;
        transition: all 0.4s;
        z-index: 10;
    }
    
    .trash-item:hover {
        transform: scale(1.3);
    }
    
    .trash-item.collecting {
        transform: scale(0.5) translateX(100px);
        opacity: 0;
    }
    
    .trash-item.collected {
        display: none;
    }
    
    .clean-controls {
        margin-bottom: 15px;
    }
    
    .clean-progress {
        margin-bottom: 15px;
    }
    
    .progress-bar {
        height: 20px;
        background: #E0E0E0;
        border-radius: 10px;
        overflow: hidden;
        margin-bottom: 8px;
    }
    
    .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #4CAF50, #8BC34A);
        transition: width 0.4s ease;
        border-radius: 10px;
    }
    
    .progress-text {
        font-size: 0.9rem;
        color: #666;
    }
    
    .clean-message {
        font-size: 1.1rem;
        color: #333;
        margin: 10px 0;
    }
    
    .clean-message.success {
        color: #4CAF50;
        font-weight: 700;
    }
    
    .clean-tips {
        background: #E3F2FD;
        padding: 12px 20px;
        border-radius: 15px;
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .tip-badge {
        background: #2196F3;
        color: white;
        padding: 4px 10px;
        border-radius: 10px;
        font-weight: 600;
        font-size: 0.85rem;
    }
    
    /* Quiz Styles */
    .question-emoji {
        font-size: 2rem;
        display: block;
        margin-bottom: 10px;
    }
    
    .question-text {
        font-size: 1.1rem;
    }
    
    .quiz-complete {
        text-align: center;
        padding: 20px;
    }
    
    .result-celebration {
        font-size: 4rem;
        animation: bounce 1s infinite;
    }
    
    @keyframes bounce {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-15px); }
    }
    
    .result-stars {
        font-size: 2.5rem;
        margin: 15px 0;
    }
    
    .result-title {
        font-family: 'Fredoka One', cursive;
        font-size: 1.8rem;
        color: #4CAF50;
        margin-bottom: 20px;
    }
    
    .result-score-ring {
        position: relative;
        width: 120px;
        height: 120px;
        margin: 0 auto 20px;
    }
    
    .result-score-ring svg {
        width: 100%;
        height: 100%;
        transform: rotate(-90deg);
    }
    
    .ring-bg {
        fill: none;
        stroke: #E0E0E0;
        stroke-width: 10;
    }
    
    .ring-fill {
        fill: none;
        stroke: #4CAF50;
        stroke-width: 10;
        stroke-linecap: round;
        transition: stroke-dasharray 1s ease;
    }
    
    .score-text {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-family: 'Fredoka One', cursive;
    }
    
    .score-number {
        font-size: 2rem;
        color: #4CAF50;
    }
    
    .score-total {
        font-size: 1rem;
        color: #9E9E9E;
    }
    
    .result-message {
        font-size: 1.1rem;
        color: #333;
        margin-bottom: 20px;
    }
    
    .feedback-correct, .feedback-wrong {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 15px;
        border-radius: 15px;
        margin-top: 15px;
        text-align: left;
        animation: slideUp 0.3s ease;
    }
    
    .feedback-correct {
        background: #E8F5E9;
        color: #2E7D32;
    }
    
    .feedback-wrong {
        background: #FFF3E0;
        color: #E65100;
    }
    
    .feedback-icon {
        font-size: 1.5rem;
    }
    
    .feedback-text {
        flex: 1;
        line-height: 1.5;
    }
`;
document.head.appendChild(activityStyles);

// Log activities module loaded
console.log('🎯 Enhanced Activities Module Loaded');
