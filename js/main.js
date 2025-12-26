// ==================== MAIN GAME CONTROLLER ====================
// Entry point for Riya's Community Adventure - Robust & Glitch-Free

const Game = {
    isRunning: false,
    loadingProgress: 0,
    lastTime: 0,
    
    // Initialize the game with comprehensive error handling
    async init() {
        console.log('🎮 Starting Riya\'s Community Adventure...');
        
        try {
            // Show loading progress
            this.updateLoading('Preparing village...', 10);
            
            // Verify Three.js is loaded
            if (typeof THREE === 'undefined') {
                throw new Error('Three.js not loaded');
            }
            
            // Initialize 3D scene
            GameScene.init();
            this.updateLoading('Loading effects...', 15);
            
            // Initialize visual effects (KODE-inspired techniques)
            if (typeof Effects !== 'undefined') {
                Effects.init();
            }
            this.updateLoading('Generating textures...', 20);
            
            // Initialize textures
            if (typeof Textures !== 'undefined') {
                Textures.init();
            }
            this.updateLoading('Loading physics...', 25);
            
            // Initialize Rapier physics (async)
            if (typeof Physics !== 'undefined') {
                await Physics.init();
            }
            this.updateLoading('Creating buildings...', 30);
            
            // Create village buildings
            Buildings.create();
            this.updateLoading('Adding characters...', 45);
            
            // Create characters
            Characters.create();
            
            // Start People animation loop (handles character animations)
            if (typeof People !== 'undefined') {
                People.startAnimations();
            }
            this.updateLoading('Creating interiors...', 60);
            
            // Initialize interiors (high fidelity scenes)
            if (typeof Interiors !== 'undefined') {
                Interiors.init();
            }
            this.updateLoading('Setting up story...', 75);
            
            // Initialize narration
            Narration.init();
            
            // Initialize story mode
            StoryMode.init();
            this.updateLoading('Preparing activities...', 85);
            
            // Initialize activities
            Activities.init();
            
            // Initialize UI
            UI.init();
            this.updateLoading('Initializing AI behaviors...', 90);
            
            // Initialize NPC Behavior System
            if (typeof NPCBehavior !== 'undefined') {
                NPCBehavior.init();
            }
            
            // Initialize Animation System
            if (typeof AnimationSystem !== 'undefined') {
                AnimationSystem.init();
            }
            
            // Initialize Dynamic Environment
            if (typeof DynamicEnvironment !== 'undefined' && GameScene.lights) {
                DynamicEnvironment.init(
                    GameScene.scene,
                    GameScene.lights.sunLight,
                    GameScene.lights.ambientLight || GameScene.scene.children.find(c => c.type === 'AmbientLight')
                );
            }
            
            this.updateLoading('Almost ready...', 95);
            
            // Small delay for smooth transition
            await new Promise(resolve => setTimeout(resolve, 500));
            this.updateLoading('Ready!', 100);
            
            // Show welcome screen after loading
            setTimeout(() => {
                this.showWelcome();
            }, 500);
            
            // Start render loop
            this.isRunning = true;
            this.lastTime = performance.now();
            this.animate();
            
            console.log('✅ Game Initialized Successfully!');
            
        } catch (error) {
            console.error('❌ Game initialization failed:', error);
            this.showError(error);
        }
    },
    
    // Update loading progress
    updateLoading(text, progress) {
        const progressBar = document.getElementById('loading-progress');
        const loadingText = document.getElementById('loading-text');
        
        if (progressBar) {
            progressBar.style.width = progress + '%';
        }
        
        if (loadingText) {
            loadingText.textContent = text;
        }
        
        this.loadingProgress = progress;
    },
    
    // Show welcome screen
    showWelcome() {
        // Hide loading
        document.getElementById('loading-screen').classList.add('hidden');
        
        // Show welcome
        document.getElementById('welcome-screen').classList.remove('hidden');
        
        // Setup start button
        document.getElementById('start-btn').addEventListener('click', () => {
            this.startGame();
        });
        
        // Setup narration toggle
        document.getElementById('narration-toggle').addEventListener('change', (e) => {
            GameState.narrationEnabled = e.target.checked;
            Narration.isEnabled = e.target.checked;
        });
    },
    
    // Start the game/story
    startGame() {
        console.log('🚀 Starting Story...');
        
        // Hide welcome
        document.getElementById('welcome-screen').classList.add('hidden');
        
        // Show game container
        document.getElementById('game-container').classList.remove('hidden');
        
        // Initialize happiness meter
        GameState.addHappiness(50);
        
        // Start the guided story
        // Note: StoryMode has its own intro narration, so we don't add a separate welcome
        StoryMode.start();
    },
    
    // Main animation loop - optimized for smooth performance
    animate() {
        if (!this.isRunning) return;
        
        requestAnimationFrame(() => this.animate());
        
        // Calculate delta with fallback
        const now = performance.now();
        const delta = Math.min((now - this.lastTime) / 1000, 0.1); // Cap at 100ms
        this.lastTime = now;
        
        try {
            // Update all systems
            this.update(delta);
            
            // Render the scene
            GameScene.render();
        } catch (error) {
            console.warn('Animation frame error:', error);
        }
    },
    
    // Update game systems with safety checks
    update(delta) {
        const time = performance.now() * 0.001;
        
        // Update physics simulation (Rapier)
        if (typeof Physics !== 'undefined' && Physics.isReady()) {
            Physics.update(delta);
        }
        
        // Update NPC behaviors (AI state machines)
        if (typeof NPCBehavior !== 'undefined') {
            NPCBehavior.update(delta);
        }
        
        // Update animation system (procedural animations)
        if (typeof AnimationSystem !== 'undefined') {
            AnimationSystem.update(delta);
        }
        
        // Update dynamic environment (day/night, particles, weather)
        if (typeof DynamicEnvironment !== 'undefined') {
            DynamicEnvironment.update(delta);
        }
        
        // Update characters
        if (Characters && Characters.update) {
            Characters.update(delta);
        }
        
        // Update buildings/decorations
        if (Buildings && Buildings.update) {
            Buildings.update(delta);
        }
        
        // Update interiors animations
        if (typeof Interiors !== 'undefined' && Interiors.update) {
            Interiors.update(time);
        }
        
        // Update scene
        if (GameScene && GameScene.update) {
            GameScene.update(delta);
        }
    },
    
    // Show error
    showError(error) {
        const loadingText = document.getElementById('loading-text');
        if (loadingText) {
            loadingText.textContent = 'Something went wrong. Please refresh the page.';
            loadingText.style.color = '#F44336';
        }
        console.error('Game Error:', error);
    },
    
    // Pause game
    pause() {
        this.isRunning = false;
        StoryMode.pause();
    },
    
    // Resume game
    resume() {
        this.isRunning = true;
        StoryMode.resume();
        this.animate();
    }
};

// Start game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    Game.init();
});

// Log main module loaded
console.log('🎮 Main Module Loaded');
