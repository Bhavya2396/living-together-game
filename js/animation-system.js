// ==================== ADVANCED ANIMATION SYSTEM ====================
// Procedural animation with IK, blending, and physics-based secondary motion
// Creates organic, lifelike character movement

const AnimationSystem = {
    characters: new Map(),
    globalTime: 0,
    
    // Animation presets
    Animations: {
        IDLE: 'idle',
        WALK: 'walk',
        RUN: 'run',
        TALK: 'talk',
        WAVE: 'wave',
        WORK: 'work',
        SIT: 'sit',
        SWEEP: 'sweep',
        WRITE: 'write',
        EXAMINE: 'examine',
        CARRY: 'carry',
        POINT: 'point',
        NOD: 'nod',
        SHAKE_HEAD: 'shakeHead',
        CELEBRATE: 'celebrate'
    },
    
    // Easing functions for smooth motion
    Easing: {
        linear: t => t,
        easeInOut: t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
        easeOut: t => 1 - Math.pow(1 - t, 3),
        easeIn: t => t * t * t,
        bounce: t => {
            const n1 = 7.5625;
            const d1 = 2.75;
            if (t < 1 / d1) return n1 * t * t;
            if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
            if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
            return n1 * (t -= 2.625 / d1) * t + 0.984375;
        },
        elastic: t => t === 0 ? 0 : t === 1 ? 1 : 
            -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * ((2 * Math.PI) / 3))
    },
    
    init() {
        console.log('🎭 Initializing Animation System...');
        console.log('✅ Animation System Ready');
    },
    
    // Register a character for animation
    registerCharacter(mesh, config = {}) {
        const character = {
            mesh: mesh,
            id: config.id || mesh.uuid,
            
            // Body part references (for procedural animation)
            parts: this.identifyBodyParts(mesh),
            
            // Current animation state
            currentAnimation: this.Animations.IDLE,
            animationTime: 0,
            animationSpeed: config.animationSpeed || 1,
            
            // Blending state
            blendFrom: null,
            blendTo: null,
            blendProgress: 1,
            blendDuration: 0.3,
            
            // Secondary motion (physics-based follow-through)
            secondaryMotion: {
                enabled: config.secondaryMotion !== false,
                headLag: { x: 0, y: 0, z: 0 },
                armLag: { left: { x: 0, y: 0 }, right: { x: 0, y: 0 } },
                clothSway: 0
            },
            
            // Look-at target
            lookTarget: null,
            lookWeight: 0,
            
            // Procedural layers
            breathing: { enabled: true, speed: 1.5, intensity: 0.02 },
            eyeBlink: { enabled: true, timer: 0, blinking: false },
            microMovements: { enabled: true, intensity: 0.003 },
            
            // Walk cycle parameters
            walkCycle: {
                strideLength: 0.4,
                bobHeight: 0.03,
                armSwing: 0.4,
                hipSway: 0.02,
                shoulderRotation: 0.05
            },
            
            // Emotional state affects animation
            emotion: config.emotion || 'neutral', // neutral, happy, sad, tired, excited
            emotionIntensity: 1
        };
        
        this.characters.set(character.id, character);
        return character;
    },
    
    // Identify body parts from mesh hierarchy
    identifyBodyParts(mesh) {
        const parts = {
            root: mesh,
            spine: null,
            chest: null,
            neck: null,
            head: null,
            leftArm: null,
            rightArm: null,
            leftForearm: null,
            rightForearm: null,
            leftHand: null,
            rightHand: null,
            leftLeg: null,
            rightLeg: null,
            leftShin: null,
            rightShin: null,
            leftFoot: null,
            rightFoot: null
        };
        
        // Try to find parts by name or userData
        mesh.traverse((child) => {
            const name = (child.name || '').toLowerCase();
            const userData = child.userData || {};
            
            if (name.includes('spine') || userData.isSpine) parts.spine = child;
            if (name.includes('chest') || userData.isChest) parts.chest = child;
            if (name.includes('neck') || userData.isNeck) parts.neck = child;
            if (name.includes('head') || userData.isHead) parts.head = child;
            if ((name.includes('arm') && name.includes('left')) || userData.isLeftArm) parts.leftArm = child;
            if ((name.includes('arm') && name.includes('right')) || userData.isRightArm) parts.rightArm = child;
            if ((name.includes('leg') && name.includes('left')) || userData.isLeftLeg) parts.leftLeg = child;
            if ((name.includes('leg') && name.includes('right')) || userData.isRightLeg) parts.rightLeg = child;
        });
        
        // Also check userData on mesh itself
        if (mesh.userData) {
            if (mesh.userData.head) parts.head = mesh.userData.head;
            if (mesh.userData.leftArm) parts.leftArm = mesh.userData.leftArm;
            if (mesh.userData.rightArm) parts.rightArm = mesh.userData.rightArm;
            if (mesh.userData.leftLeg) parts.leftLeg = mesh.userData.leftLeg;
            if (mesh.userData.rightLeg) parts.rightLeg = mesh.userData.rightLeg;
            if (mesh.userData.arms) {
                parts.leftArm = mesh.userData.arms[0];
                parts.rightArm = mesh.userData.arms[1];
            }
        }
        
        return parts;
    },
    
    // Play animation with blending
    playAnimation(characterId, animationName, options = {}) {
        const char = this.characters.get(characterId);
        if (!char) return;
        
        if (char.currentAnimation === animationName && !options.restart) return;
        
        char.blendFrom = char.currentAnimation;
        char.blendTo = animationName;
        char.blendProgress = 0;
        char.blendDuration = options.blendDuration || 0.3;
        
        if (options.speed) char.animationSpeed = options.speed;
    },
    
    // Main update - call every frame
    update(delta) {
        this.globalTime += delta;
        
        this.characters.forEach((char) => {
            this.updateCharacter(char, delta);
        });
    },
    
    // Update individual character
    updateCharacter(char, delta) {
        char.animationTime += delta * char.animationSpeed;
        
        // Handle blending
        if (char.blendProgress < 1) {
            char.blendProgress += delta / char.blendDuration;
            if (char.blendProgress >= 1) {
                char.currentAnimation = char.blendTo;
                char.blendFrom = null;
                char.blendTo = null;
            }
        }
        
        // Apply animation layers
        this.applyBaseAnimation(char);
        this.applyBreathing(char);
        this.applyMicroMovements(char);
        this.applyEyeBlink(char, delta);
        this.applySecondaryMotion(char, delta);
        this.applyLookAt(char);
        this.applyEmotionModifier(char);
    },
    
    // Apply base animation pose
    applyBaseAnimation(char) {
        const t = char.animationTime;
        const animation = char.blendProgress < 1 ? char.blendTo : char.currentAnimation;
        
        switch (animation) {
            case this.Animations.IDLE:
                this.poseIdle(char, t);
                break;
            case this.Animations.WALK:
                this.poseWalk(char, t);
                break;
            case this.Animations.RUN:
                this.poseRun(char, t);
                break;
            case this.Animations.TALK:
                this.poseTalk(char, t);
                break;
            case this.Animations.WAVE:
                this.poseWave(char, t);
                break;
            case this.Animations.WORK:
                this.poseWork(char, t);
                break;
            case this.Animations.SWEEP:
                this.poseSweep(char, t);
                break;
            case this.Animations.SIT:
                this.poseSit(char, t);
                break;
            case this.Animations.CELEBRATE:
                this.poseCelebrate(char, t);
                break;
        }
    },
    
    // ==================== ANIMATION POSES ====================
    
    poseIdle(char, t) {
        const parts = char.parts;
        
        // Subtle weight shift
        const weightShift = Math.sin(t * 0.3) * 0.01;
        if (parts.root) {
            parts.root.position.x = (parts.root.position.x || 0) + weightShift * 0.1;
        }
        
        // Relaxed arm position
        if (parts.leftArm) {
            parts.leftArm.rotation.z = 0.1 + Math.sin(t * 0.5) * 0.02;
            parts.leftArm.rotation.x = Math.sin(t * 0.3) * 0.02;
        }
        if (parts.rightArm) {
            parts.rightArm.rotation.z = -0.1 - Math.sin(t * 0.5 + 0.5) * 0.02;
            parts.rightArm.rotation.x = Math.sin(t * 0.3 + 0.3) * 0.02;
        }
        
        // Occasional head turn
        if (parts.head) {
            parts.head.rotation.y = Math.sin(t * 0.2) * 0.1;
            parts.head.rotation.x = Math.sin(t * 0.15) * 0.03;
        }
    },
    
    poseWalk(char, t) {
        const parts = char.parts;
        const cycle = char.walkCycle;
        const phase = t * 4; // Walk cycle speed
        
        // Bob up and down
        const bob = Math.abs(Math.sin(phase)) * cycle.bobHeight;
        if (parts.root) {
            // Store original Y or use 0
            const baseY = parts.root.userData?.baseY || 0;
            parts.root.position.y = baseY + bob;
        }
        
        // Leg swing
        if (parts.leftLeg) {
            parts.leftLeg.rotation.x = Math.sin(phase) * cycle.strideLength;
        }
        if (parts.rightLeg) {
            parts.rightLeg.rotation.x = Math.sin(phase + Math.PI) * cycle.strideLength;
        }
        
        // Arm swing (opposite to legs)
        if (parts.leftArm) {
            parts.leftArm.rotation.x = Math.sin(phase + Math.PI) * cycle.armSwing;
            parts.leftArm.rotation.z = 0.1;
        }
        if (parts.rightArm) {
            parts.rightArm.rotation.x = Math.sin(phase) * cycle.armSwing;
            parts.rightArm.rotation.z = -0.1;
        }
        
        // Hip sway
        if (parts.spine) {
            parts.spine.rotation.z = Math.sin(phase) * cycle.hipSway;
        }
        
        // Shoulder rotation
        if (parts.chest) {
            parts.chest.rotation.y = Math.sin(phase) * cycle.shoulderRotation;
        }
        
        // Head stabilization (looks forward)
        if (parts.head) {
            parts.head.rotation.y = -Math.sin(phase) * 0.03;
        }
    },
    
    poseRun(char, t) {
        const parts = char.parts;
        const phase = t * 8; // Faster than walk
        
        // Higher bob
        const bob = Math.abs(Math.sin(phase)) * 0.08;
        if (parts.root) {
            const baseY = parts.root.userData?.baseY || 0;
            parts.root.position.y = baseY + bob;
        }
        
        // More extreme leg motion
        if (parts.leftLeg) {
            parts.leftLeg.rotation.x = Math.sin(phase) * 0.8;
        }
        if (parts.rightLeg) {
            parts.rightLeg.rotation.x = Math.sin(phase + Math.PI) * 0.8;
        }
        
        // Pumping arms
        if (parts.leftArm) {
            parts.leftArm.rotation.x = -0.5 + Math.sin(phase + Math.PI) * 0.6;
            parts.leftArm.rotation.z = 0.2;
        }
        if (parts.rightArm) {
            parts.rightArm.rotation.x = -0.5 + Math.sin(phase) * 0.6;
            parts.rightArm.rotation.z = -0.2;
        }
        
        // Forward lean
        if (parts.spine) {
            parts.spine.rotation.x = 0.15;
        }
    },
    
    poseTalk(char, t) {
        const parts = char.parts;
        
        // Gesturing with right hand
        if (parts.rightArm) {
            parts.rightArm.rotation.x = -0.5 + Math.sin(t * 3) * 0.3;
            parts.rightArm.rotation.z = -0.3 + Math.sin(t * 2) * 0.2;
            parts.rightArm.rotation.y = Math.sin(t * 2.5) * 0.2;
        }
        
        // Left arm more relaxed but moving
        if (parts.leftArm) {
            parts.leftArm.rotation.x = Math.sin(t * 2) * 0.15;
            parts.leftArm.rotation.z = 0.2;
        }
        
        // Head nods and tilts
        if (parts.head) {
            parts.head.rotation.x = Math.sin(t * 1.5) * 0.1;
            parts.head.rotation.y = Math.sin(t * 0.8) * 0.08;
            parts.head.rotation.z = Math.sin(t * 1.2) * 0.05;
        }
        
        // Subtle body lean
        if (parts.spine) {
            parts.spine.rotation.y = Math.sin(t * 0.5) * 0.03;
        }
    },
    
    poseWave(char, t) {
        const parts = char.parts;
        
        // Waving arm
        if (parts.rightArm) {
            parts.rightArm.rotation.x = -1.2;
            parts.rightArm.rotation.z = -0.8 + Math.sin(t * 6) * 0.3;
        }
        
        // Other arm relaxed
        if (parts.leftArm) {
            parts.leftArm.rotation.z = 0.15;
        }
        
        // Happy head
        if (parts.head) {
            parts.head.rotation.x = Math.sin(t * 2) * 0.1;
            parts.head.rotation.z = Math.sin(t * 3) * 0.05;
        }
    },
    
    poseWork(char, t) {
        const parts = char.parts;
        
        // Generic work motion
        if (parts.rightArm) {
            parts.rightArm.rotation.x = -0.4 + Math.sin(t * 2) * 0.3;
        }
        if (parts.leftArm) {
            parts.leftArm.rotation.x = -0.3 + Math.sin(t * 2 + 0.5) * 0.2;
        }
        
        // Focused head
        if (parts.head) {
            parts.head.rotation.x = 0.1;
        }
    },
    
    poseSweep(char, t) {
        const parts = char.parts;
        const sweepPhase = t * 2;
        
        // Sweeping motion
        if (parts.rightArm) {
            parts.rightArm.rotation.x = -0.6;
            parts.rightArm.rotation.z = Math.sin(sweepPhase) * 0.5;
        }
        if (parts.leftArm) {
            parts.leftArm.rotation.x = -0.4;
            parts.leftArm.rotation.z = Math.sin(sweepPhase + Math.PI) * 0.3;
        }
        
        // Body follows sweep
        if (parts.spine) {
            parts.spine.rotation.y = Math.sin(sweepPhase) * 0.1;
        }
        
        // Step side to side
        if (parts.root) {
            parts.root.position.x = (parts.root.userData?.baseX || 0) + Math.sin(sweepPhase * 0.5) * 0.2;
        }
    },
    
    poseSit(char, t) {
        const parts = char.parts;
        
        // Legs bent
        if (parts.leftLeg) {
            parts.leftLeg.rotation.x = -1.5;
        }
        if (parts.rightLeg) {
            parts.rightLeg.rotation.x = -1.5;
        }
        
        // Relaxed arms on lap
        if (parts.leftArm) {
            parts.leftArm.rotation.x = -0.3;
            parts.leftArm.rotation.z = 0.3;
        }
        if (parts.rightArm) {
            parts.rightArm.rotation.x = -0.3;
            parts.rightArm.rotation.z = -0.3;
        }
        
        // Occasional shift
        if (parts.head) {
            parts.head.rotation.y = Math.sin(t * 0.3) * 0.1;
        }
    },
    
    poseCelebrate(char, t) {
        const parts = char.parts;
        
        // Both arms up
        if (parts.leftArm) {
            parts.leftArm.rotation.x = -2.5 + Math.sin(t * 4) * 0.2;
            parts.leftArm.rotation.z = 0.5;
        }
        if (parts.rightArm) {
            parts.rightArm.rotation.x = -2.5 + Math.sin(t * 4 + 0.5) * 0.2;
            parts.rightArm.rotation.z = -0.5;
        }
        
        // Jumping
        if (parts.root) {
            const baseY = parts.root.userData?.baseY || 0;
            parts.root.position.y = baseY + Math.abs(Math.sin(t * 6)) * 0.15;
        }
        
        // Happy head
        if (parts.head) {
            parts.head.rotation.x = -0.2 + Math.sin(t * 3) * 0.1;
        }
    },
    
    // ==================== PROCEDURAL LAYERS ====================
    
    applyBreathing(char) {
        if (!char.breathing.enabled) return;
        
        const breath = Math.sin(this.globalTime * char.breathing.speed) * char.breathing.intensity;
        
        if (char.parts.chest) {
            char.parts.chest.scale.y = 1 + breath;
            char.parts.chest.scale.x = 1 + breath * 0.3;
        } else if (char.parts.root) {
            // Apply to whole body if no chest
            char.parts.root.scale.y = 1 + breath * 0.5;
        }
    },
    
    applyMicroMovements(char) {
        if (!char.microMovements.enabled) return;
        
        const intensity = char.microMovements.intensity;
        const t = this.globalTime;
        
        // Subtle random-like movement using multiple frequencies
        const noiseX = Math.sin(t * 1.3) * 0.3 + Math.sin(t * 2.7) * 0.2 + Math.sin(t * 4.1) * 0.1;
        const noiseY = Math.sin(t * 1.1) * 0.3 + Math.sin(t * 2.3) * 0.2 + Math.sin(t * 3.7) * 0.1;
        const noiseZ = Math.sin(t * 0.9) * 0.3 + Math.sin(t * 1.9) * 0.2 + Math.sin(t * 3.1) * 0.1;
        
        if (char.parts.head) {
            char.parts.head.rotation.x += noiseX * intensity;
            char.parts.head.rotation.y += noiseY * intensity;
            char.parts.head.rotation.z += noiseZ * intensity * 0.5;
        }
    },
    
    applyEyeBlink(char, delta) {
        if (!char.eyeBlink.enabled) return;
        
        char.eyeBlink.timer += delta;
        
        // Random blink interval (2-6 seconds)
        if (!char.eyeBlink.blinking && char.eyeBlink.timer > 2 + Math.random() * 4) {
            char.eyeBlink.blinking = true;
            char.eyeBlink.timer = 0;
        }
        
        // Blink duration
        if (char.eyeBlink.blinking && char.eyeBlink.timer > 0.15) {
            char.eyeBlink.blinking = false;
            char.eyeBlink.timer = 0;
        }
        
        // Apply blink to eye meshes if available
        if (char.parts.head && char.parts.head.userData?.eyes) {
            const blinkScale = char.eyeBlink.blinking ? 0.1 : 1;
            char.parts.head.userData.eyes.forEach(eye => {
                eye.scale.y = blinkScale;
            });
        }
    },
    
    applySecondaryMotion(char, delta) {
        if (!char.secondaryMotion.enabled) return;
        
        const sm = char.secondaryMotion;
        const damping = 0.9;
        const springStrength = 0.15;
        
        // Head lag (follows body with delay)
        if (char.parts.head && char.parts.spine) {
            const targetX = char.parts.spine.rotation.x * 0.3;
            const targetY = char.parts.spine.rotation.y * 0.5;
            
            sm.headLag.x += (targetX - sm.headLag.x) * springStrength;
            sm.headLag.y += (targetY - sm.headLag.y) * springStrength;
            
            sm.headLag.x *= damping;
            sm.headLag.y *= damping;
            
            char.parts.head.rotation.x -= sm.headLag.x;
            char.parts.head.rotation.y -= sm.headLag.y;
        }
    },
    
    applyLookAt(char) {
        if (!char.lookTarget || char.lookWeight === 0) return;
        if (!char.parts.head) return;
        
        const head = char.parts.head;
        const target = char.lookTarget;
        
        // Calculate direction to target
        const headWorldPos = new THREE.Vector3();
        head.getWorldPosition(headWorldPos);
        
        const direction = new THREE.Vector3()
            .subVectors(target, headWorldPos)
            .normalize();
        
        // Convert to local rotation
        const targetRotY = Math.atan2(direction.x, direction.z);
        const targetRotX = -Math.asin(direction.y);
        
        // Blend with current rotation
        head.rotation.y += (targetRotY - head.rotation.y) * char.lookWeight * 0.1;
        head.rotation.x += (targetRotX - head.rotation.x) * char.lookWeight * 0.1;
        
        // Clamp rotation
        head.rotation.y = Math.max(-0.8, Math.min(0.8, head.rotation.y));
        head.rotation.x = Math.max(-0.3, Math.min(0.4, head.rotation.x));
    },
    
    applyEmotionModifier(char) {
        const emotion = char.emotion;
        const intensity = char.emotionIntensity;
        
        switch (emotion) {
            case 'happy':
                // Slightly upward posture, more energy
                if (char.parts.spine) {
                    char.parts.spine.rotation.x -= 0.05 * intensity;
                }
                char.breathing.intensity = 0.025;
                break;
                
            case 'sad':
                // Slumped posture, less movement
                if (char.parts.spine) {
                    char.parts.spine.rotation.x += 0.1 * intensity;
                }
                if (char.parts.head) {
                    char.parts.head.rotation.x += 0.1 * intensity;
                }
                char.breathing.speed = 1.0;
                char.microMovements.intensity = 0.001;
                break;
                
            case 'tired':
                // Heavy movements
                char.animationSpeed = 0.7;
                char.breathing.speed = 1.0;
                break;
                
            case 'excited':
                // More energy, faster
                char.animationSpeed = 1.3;
                char.breathing.speed = 2.0;
                char.microMovements.intensity = 0.005;
                break;
        }
    },
    
    // Set character emotion
    setEmotion(characterId, emotion, intensity = 1) {
        const char = this.characters.get(characterId);
        if (char) {
            char.emotion = emotion;
            char.emotionIntensity = intensity;
        }
    },
    
    // Set look-at target
    setLookAt(characterId, target, weight = 1) {
        const char = this.characters.get(characterId);
        if (char) {
            char.lookTarget = target;
            char.lookWeight = weight;
        }
    },
    
    // Clear look-at
    clearLookAt(characterId) {
        const char = this.characters.get(characterId);
        if (char) {
            char.lookTarget = null;
            char.lookWeight = 0;
        }
    }
};

console.log('🎭 Animation System Module Loaded');

