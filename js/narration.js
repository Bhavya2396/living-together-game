// ==================== ENHANCED NARRATION SYSTEM ====================
// Clean, non-overlapping voice narration with natural British female voice
// Enhanced with voice indicator and improved voice selection

const Narration = {
    synth: null,
    currentUtterance: null,
    isPaused: false,
    isEnabled: true,
    voiceReady: false,
    preferredVoice: null,
    voiceLoadAttempts: 0,
    isCancelled: false,
    currentSpeakId: 0,
    voiceIndicator: null,
    
    // Voice settings for natural female voice - matching reference HTML
    voiceSettings: {
        rate: 0.85,      // Slower for natural speech (same as reference)
        pitch: 1.0,      // Natural pitch (same as reference)
        volume: 0.8      // Slightly reduced (same as reference)
    },
    
    // Preferred British female voice names (prioritized)
    preferredVoiceNames: [
        // British English voices (highest priority)
        'Google UK English Female',
        'Microsoft Hazel Desktop',
        'Microsoft Hazel',
        'Microsoft Susan Desktop',
        'Microsoft Sonia Desktop',
        'Kate',                   // macOS British
        'Serena',                 // macOS British
        'Fiona',                  // Scottish
        'Moira',                  // Irish
        'Martha',                 // British
        'Amy',                    // British (Amazon Polly style)
        'Emma',                   // British
        // Fallback to other natural female voices
        'Samantha',               // macOS natural
        'Karen',                  // Australian
        'Victoria',
        'Tessa',                  // South African
        'Allison',
        'Ava',
        'Google US English Female',
        'Microsoft Zira'
    ],
    
    // Initialize
    init() {
        this.synth = window.speechSynthesis;
        
        const toggle = document.getElementById('narration-toggle');
        if (toggle) {
            this.isEnabled = toggle.checked;
            GameState.narrationEnabled = this.isEnabled;
        }
        
        // Create voice indicator if not exists
        this.createVoiceIndicator();
        
        this.loadVoices();
        
        if (this.synth.onvoiceschanged !== undefined) {
            this.synth.onvoiceschanged = () => this.loadVoices();
        }
        
        // Extra attempt for stubborn browsers
        setTimeout(() => this.loadVoices(), 100);
        
        console.log('🔊 Narration System Initialized');
    },
    
    // Create voice indicator UI element
    createVoiceIndicator() {
        // Check if already exists
        if (document.getElementById('voice-indicator')) {
            this.voiceIndicator = document.getElementById('voice-indicator');
            return;
        }
        
        // Create voice indicator (audio waves only - text is shown in subtitle)
        const indicator = document.createElement('div');
        indicator.id = 'voice-indicator';
        indicator.className = 'voice-indicator';
        indicator.innerHTML = `
            <div class="voice-waves">
                <div class="voice-wave"></div>
                <div class="voice-wave"></div>
                <div class="voice-wave"></div>
                <div class="voice-wave"></div>
                <div class="voice-wave"></div>
            </div>
        `;
        document.body.appendChild(indicator);
        
        this.voiceIndicator = indicator;
        
        // Add CSS if not exists
        if (!document.getElementById('voice-indicator-styles')) {
            const style = document.createElement('style');
            style.id = 'voice-indicator-styles';
            style.textContent = `
                .voice-indicator {
                    position: fixed;
                    bottom: 145px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: rgba(255, 152, 0, 0.9);
                    border-radius: 15px;
                    padding: 8px 16px;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    z-index: 1000;
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.3s ease;
                    box-shadow: 0 2px 10px rgba(255, 152, 0, 0.4);
                }
                
                .voice-indicator.visible {
                    opacity: 1;
                }
                
                .voice-waves {
                    display: flex;
                    align-items: center;
                    gap: 3px;
                    height: 16px;
                }
                
                .voice-wave {
                    width: 3px;
                    height: 100%;
                    background: white;
                    border-radius: 2px;
                    animation: voice-wave 0.8s ease-in-out infinite;
                }
                
                .voice-wave:nth-child(1) { animation-delay: 0s; height: 60%; }
                .voice-wave:nth-child(2) { animation-delay: 0.1s; height: 100%; }
                .voice-wave:nth-child(3) { animation-delay: 0.15s; height: 80%; }
                .voice-wave:nth-child(4) { animation-delay: 0.2s; height: 100%; }
                .voice-wave:nth-child(5) { animation-delay: 0.25s; height: 60%; }
                
                @keyframes voice-wave {
                    0%, 100% { transform: scaleY(0.4); }
                    50% { transform: scaleY(1); }
                }
            `;
            document.head.appendChild(style);
        }
    },
    
    // Show voice indicator (audio waves only)
    showVoiceIndicator() {
        if (this.voiceIndicator) {
            this.voiceIndicator.classList.add('visible');
        }
    },
    
    // Hide voice indicator
    hideVoiceIndicator() {
        if (this.voiceIndicator) {
            this.voiceIndicator.classList.remove('visible');
        }
    },
    
    // Load voices
    loadVoices() {
        const voices = this.synth.getVoices();
        
        if (voices.length === 0) {
            this.voiceLoadAttempts++;
            if (this.voiceLoadAttempts < 10) {
                setTimeout(() => this.loadVoices(), 200);
            }
            return;
        }
        
        this.preferredVoice = this.findBestVoice(voices);
        
        if (this.preferredVoice) {
            console.log('🔊 Voice:', this.preferredVoice.name);
        }
        this.voiceReady = true;
    },
    
    // Find best voice - prioritizes NATURAL sounding voices (quality over accent)
    findBestVoice(voices) {
        console.log('🔊 Available voices:', voices.map(v => `${v.name} (${v.lang})`));
        
        // High-quality natural voices (prioritized by quality, not accent)
        // These are known to sound natural and not robotic
        const highQualityVoices = [
            'Google UK English Female',  // Best quality Google voice
            'Google US English Female',  // Google quality
            'Microsoft Sonia Desktop',   // Microsoft neural voice
            'Microsoft Hazel Desktop',   // Microsoft neural voice
            'Microsoft Zira Desktop',    // Microsoft neural voice
            'Samantha',                  // macOS natural voice - BEST for Mac
            'Karen',                     // Australian - natural
            'Victoria',                  // Good quality
            'Serena',                    // British - natural
            'Tessa',                     // Natural female
            'Allison',                   // Natural female
            'Ava',                       // Natural female
            'Alex',                      // Natural voice
            'Daniel'                     // British male (fallback)
        ];
        
        // 1. Try high-quality natural voices first
        for (const preferredName of highQualityVoices) {
            const voice = voices.find(v => 
                v.name.includes(preferredName) && v.lang.startsWith('en')
            );
            if (voice) {
                console.log('🔊 Found high-quality voice:', voice.name);
                return voice;
            }
        }
        
        // 2. Avoid novelty/robotic voices - exclude Flo, Grandma, Grandpa, etc.
        const noveltyNames = ['Flo', 'Grandma', 'Grandpa', 'Eddy', 'Fred', 'Junior', 
                              'Albert', 'Bad News', 'Bahh', 'Bells', 'Boing', 'Bubbles', 
                              'Cellos', 'Good News', 'Jester', 'Kathy', 'Organ', 'Pipe Organ',
                              'Trinoids', 'Whisper', 'Zarvox'];
        
        // 3. Try any natural-sounding female English voice (not novelty)
        const naturalFemaleVoice = voices.find(v => 
            v.lang.startsWith('en') && 
            !noveltyNames.some(name => v.name.includes(name)) &&
            /samantha|victoria|karen|kate|serena|emma|amy|susan|zira|sonia|hazel|female|woman/i.test(v.name)
        );
        if (naturalFemaleVoice) {
            console.log('🔊 Found natural female voice:', naturalFemaleVoice.name);
            return naturalFemaleVoice;
        }
        
        // 4. Any English voice that's not a novelty voice
        const normalEnglishVoice = voices.find(v => 
            v.lang.startsWith('en') && 
            !noveltyNames.some(name => v.name.includes(name))
        );
        if (normalEnglishVoice) {
            console.log('🔊 Found normal English voice:', normalEnglishVoice.name);
            return normalEnglishVoice;
        }
        
        // 5. Final fallback to any English voice
        const englishVoice = voices.find(v => v.lang.startsWith('en'));
        console.log('🔊 Fallback to:', englishVoice?.name || 'default');
        return englishVoice;
    },
    
    // Speak text - returns promise
    speak(text) {
        return new Promise((resolve) => {
            if (!this.synth || !GameState.narrationEnabled) {
                resolve();
                return;
            }
            
            if (!this.voiceReady) {
                setTimeout(() => this.speak(text).then(resolve), 200);
                return;
            }
            
            // Cancel any existing speech FIRST
            this.synth.cancel();
            this.isCancelled = false;
            
            // Generate unique ID for this speak call
            const speakId = ++this.currentSpeakId;
            
            // Clean text - remove emojis and extra whitespace
            const cleanText = text
                .replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '')
                .replace(/\s+/g, ' ')
                .trim();
            
            if (!cleanText) {
                resolve();
                return;
            }
            
            // Create utterance
            this.currentUtterance = new SpeechSynthesisUtterance(cleanText);
            this.currentUtterance.rate = this.voiceSettings.rate;
            this.currentUtterance.pitch = this.voiceSettings.pitch;
            this.currentUtterance.volume = this.voiceSettings.volume;
            
            if (this.preferredVoice) {
                this.currentUtterance.voice = this.preferredVoice;
                this.currentUtterance.lang = this.preferredVoice.lang;
            } else {
                this.currentUtterance.lang = 'en-GB'; // Default to British
            }
            
            // Handle start
            this.currentUtterance.onstart = () => {
                this.showVoiceIndicator();
            };
            
            // Handle end
            this.currentUtterance.onend = () => {
                this.hideVoiceIndicator();
                // Only resolve if this is still the current speak call and not cancelled
                if (speakId === this.currentSpeakId && !this.isCancelled) {
                    this.currentUtterance = null;
                    resolve();
                }
            };
            
            this.currentUtterance.onerror = (e) => {
                this.hideVoiceIndicator();
                console.log('Speech error:', e.error);
                this.currentUtterance = null;
                resolve();
            };
            
            // Chrome fix - keep speech synthesis alive
            this.startKeepAlive();
            
            // Speak
            try {
                this.synth.speak(this.currentUtterance);
            } catch (error) {
                console.warn('Speech synthesis error:', error);
                this.hideVoiceIndicator();
                resolve();
            }
        });
    },
    
    // Speak with emotion - natural voice modulation
    speakWithEmotion(text, emotion) {
        const originalSettings = { ...this.voiceSettings };
        
        switch (emotion) {
            case 'excited':
                this.voiceSettings.rate = 0.92;   // Slightly faster
                this.voiceSettings.pitch = 1.1;   // Slightly higher
                break;
            case 'calm':
                this.voiceSettings.rate = 0.85;   // Slower, more relaxed
                this.voiceSettings.pitch = 1.0;   // Natural pitch
                break;
            case 'happy':
                this.voiceSettings.rate = 0.90;   // Normal pace
                this.voiceSettings.pitch = 1.05;  // Slightly brighter
                break;
            case 'informative':
                this.voiceSettings.rate = 0.86;   // Slower for clarity
                this.voiceSettings.pitch = 1.0;   // Very natural
                break;
            case 'warm':
                this.voiceSettings.rate = 0.87;
                this.voiceSettings.pitch = 1.02;
                break;
            case 'encouraging':
                this.voiceSettings.rate = 0.90;
                this.voiceSettings.pitch = 1.05;
                break;
            default:
                // Default natural voice
                this.voiceSettings.rate = 0.88;
                this.voiceSettings.pitch = 1.0;
        }
        
        return this.speak(text).then(() => {
            this.voiceSettings = originalSettings;
        });
    },
    
    // Chrome keep-alive - prevents speech from stopping mid-sentence
    startKeepAlive() {
        const keepAlive = () => {
            if (this.synth && this.synth.speaking && !this.isCancelled) {
                this.synth.pause();
                this.synth.resume();
                setTimeout(keepAlive, 5000);
            }
        };
        setTimeout(keepAlive, 5000);
    },
    
    // STOP - most important function
    stop() {
        this.isCancelled = true;
        this.currentSpeakId++; // Invalidate current speak
        this.hideVoiceIndicator();
        
        if (this.synth) {
            this.synth.cancel();
        }
        this.currentUtterance = null;
    },
    
    // Pause
    pause() {
        if (this.synth && this.synth.speaking) {
            this.synth.pause();
            this.isPaused = true;
        }
    },
    
    // Resume
    resume() {
        if (this.synth && this.isPaused) {
            this.synth.resume();
            this.isPaused = false;
        }
    },
    
    // Toggle
    toggle() {
        this.isEnabled = !this.isEnabled;
        GameState.narrationEnabled = this.isEnabled;
        
        const btn = document.getElementById('narration-btn');
        if (btn) {
            btn.textContent = this.isEnabled ? '🔊' : '🔇';
        }
        
        const toggle = document.getElementById('narration-toggle');
        if (toggle) {
            toggle.checked = this.isEnabled;
        }
        
        if (!this.isEnabled) {
            this.stop();
        }
    },
    
    // Check if speaking
    isSpeaking() {
        return this.synth && this.synth.speaking;
    }
};

console.log('🔊 Enhanced Narration Module Loaded');
