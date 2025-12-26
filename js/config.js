// ==================== GAME CONFIGURATION ====================
// Living Together - Story Mode Configuration

// Game State
const GameState = {
    // Core state
    currentChapter: 1,
    narrationEnabled: true,
    
    // Progress tracking
    chaptersCompleted: new Set(),
    helpersVisited: new Set(),
    achievementsUnlocked: new Set(),
    
    // Counters
    treesPlanted: 0,
    trashCleaned: 0,
    quizScore: 0,
    
    // Happiness (community happiness meter)
    happiness: 0,
    
    // Initialize
    init() {
        this.loadProgress();
        console.log('🎮 Game State Initialized');
    },
    
    // Load saved progress
    loadProgress() {
        try {
            const saved = localStorage.getItem('livingTogether_progress');
            if (saved) {
                const data = JSON.parse(saved);
                this.chaptersCompleted = new Set(data.chapters || []);
                this.helpersVisited = new Set(data.helpers || []);
                this.achievementsUnlocked = new Set(data.achievements || []);
                this.treesPlanted = data.treesPlanted || 0;
                this.trashCleaned = data.trashCleaned || 0;
                this.happiness = data.happiness || 0;
            }
        } catch (e) {
            console.log('No saved progress found');
        }
    },
    
    // Save progress
    saveProgress() {
        try {
            const data = {
                chapters: Array.from(this.chaptersCompleted),
                helpers: Array.from(this.helpersVisited),
                achievements: Array.from(this.achievementsUnlocked),
                treesPlanted: this.treesPlanted,
                trashCleaned: this.trashCleaned,
                happiness: this.happiness
            };
            localStorage.setItem('livingTogether_progress', JSON.stringify(data));
        } catch (e) {
            console.log('Could not save progress');
        }
    },
    
    // Complete a chapter
    completeChapter(num) {
        this.chaptersCompleted.add(num);
        this.addHappiness(10);
        this.saveProgress();
        
        if (UI && UI.updateChapterProgress) {
            UI.updateChapterProgress();
        }
    },
    
    // Visit a helper
    visitHelper(helperId) {
        if (!this.helpersVisited.has(helperId)) {
            this.helpersVisited.add(helperId);
            this.addHappiness(3);
            this.saveProgress();
            
            // Check for all helpers achievement
            if (this.helpersVisited.size >= 12) {
                this.unlockAchievement('metAllHelpers');
            }
        }
    },
    
    // Plant a tree
    plantTree() {
        this.treesPlanted++;
        this.addHappiness(2);
        this.saveProgress();
        
        // Achievement at 7 trees (Van Mahotsav week)
        if (this.treesPlanted === 7) {
            this.unlockAchievement('treePlanter');
        }
    },
    
    // Clean trash
    cleanTrash() {
        this.trashCleaned++;
        this.addHappiness(2);
        this.saveProgress();
        
        if (this.trashCleaned === 6) {
            this.unlockAchievement('cleanupChampion');
        }
    },
    
    // Add happiness
    addHappiness(amount) {
        this.happiness = Math.min(100, this.happiness + amount);
        if (UI && UI.updateHappinessMeter) {
            UI.updateHappinessMeter(this.happiness);
        }
    },
    
    // Update happiness (alias for addHappiness when setting absolute value)
    updateHappiness(value) {
        this.happiness = Math.max(0, Math.min(100, value));
        if (UI && UI.updateHappinessMeter) {
            UI.updateHappinessMeter(this.happiness);
        }
    },
    
    // Unlock achievement
    unlockAchievement(id) {
        if (this.achievementsUnlocked.has(id)) return;
        
        this.achievementsUnlocked.add(id);
        this.saveProgress();
        
        const achievement = Achievements[id];
        if (achievement && UI && UI.showAchievement) {
            UI.showAchievement(achievement);
        }
    },
    
    // Reset progress
    reset() {
        this.currentChapter = 1;
        this.chaptersCompleted.clear();
        this.helpersVisited.clear();
        this.achievementsUnlocked.clear();
        this.treesPlanted = 0;
        this.trashCleaned = 0;
        this.happiness = 0;
        this.quizScore = 0;
        localStorage.removeItem('livingTogether_progress');
    }
};

// Achievements
const Achievements = {
    treePlanter: {
        id: 'treePlanter',
        icon: '🌳',
        title: 'Tree Planter',
        description: 'Planted 7 trees for Van Mahotsav!'
    },
    cleanupChampion: {
        id: 'cleanupChampion',
        icon: '🧹',
        title: 'Cleanup Champion',
        description: 'Helped clean the park!'
    },
    metAllHelpers: {
        id: 'metAllHelpers',
        icon: '👷',
        title: 'Community Friend',
        description: 'Met all the community helpers!'
    },
    quizMaster: {
        id: 'quizMaster',
        icon: '🏆',
        title: 'Quiz Master',
        description: 'Got all quiz questions correct!'
    },
    communityHero: {
        id: 'communityHero',
        icon: '🦸',
        title: 'Community Hero',
        description: 'Completed the entire chapter!'
    }
};

// Log config loaded
console.log('⚙️ Config Module Loaded');
