// ==================== NPC BEHAVIOR & STATE MACHINE ====================
// Dynamic AI behavior system for realistic NPC actions and interactions
// Creates living, breathing characters with purpose and personality

const NPCBehavior = {
    npcs: new Map(),
    schedules: {},
    currentTime: 0, // 0-24 hours simulation
    daySpeed: 0.001, // How fast time passes (1 = real-time)
    
    // Behavior states
    States: {
        IDLE: 'idle',
        WALKING: 'walking',
        WORKING: 'working',
        TALKING: 'talking',
        RESTING: 'resting',
        EATING: 'eating',
        PLAYING: 'playing',
        GREETING: 'greeting',
        SHOPPING: 'shopping',
        COMMUTING: 'commuting'
    },
    
    // Profession-specific behaviors
    ProfessionBehaviors: {
        teacher: {
            schedule: [
                { time: 8, state: 'commuting', location: 'school' },
                { time: 9, state: 'working', action: 'teaching' },
                { time: 12, state: 'resting', action: 'lunch' },
                { time: 13, state: 'working', action: 'teaching' },
                { time: 16, state: 'commuting', location: 'home' },
                { time: 17, state: 'resting', action: 'relaxing' }
            ],
            workActions: ['writing_board', 'explaining', 'walking_classroom', 'helping_student']
        },
        doctor: {
            schedule: [
                { time: 7, state: 'commuting', location: 'hospital' },
                { time: 8, state: 'working', action: 'examining' },
                { time: 13, state: 'resting', action: 'lunch' },
                { time: 14, state: 'working', action: 'consulting' },
                { time: 18, state: 'commuting', location: 'home' }
            ],
            workActions: ['examining_patient', 'writing_prescription', 'checking_charts', 'talking_patient']
        },
        shopkeeper: {
            schedule: [
                { time: 6, state: 'working', action: 'opening_shop' },
                { time: 7, state: 'working', action: 'serving' },
                { time: 12, state: 'resting', action: 'lunch' },
                { time: 13, state: 'working', action: 'serving' },
                { time: 20, state: 'working', action: 'closing' }
            ],
            workActions: ['arranging_goods', 'serving_customer', 'counting_money', 'sweeping']
        },
        farmer: {
            schedule: [
                { time: 5, state: 'working', action: 'watering' },
                { time: 8, state: 'resting', action: 'breakfast' },
                { time: 9, state: 'working', action: 'harvesting' },
                { time: 12, state: 'resting', action: 'lunch' },
                { time: 14, state: 'working', action: 'plowing' },
                { time: 18, state: 'commuting', location: 'home' }
            ],
            workActions: ['digging', 'watering', 'planting', 'harvesting', 'feeding_animals']
        },
        postman: {
            schedule: [
                { time: 7, state: 'working', action: 'sorting_mail' },
                { time: 8, state: 'walking', action: 'delivering' },
                { time: 13, state: 'resting', action: 'lunch' },
                { time: 14, state: 'walking', action: 'delivering' },
                { time: 17, state: 'commuting', location: 'home' }
            ],
            workActions: ['sorting_mail', 'walking_route', 'handing_letter', 'ringing_bell']
        },
        sweeper: {
            schedule: [
                { time: 5, state: 'working', action: 'sweeping' },
                { time: 8, state: 'resting', action: 'breakfast' },
                { time: 9, state: 'working', action: 'collecting' },
                { time: 12, state: 'resting', action: 'lunch' },
                { time: 14, state: 'working', action: 'sweeping' },
                { time: 17, state: 'resting', action: 'done' }
            ],
            workActions: ['sweeping', 'collecting_trash', 'pushing_cart', 'emptying_bin']
        }
    },
    
    // Initialize NPC behavior system
    init() {
        console.log('🧠 Initializing NPC Behavior System...');
        this.currentTime = 9; // Start at 9 AM
        console.log('✅ NPC Behavior System Ready');
    },
    
    // Register an NPC with behavior
    registerNPC(mesh, config) {
        const npc = {
            mesh: mesh,
            id: config.id || mesh.uuid,
            name: config.name || 'Villager',
            profession: config.profession || 'villager',
            homeLocation: config.homeLocation || { x: 0, y: 0, z: 0 },
            workLocation: config.workLocation || null,
            currentState: this.States.IDLE,
            previousState: null,
            stateTime: 0,
            targetPosition: null,
            path: [],
            pathIndex: 0,
            walkSpeed: config.walkSpeed || 2,
            animationMixer: null,
            currentAction: null,
            personality: config.personality || this.generatePersonality(),
            mood: 1.0, // 0-1 happiness level
            energy: 1.0, // 0-1 energy level
            socialNeed: 0.5,
            // Animation state
            animationState: {
                blend: 0,
                current: 'idle',
                next: null
            }
        };
        
        this.npcs.set(npc.id, npc);
        return npc;
    },
    
    // Generate random personality traits
    generatePersonality() {
        return {
            sociability: 0.3 + Math.random() * 0.7, // How likely to talk
            workEthic: 0.5 + Math.random() * 0.5,   // How dedicated to work
            curiosity: Math.random(),                // Exploration tendency
            friendliness: 0.4 + Math.random() * 0.6 // How friendly interactions are
        };
    },
    
    // Main update loop - call every frame
    update(delta) {
        // Update simulation time
        this.currentTime += delta * this.daySpeed;
        if (this.currentTime >= 24) this.currentTime -= 24;
        
        // Update each NPC
        this.npcs.forEach((npc, id) => {
            this.updateNPC(npc, delta);
        });
    },
    
    // Update individual NPC
    updateNPC(npc, delta) {
        npc.stateTime += delta;
        
        // Check schedule for profession
        const schedule = this.ProfessionBehaviors[npc.profession]?.schedule;
        if (schedule) {
            this.checkSchedule(npc, schedule);
        }
        
        // Execute current state behavior
        switch (npc.currentState) {
            case this.States.IDLE:
                this.behaviorIdle(npc, delta);
                break;
            case this.States.WALKING:
                this.behaviorWalking(npc, delta);
                break;
            case this.States.WORKING:
                this.behaviorWorking(npc, delta);
                break;
            case this.States.TALKING:
                this.behaviorTalking(npc, delta);
                break;
            case this.States.RESTING:
                this.behaviorResting(npc, delta);
                break;
        }
        
        // Update needs
        this.updateNeeds(npc, delta);
        
        // Apply animations based on state
        this.applyAnimation(npc);
    },
    
    // Check if NPC should change activity based on schedule
    checkSchedule(npc, schedule) {
        const hour = Math.floor(this.currentTime);
        
        for (let i = schedule.length - 1; i >= 0; i--) {
            if (hour >= schedule[i].time) {
                const scheduled = schedule[i];
                if (npc.currentState !== scheduled.state) {
                    this.changeState(npc, scheduled.state);
                    npc.currentAction = scheduled.action;
                }
                break;
            }
        }
    },
    
    // Change NPC state with transition
    changeState(npc, newState) {
        npc.previousState = npc.currentState;
        npc.currentState = newState;
        npc.stateTime = 0;
        
        // Trigger animation blend
        npc.animationState.next = this.getAnimationForState(newState);
        npc.animationState.blend = 0;
    },
    
    // Get animation name for state
    getAnimationForState(state) {
        const stateAnimations = {
            [this.States.IDLE]: 'idle',
            [this.States.WALKING]: 'walk',
            [this.States.WORKING]: 'work',
            [this.States.TALKING]: 'talk',
            [this.States.RESTING]: 'sit',
            [this.States.EATING]: 'eat',
            [this.States.PLAYING]: 'play',
            [this.States.GREETING]: 'wave'
        };
        return stateAnimations[state] || 'idle';
    },
    
    // ==================== BEHAVIOR IMPLEMENTATIONS ====================
    
    behaviorIdle(npc, delta) {
        // Subtle idle movements
        const time = performance.now() * 0.001;
        
        // Look around occasionally
        if (Math.random() < 0.001) {
            const lookAngle = (Math.random() - 0.5) * Math.PI * 0.5;
            npc.mesh.rotation.y += lookAngle * 0.1;
        }
        
        // Breathing animation
        const breathe = Math.sin(time * 1.5 + npc.id.charCodeAt(0)) * 0.01;
        npc.mesh.scale.y = 1 + breathe;
        
        // Weight shift
        const shift = Math.sin(time * 0.3 + npc.id.charCodeAt(0)) * 0.02;
        npc.mesh.position.x += shift * delta;
        
        // Chance to start walking or talking
        if (npc.personality.curiosity > 0.7 && Math.random() < 0.0005) {
            this.startRandomWalk(npc);
        }
        
        // Look for nearby NPCs to talk to
        if (npc.personality.sociability > 0.6 && npc.socialNeed < 0.3) {
            const nearbyNPC = this.findNearbyNPC(npc, 5);
            if (nearbyNPC && nearbyNPC.currentState === this.States.IDLE) {
                this.startConversation(npc, nearbyNPC);
            }
        }
    },
    
    behaviorWalking(npc, delta) {
        if (!npc.targetPosition) {
            this.changeState(npc, this.States.IDLE);
            return;
        }
        
        const pos = npc.mesh.position;
        const target = npc.targetPosition;
        const dx = target.x - pos.x;
        const dz = target.z - pos.z;
        const distance = Math.sqrt(dx * dx + dz * dz);
        
        if (distance < 0.5) {
            // Reached destination
            npc.targetPosition = null;
            this.changeState(npc, this.States.IDLE);
            return;
        }
        
        // Move towards target
        const moveSpeed = npc.walkSpeed * delta;
        const moveX = (dx / distance) * moveSpeed;
        const moveZ = (dz / distance) * moveSpeed;
        
        pos.x += moveX;
        pos.z += moveZ;
        
        // Face movement direction
        npc.mesh.rotation.y = Math.atan2(dx, dz);
        
        // Walking animation
        const time = performance.now() * 0.001;
        const bobHeight = Math.abs(Math.sin(time * 8)) * 0.05;
        npc.mesh.position.y = bobHeight;
        
        // Arm swing (if arms are accessible)
        const armSwing = Math.sin(time * 8) * 0.3;
        if (npc.mesh.userData.leftArm) {
            npc.mesh.userData.leftArm.rotation.x = armSwing;
        }
        if (npc.mesh.userData.rightArm) {
            npc.mesh.userData.rightArm.rotation.x = -armSwing;
        }
        
        // Leg animation
        if (npc.mesh.userData.leftLeg) {
            npc.mesh.userData.leftLeg.rotation.x = -armSwing * 0.5;
        }
        if (npc.mesh.userData.rightLeg) {
            npc.mesh.userData.rightLeg.rotation.x = armSwing * 0.5;
        }
    },
    
    behaviorWorking(npc, delta) {
        const time = performance.now() * 0.001;
        const action = npc.currentAction;
        
        // Different work animations based on profession
        switch (npc.profession) {
            case 'sweeper':
                // Sweeping motion
                const sweepAngle = Math.sin(time * 3) * 0.4;
                npc.mesh.rotation.y += Math.sin(time * 0.5) * 0.01;
                if (npc.mesh.userData.rightArm) {
                    npc.mesh.userData.rightArm.rotation.z = sweepAngle;
                    npc.mesh.userData.rightArm.rotation.x = -0.5;
                }
                break;
                
            case 'teacher':
                // Writing/pointing motion
                const writeAngle = Math.sin(time * 2) * 0.2;
                if (npc.mesh.userData.rightArm) {
                    npc.mesh.userData.rightArm.rotation.x = -0.8 + writeAngle;
                    npc.mesh.userData.rightArm.rotation.y = 0.3;
                }
                // Occasional head nod
                if (npc.mesh.userData.head) {
                    npc.mesh.userData.head.rotation.x = Math.sin(time * 1.5) * 0.1;
                }
                break;
                
            case 'doctor':
                // Examining motion
                if (npc.mesh.userData.rightArm) {
                    npc.mesh.userData.rightArm.rotation.x = -0.3 + Math.sin(time) * 0.1;
                }
                // Thoughtful head tilt
                if (npc.mesh.userData.head) {
                    npc.mesh.userData.head.rotation.z = Math.sin(time * 0.5) * 0.05;
                }
                break;
                
            case 'shopkeeper':
                // Serving motion - reaching and giving
                const serveAngle = Math.sin(time * 2) * 0.3;
                if (npc.mesh.userData.rightArm) {
                    npc.mesh.userData.rightArm.rotation.x = -0.5 + serveAngle;
                }
                break;
                
            case 'postman':
                // Walking + bag adjustment
                const walkBob = Math.abs(Math.sin(time * 6)) * 0.03;
                npc.mesh.position.y = walkBob;
                break;
                
            default:
                // Generic work motion
                const genericWork = Math.sin(time * 2) * 0.15;
                if (npc.mesh.userData.rightArm) {
                    npc.mesh.userData.rightArm.rotation.x = genericWork;
                }
        }
        
        // Decrease energy while working
        npc.energy = Math.max(0, npc.energy - delta * 0.01);
    },
    
    behaviorTalking(npc, delta) {
        const time = performance.now() * 0.001;
        
        // Face conversation partner
        if (npc.conversationPartner) {
            const partner = this.npcs.get(npc.conversationPartner);
            if (partner) {
                const dx = partner.mesh.position.x - npc.mesh.position.x;
                const dz = partner.mesh.position.z - npc.mesh.position.z;
                npc.mesh.rotation.y = Math.atan2(dx, dz);
            }
        }
        
        // Talking gestures
        const gesture = Math.sin(time * 4) * 0.2;
        if (npc.mesh.userData.rightArm) {
            npc.mesh.userData.rightArm.rotation.x = -0.3 + gesture;
            npc.mesh.userData.rightArm.rotation.z = 0.2 + Math.sin(time * 3) * 0.1;
        }
        
        // Head nodding
        if (npc.mesh.userData.head) {
            npc.mesh.userData.head.rotation.x = Math.sin(time * 2) * 0.1;
            npc.mesh.userData.head.rotation.y = Math.sin(time * 1.5) * 0.05;
        }
        
        // Body language - slight lean
        npc.mesh.rotation.x = Math.sin(time * 0.5) * 0.02;
        
        // Increase social satisfaction
        npc.socialNeed = Math.min(1, npc.socialNeed + delta * 0.1);
        
        // End conversation after a while
        if (npc.stateTime > 5 + Math.random() * 10) {
            this.endConversation(npc);
        }
    },
    
    behaviorResting(npc, delta) {
        const time = performance.now() * 0.001;
        
        // Relaxed breathing
        const breathe = Math.sin(time * 0.8) * 0.015;
        npc.mesh.scale.y = 1 + breathe;
        
        // Subtle movements
        npc.mesh.rotation.y += Math.sin(time * 0.2) * 0.001;
        
        // Restore energy
        npc.energy = Math.min(1, npc.energy + delta * 0.02);
    },
    
    // ==================== HELPER FUNCTIONS ====================
    
    startRandomWalk(npc) {
        const angle = Math.random() * Math.PI * 2;
        const distance = 5 + Math.random() * 15;
        
        npc.targetPosition = {
            x: npc.mesh.position.x + Math.sin(angle) * distance,
            y: 0,
            z: npc.mesh.position.z + Math.cos(angle) * distance
        };
        
        this.changeState(npc, this.States.WALKING);
    },
    
    findNearbyNPC(npc, radius) {
        let nearest = null;
        let nearestDist = radius;
        
        this.npcs.forEach((other, id) => {
            if (other.id === npc.id) return;
            
            const dx = other.mesh.position.x - npc.mesh.position.x;
            const dz = other.mesh.position.z - npc.mesh.position.z;
            const dist = Math.sqrt(dx * dx + dz * dz);
            
            if (dist < nearestDist) {
                nearestDist = dist;
                nearest = other;
            }
        });
        
        return nearest;
    },
    
    startConversation(npc1, npc2) {
        npc1.conversationPartner = npc2.id;
        npc2.conversationPartner = npc1.id;
        
        this.changeState(npc1, this.States.TALKING);
        this.changeState(npc2, this.States.TALKING);
    },
    
    endConversation(npc) {
        if (npc.conversationPartner) {
            const partner = this.npcs.get(npc.conversationPartner);
            if (partner) {
                partner.conversationPartner = null;
                this.changeState(partner, this.States.IDLE);
            }
        }
        npc.conversationPartner = null;
        this.changeState(npc, this.States.IDLE);
    },
    
    updateNeeds(npc, delta) {
        // Social need decreases over time
        npc.socialNeed = Math.max(0, npc.socialNeed - delta * 0.005);
        
        // Energy affects mood
        npc.mood = 0.3 + npc.energy * 0.4 + npc.socialNeed * 0.3;
    },
    
    applyAnimation(npc) {
        // Blend between animations
        if (npc.animationState.next && npc.animationState.blend < 1) {
            npc.animationState.blend += 0.05;
            if (npc.animationState.blend >= 1) {
                npc.animationState.current = npc.animationState.next;
                npc.animationState.next = null;
            }
        }
    },
    
    // Move NPC to a specific location
    moveTo(npc, target) {
        npc.targetPosition = target;
        this.changeState(npc, this.States.WALKING);
    },
    
    // Get current simulation time as string
    getTimeString() {
        const hours = Math.floor(this.currentTime);
        const minutes = Math.floor((this.currentTime % 1) * 60);
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    },
    
    // Set simulation time (0-24)
    setTime(hour) {
        this.currentTime = hour % 24;
    },
    
    // Speed up/slow down time
    setTimeSpeed(speed) {
        this.daySpeed = speed;
    }
};

console.log('🧠 NPC Behavior Module Loaded');

