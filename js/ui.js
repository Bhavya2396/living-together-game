// ==================== ENHANCED UI MANAGEMENT ====================
// Rich visual UI for guided story mode

const UI = {
    // UI state
    storyUIVisible: false,
    
    // Initialize UI
    init() {
        this.setupEventListeners();
        this.setupChapterNavigation();
        this.setupStoryControls();
        this.updateHappinessMeter(0);
        
        console.log('🖥️ Enhanced UI Initialized');
    },
    
    // Setup event listeners
    setupEventListeners() {
        // Narration toggle
        document.getElementById('narration-btn').addEventListener('click', () => {
            Narration.toggle();
        });
        
        // Help button
        document.getElementById('help-btn').addEventListener('click', () => {
            this.showHelp();
        });
        
        // Menu button
        document.getElementById('menu-btn').addEventListener('click', () => {
            this.showMenu();
        });
        
        // Close buttons
        document.getElementById('activity-close')?.addEventListener('click', () => {
            Activities.close();
            StoryMode.resume();
        });
        
        document.getElementById('quiz-close')?.addEventListener('click', () => {
            Activities.close();
            StoryMode.resume();
        });
        
        // Backdrop click
        document.getElementById('backdrop').addEventListener('click', () => {
            this.closeAllPanels();
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                StoryMode.togglePause();
            } else if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                if (StoryMode.isPlaying && !StoryMode.isPaused) {
                    StoryMode.nextScene();
                }
            } else if (e.key === 'ArrowRight') {
                StoryMode.nextScene();
            } else if (e.key === 'ArrowLeft') {
                StoryMode.previousScene();
            }
        });
        
        // Click on subtitle to advance
        document.getElementById('subtitle-container')?.addEventListener('click', () => {
            if (StoryMode.isPlaying && !StoryMode.isPaused) {
                StoryMode.nextScene();
            }
        });
    },
    
    // Setup chapter navigation
    setupChapterNavigation() {
        const dots = document.querySelectorAll('.chapter-dot');
        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                const chapterNum = parseInt(dot.dataset.chapter);
                StoryMode.skipToChapter(chapterNum);
            });
        });
    },
    
    // Setup story controls
    setupStoryControls() {
        document.getElementById('story-play-pause')?.addEventListener('click', () => {
            StoryMode.togglePause();
        });
        
        document.getElementById('story-prev')?.addEventListener('click', () => {
            StoryMode.previousScene();
        });
        
        document.getElementById('story-next')?.addEventListener('click', () => {
            StoryMode.nextScene();
        });
    },
    
    // Show story mode UI
    showStoryUI() {
        this.storyUIVisible = true;
        
        // Hide exploration controls
        document.getElementById('controls-help')?.classList.add('hidden');
        document.getElementById('mobile-controls')?.classList.add('hidden');
        document.getElementById('interaction-prompt')?.classList.add('hidden');
        
        // Show story controls
        document.getElementById('story-controls')?.classList.remove('hidden');
        document.getElementById('subtitle-container')?.classList.remove('hidden');
        document.getElementById('story-progress-bar')?.classList.remove('hidden');
    },
    
    // Update story progress bar
    updateStoryProgress(current, total) {
        const progress = ((current + 1) / total) * 100;
        const progressBar = document.getElementById('story-progress-fill');
        const progressText = document.getElementById('story-progress-text');
        
        if (progressBar) {
            progressBar.style.width = progress + '%';
        }
        
        if (progressText) {
            progressText.textContent = `${current + 1} / ${total}`;
        }
    },
    
    // Update chapter progress dots
    updateChapterProgress() {
        const dots = document.querySelectorAll('.chapter-dot');
        dots.forEach((dot, index) => {
            const chapterNum = index + 1;
            dot.classList.remove('active', 'completed');
            
            if (GameState.chaptersCompleted.has(chapterNum)) {
                dot.classList.add('completed');
            }
            
            if (chapterNum === GameState.currentChapter) {
                dot.classList.add('active');
            }
        });
    },
    
    // Show subtitle (narration text)
    showSubtitle(text) {
        const container = document.getElementById('subtitle-container');
        const textEl = document.getElementById('subtitle-text');
        
        if (container && textEl) {
            // Format text with highlighted keywords
            const formattedText = this.formatNarrationText(text);
            textEl.innerHTML = formattedText;
            
            container.classList.remove('hidden');
            container.classList.add('visible');
            
            // Animate text
            textEl.style.animation = 'none';
            textEl.offsetHeight;
            textEl.style.animation = 'fadeInUp 0.4s ease';
        }
    },
    
    // Format narration text with highlights
    formatNarrationText(text) {
        // Highlight key terms
        const highlights = [
            'community', 'together', 'help', 'respect', 'clean',
            'Van Mahotsav', 'festival', 'tree', 'nature',
            'teacher', 'doctor', 'postman', 'sweeper', 'gardener',
            'electrician', 'carpenter', 'mason', 'shopkeeper',
            'milkman', 'Riya', 'Khetala', 'Bhela Ghar', 'pattal'
        ];
        
        let formatted = text;
        highlights.forEach(word => {
            const regex = new RegExp(`\\b(${word})\\b`, 'gi');
            formatted = formatted.replace(regex, '<span class="highlight-word">$1</span>');
        });
        
        return formatted;
    },
    
    // Hide subtitle
    hideSubtitle() {
        const container = document.getElementById('subtitle-container');
        if (container) {
            container.classList.remove('visible');
        }
    },
    
    // Show floating label (chapter/section titles)
    showFloatingLabel(text) {
        const label = document.getElementById('floating-label');
        if (label) {
            label.textContent = text;
            label.classList.remove('hidden');
            label.classList.add('visible');
            
            setTimeout(() => {
                label.classList.remove('visible');
            }, 4500);
        }
    },
    
    // Show learning points with staggered animation
    showLearningPoints(items) {
        const container = document.getElementById('learning-points');
        if (!container) return;
        
        container.innerHTML = items.map((item, i) => `
            <div class="learning-point" style="animation-delay: ${i * 0.15}s">
                <span class="point-text">${item}</span>
            </div>
        `).join('');
        
        container.classList.remove('hidden');
        container.classList.add('visible');
    },
    
    // Hide learning points
    hideLearningPoints() {
        const container = document.getElementById('learning-points');
        if (container) {
            container.classList.remove('visible');
            setTimeout(() => container.classList.add('hidden'), 500);
        }
    },
    
    // Show helper card with details
    showHelperCard(helperData, tools) {
        const card = document.getElementById('helper-spotlight-card');
        if (!card) return;
        
        document.getElementById('spotlight-helper-emoji').textContent = helperData.emoji;
        document.getElementById('spotlight-helper-name').textContent = helperData.name;
        document.getElementById('spotlight-helper-desc').textContent = helperData.description;
        
        const toolsContainer = document.getElementById('spotlight-helper-tools');
        if (toolsContainer && tools) {
            toolsContainer.innerHTML = tools.map(tool => `
                <span class="tool-badge">${tool}</span>
            `).join('');
        }
        
        card.classList.remove('hidden');
        card.classList.add('visible');
        
        // Track helper visited
        if (helperData.id) {
            GameState.visitHelper(helperData.id);
        }
    },
    
    // Hide helper card
    hideHelperCard() {
        const card = document.getElementById('helper-spotlight-card');
        if (card) {
            card.classList.remove('visible');
            setTimeout(() => card.classList.add('hidden'), 400);
        }
    },
    
    // Show festival icons
    showFestivalIcons() {
        const container = document.getElementById('festival-icons');
        if (!container) return;
        
        const festivals = ChapterData.festivals;
        container.innerHTML = festivals.map((f, i) => `
            <div class="festival-icon" style="animation-delay: ${i * 0.15}s">
                <span class="festival-emoji">${f.emoji}</span>
                <span class="festival-name">${f.name}</span>
            </div>
        `).join('');
        
        container.classList.remove('hidden');
        container.classList.add('visible');
    },
    
    // Hide festival icons
    hideFestivalIcons() {
        const container = document.getElementById('festival-icons');
        if (container) {
            container.classList.remove('visible');
        }
    },
    
    // Show info card (Did You Know, etc.)
    showInfoCard(title, content) {
        // Create or get info card
        let infoCard = document.getElementById('info-card');
        if (!infoCard) {
            infoCard = document.createElement('div');
            infoCard.id = 'info-card';
            infoCard.className = 'info-card';
            document.getElementById('ui-overlay').appendChild(infoCard);
        }
        
        infoCard.innerHTML = `
            <div class="info-card-title">${title}</div>
            <div class="info-card-content">${content.replace(/\n/g, '<br>')}</div>
        `;
        
        infoCard.classList.remove('hidden');
        infoCard.classList.add('visible');
    },
    
    // Hide info card
    hideInfoCard() {
        const infoCard = document.getElementById('info-card');
        if (infoCard) {
            infoCard.classList.remove('visible');
        }
    },
    
    // Show interior panel
    showInteriorPanel(interior) {
        let panel = document.getElementById('interior-panel');
        if (!panel) {
            panel = document.createElement('div');
            panel.id = 'interior-panel';
            panel.className = 'interior-panel';
            document.getElementById('ui-overlay').appendChild(panel);
        }
        
        panel.innerHTML = `
            <div class="interior-header">
                <span class="interior-title">${interior.title}</span>
            </div>
            <div class="interior-desc">${interior.description}</div>
            ${interior.image}
        `;
        
        panel.classList.remove('hidden');
        panel.classList.add('visible');
        
        // Auto hide after 4 seconds
        setTimeout(() => {
            this.hideInteriorPanel();
        }, 4000);
    },
    
    // Hide interior panel
    hideInteriorPanel() {
        const panel = document.getElementById('interior-panel');
        if (panel) {
            panel.classList.remove('visible');
        }
    },
    
    // Show interactive prompt
    showInteractivePrompt(type) {
        const prompts = {
            'plant-tree': { text: '🌱 Click to Plant a Tree!', color: '#4CAF50' },
            'clean-up': { text: '🧹 Click to Help Clean!', color: '#2196F3' },
            'quiz': { text: '📝 Click to Take the Quiz!', color: '#FF9800' }
        };
        
        const prompt = prompts[type];
        const container = document.getElementById('interactive-prompt');
        
        if (container && prompt) {
            container.innerHTML = `
                <button class="interactive-btn" style="background: linear-gradient(135deg, ${prompt.color}, ${this.darkenColor(prompt.color)})"
                        onclick="StoryMode.handleInteractive('${type}')">
                    ${prompt.text}
                </button>
            `;
            container.classList.remove('hidden');
        }
    },
    
    // Darken a hex color
    darkenColor(hex) {
        const num = parseInt(hex.slice(1), 16);
        const r = Math.max(0, (num >> 16) - 40);
        const g = Math.max(0, ((num >> 8) & 0x00FF) - 40);
        const b = Math.max(0, (num & 0x0000FF) - 40);
        return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, '0')}`;
    },
    
    // Hide interactive prompt
    hideInteractivePrompt() {
        const container = document.getElementById('interactive-prompt');
        if (container) {
            container.classList.add('hidden');
        }
    },
    
    // Clear all scene visuals
    clearSceneVisuals() {
        this.hideSubtitle();
        this.hideLearningPoints();
        this.hideHelperCard();
        this.hideFestivalIcons();
        this.hideInteractivePrompt();
        this.hideInfoCard();
        this.hideInteriorPanel();
        
        const floatingLabel = document.getElementById('floating-label');
        if (floatingLabel) {
            floatingLabel.classList.remove('visible');
        }
    },
    
    // Show pause overlay
    showPauseOverlay() {
        const overlay = document.getElementById('pause-overlay');
        if (overlay) {
            overlay.classList.remove('hidden');
        }
        
        const playPauseBtn = document.getElementById('story-play-pause');
        if (playPauseBtn) {
            playPauseBtn.textContent = '▶️';
        }
    },
    
    // Hide pause overlay
    hidePauseOverlay() {
        const overlay = document.getElementById('pause-overlay');
        if (overlay) {
            overlay.classList.add('hidden');
        }
        
        const playPauseBtn = document.getElementById('story-play-pause');
        if (playPauseBtn) {
            playPauseBtn.textContent = '⏸️';
        }
    },
    
    // Show story complete screen
    showStoryComplete() {
        const container = document.getElementById('story-complete');
        if (container) {
            container.innerHTML = `
                <div class="complete-content">
                    <div class="complete-icon">🎉</div>
                    <h2>Wonderful Job!</h2>
                    <p>You learned all about Living Together in a Community!</p>
                    
                    <div class="complete-stats">
                        <div class="stat">
                            <span class="stat-icon">📚</span>
                            <span class="stat-value">6</span>
                            <span class="stat-label">Chapters</span>
                        </div>
                        <div class="stat">
                            <span class="stat-icon">👷</span>
                            <span class="stat-value">${GameState.helpersVisited.size}</span>
                            <span class="stat-label">Helpers Met</span>
                        </div>
                        <div class="stat">
                            <span class="stat-icon">🌳</span>
                            <span class="stat-value">${GameState.treesPlanted}</span>
                            <span class="stat-label">Trees Planted</span>
                        </div>
                    </div>
                    
                    <div class="complete-message">
                        <p>"Remember: When we help each other and work together, our community becomes a happy place for everyone!" 💚</p>
                        <p class="signature">- Riya 👧</p>
                    </div>
                    
                    <div class="complete-buttons">
                        <button class="complete-btn primary" onclick="location.reload()">
                            🔄 Watch Again
                        </button>
                        <button class="complete-btn secondary" onclick="Activities.quiz.start()">
                            📝 Take Quiz
                        </button>
                    </div>
                </div>
            `;
            container.classList.remove('hidden');
        }
    },
    
    // Update happiness meter
    updateHappinessMeter(value) {
        const fill = document.getElementById('happiness-fill');
        const valueEl = document.getElementById('happiness-value');
        
        if (fill) {
            fill.style.width = value + '%';
            
            // Change color based on value
            if (value < 30) {
                fill.style.background = 'linear-gradient(90deg, #FF9800, #F44336)';
            } else if (value < 60) {
                fill.style.background = 'linear-gradient(90deg, #FFEB3B, #FF9800)';
            } else {
                fill.style.background = 'linear-gradient(90deg, #8BC34A, #4CAF50)';
            }
        }
        
        if (valueEl) {
            valueEl.textContent = Math.round(value) + '%';
        }
    },
    
    // Show achievement popup
    showAchievement(achievement) {
        const popup = document.getElementById('achievement-popup');
        const icon = document.getElementById('achievement-icon');
        const title = document.getElementById('achievement-title');
        const desc = document.getElementById('achievement-desc');
        
        if (popup && icon && title && desc) {
            icon.textContent = achievement.icon;
            title.textContent = achievement.title;
            desc.textContent = achievement.description;
            
            popup.classList.remove('hidden');
            popup.classList.add('visible');
            
            Activities.playSuccessSound();
            
            setTimeout(() => {
                popup.classList.remove('visible');
                setTimeout(() => popup.classList.add('hidden'), 400);
            }, 4000);
        }
    },
    
    // Show help modal
    showHelp() {
        StoryMode.pause();
        
        const content = `
            <div class="help-content">
                <div class="help-section">
                    <h4>📖 Watching the Story</h4>
                    <p>The story will automatically guide you through Riya's village and read the chapter aloud.</p>
                    <p>Just sit back, watch, and learn!</p>
                </div>
                
                <div class="help-section">
                    <h4>🎮 Controls</h4>
                    <div class="control-row"><span class="key">Click</span> or <span class="key">Space</span> - Next scene</div>
                    <div class="control-row"><span class="key">← →</span> - Previous / Next</div>
                    <div class="control-row"><span class="key">Esc</span> - Pause / Resume</div>
                </div>
                
                <div class="help-section">
                    <h4>📍 Chapters</h4>
                    <p>Click the chapter icons at the top to jump to different sections.</p>
                </div>
                
                <div class="help-section">
                    <h4>🎯 Activities</h4>
                    <p>During the story, you can plant trees and help clean the park!</p>
                </div>
            </div>
            
            <button class="action-btn primary" onclick="UI.closeAllPanels(); StoryMode.resume();" style="margin-top: 20px; width: 100%;">
                ▶️ Continue Watching
            </button>
        `;
        
        this.showModal('❓ How to Use', content);
    },
    
    // Show menu modal
    showMenu() {
        StoryMode.pause();
        
        const content = `
            <div class="menu-buttons">
                <button class="menu-btn" onclick="UI.closeAllPanels(); StoryMode.resume();">
                    <span class="menu-icon">▶️</span>
                    <span class="menu-text">Continue Story</span>
                </button>
                <button class="menu-btn" onclick="location.reload();">
                    <span class="menu-icon">🔄</span>
                    <span class="menu-text">Restart from Beginning</span>
                </button>
                <button class="menu-btn" onclick="UI.showChapterSelect();">
                    <span class="menu-icon">📚</span>
                    <span class="menu-text">Jump to Chapter</span>
                </button>
                <button class="menu-btn" onclick="Activities.quiz.start(); UI.closeAllPanels();">
                    <span class="menu-icon">📝</span>
                    <span class="menu-text">Take Quiz</span>
                </button>
                <button class="menu-btn" onclick="Narration.toggle(); UI.updateNarrationBtn();">
                    <span class="menu-icon">${GameState.narrationEnabled ? '🔊' : '🔇'}</span>
                    <span class="menu-text">${GameState.narrationEnabled ? 'Voice: On' : 'Voice: Off'}</span>
                </button>
            </div>
        `;
        
        this.showModal('☰ Menu', content);
    },
    
    // Update narration button
    updateNarrationBtn() {
        const btn = document.getElementById('narration-btn');
        if (btn) {
            btn.textContent = GameState.narrationEnabled ? '🔊' : '🔇';
        }
    },
    
    // Show chapter select
    showChapterSelect() {
        const chapters = ChapterData.chapters;
        
        const content = `
            <div class="chapter-grid">
                ${Object.entries(chapters).map(([num, ch]) => `
                    <button class="chapter-select-btn" onclick="StoryMode.skipToChapter(${num}); UI.closeAllPanels();">
                        <span class="chapter-icon">${ch.icon}</span>
                        <div class="chapter-info">
                            <span class="chapter-num">Chapter ${num}</span>
                            <span class="chapter-name">${ch.title}</span>
                        </div>
                    </button>
                `).join('')}
            </div>
        `;
        
        this.showModal('📚 Select Chapter', content);
    },
    
    // Show modal
    showModal(title, content) {
        const panel = document.getElementById('activity-panel');
        const titleEl = document.getElementById('activity-title');
        const contentEl = document.getElementById('activity-content');
        
        if (panel && titleEl && contentEl) {
            titleEl.innerHTML = title;
            contentEl.innerHTML = content;
            
            panel.classList.remove('hidden');
            document.getElementById('backdrop').classList.add('visible');
        }
    },
    
    // Close all panels
    closeAllPanels() {
        document.getElementById('activity-panel')?.classList.add('hidden');
        document.getElementById('quiz-panel')?.classList.add('hidden');
        document.getElementById('backdrop')?.classList.remove('visible');
        
        if (StoryMode.isPaused) {
            StoryMode.resume();
        }
    }
};

// Add additional UI styles
const uiStyles = document.createElement('style');
uiStyles.textContent = `
    /* Interior Panel Styles */
    .interior-panel {
        position: absolute;
        right: 20px;
        top: 50%;
        transform: translateY(-50%) translateX(20px);
        background: linear-gradient(135deg, #E8F5E9, #C8E6C9);
        padding: 20px 25px;
        border-radius: 20px;
        border-left: 5px solid #4CAF50;
        max-width: 280px;
        box-shadow: 0 8px 30px rgba(0,0,0,0.2);
        opacity: 0;
        transition: opacity 0.4s, transform 0.4s;
        z-index: 100;
    }
    
    .interior-panel.visible {
        opacity: 1;
        transform: translateY(-50%) translateX(0);
    }
    
    .interior-header {
        margin-bottom: 10px;
    }
    
    .interior-title {
        font-family: 'Fredoka One', cursive;
        font-size: 1.2rem;
        color: #2E7D32;
    }
    
    .interior-desc {
        font-size: 0.9rem;
        color: #333;
        margin-bottom: 15px;
        line-height: 1.5;
    }
    
    .interior-view {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
    }
    
    .interior-item {
        background: white;
        padding: 12px;
        border-radius: 12px;
        text-align: center;
        font-size: 0.85rem;
        font-weight: 600;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        animation: popIn 0.3s ease forwards;
        opacity: 0;
    }
    
    .interior-item:nth-child(1) { animation-delay: 0.1s; }
    .interior-item:nth-child(2) { animation-delay: 0.2s; }
    .interior-item:nth-child(3) { animation-delay: 0.3s; }
    .interior-item:nth-child(4) { animation-delay: 0.4s; }
    
    @keyframes popIn {
        from { transform: scale(0.8); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
    }
    
    .school-interior .interior-item { border-left: 3px solid #3F51B5; }
    .hospital-interior .interior-item { border-left: 3px solid #F44336; }
    .market-interior .interior-item { border-left: 3px solid #FF9800; }
    
    @media (max-width: 768px) {
        .interior-panel {
            right: 10px;
            left: 10px;
            max-width: none;
            top: auto;
            bottom: 180px;
            transform: translateY(20px);
        }
        
        .interior-panel.visible {
            transform: translateY(0);
        }
    }
    
    .highlight-word {
        color: #00BCD4;
        font-weight: 600;
    }
    
    .info-card {
        position: absolute;
        left: 30px;
        top: 50%;
        transform: translateY(-50%);
        background: linear-gradient(135deg, #FCE4EC, #F8BBD9);
        padding: 20px 25px;
        border-radius: 20px;
        border-left: 5px solid #E91E63;
        max-width: 300px;
        box-shadow: 0 8px 30px rgba(0,0,0,0.2);
        opacity: 0;
        transition: opacity 0.4s, transform 0.4s;
    }
    
    .info-card.visible {
        opacity: 1;
        animation: slideInLeft 0.5s ease;
    }
    
    @keyframes slideInLeft {
        from { transform: translateY(-50%) translateX(-30px); opacity: 0; }
        to { transform: translateY(-50%) translateX(0); opacity: 1; }
    }
    
    .info-card-title {
        font-family: 'Fredoka One', cursive;
        font-size: 1.2rem;
        color: #E91E63;
        margin-bottom: 10px;
    }
    
    .info-card-content {
        font-size: 0.95rem;
        color: #333;
        line-height: 1.6;
    }
    
    .festival-icon {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5px;
    }
    
    .festival-emoji {
        font-size: 2.5rem;
    }
    
    .festival-name {
        font-size: 0.85rem;
        font-weight: 700;
        color: #333;
    }
    
    .help-content {
        text-align: left;
    }
    
    .help-section {
        margin-bottom: 20px;
    }
    
    .help-section h4 {
        color: #E91E63;
        margin-bottom: 8px;
        font-size: 1.1rem;
    }
    
    .help-section p {
        color: #666;
        margin: 5px 0;
        font-size: 0.95rem;
    }
    
    .control-row {
        margin: 8px 0;
        color: #333;
    }
    
    .control-row .key {
        background: #E0E0E0;
        padding: 4px 10px;
        border-radius: 5px;
        font-family: monospace;
        font-weight: 600;
    }
    
    .menu-buttons {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }
    
    .menu-btn {
        display: flex;
        align-items: center;
        gap: 15px;
        padding: 15px 20px;
        border: none;
        border-radius: 15px;
        background: #F5F5F5;
        cursor: pointer;
        transition: all 0.2s;
        text-align: left;
    }
    
    .menu-btn:hover {
        background: #E8F5E9;
        transform: translateX(5px);
    }
    
    .menu-icon {
        font-size: 1.5rem;
    }
    
    .menu-text {
        font-size: 1rem;
        font-weight: 600;
        color: #333;
    }
    
    .chapter-grid {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }
    
    .chapter-select-btn {
        display: flex;
        align-items: center;
        gap: 15px;
        padding: 12px 15px;
        border: none;
        border-radius: 12px;
        background: linear-gradient(135deg, #E3F2FD, #BBDEFB);
        cursor: pointer;
        transition: all 0.2s;
        text-align: left;
    }
    
    .chapter-select-btn:hover {
        transform: translateX(5px);
        box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    }
    
    .chapter-select-btn .chapter-icon {
        font-size: 2rem;
    }
    
    .chapter-info {
        display: flex;
        flex-direction: column;
    }
    
    .chapter-num {
        font-size: 0.75rem;
        color: #666;
    }
    
    .chapter-name {
        font-size: 1rem;
        font-weight: 700;
        color: #333;
    }
    
    .complete-message {
        background: #E8F5E9;
        padding: 20px;
        border-radius: 15px;
        margin: 20px 0;
    }
    
    .complete-message p {
        margin: 0;
        color: #2E7D32;
        font-style: italic;
    }
    
    .complete-message .signature {
        text-align: right;
        margin-top: 10px;
        font-style: normal;
        font-weight: 700;
    }
    
    @media (max-width: 768px) {
        .info-card {
            left: 10px;
            right: 10px;
            max-width: none;
            top: 100px;
            transform: none;
        }
        
        .info-card.visible {
            animation: slideInDown 0.5s ease;
        }
        
        @keyframes slideInDown {
            from { transform: translateY(-20px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
    }
`;
document.head.appendChild(uiStyles);

// Log UI module loaded
console.log('🖥️ Enhanced UI Module Loaded');
