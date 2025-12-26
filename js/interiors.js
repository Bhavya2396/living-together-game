// ==================== IMMERSIVE INTERIORS ====================
// Fully enclosed interior scenes - uses People module for characters

const Interiors = {
    scenes: {},
    activeScene: null,
    initialized: false,
    animatedObjects: [], // For interior-specific animations (ball, etc.)
    animationFrameId: null,
    physicsBall: null, // Reference to physics-enabled cricket ball
    
    // Reset cricket ball to starting position (for physics mode)
    resetCricketBall() {
        if (this.physicsBall && typeof Physics !== 'undefined' && Physics.isReady()) {
            const cricketScenePos = new THREE.Vector3(-50, 0, 45); // Cricket scene position
            const ballStartPos = { x: cricketScenePos.x, y: 2, z: cricketScenePos.z };
            
            // Reset physics body
            Physics.setVelocity(this.physicsBall, { x: 0, y: 0, z: 0 });
            const entry = Physics.rigidBodies.get(this.physicsBall.uuid);
            if (entry) {
                entry.rigidBody.setTranslation(ballStartPos, true);
            }
        }
    },
    
    // Bowl the cricket ball with physics
    bowlCricketBall() {
        if (this.physicsBall && typeof Physics !== 'undefined' && Physics.isReady()) {
            // Simulate a bowling action
            Physics.applyImpulse(this.physicsBall, { 
                x: (Math.random() - 0.5) * 2, 
                y: 3, 
                z: -8 
            });
        }
    },
    
    init() {
        if (this.initialized) return;
        
        try {
            if (!GameScene || !GameScene.scene) {
                console.warn('⚠️ GameScene not ready');
                return;
            }
            
            this.createSchoolInterior();
            this.createHospitalInterior();
            this.createMarketInterior();
            this.createActivityScenes();
            
            // Start interior-specific animations
            this.startInteriorAnimations();
            
            this.initialized = true;
            console.log('🏠 Interiors Initialized');
        } catch (error) {
            console.error('❌ Interiors error:', error);
        }
    },
    
    // Update method called from story-mode animation loop
    update(time) {
        if (!this.initialized) return;
        
        // Update all animated objects
        this.animatedObjects.forEach(obj => {
            if (!obj.mesh) return;
            
            // Check visibility
            let parent = obj.mesh.parent;
            while (parent) {
                if (parent.visible === false) return;
                parent = parent.parent;
            }
            
            const phase = obj.phase || 0;
            
            // Apply animation based on type
            if (obj.type === 'ball') {
                // Skip scripted animation if physics is handling the ball
                if (obj.hasPhysics && typeof Physics !== 'undefined' && Physics.isReady()) {
                    if (obj.mesh.position.y < -5) {
                        this.resetCricketBall();
                    }
                } else {
                    obj.mesh.position.x = obj.baseX + Math.sin(time * 2 + phase) * 2;
                    obj.mesh.position.z = obj.baseZ + Math.cos(time * 2 + phase) * 1.5;
                    obj.mesh.position.y = 0.15 + Math.abs(Math.sin(time * 4)) * 0.5;
                }
            } else if (obj.type === 'idle') {
                obj.mesh.rotation.y = (obj.baseRotation || 0) + Math.sin(time * 0.5 + phase) * 0.1;
            } else if (obj.type === 'breathing') {
                const breathScale = 1 + Math.sin(time * 1.5 + phase) * 0.02;
                obj.mesh.scale.y = breathScale;
            } else if (obj.type === 'waving') {
                if (obj.mesh.children && obj.mesh.children.length > 0) {
                    const arm = obj.mesh.children.find(c => c.userData?.isArm);
                    if (arm) arm.rotation.z = Math.sin(time * 3 + phase) * 0.3;
                }
            } else if (obj.type === 'dancing') {
                // Celebratory dancing animation - bobbing, swaying, arm movements
                const baseY = obj.baseY || 0;
                const baseRot = obj.baseRotation || 0;
                
                // Body bob (jumping up and down)
                obj.mesh.position.y = baseY + Math.abs(Math.sin(time * 4 + phase)) * 0.15;
                
                // Side sway
                obj.mesh.rotation.z = Math.sin(time * 2 + phase) * 0.1;
                
                // Slight rotation sway
                obj.mesh.rotation.y = baseRot + Math.sin(time * 1.5 + phase) * 0.2;
                
                // Scale pulse (excitement)
                const pulseScale = 1 + Math.sin(time * 4 + phase) * 0.03;
                obj.mesh.scale.setScalar(pulseScale);
                
            } else if (obj.type === 'bonfire') {
                // Animate flames in the bonfire group
                obj.mesh.children.forEach(child => {
                    if (child.name && child.name.startsWith('flame-')) {
                        // Flickering scale
                        const flicker = 1 + Math.sin(time * 8 + Math.random() * 2) * 0.2;
                        child.scale.set(flicker, 1 + Math.sin(time * 6) * 0.15, flicker);
                        // Slight position jitter
                        child.position.x = (Math.sin(time * 10 + parseFloat(child.name.split('-')[1])) * 0.1);
                        child.position.z = (Math.cos(time * 9 + parseFloat(child.name.split('-')[1])) * 0.1);
                    } else if (child.name && child.name.startsWith('ember-')) {
                        // Embers float upward and reset
                        child.position.y += 0.02;
                        if (child.position.y > 2) {
                            child.position.y = 0.3;
                            child.position.x = (Math.random() - 0.5) * 0.8;
                            child.position.z = (Math.random() - 0.5) * 0.8;
                        }
                        // Fade out as they rise
                        if (child.material) {
                            child.material.opacity = 1 - (child.position.y - 0.3) / 1.7;
                        }
                    } else if (child.name && child.name.startsWith('steam-')) {
                        // Steam rising
                        child.position.y += 0.015;
                        if (child.position.y > 2.5) {
                            child.position.y = 1.3;
                        }
                        child.scale.setScalar(1 + (child.position.y - 1.3) * 0.5);
                        if (child.material) {
                            child.material.opacity = 0.5 - (child.position.y - 1.3) * 0.3;
                        }
                    }
                });
            } else if (obj.type === 'working') {
                // Working animation - bending motion
                obj.mesh.rotation.x = Math.sin(time * 2 + phase) * 0.15;
                obj.mesh.rotation.z = Math.sin(time * 1.5 + phase) * 0.05;
            } else if (obj.type === 'cooking') {
                // Cooking animation - stirring motion
                obj.mesh.rotation.y = (obj.baseRotation || 0) + Math.sin(time * 2 + phase) * 0.2;
                // Arm stirring
                if (obj.mesh.children && obj.mesh.children.length > 0) {
                    const arm = obj.mesh.children.find(c => c.userData?.isArm);
                    if (arm) {
                        arm.rotation.x = Math.sin(time * 3 + phase) * 0.3;
                    }
                }
            } else if (obj.type === 'flag') {
                // Waving flag animation
                obj.mesh.rotation.z = 0.2 + Math.sin(time * 3 + phase) * 0.15;
                obj.mesh.rotation.y = Math.sin(time * 2 + phase) * 0.1;
            } else if (obj.type === 'planting') {
                // Planting/digging animation - bending forward and back
                const baseRot = obj.baseRotation || 0;
                obj.mesh.rotation.x = Math.sin(time * 1.5 + phase) * 0.25; // Bend forward
                obj.mesh.rotation.y = baseRot + Math.sin(time * 0.8 + phase) * 0.1;
                // Slight up/down movement (squatting)
                obj.mesh.position.y = (obj.baseY || 0) + Math.sin(time * 1.5 + phase) * 0.08;
            } else if (obj.type === 'eating') {
                // Eating animation - subtle hand to mouth motion
                const baseRot = obj.baseRotation || 0;
                obj.mesh.rotation.y = baseRot + Math.sin(time * 0.5 + phase) * 0.05;
                // Small body sway while seated
                obj.mesh.rotation.z = Math.sin(time * 1 + phase) * 0.03;
                // Breathing while eating
                const breathScale = 1 + Math.sin(time * 2 + phase) * 0.02;
                obj.mesh.scale.y = breathScale;
            } else if (obj.type === 'harvesting') {
                // Harvesting animation - swinging arm motion with body
                const baseRot = obj.baseRotation || 0;
                obj.mesh.rotation.x = Math.sin(time * 2 + phase) * 0.2; // Bend
                obj.mesh.rotation.z = Math.sin(time * 2 + phase + Math.PI/2) * 0.1; // Side lean
                obj.mesh.rotation.y = baseRot + Math.sin(time * 0.5 + phase) * 0.15;
                // Slight up/down from effort
                obj.mesh.position.y = (obj.baseY || 0) + Math.abs(Math.sin(time * 2 + phase)) * 0.1;
            } else if (obj.type === 'celebrating') {
                // General celebration - clapping, jumping
                const baseY = obj.baseY || 0;
                const baseRot = obj.baseRotation || 0;
                // Jumping motion
                obj.mesh.position.y = baseY + Math.abs(Math.sin(time * 3 + phase)) * 0.12;
                // Arm clapping simulation via rotation
                obj.mesh.rotation.z = Math.sin(time * 4 + phase) * 0.08;
                obj.mesh.rotation.y = baseRot + Math.sin(time * 1.5 + phase) * 0.15;
            } else if (obj.type === 'talking') {
                // Talking/chatting animation - head nods, hand gestures
                const baseRot = obj.baseRotation || 0;
                obj.mesh.rotation.y = baseRot + Math.sin(time * 1.2 + phase) * 0.12;
                obj.mesh.rotation.x = Math.sin(time * 2.5 + phase) * 0.04; // Head nod
                // Slight body language
                obj.mesh.rotation.z = Math.sin(time * 0.8 + phase) * 0.03;
            } else if (obj.type === 'cleaning') {
                // Cleaning/sweeping animation
                const baseRot = obj.baseRotation || 0;
                obj.mesh.rotation.y = baseRot + Math.sin(time * 2 + phase) * 0.25; // Sweeping side to side
                obj.mesh.rotation.x = 0.1 + Math.sin(time * 2 + phase) * 0.05; // Slight lean
            } else if (obj.type === 'watering') {
                // Watering plants animation
                const baseRot = obj.baseRotation || 0;
                obj.mesh.rotation.x = 0.15 + Math.sin(time * 0.8 + phase) * 0.1; // Tilting watering can
                obj.mesh.rotation.y = baseRot + Math.sin(time * 0.5 + phase) * 0.1;
                // Slow walk
                obj.mesh.position.x = (obj.baseX || obj.mesh.position.x) + Math.sin(time * 0.3 + phase) * 0.5;
            } else if (obj.type === 'sitting') {
                // Sitting and relaxing
                const baseRot = obj.baseRotation || 0;
                obj.mesh.rotation.y = baseRot + Math.sin(time * 0.3 + phase) * 0.05;
                // Breathing
                const breathScale = 1 + Math.sin(time * 1.2 + phase) * 0.015;
                obj.mesh.scale.y = breathScale;
            }
        });
    },
    
    // Animation loop for interior-specific objects (ball movement, etc.)
    startInteriorAnimations() {
        const animate = () => {
            this.animationFrameId = requestAnimationFrame(animate);
            const time = Date.now() * 0.001;
            
            this.animatedObjects.forEach(obj => {
                if (!obj.mesh) return;
                
                // Check visibility
                let parent = obj.mesh.parent;
                while (parent) {
                    if (parent.visible === false) return;
                    parent = parent.parent;
                }
                
                switch (obj.type) {
                    case 'ball':
                        obj.mesh.position.y = obj.baseY + Math.abs(Math.sin(time * 4)) * 2;
                        obj.mesh.position.z = obj.baseZ + Math.sin(time * 2) * 3;
                        break;
                    case 'rotate':
                        obj.mesh.rotation.y = time * obj.speed;
                        break;
                }
            });
        };
        animate();
    },
    
    // Helper to create person using People module or fallback
    createPerson(config) {
        if (typeof People !== 'undefined') {
            return People.create(config);
        }
        // Fallback simple person
        return this.createSimplePerson(config.shirtColor || 0x2196F3, config.skinColor || 0xFFDBAC);
    },
    
    // Register person for animation (uses People module)
    registerPersonAnimation(mesh, type, options = {}) {
        if (typeof People !== 'undefined') {
            People.registerAnimation(mesh, type, options);
        }
    },
    
    // ==================== SCHOOL INTERIOR ====================
    createSchoolInterior() {
        const interior = new THREE.Group();
        interior.name = 'school-interior';
        interior.visible = false;
        
        // Create enclosed room box to block outside view
        const roomWidth = 18;
        const roomHeight = 8;
        const roomDepth = 14;
        
        // Ceiling (important - blocks sky)
        const ceiling = new THREE.Mesh(
            new THREE.PlaneGeometry(roomWidth + 2, roomDepth + 2),
            new THREE.MeshLambertMaterial({ color: 0xFAFAFA, side: THREE.DoubleSide })
        );
        ceiling.rotation.x = Math.PI / 2;
        ceiling.position.y = roomHeight;
        interior.add(ceiling);
        
        // Wooden floor with plank pattern
        for (let x = 0; x < 9; x++) {
            for (let z = 0; z < 7; z++) {
                const plank = new THREE.Mesh(
                    new THREE.BoxGeometry(2, 0.1, 2),
                    new THREE.MeshLambertMaterial({ 
                        color: (x + z) % 2 === 0 ? 0xA1887F : 0x8D6E63 
                    })
                );
                plank.position.set(-8 + x * 2, 0.05, -6 + z * 2);
                interior.add(plank);
            }
        }
        
        // FULL enclosed walls
        const wallMat = new THREE.MeshLambertMaterial({ color: 0xFFF3E0 });
        
        // Back wall
        const backWall = new THREE.Mesh(
            new THREE.BoxGeometry(roomWidth, roomHeight, 0.5),
            wallMat
        );
        backWall.position.set(0, roomHeight / 2, -roomDepth / 2);
        interior.add(backWall);
        
        // Left wall
        const leftWall = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, roomHeight, roomDepth),
            wallMat
        );
        leftWall.position.set(-roomWidth / 2, roomHeight / 2, 0);
        interior.add(leftWall);
        
        // Right wall
        const rightWall = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, roomHeight, roomDepth),
            wallMat
        );
        rightWall.position.set(roomWidth / 2, roomHeight / 2, 0);
        interior.add(rightWall);
        
        // Front wall (with opening for camera view)
        const frontWallLeft = new THREE.Mesh(
            new THREE.BoxGeometry(6, roomHeight, 0.5),
            wallMat
        );
        frontWallLeft.position.set(-6, roomHeight / 2, roomDepth / 2);
        interior.add(frontWallLeft);
        
        const frontWallRight = new THREE.Mesh(
            new THREE.BoxGeometry(6, roomHeight, 0.5),
            wallMat
        );
        frontWallRight.position.set(6, roomHeight / 2, roomDepth / 2);
        interior.add(frontWallRight);
        
        const frontWallTop = new THREE.Mesh(
            new THREE.BoxGeometry(roomWidth, 3, 0.5),
            wallMat
        );
        frontWallTop.position.set(0, roomHeight - 1.5, roomDepth / 2);
        interior.add(frontWallTop);
        
        // Blackboard with wood texture frame
        const blackboard = new THREE.Mesh(
            new THREE.BoxGeometry(10, 4, 0.15),
            new THREE.MeshLambertMaterial({ color: 0x1B5E20 })
        );
        blackboard.position.set(0, 5, -6.75);
        interior.add(blackboard);
        
        // Frame
        const frameMat = new THREE.MeshLambertMaterial({ color: 0x4E342E });
        const frameTop = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.3, 0.2), frameMat);
        frameTop.position.set(0, 7.1, -6.7);
        interior.add(frameTop);
        
        const frameBottom = frameTop.clone();
        frameBottom.position.y = 2.9;
        interior.add(frameBottom);
        
        const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.5, 0.2), frameMat);
        frameLeft.position.set(-5.1, 5, -6.7);
        interior.add(frameLeft);
        
        const frameRight = frameLeft.clone();
        frameRight.position.x = 5.1;
        interior.add(frameRight);
        
        // Chalk writing
        for (let i = 0; i < 4; i++) {
            const line = new THREE.Mesh(
                new THREE.PlaneGeometry(5 + Math.random() * 3, 0.12),
                new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
            );
            line.position.set((Math.random() - 0.5) * 2, 6 - i * 0.7, -6.65);
            interior.add(line);
        }
        
        // Chalk tray
        const chalkTray = new THREE.Mesh(
            new THREE.BoxGeometry(8, 0.2, 0.4),
            new THREE.MeshLambertMaterial({ color: 0x4E342E })
        );
        chalkTray.position.set(0, 2.75, -6.5);
        interior.add(chalkTray);
        
        // Teacher's desk with wood grain
        const teacherDesk = this.createWoodenDesk(2.5, 0.8, 1.2, 0x5D4037);
        teacherDesk.position.set(0, 0, -4);
        interior.add(teacherDesk);
        
        // Teacher's chair
        const teacherChair = this.createChair(0x6D4C41);
        teacherChair.position.set(0, 0, -5);
        interior.add(teacherChair);
        
        // Student desks (3 rows x 4 columns)
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 4; col++) {
                const desk = this.createWoodenDesk(1.8, 0.6, 0.9, 0x8D6E63);
                desk.position.set(-4.5 + col * 3, 0, -1 + row * 2.5);
                interior.add(desk);
                
                const chair = this.createChair(0xA1887F);
                chair.position.set(-4.5 + col * 3, 0, 0.2 + row * 2.5);
                interior.add(chair);
                
                // Books on desk
                if (Math.random() > 0.3) {
                    const book = new THREE.Mesh(
                        new THREE.BoxGeometry(0.3, 0.06, 0.4),
                        new THREE.MeshLambertMaterial({ 
                            color: [0xF44336, 0x2196F3, 0x4CAF50, 0xFF9800][Math.floor(Math.random() * 4)]
                        })
                    );
                    book.position.set(-4.5 + col * 3 + (Math.random() - 0.5) * 0.5, 0.65, -1 + row * 2.5);
                    interior.add(book);
                }
            }
        }
        
        // Globe with stand
        const globeGroup = new THREE.Group();
        const globeStand = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.2, 0.3, 8),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        globeStand.position.y = 0.15;
        globeGroup.add(globeStand);
        
        const globe = new THREE.Mesh(
            new THREE.SphereGeometry(0.25, 16, 12),
            new THREE.MeshLambertMaterial({ color: 0x2196F3 })
        );
        globe.position.y = 0.5;
        globeGroup.add(globe);
        
        // Continents on globe
        const continent = new THREE.Mesh(
            new THREE.SphereGeometry(0.252, 8, 6, 0, Math.PI, 0.5, 1),
            new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
        );
        continent.position.y = 0.5;
        globeGroup.add(continent);
        
        globeGroup.position.set(-0.8, 0.85, -4);
        interior.add(globeGroup);
        
        // Wall clock
        const clock = new THREE.Group();
        const clockFace = new THREE.Mesh(
            new THREE.CircleGeometry(0.4, 24),
            new THREE.MeshLambertMaterial({ color: 0xFFFFFF })
        );
        clock.add(clockFace);
        
        const clockRim = new THREE.Mesh(
            new THREE.RingGeometry(0.38, 0.42, 24),
            new THREE.MeshLambertMaterial({ color: 0x424242 })
        );
        clock.add(clockRim);
        
        // Clock hands
        const hourHand = new THREE.Mesh(
            new THREE.BoxGeometry(0.03, 0.2, 0.02),
            new THREE.MeshBasicMaterial({ color: 0x000000 })
        );
        hourHand.position.y = 0.08;
        clock.add(hourHand);
        
        const minHand = new THREE.Mesh(
            new THREE.BoxGeometry(0.02, 0.28, 0.02),
            new THREE.MeshBasicMaterial({ color: 0x000000 })
        );
        minHand.position.y = 0.12;
        minHand.rotation.z = Math.PI / 3;
        clock.add(minHand);
        
        clock.position.set(6, 6, -6.6);
        interior.add(clock);
        
        // Teacher at blackboard (with animation)
        const teacher = this.createPerson({
            shirtColor: 0x3F51B5,
            skinColor: 0xE0AC69,
            pantsColor: 0x1A237E,
            hairColor: 0x1A1A1A,
            isTeacher: true
        });
        teacher.position.set(2, 0, -5);
        teacher.rotation.y = Math.PI; // Face students
        interior.add(teacher);
        
        // Register for animation
        this.animatedObjects.push({
            type: 'idle',
            mesh: teacher,
            baseRotation: Math.PI,
            offset: Math.random() * Math.PI * 2
        });
        
        // Students sitting at desks (some with animations)
        const studentPositions = [
            { x: -4.5, z: 0.2 }, { x: -1.5, z: 0.2 }, { x: 1.5, z: 0.2 },
            { x: -4.5, z: 2.7 }, { x: 1.5, z: 2.7 }, { x: 4.5, z: 2.7 }
        ];
        
        studentPositions.forEach((pos, i) => {
            const student = this.createPerson({
                shirtColor: [0xF44336, 0x4CAF50, 0x2196F3, 0xFFEB3B, 0x9C27B0, 0xFF9800][i],
                skinColor: [0xFFDBAC, 0xE0AC69, 0xC68642, 0xFFDBAC, 0xE0AC69, 0xC68642][i],
                pantsColor: 0x424242,
                hairColor: 0x1A1A1A,
                isSeated: true
            });
            student.position.set(pos.x, 0, pos.z);
            student.rotation.y = Math.PI;
            interior.add(student);
            
            // Add breathing animation
            this.animatedObjects.push({
                type: 'breathing',
                mesh: student,
                baseScale: 1,
                offset: Math.random() * Math.PI * 2
            });
        });
        
        // Position interior at school location
        // Position at school location (40, -30)
        interior.position.set(40, 0.1, -30);
        GameScene.scene.add(interior);
        
        this.scenes.school = {
            group: interior,
            camera: {
                inside: { 
                    // Camera INSIDE classroom at school position (40, -30)
                    position: { x: 40, y: 3, z: -24 }, 
                    lookAt: { x: 40, y: 2, z: -35 } 
                }
            }
        };
    },
    
    // ==================== HOSPITAL INTERIOR ====================
    createHospitalInterior() {
        const interior = new THREE.Group();
        interior.name = 'hospital-interior';
        interior.visible = false;
        
        // Room dimensions
        const roomWidth = 14;
        const roomHeight = 8;
        const roomDepth = 12;
        
        // Ceiling (grey, not white)
        const ceiling = new THREE.Mesh(
            new THREE.PlaneGeometry(roomWidth + 2, roomDepth + 2),
            new THREE.MeshLambertMaterial({ color: 0xBDBDBD, side: THREE.DoubleSide })
        );
        ceiling.rotation.x = Math.PI / 2;
        ceiling.position.y = roomHeight;
        interior.add(ceiling);
        
        // Tiled floor pattern (hospital style - grey tones)
        for (let x = 0; x < 7; x++) {
            for (let z = 0; z < 6; z++) {
                const tile = new THREE.Mesh(
                    new THREE.BoxGeometry(2, 0.1, 2),
                    new THREE.MeshLambertMaterial({ 
                        color: (x + z) % 2 === 0 ? 0x78909C : 0x90A4AE 
                    })
                );
                tile.position.set(-6 + x * 2, 0.05, -5 + z * 2);
                interior.add(tile);
            }
        }
        
        // ENCLOSED walls - grey-green (typical hospital, darker)
        const wallMat = new THREE.MeshLambertMaterial({ color: 0xA5B5A8 });
        
        // Back wall
        const backWall = new THREE.Mesh(
            new THREE.BoxGeometry(roomWidth, roomHeight, 0.5),
            wallMat
        );
        backWall.position.set(0, roomHeight / 2, -roomDepth / 2);
        interior.add(backWall);
        
        // Side walls
        const leftWall = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, roomHeight, roomDepth),
            wallMat
        );
        leftWall.position.set(-roomWidth / 2, roomHeight / 2, 0);
        interior.add(leftWall);
        
        const rightWall = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, roomHeight, roomDepth),
            wallMat
        );
        rightWall.position.set(roomWidth / 2, roomHeight / 2, 0);
        interior.add(rightWall);
        
        // Front wall with door opening
        const frontWallLeft = new THREE.Mesh(
            new THREE.BoxGeometry(5, roomHeight, 0.5),
            wallMat
        );
        frontWallLeft.position.set(-4.5, roomHeight / 2, roomDepth / 2);
        interior.add(frontWallLeft);
        
        const frontWallRight = new THREE.Mesh(
            new THREE.BoxGeometry(5, roomHeight, 0.5),
            wallMat
        );
        frontWallRight.position.set(4.5, roomHeight / 2, roomDepth / 2);
        interior.add(frontWallRight);
        
        const frontWallTop = new THREE.Mesh(
            new THREE.BoxGeometry(roomWidth, 3, 0.5),
            wallMat
        );
        frontWallTop.position.set(0, roomHeight - 1.5, roomDepth / 2);
        interior.add(frontWallTop);
        
        // Teal accent stripe on wall (common hospital color)
        const stripe = new THREE.Mesh(
            new THREE.BoxGeometry(14, 0.8, 0.1),
            new THREE.MeshLambertMaterial({ color: 0x26A69A })
        );
        stripe.position.set(0, 4, -5.8);
        interior.add(stripe);
        
        // Lower wall stripe
        const lowerStripe = new THREE.Mesh(
            new THREE.BoxGeometry(14, 0.4, 0.1),
            new THREE.MeshLambertMaterial({ color: 0x26A69A })
        );
        lowerStripe.position.set(0, 0.5, -5.8);
        interior.add(lowerStripe);
        
        // Patient beds (2) with realistic details
        for (let i = 0; i < 2; i++) {
            const bedGroup = new THREE.Group();
            
            // Metal bed frame (hospital blue-grey)
            const frame = new THREE.Mesh(
                new THREE.BoxGeometry(3, 0.35, 1.8),
                new THREE.MeshLambertMaterial({ color: 0x546E7A })
            );
            frame.position.y = 0.35;
            bedGroup.add(frame);
            
            // Bed legs
            const legMat = new THREE.MeshLambertMaterial({ color: 0x455A64 });
            [[1.3, 0.7], [1.3, -0.7], [-1.3, 0.7], [-1.3, -0.7]].forEach(([x, z]) => {
                const leg = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.05, 0.05, 0.35, 8),
                    legMat
                );
                leg.position.set(x, 0.175, z);
                bedGroup.add(leg);
            });
            
            // Mattress (soft cream/beige)
            const mattress = new THREE.Mesh(
                new THREE.BoxGeometry(2.7, 0.15, 1.6),
                new THREE.MeshLambertMaterial({ color: 0xECEFF1 })
            );
            mattress.position.y = 0.6;
            bedGroup.add(mattress);
            
            // Pillow (soft blue)
            const pillow = new THREE.Mesh(
                new THREE.BoxGeometry(1, 0.12, 0.45),
                new THREE.MeshLambertMaterial({ color: 0xB0C4DE })
            );
            pillow.position.set(1.1, 0.72, 0);
            bedGroup.add(pillow);
            
            // Blanket (teal/hospital green)
            const blanket = new THREE.Mesh(
                new THREE.BoxGeometry(2, 0.08, 1.4),
                new THREE.MeshLambertMaterial({ color: 0x4DB6AC })
            );
            blanket.position.set(-0.2, 0.7, 0);
            bedGroup.add(blanket);
            
            // Headboard
            const headboard = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, 0.8, 1.6),
                new THREE.MeshLambertMaterial({ color: 0x607D8B })
            );
            headboard.position.set(1.5, 0.8, 0);
            bedGroup.add(headboard);
            
            // IV stand
            const ivStand = new THREE.Mesh(
                new THREE.CylinderGeometry(0.02, 0.02, 1.5, 6),
                new THREE.MeshLambertMaterial({ color: 0x9E9E9E })
            );
            ivStand.position.set(1.8, 1.1, 0.5);
            bedGroup.add(ivStand);
            
            const ivBag = new THREE.Mesh(
                new THREE.BoxGeometry(0.15, 0.25, 0.08),
                new THREE.MeshLambertMaterial({ color: 0xE3F2FD, transparent: true, opacity: 0.8 })
            );
            ivBag.position.set(1.8, 1.75, 0.5);
            bedGroup.add(ivBag);
            
            bedGroup.position.set(-3 + i * 6, 0, -2);
            interior.add(bedGroup);
        }
        
        // === RECEPTION DESK (front left) ===
        const receptionDesk = new THREE.Group();
        const deskTop = new THREE.Mesh(
            new THREE.BoxGeometry(3, 0.1, 1.5),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        deskTop.position.y = 1;
        receptionDesk.add(deskTop);
        
        const deskFront = new THREE.Mesh(
            new THREE.BoxGeometry(3, 1, 0.1),
            new THREE.MeshLambertMaterial({ color: 0x4E342E })
        );
        deskFront.position.set(0, 0.5, 0.7);
        receptionDesk.add(deskFront);
        
        // Computer on desk
        const computerScreen = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.4, 0.05),
            new THREE.MeshLambertMaterial({ color: 0x263238 })
        );
        computerScreen.position.set(-0.8, 1.3, 0);
        receptionDesk.add(computerScreen);
        
        const screenDisplay = new THREE.Mesh(
            new THREE.PlaneGeometry(0.45, 0.35),
            new THREE.MeshBasicMaterial({ color: 0x0D47A1 })
        );
        screenDisplay.position.set(-0.8, 1.3, 0.03);
        receptionDesk.add(screenDisplay);
        
        // Phone
        const phone = new THREE.Mesh(
            new THREE.BoxGeometry(0.2, 0.08, 0.15),
            new THREE.MeshLambertMaterial({ color: 0x37474F })
        );
        phone.position.set(0.5, 1.08, 0);
        receptionDesk.add(phone);
        
        // Papers/files
        const papers = new THREE.Mesh(
            new THREE.BoxGeometry(0.3, 0.05, 0.4),
            new THREE.MeshLambertMaterial({ color: 0xFAFAFA })
        );
        papers.position.set(0, 1.08, -0.3);
        receptionDesk.add(papers);
        
        receptionDesk.position.set(-5, 0, 3);
        interior.add(receptionDesk);
        
        // === WAITING AREA (front right) ===
        const waitingChairs = [];
        for (let i = 0; i < 4; i++) {
            const chair = new THREE.Group();
            // Seat
            const seat = new THREE.Mesh(
                new THREE.BoxGeometry(0.5, 0.08, 0.5),
                new THREE.MeshLambertMaterial({ color: 0x1565C0 })
            );
            seat.position.y = 0.45;
            chair.add(seat);
            // Back
            const back = new THREE.Mesh(
                new THREE.BoxGeometry(0.5, 0.5, 0.08),
                new THREE.MeshLambertMaterial({ color: 0x1565C0 })
            );
            back.position.set(0, 0.7, -0.2);
            chair.add(back);
            // Legs
            [[-0.2, 0.2], [0.2, 0.2], [-0.2, -0.2], [0.2, -0.2]].forEach(([x, z]) => {
                const leg = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6),
                    new THREE.MeshLambertMaterial({ color: 0x616161 })
                );
                leg.position.set(x, 0.22, z);
                chair.add(leg);
            });
            chair.position.set(4 + (i % 2) * 1.2, 0, 2 + Math.floor(i / 2) * 1.2);
            chair.rotation.y = Math.PI;
            interior.add(chair);
        }
        
        // === CURTAIN DIVIDERS between beds ===
        const curtainMat = new THREE.MeshLambertMaterial({ 
            color: 0x64B5F6, 
            transparent: true, 
            opacity: 0.7,
            side: THREE.DoubleSide
        });
        const curtainRail = new THREE.MeshLambertMaterial({ color: 0x9E9E9E });
        
        // Curtain between beds
        const curtain = new THREE.Mesh(
            new THREE.PlaneGeometry(1.5, 2.5),
            curtainMat
        );
        curtain.position.set(0, 1.5, -2);
        interior.add(curtain);
        
        const rail = new THREE.Mesh(
            new THREE.CylinderGeometry(0.02, 0.02, 2, 8),
            curtainRail
        );
        rail.rotation.z = Math.PI / 2;
        rail.position.set(0, 2.8, -2);
        interior.add(rail);
        
        // === WHEELCHAIR ===
        const wheelchair = new THREE.Group();
        // Seat
        const wcSeat = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.05, 0.5),
            new THREE.MeshLambertMaterial({ color: 0x424242 })
        );
        wcSeat.position.y = 0.5;
        wheelchair.add(wcSeat);
        // Back
        const wcBack = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.6, 0.05),
            new THREE.MeshLambertMaterial({ color: 0x424242 })
        );
        wcBack.position.set(0, 0.8, -0.22);
        wheelchair.add(wcBack);
        // Wheels
        const wheelMat = new THREE.MeshLambertMaterial({ color: 0x212121 });
        [-0.35, 0.35].forEach(x => {
            const wheel = new THREE.Mesh(
                new THREE.TorusGeometry(0.25, 0.03, 8, 20),
                wheelMat
            );
            wheel.rotation.y = Math.PI / 2;
            wheel.position.set(x, 0.25, 0);
            wheelchair.add(wheel);
        });
        // Front casters
        [-0.15, 0.15].forEach(x => {
            const caster = new THREE.Mesh(
                new THREE.SphereGeometry(0.08, 8, 6),
                wheelMat
            );
            caster.position.set(x, 0.08, 0.3);
            wheelchair.add(caster);
        });
        wheelchair.position.set(5.5, 0, 1);
        interior.add(wheelchair);
        
        // === MEDICAL TROLLEY ===
        const trolley = new THREE.Group();
        // Frame
        const trolleyTop = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.05, 0.5),
            new THREE.MeshLambertMaterial({ color: 0xE0E0E0 })
        );
        trolleyTop.position.y = 0.9;
        trolley.add(trolleyTop);
        
        const trolleyShelf = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.05, 0.5),
            new THREE.MeshLambertMaterial({ color: 0xE0E0E0 })
        );
        trolleyShelf.position.y = 0.5;
        trolley.add(trolleyShelf);
        
        // Legs with wheels
        [[0.35, 0.2], [0.35, -0.2], [-0.35, 0.2], [-0.35, -0.2]].forEach(([x, z]) => {
            const leg = new THREE.Mesh(
                new THREE.CylinderGeometry(0.015, 0.015, 0.9, 6),
                new THREE.MeshLambertMaterial({ color: 0x757575 })
            );
            leg.position.set(x, 0.45, z);
            trolley.add(leg);
            const caster = new THREE.Mesh(
                new THREE.SphereGeometry(0.05, 6, 6),
                wheelMat
            );
            caster.position.set(x, 0.05, z);
            trolley.add(caster);
        });
        
        // Medical items on trolley
        const trayItems = [0xF44336, 0x2196F3, 0x4CAF50];
        trayItems.forEach((color, i) => {
            const item = new THREE.Mesh(
                new THREE.CylinderGeometry(0.06, 0.06, 0.15, 8),
                new THREE.MeshLambertMaterial({ color })
            );
            item.position.set(-0.25 + i * 0.25, 1.0, 0);
            trolley.add(item);
        });
        
        trolley.position.set(-5, 0, -3);
        interior.add(trolley);
        
        // === OXYGEN CYLINDER ===
        const oxygenTank = new THREE.Group();
        const tank = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.15, 1.2, 12),
            new THREE.MeshLambertMaterial({ color: 0x1E88E5 })
        );
        tank.position.y = 0.6;
        oxygenTank.add(tank);
        
        const valve = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.08, 0.15, 8),
            new THREE.MeshLambertMaterial({ color: 0x757575 })
        );
        valve.position.y = 1.25;
        oxygenTank.add(valve);
        
        oxygenTank.position.set(-6, 0, -4);
        interior.add(oxygenTank);
        
        // === BLOOD PRESSURE MACHINE on stand ===
        const bpStand = new THREE.Group();
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8),
            new THREE.MeshLambertMaterial({ color: 0x9E9E9E })
        );
        pole.position.y = 0.75;
        bpStand.add(pole);
        
        const bpMachine = new THREE.Mesh(
            new THREE.BoxGeometry(0.25, 0.35, 0.15),
            new THREE.MeshLambertMaterial({ color: 0xFAFAFA })
        );
        bpMachine.position.y = 1.5;
        bpStand.add(bpMachine);
        
        const bpDisplay = new THREE.Mesh(
            new THREE.PlaneGeometry(0.18, 0.15),
            new THREE.MeshBasicMaterial({ color: 0x4CAF50 })
        );
        bpDisplay.position.set(0, 1.55, 0.08);
        bpStand.add(bpDisplay);
        
        bpStand.position.set(2, 0, -2);
        interior.add(bpStand);
        
        // === WEIGHT SCALE ===
        const scale = new THREE.Mesh(
            new THREE.BoxGeometry(0.6, 0.1, 0.5),
            new THREE.MeshLambertMaterial({ color: 0xE0E0E0 })
        );
        scale.position.set(6, 0.05, -3);
        interior.add(scale);
        
        // === MEDICAL POSTER on wall ===
        const poster = new THREE.Mesh(
            new THREE.PlaneGeometry(1.5, 2),
            new THREE.MeshLambertMaterial({ color: 0xFFFDE7 })
        );
        poster.position.set(-5, 4, -5.8);
        interior.add(poster);
        
        // Poster text (anatomy chart representation)
        const posterFrame = new THREE.Mesh(
            new THREE.BoxGeometry(1.6, 2.1, 0.05),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        posterFrame.position.set(-5, 4, -5.85);
        interior.add(posterFrame);
        
        // === HAND SANITIZER DISPENSER ===
        const sanitizer = new THREE.Mesh(
            new THREE.BoxGeometry(0.15, 0.25, 0.1),
            new THREE.MeshLambertMaterial({ color: 0xE0E0E0 })
        );
        sanitizer.position.set(7, 1.2, 3);
        interior.add(sanitizer);
        
        // Medicine cabinet (cream/beige, not white)
        const cabinet = new THREE.Mesh(
            new THREE.BoxGeometry(2, 2.5, 0.5),
            new THREE.MeshLambertMaterial({ color: 0xECEFF1 })
        );
        cabinet.position.set(5, 1.25, -5.5);
        interior.add(cabinet);
        
        // Cabinet shelves
        for (let i = 0; i < 3; i++) {
            const shelf = new THREE.Mesh(
                new THREE.BoxGeometry(1.8, 0.05, 0.4),
                new THREE.MeshLambertMaterial({ color: 0xCFD8DC })
            );
            shelf.position.set(5, 0.5 + i * 0.7, -5.35);
            interior.add(shelf);
            
            // Medicine bottles
            for (let j = 0; j < 4; j++) {
                const bottle = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.06, 0.06, 0.18 + Math.random() * 0.08, 8),
                    new THREE.MeshLambertMaterial({ 
                        color: [0x4CAF50, 0x2196F3, 0xFF9800, 0xE91E63, 0x9C27B0][Math.floor(Math.random() * 5)]
                    })
                );
                bottle.position.set(4.2 + j * 0.3, 0.62 + i * 0.7, -5.35);
                interior.add(bottle);
            }
        }
        
        // Red cross on wall (larger)
        const crossBg = new THREE.Mesh(
            new THREE.CircleGeometry(0.8, 20),
            new THREE.MeshLambertMaterial({ color: 0xFFFFFF })
        );
        crossBg.position.set(0, 6, -5.8);
        interior.add(crossBg);
        
        const crossH = new THREE.Mesh(
            new THREE.BoxGeometry(1.2, 0.3, 0.1),
            new THREE.MeshBasicMaterial({ color: 0xF44336 })
        );
        crossH.position.set(0, 6, -5.75);
        interior.add(crossH);
        
        const crossV = new THREE.Mesh(
            new THREE.BoxGeometry(0.3, 1.2, 0.1),
            new THREE.MeshBasicMaterial({ color: 0xF44336 })
        );
        crossV.position.set(0, 6, -5.75);
        interior.add(crossV);
        
        // === CLOCK on wall ===
        const clock = new THREE.Group();
        const clockFace = new THREE.Mesh(
            new THREE.CircleGeometry(0.4, 24),
            new THREE.MeshLambertMaterial({ color: 0xFAFAFA })
        );
        clock.add(clockFace);
        const clockRim = new THREE.Mesh(
            new THREE.TorusGeometry(0.4, 0.03, 8, 24),
            new THREE.MeshLambertMaterial({ color: 0x424242 })
        );
        clock.add(clockRim);
        // Clock hands
        const hourHand = new THREE.Mesh(
            new THREE.BoxGeometry(0.04, 0.2, 0.02),
            new THREE.MeshBasicMaterial({ color: 0x212121 })
        );
        hourHand.position.set(0, 0.08, 0.02);
        clock.add(hourHand);
        const minHand = new THREE.Mesh(
            new THREE.BoxGeometry(0.03, 0.28, 0.02),
            new THREE.MeshBasicMaterial({ color: 0x212121 })
        );
        minHand.position.set(0.1, 0.1, 0.02);
        minHand.rotation.z = -0.5;
        clock.add(minHand);
        clock.position.set(5, 5.5, -5.78);
        interior.add(clock);
        
        // (Doctor and nurse added below with animations)
        
        // Heart monitor
        const monitor = new THREE.Group();
        const monitorBody = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.4, 0.2),
            new THREE.MeshLambertMaterial({ color: 0x37474F })
        );
        monitor.add(monitorBody);
        
        const screen = new THREE.Mesh(
            new THREE.PlaneGeometry(0.4, 0.3),
            new THREE.MeshBasicMaterial({ color: 0x1B5E20 })
        );
        screen.position.z = 0.11;
        monitor.add(screen);
        
        // Heart line
        const lineGeo = new THREE.BufferGeometry();
        const linePoints = [];
        for (let i = 0; i < 10; i++) {
            linePoints.push(new THREE.Vector3(-0.15 + i * 0.035, i === 4 ? 0.08 : (i === 5 ? -0.05 : 0), 0.12));
        }
        lineGeo.setFromPoints(linePoints);
        const heartLine = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x00FF00 }));
        monitor.add(heartLine);
        
        monitor.position.set(-1, 1.2, -2);
        interior.add(monitor);
        
        // Animated Doctor
        const doctor = this.createPerson({
            shirtColor: 0xE3F2FD, // Light blue/white coat
            skinColor: 0xFFDBAC,
            pantsColor: 0xE3F2FD,
            hairColor: 0x3E2723,
            isDoctor: true
        });
        doctor.position.set(1, 0, 0);
        doctor.rotation.y = -0.5;
        interior.add(doctor);
        
        this.animatedObjects.push({
            type: 'idle',
            mesh: doctor,
            baseRotation: -0.5,
            offset: Math.random() * Math.PI * 2
        });
        
        // Animated Nurse
        const nurse = this.createPerson({
            shirtColor: 0xF8BBD9, // Pink
            skinColor: 0xE0AC69,
            pantsColor: 0xF8BBD9,
            hairColor: 0x1A1A1A,
            isNurse: true
        });
        nurse.position.set(-4, 0, 1);
        nurse.rotation.y = 0.3;
        interior.add(nurse);
        
        this.animatedObjects.push({
            type: 'working',
            mesh: nurse,
            baseRotation: 0.3,
            offset: Math.random() * Math.PI * 2
        });
        
        // Patient in bed (lying down - simplified)
        const patient = new THREE.Group();
        const patientBody = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.25, 1.2, 8),
            new THREE.MeshLambertMaterial({ color: 0x81D4FA })
        );
        patientBody.rotation.z = Math.PI / 2;
        patient.add(patientBody);
        
        const patientHead = new THREE.Mesh(
            new THREE.SphereGeometry(0.2, 10, 8),
            new THREE.MeshLambertMaterial({ color: 0xFFDBAC })
        );
        patientHead.position.set(0.7, 0, 0);
        patient.add(patientHead);
        
        patient.position.set(-3, 0.75, -2);
        interior.add(patient);
        
        // Position at hospital location (65, -45)
        interior.position.set(65, 0.1, -45);
        GameScene.scene.add(interior);
        
        this.scenes.hospital = {
            group: interior,
            camera: {
                inside: { 
                    // Camera INSIDE hospital room at (65, -45)
                    position: { x: 65, y: 3, z: -40 }, 
                    lookAt: { x: 65, y: 1.5, z: -50 } 
                }
            }
        };
    },
    
    // ==================== MARKET INTERIOR ====================
    createMarketInterior() {
        const interior = new THREE.Group();
        interior.name = 'market-interior';
        interior.visible = false;
        
        // Room dimensions
        const roomWidth = 18;
        const roomHeight = 6;
        const roomDepth = 10;
        
        // Ceiling/roof
        const ceiling = new THREE.Mesh(
            new THREE.PlaneGeometry(roomWidth + 2, roomDepth + 2),
            new THREE.MeshLambertMaterial({ color: 0xD7CCC8, side: THREE.DoubleSide })
        );
        ceiling.rotation.x = Math.PI / 2;
        ceiling.position.y = roomHeight;
        interior.add(ceiling);
        
        // Stone/concrete floor with pattern
        for (let x = 0; x < 9; x++) {
            for (let z = 0; z < 5; z++) {
                const tile = new THREE.Mesh(
                    new THREE.BoxGeometry(2, 0.1, 2),
                    new THREE.MeshLambertMaterial({ 
                        color: (x + z) % 2 === 0 ? 0xBDBDBD : 0xE0E0E0 
                    })
                );
                tile.position.set(-8 + x * 2, 0.05, -4 + z * 2);
                interior.add(tile);
            }
        }
        
        // Enclosed walls
        const wallMat = new THREE.MeshLambertMaterial({ color: 0xFFE0B2 });
        
        // Back wall
        const backWall = new THREE.Mesh(
            new THREE.BoxGeometry(roomWidth, roomHeight, 0.5),
            wallMat
        );
        backWall.position.set(0, roomHeight / 2, -roomDepth / 2);
        interior.add(backWall);
        
        // Side walls
        const leftWall = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, roomHeight, roomDepth),
            wallMat
        );
        leftWall.position.set(-roomWidth / 2, roomHeight / 2, 0);
        interior.add(leftWall);
        
        const rightWall = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, roomHeight, roomDepth),
            wallMat
        );
        rightWall.position.set(roomWidth / 2, roomHeight / 2, 0);
        interior.add(rightWall);
        
        // Market stalls with detailed products
        const stallData = [
            { x: -6, color: 0xE53935, label: 'Fruits', products: 'fruits' },
            { x: -2, color: 0x43A047, label: 'Vegetables', products: 'vegetables' },
            { x: 2, color: 0x1E88E5, label: 'Clothes', products: 'clothes' },
            { x: 6, color: 0xFDD835, label: 'Groceries', products: 'groceries' }
        ];
        
        stallData.forEach(stall => {
            // Wooden counter with texture
            const counterGroup = new THREE.Group();
            
            // Counter top
            const counterTop = new THREE.Mesh(
                new THREE.BoxGeometry(3.2, 0.12, 1.3),
                new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
            );
            counterTop.position.y = 0.9;
            counterGroup.add(counterTop);
            
            // Counter front
            const counterFront = new THREE.Mesh(
                new THREE.BoxGeometry(3.2, 0.85, 0.1),
                new THREE.MeshLambertMaterial({ color: 0x5D4037 })
            );
            counterFront.position.set(0, 0.45, 0.6);
            counterGroup.add(counterFront);
            
            // Counter sides
            const counterSide = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, 0.85, 1.2),
                new THREE.MeshLambertMaterial({ color: 0x5D4037 })
            );
            counterSide.position.set(-1.55, 0.45, 0);
            counterGroup.add(counterSide);
            
            const counterSide2 = counterSide.clone();
            counterSide2.position.x = 1.55;
            counterGroup.add(counterSide2);
            
            counterGroup.position.set(stall.x, 0, -3);
            interior.add(counterGroup);
            
            // Colorful awning with stripes
            const awningGroup = new THREE.Group();
            for (let i = 0; i < 4; i++) {
                const stripe = new THREE.Mesh(
                    new THREE.BoxGeometry(0.8, 0.08, 1.8),
                    new THREE.MeshLambertMaterial({ 
                        color: i % 2 === 0 ? stall.color : 0xFFFFFF 
                    })
                );
                stripe.position.set(-1.2 + i * 0.8, 0, 0);
                awningGroup.add(stripe);
            }
            awningGroup.position.set(stall.x, 2.8, -2.5);
            awningGroup.rotation.x = 0.15;
            interior.add(awningGroup);
            
            // Products based on stall type
            if (stall.products === 'fruits') {
                // Apples, oranges, bananas
                const fruits = [
                    { color: 0xF44336, shape: 'sphere' },
                    { color: 0xFF9800, shape: 'sphere' },
                    { color: 0xFFEB3B, shape: 'banana' },
                    { color: 0x8BC34A, shape: 'sphere' },
                    { color: 0x9C27B0, shape: 'sphere' }
                ];
                fruits.forEach((fruit, i) => {
                    const f = new THREE.Mesh(
                        new THREE.SphereGeometry(0.12, 8, 6),
                        new THREE.MeshLambertMaterial({ color: fruit.color })
                    );
                    f.position.set(stall.x - 1 + i * 0.5, 1.1, -3 + (Math.random() - 0.5) * 0.6);
                    interior.add(f);
                });
                
                // Basket
                const basket = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.4, 0.3, 0.3, 12),
                    new THREE.MeshLambertMaterial({ color: 0xA1887F })
                );
                basket.position.set(stall.x, 1.05, -3);
                interior.add(basket);
            } else if (stall.products === 'vegetables') {
                // Tomatoes, carrots, potatoes
                const vegColors = [0xF44336, 0xFF5722, 0xFFE082, 0x8BC34A, 0x4CAF50];
                vegColors.forEach((color, i) => {
                    const veg = new THREE.Mesh(
                        new THREE.SphereGeometry(0.1 + Math.random() * 0.05, 8, 6),
                        new THREE.MeshLambertMaterial({ color })
                    );
                    veg.position.set(stall.x - 0.8 + i * 0.4, 1.08, -3);
                    interior.add(veg);
                });
                
                // Leafy greens
                const leafy = new THREE.Mesh(
                    new THREE.SphereGeometry(0.25, 8, 6),
                    new THREE.MeshLambertMaterial({ color: 0x66BB6A })
                );
                leafy.scale.y = 0.6;
                leafy.position.set(stall.x + 0.8, 1.1, -3);
                interior.add(leafy);
            } else if (stall.products === 'clothes') {
                // Hanging clothes
                const clothColors = [0xE91E63, 0x9C27B0, 0x2196F3, 0x4CAF50];
                clothColors.forEach((color, i) => {
                    const cloth = new THREE.Mesh(
                        new THREE.BoxGeometry(0.5, 0.8, 0.05),
                        new THREE.MeshLambertMaterial({ color })
                    );
                    cloth.position.set(stall.x - 0.9 + i * 0.6, 2, -3.2);
                    interior.add(cloth);
                });
                
                // Folded clothes on counter
                for (let i = 0; i < 3; i++) {
                    const folded = new THREE.Mesh(
                        new THREE.BoxGeometry(0.4, 0.15, 0.3),
                        new THREE.MeshLambertMaterial({ 
                            color: [0xFF9800, 0x00BCD4, 0xFFEB3B][i]
                        })
                    );
                    folded.position.set(stall.x - 0.5 + i * 0.5, 1.05, -2.8);
                    interior.add(folded);
                }
            } else {
                // Grocery items - jars, boxes
                for (let i = 0; i < 4; i++) {
                    const jar = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.1, 0.1, 0.25, 8),
                        new THREE.MeshLambertMaterial({ 
                            color: [0xA1887F, 0xFFCC80, 0xFFF9C4, 0xC8E6C9][i]
                        })
                    );
                    jar.position.set(stall.x - 0.6 + i * 0.4, 1.1, -3);
                    interior.add(jar);
                }
                
                // Rice/grain bags
                const bag = new THREE.Mesh(
                    new THREE.BoxGeometry(0.5, 0.4, 0.3),
                    new THREE.MeshLambertMaterial({ color: 0xFFE0B2 })
                );
                bag.position.set(stall.x + 0.8, 0.45, -3);
                interior.add(bag);
            }
        });
        
        // Animated Shopkeeper behind counter
        const shopkeeper = this.createPerson({
            shirtColor: 0xFFE0B2, // Cream apron
            skinColor: 0xC68642,
            pantsColor: 0x5D4037,
            hairColor: 0x1A1A1A,
            hasApron: true
        });
        shopkeeper.position.set(-2, 0, -2);
        shopkeeper.rotation.y = Math.PI;
        interior.add(shopkeeper);
        
        this.animatedObjects.push({
            type: 'idle',
            mesh: shopkeeper,
            baseRotation: Math.PI,
            offset: Math.random() * Math.PI * 2
        });
        
        // Another shopkeeper
        const shopkeeper2 = this.createPerson({
            shirtColor: 0xFF9800,
            skinColor: 0xE0AC69,
            pantsColor: 0x5D4037,
            hairColor: 0x3E2723
        });
        shopkeeper2.position.set(4, 0, -2);
        shopkeeper2.rotation.y = Math.PI;
        interior.add(shopkeeper2);
        
        // Animated Customers
        const customer1 = this.createPerson({
            shirtColor: 0x9C27B0,
            skinColor: 0xFFDBAC,
            pantsColor: 0x1A237E,
            hairColor: 0x1A1A1A
        });
        customer1.position.set(-4, 0, 1);
        customer1.rotation.y = -2.5;
        interior.add(customer1);
        
        this.animatedObjects.push({
            type: 'idle',
            mesh: customer1,
            baseRotation: -2.5,
            offset: Math.random() * Math.PI * 2
        });
        
        const customer2 = this.createPerson({
            shirtColor: 0x4CAF50,
            skinColor: 0xE0AC69,
            pantsColor: 0x424242,
            hairColor: 0x3E2723
        });
        customer2.position.set(2, 0, 0);
        customer2.rotation.y = -0.5;
        interior.add(customer2);
        
        // Shopping bags
        const bagColors = [0x795548, 0xFF9800, 0x4CAF50];
        bagColors.forEach((color, i) => {
            const bag = new THREE.Mesh(
                new THREE.BoxGeometry(0.25, 0.35, 0.12),
                new THREE.MeshLambertMaterial({ color })
            );
            bag.position.set(-4 + i * 3, 0.3, 1.2);
            interior.add(bag);
        });
        
        // === ADDITIONAL STALLS: Spices & Sweets ===
        // Spice stall (back wall - left)
        const spiceShelf = new THREE.Group();
        const shelfBack = new THREE.Mesh(
            new THREE.BoxGeometry(3, 2.5, 0.2),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        shelfBack.position.set(0, 1.5, 0);
        spiceShelf.add(shelfBack);
        
        // Shelf boards
        for (let i = 0; i < 4; i++) {
            const shelf = new THREE.Mesh(
                new THREE.BoxGeometry(2.8, 0.08, 0.4),
                new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
            );
            shelf.position.set(0, 0.5 + i * 0.6, 0.2);
            spiceShelf.add(shelf);
            
            // Spice containers
            const spiceColors = [0xFF5722, 0xFFEB3B, 0x8BC34A, 0xE91E63, 0xFFC107];
            for (let j = 0; j < 4; j++) {
                const container = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.12, 0.12, 0.25, 8),
                    new THREE.MeshLambertMaterial({ color: spiceColors[(i + j) % 5] })
                );
                container.position.set(-0.9 + j * 0.6, 0.65 + i * 0.6, 0.2);
                spiceShelf.add(container);
            }
        }
        spiceShelf.position.set(-7, 0, -4.5);
        interior.add(spiceShelf);
        
        // Sweet stall (back wall - right)
        const sweetDisplay = new THREE.Group();
        // Glass display case
        const glassCase = new THREE.Mesh(
            new THREE.BoxGeometry(2.5, 1, 1),
            new THREE.MeshLambertMaterial({ color: 0xE0E0E0, transparent: true, opacity: 0.3 })
        );
        glassCase.position.y = 1;
        sweetDisplay.add(glassCase);
        
        // Counter base
        const sweetCounter = new THREE.Mesh(
            new THREE.BoxGeometry(2.5, 0.5, 1.2),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        sweetCounter.position.y = 0.25;
        sweetDisplay.add(sweetCounter);
        
        // Sweets inside
        const sweetTypes = [
            { color: 0xFF9800, y: 0.6 },
            { color: 0xFFF9C4, y: 0.8 },
            { color: 0x8BC34A, y: 1 },
            { color: 0xE91E63, y: 1.2 }
        ];
        sweetTypes.forEach(sweet => {
            for (let i = 0; i < 4; i++) {
                const piece = new THREE.Mesh(
                    new THREE.SphereGeometry(0.08, 8, 6),
                    new THREE.MeshLambertMaterial({ color: sweet.color })
                );
                piece.position.set(-0.6 + i * 0.4, sweet.y, -0.2);
                sweetDisplay.add(piece);
            }
        });
        sweetDisplay.position.set(7, 0, -4.5);
        interior.add(sweetDisplay);
        
        // === WEIGHING SCALE at fruit stall ===
        const scale = new THREE.Group();
        const scaleBase = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.15, 0.3),
            new THREE.MeshLambertMaterial({ color: 0x424242 })
        );
        scaleBase.position.y = 0.08;
        scale.add(scaleBase);
        
        const scalePan = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.18, 0.05, 12),
            new THREE.MeshLambertMaterial({ color: 0xBDBDBD })
        );
        scalePan.position.set(0, 0.2, 0);
        scale.add(scalePan);
        
        scale.position.set(-5.5, 1, -3);
        interior.add(scale);
        
        // === CASH REGISTER at grocery stall ===
        const register = new THREE.Group();
        const registerBody = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.3, 0.35),
            new THREE.MeshLambertMaterial({ color: 0x37474F })
        );
        registerBody.position.y = 0.15;
        register.add(registerBody);
        
        const drawer = new THREE.Mesh(
            new THREE.BoxGeometry(0.38, 0.08, 0.15),
            new THREE.MeshLambertMaterial({ color: 0x263238 })
        );
        drawer.position.set(0, 0.05, 0.22);
        register.add(drawer);
        
        const displayPanel = new THREE.Mesh(
            new THREE.BoxGeometry(0.3, 0.15, 0.02),
            new THREE.MeshBasicMaterial({ color: 0x1B5E20 })
        );
        displayPanel.position.set(0, 0.35, 0);
        displayPanel.rotation.x = -0.3;
        register.add(displayPanel);
        
        register.position.set(6.5, 1, -3);
        interior.add(register);
        
        // === HANGING ITEMS above clothes stall ===
        const hangingColors = [0xF44336, 0x2196F3, 0x4CAF50, 0xFF9800, 0x9C27B0, 0x00BCD4];
        for (let i = 0; i < 6; i++) {
            const hanger = new THREE.Group();
            const hook = new THREE.Mesh(
                new THREE.CylinderGeometry(0.01, 0.01, 0.3, 6),
                new THREE.MeshLambertMaterial({ color: 0x616161 })
            );
            hook.position.y = 0.15;
            hanger.add(hook);
            
            const garment = new THREE.Mesh(
                new THREE.BoxGeometry(0.3, 0.6, 0.05),
                new THREE.MeshLambertMaterial({ color: hangingColors[i] })
            );
            garment.position.y = -0.2;
            hanger.add(garment);
            
            hanger.position.set(1.5 + (i % 3) * 0.5, 4.5, -3.5 - Math.floor(i / 3) * 0.5);
            interior.add(hanger);
        }
        
        // === PRICE BOARDS ===
        const boards = [
            { x: -6, text: 'फल' }, // Fruits
            { x: -2, text: 'सब्जी' }, // Vegetables
            { x: 2, text: 'कपड़े' }, // Clothes
            { x: 6, text: 'किराना' } // Groceries
        ];
        boards.forEach(board => {
            const signBoard = new THREE.Mesh(
                new THREE.BoxGeometry(1.2, 0.5, 0.05),
                new THREE.MeshLambertMaterial({ color: 0xFFF9C4 })
            );
            signBoard.position.set(board.x, 3.5, -4.2);
            interior.add(signBoard);
            
            const signFrame = new THREE.Mesh(
                new THREE.BoxGeometry(1.3, 0.6, 0.03),
                new THREE.MeshLambertMaterial({ color: 0x5D4037 })
            );
            signFrame.position.set(board.x, 3.5, -4.23);
            interior.add(signFrame);
        });
        
        // === BASKETS on floor ===
        const basketPositions = [
            { x: -7, z: -2 }, { x: -5, z: -1.5 }, { x: 7.5, z: -2 }
        ];
        basketPositions.forEach(pos => {
            const basket = new THREE.Mesh(
                new THREE.CylinderGeometry(0.35, 0.25, 0.4, 12, 1, true),
                new THREE.MeshLambertMaterial({ color: 0xA1887F, side: THREE.DoubleSide })
            );
            basket.position.set(pos.x, 0.2, pos.z);
            interior.add(basket);
            
            // Items in basket
            for (let i = 0; i < 5; i++) {
                const item = new THREE.Mesh(
                    new THREE.SphereGeometry(0.1, 8, 6),
                    new THREE.MeshLambertMaterial({ 
                        color: [0xFF9800, 0x8BC34A, 0xF44336, 0xFFEB3B, 0x4CAF50][i]
                    })
                );
                item.position.set(pos.x + (Math.random() - 0.5) * 0.3, 0.35, pos.z + (Math.random() - 0.5) * 0.3);
                interior.add(item);
            }
        });
        
        // === JUTE SACKS ===
        const sackPositions = [{ x: 5, z: 0.5 }, { x: 5.5, z: 0.5 }, { x: -7.5, z: 1 }];
        sackPositions.forEach((pos, i) => {
            const sack = new THREE.Mesh(
                new THREE.CylinderGeometry(0.3, 0.35, 0.7, 10),
                new THREE.MeshLambertMaterial({ color: [0xBCAAA4, 0xD7CCC8, 0xA1887F][i] })
            );
            sack.position.set(pos.x, 0.35, pos.z);
            interior.add(sack);
        });
        
        // === CEILING FANS ===
        for (let i = 0; i < 2; i++) {
            const fan = new THREE.Group();
            const fanBase = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.08, 0.3, 12),
                new THREE.MeshLambertMaterial({ color: 0x37474F })
            );
            fanBase.position.y = 0;
            fan.add(fanBase);
            
            // Blades
            for (let j = 0; j < 3; j++) {
                const blade = new THREE.Mesh(
                    new THREE.BoxGeometry(0.8, 0.03, 0.15),
                    new THREE.MeshLambertMaterial({ color: 0x455A64 })
                );
                blade.rotation.y = (j * Math.PI * 2) / 3;
                blade.position.set(0.4 * Math.cos(j * Math.PI * 2 / 3), -0.2, 0.4 * Math.sin(j * Math.PI * 2 / 3));
                fan.add(blade);
            }
            
            fan.position.set(-4 + i * 8, 5.7, -1);
            interior.add(fan);
        }
        
        // Ceiling lights
        for (let i = 0; i < 4; i++) {
            const lightBulb = new THREE.Mesh(
                new THREE.SphereGeometry(0.12, 10, 8),
                new THREE.MeshBasicMaterial({ color: 0xFFF9C4 })
            );
            lightBulb.position.set(-6 + i * 4, 5.5, -3.5);
            interior.add(lightBulb);
            
            // Light fixture
            const fixture = new THREE.Mesh(
                new THREE.ConeGeometry(0.2, 0.15, 12),
                new THREE.MeshLambertMaterial({ color: 0x424242 })
            );
            fixture.rotation.x = Math.PI;
            fixture.position.set(-6 + i * 4, 5.65, -3.5);
            interior.add(fixture);
        }
        
        // Position at market location (0, -30)
        interior.position.set(0, 0.1, -30);
        GameScene.scene.add(interior);
        
        this.scenes.market = {
            group: interior,
            camera: {
                inside: { 
                    // Camera INSIDE market at (0, -30)
                    position: { x: 0, y: 3, z: -25 }, 
                    lookAt: { x: 0, y: 1.5, z: -35 } 
                }
            }
        };
    },
    
    // ==================== ACTIVITY SCENES ====================
    createActivityScenes() {
        this.createCricketScene();
        this.createTreePlantingScene();
        this.createFestivalScene();
        this.createUrukaScene();      // Bhela Ghar hut for Magh Bihu
        this.createPattalScene();     // Leaf plate food sharing
        this.createKhetalaScene();    // Sikkim farming demonstration
    },
    
    // Cricket scene with animated players
    createCricketScene() {
        const scene = new THREE.Group();
        scene.name = 'cricket-scene';
        scene.visible = true; // Always visible - cricket ground is part of the village
        
        // Cricket field with grass pattern
        const field = new THREE.Mesh(
            new THREE.CircleGeometry(25, 48),
            new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
        );
        field.rotation.x = -Math.PI / 2;
        field.position.y = 0.01;
        scene.add(field);
        
        // Outfield grass variation
        for (let i = 0; i < 8; i++) {
            const ring = new THREE.Mesh(
                new THREE.RingGeometry(3 + i * 3, 5 + i * 3, 32),
                new THREE.MeshLambertMaterial({ 
                    color: i % 2 === 0 ? 0x66BB6A : 0x4CAF50 
                })
            );
            ring.rotation.x = -Math.PI / 2;
            ring.position.y = 0.015;
            scene.add(ring);
        }
        
        // Pitch (22 yards)
        const pitch = new THREE.Mesh(
            new THREE.PlaneGeometry(3, 20),
            new THREE.MeshLambertMaterial({ color: 0xD7CCC8 })
        );
        pitch.rotation.x = -Math.PI / 2;
        pitch.position.y = 0.02;
        scene.add(pitch);
        
        // Crease lines - softer off-white
        const creaseMat = new THREE.MeshBasicMaterial({ color: 0xE8E4E0 });
        [-9, 9].forEach(zPos => {
            const crease = new THREE.Mesh(
                new THREE.PlaneGeometry(2.5, 0.1),
                creaseMat
            );
            crease.rotation.x = -Math.PI / 2;
            crease.position.set(0, 0.025, zPos);
            scene.add(crease);
        });
        
        // Wickets at both ends
        [-9, 9].forEach(zPos => {
            for (let i = 0; i < 3; i++) {
                const stump = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.02, 0.02, 0.7, 8),
                    new THREE.MeshLambertMaterial({ color: 0xFFFFFF })
                );
                stump.position.set(-0.1 + i * 0.1, 0.35, zPos);
                scene.add(stump);
            }
            
            // Bails
            for (let i = 0; i < 2; i++) {
                const bail = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.01, 0.01, 0.12, 6),
                    new THREE.MeshLambertMaterial({ color: 0xFFFFFF })
                );
                bail.rotation.z = Math.PI / 2;
                bail.position.set(-0.05 + i * 0.1, 0.72, zPos);
                scene.add(bail);
            }
        });
        
        // Batsman with bat (animated)
        const batsman = this.createPerson({
            shirtColor: 0xF5F0EB,
            skinColor: 0xE0AC69,
            pantsColor: 0xF5F0EB,
            hairColor: 0x1A1A1A
        });
        batsman.position.set(0.5, 0, -8);
        batsman.rotation.y = -Math.PI / 2;
        scene.add(batsman);
        
        // Register with People module for proper animation
        this.registerPersonAnimation(batsman, 'idle', {
            baseRotation: -Math.PI / 2,
            offset: 0
        });
        
        // Cricket bat
        const batGroup = new THREE.Group();
        const batHandle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.025, 0.03, 0.35, 8),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        batHandle.position.y = 0.6;
        batGroup.add(batHandle);
        
        const batBlade = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.5, 0.03),
            new THREE.MeshLambertMaterial({ color: 0xD7CCC8 })
        );
        batBlade.position.y = 0.2;
        batGroup.add(batBlade);
        
        batGroup.position.set(0.8, 0, -8);
        batGroup.rotation.z = -0.3;
        scene.add(batGroup);
        
        // Bowler (animated bowling action)
        const bowler = this.createPerson({
            shirtColor: 0x1E88E5,
            skinColor: 0xFFDBAC,
            pantsColor: 0xF5F0EB,
            hairColor: 0x3E2723
        });
        bowler.position.set(0, 0, 8);
        bowler.rotation.y = Math.PI;
        scene.add(bowler);
        
        this.registerPersonAnimation(bowler, 'idle', {
            baseRotation: Math.PI,
            offset: Math.PI
        });
        
        // Wicket keeper
        const keeper = this.createPerson({
            shirtColor: 0xF5F0EB,
            skinColor: 0xC68642,
            pantsColor: 0xF5F0EB,
            hairColor: 0x1A1A1A
        });
        keeper.position.set(0, 0, -10.5);
        keeper.rotation.y = Math.PI;
        scene.add(keeper);
        
        // Fielders positioned strategically
        const fielderPositions = [
            { x: -12, z: -5, rot: 0.5 },
            { x: 12, z: -5, rot: -0.5 },
            { x: -8, z: 10, rot: -2.5 },
            { x: 10, z: 10, rot: 2.5 },
            { x: 0, z: 18, rot: Math.PI },
            { x: -18, z: 0, rot: 0 },
            { x: 18, z: 0, rot: Math.PI }
        ];
        
        fielderPositions.forEach((pos, i) => {
            const fielder = this.createPerson({
                shirtColor: 0x1E88E5,
                skinColor: [0xFFDBAC, 0xE0AC69, 0xC68642][i % 3],
                pantsColor: 0xF5F0EB,
                hairColor: 0x1A1A1A
            });
            fielder.position.set(pos.x, 0, pos.z);
            fielder.rotation.y = pos.rot;
            scene.add(fielder);
            
            this.registerPersonAnimation(fielder, 'breathing', {
                baseScale: 1,
                offset: Math.random() * Math.PI * 2
            });
        });
        
        // Animated cricket ball with physics support
        const ballMat = typeof Effects !== 'undefined' 
            ? Effects.createEnhancedMaterial(0xD32F2F, { rimColor: 0xFF6659, rimStrength: 0.4 })
            : new THREE.MeshLambertMaterial({ color: 0xD32F2F });
        
        const ball = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 16, 12),
            ballMat
        );
        ball.position.set(0, 1, 0);
        ball.castShadow = true;
        ball.name = 'cricket-ball';
        scene.add(ball);
        
        // Add physics to cricket ball if available
        if (typeof Physics !== 'undefined' && Physics.isReady()) {
            // Ball world position for physics
            const worldPos = new THREE.Vector3(0, 1, 0).add(scene.position);
            ball.position.copy(worldPos);
            Physics.addBody(ball, {
                type: 'dynamic',
                restitution: 0.7,
                friction: 0.4,
                colliderType: 'sphere'
            });
            // Store reference for physics-based animation
            this.physicsBall = ball;
        }
        
        this.animatedObjects.push({
            type: 'ball',
            mesh: ball,
            baseY: 1,
            baseZ: 0,
            hasPhysics: typeof Physics !== 'undefined' && Physics.isReady()
        });
        
        // Ball seam (child of ball for physics sync)
        const seam = new THREE.Mesh(
            new THREE.TorusGeometry(0.08, 0.008, 8, 16),
            new THREE.MeshLambertMaterial({ color: 0xFFFFFF })
        );
        ball.add(seam); // Attach to ball so it moves with physics
        
        // Boundary rope
        const boundary = new THREE.Mesh(
            new THREE.TorusGeometry(24, 0.1, 8, 64),
            new THREE.MeshLambertMaterial({ color: 0xFFFFFF })
        );
        boundary.rotation.x = Math.PI / 2;
        boundary.position.y = 0.05;
        scene.add(boundary);
        
        // Spectators around boundary (proper characters)
        const spectatorColors = [0xF44336, 0x2196F3, 0xFFEB3B, 0x4CAF50, 0xFF9800, 0x9C27B0, 0x00BCD4];
        const skinColors = [0xFFDBAC, 0xE0AC69, 0xC68642];
        
        for (let i = 0; i < 16; i++) {
            const angle = (i / 16) * Math.PI * 2;
            const spectator = this.createPerson({
                shirtColor: spectatorColors[i % spectatorColors.length],
                skinColor: skinColors[i % skinColors.length],
                pantsColor: 0x424242,
                hairColor: 0x1A1A1A,
                isFemale: i % 3 === 0,
                height: 1.6 + Math.random() * 0.3
            });
            spectator.position.set(
                Math.cos(angle) * 27,
                0,
                Math.sin(angle) * 27
            );
            spectator.rotation.y = angle + Math.PI; // Face the field
            scene.add(spectator);
            
            // Animate spectators
            this.registerPersonAnimation(spectator, i % 4 === 0 ? 'waving' : 'breathing', {
                baseScale: 1,
                offset: i * 0.5,
                arm: spectator.userData?.arms?.[1]
            });
        }
        
        // Position in NORTHWEST - inside the park area (away from houses)
        scene.position.set(-50, 0, 45);
        GameScene.scene.add(scene);
        
        this.scenes.cricket = {
            group: scene,
            camera: {
                view1: { 
                    position: { x: -50, y: 8, z: 70 }, 
                    lookAt: { x: -50, y: 1, z: 45 } 
                }
            }
        };
    },
    
    // Tree planting scene
    createTreePlantingScene() {
        const scene = new THREE.Group();
        scene.name = 'tree-planting-scene';
        scene.visible = false;
        
        // Ground
        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(30, 25),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = 0.01;
        scene.add(ground);
        
        // Grass patches
        for (let i = 0; i < 8; i++) {
            const grass = new THREE.Mesh(
                new THREE.CircleGeometry(2 + Math.random() * 2, 8),
                new THREE.MeshLambertMaterial({ color: 0x7CB342 })
            );
            grass.rotation.x = -Math.PI / 2;
            grass.position.set(
                (Math.random() - 0.5) * 25,
                0.02,
                (Math.random() - 0.5) * 20
            );
            scene.add(grass);
        }
        
        // Saplings being planted
        for (let i = 0; i < 5; i++) {
            const sapling = new THREE.Group();
            
            // Small trunk
            const trunk = new THREE.Mesh(
                new THREE.CylinderGeometry(0.05, 0.08, 0.6, 6),
                new THREE.MeshLambertMaterial({ color: 0x5D4037 })
            );
            trunk.position.y = 0.3;
            sapling.add(trunk);
            
            // Small canopy
            const leaves = new THREE.Mesh(
                new THREE.SphereGeometry(0.3, 8, 6),
                new THREE.MeshLambertMaterial({ color: 0x66BB6A })
            );
            leaves.position.y = 0.7;
            sapling.add(leaves);
            
            // Soil mound
            const soil = new THREE.Mesh(
                new THREE.CylinderGeometry(0.4, 0.5, 0.15, 8),
                new THREE.MeshLambertMaterial({ color: 0x5D4037 })
            );
            soil.position.y = 0.08;
            sapling.add(soil);
            
            sapling.position.set(-8 + i * 4, 0, -5);
            scene.add(sapling);
        }
        
        // People planting
        const planter1 = this.createPerson({ shirtColor: 0x4CAF50, skinColor: 0xE0AC69, pantsColor: 0x33691E });
        planter1.position.set(-6, 0, -3);
        scene.add(planter1);
        this.registerPersonAnimation(planter1, 'planting', { baseY: 0, baseRotation: 0, phase: 0 });
        
        const planter2 = this.createPerson({ shirtColor: 0x8BC34A, skinColor: 0xC68642, pantsColor: 0x388E3C, isFemale: true });
        planter2.position.set(2, 0, -3);
        scene.add(planter2);
        this.registerPersonAnimation(planter2, 'watering', { baseY: 0, baseRotation: 0.5, phase: 1.2 });
        
        // Watering can
        const can = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.2, 0.4, 8),
            new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
        );
        can.position.set(-4, 0.3, -2);
        scene.add(can);
        
        // Van Mahotsav Banner
        const banner = new THREE.Mesh(
            new THREE.PlaneGeometry(10, 2),
            new THREE.MeshLambertMaterial({ color: 0x2E7D32, side: THREE.DoubleSide })
        );
        banner.position.set(0, 4, -10);
        scene.add(banner);
        
        // More planters for visibility
        const planter3 = this.createPerson({ shirtColor: 0x66BB6A, skinColor: 0xE0AC69, pantsColor: 0x2E7D32 });
        planter3.position.set(-2, 0, 2);
        scene.add(planter3);
        this.registerPersonAnimation(planter3, 'planting', { baseY: 0, baseRotation: -0.3, phase: 2.5 });
        
        const planter4 = this.createPerson({ shirtColor: 0x81C784, skinColor: 0xFFDBAC, pantsColor: 0x388E3C, isFemale: true });
        planter4.position.set(6, 0, 2);
        scene.add(planter4);
        this.registerPersonAnimation(planter4, 'watering', { baseY: 0, baseRotation: 0.3, phase: 3.8 });
        
        // Child helping
        const childHelper = this.createPerson({ shirtColor: 0xAED581, skinColor: 0xC68642, pantsColor: 0x558B2F });
        childHelper.scale.set(0.7, 0.7, 0.7); // Smaller = child
        childHelper.position.set(10, 0, 0);
        scene.add(childHelper);
        this.registerPersonAnimation(childHelper, 'celebrating', { baseY: 0, baseRotation: 0, phase: 1.5 });
        
        // More watering cans
        const can2 = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.2, 0.4, 8),
            new THREE.MeshLambertMaterial({ color: 0x43A047 })
        );
        can2.position.set(4, 0.3, 0);
        scene.add(can2);
        
        // Pile of saplings waiting to be planted
        for (let i = 0; i < 4; i++) {
            const waitingSapling = new THREE.Group();
            const wTrunk = new THREE.Mesh(
                new THREE.CylinderGeometry(0.04, 0.06, 0.4, 6),
                new THREE.MeshLambertMaterial({ color: 0x5D4037 })
            );
            wTrunk.position.y = 0.2;
            waitingSapling.add(wTrunk);
            const wLeaves = new THREE.Mesh(
                new THREE.SphereGeometry(0.2, 6, 6),
                new THREE.MeshLambertMaterial({ color: 0x66BB6A })
            );
            wLeaves.position.y = 0.45;
            waitingSapling.add(wLeaves);
            waitingSapling.position.set(-12, 0.1, -2 + i * 1.2);
            scene.add(waitingSapling);
        }
        
        // Position near park area - Van Mahotsav tree planting
        scene.position.set(-70, 0, 55);
        GameScene.scene.add(scene);
        
        this.scenes.treePlanting = {
            group: scene,
            camera: {
                view1: { 
                    // Tree planting at (-70, 55) - closer camera for better visibility
                    position: { x: -62, y: 4, z: 60 }, 
                    lookAt: { x: -70, y: 0.5, z: 53 } 
                }
            }
        };
    },
    
    // Festival scene
    createFestivalScene() {
        const scene = new THREE.Group();
        scene.name = 'festival-scene';
        scene.visible = false;
        
        // Ground
        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(30, 25),
            new THREE.MeshLambertMaterial({ color: 0xBCAAA4 })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = 0.01;
        scene.add(ground);
        
        // Rangoli (decorative pattern)
        const rangoli = new THREE.Mesh(
            new THREE.RingGeometry(1, 3, 8),
            new THREE.MeshLambertMaterial({ color: 0xE91E63 })
        );
        rangoli.rotation.x = -Math.PI / 2;
        rangoli.position.set(0, 0.02, 0);
        scene.add(rangoli);
        
        const rangoliInner = new THREE.Mesh(
            new THREE.CircleGeometry(1, 8),
            new THREE.MeshLambertMaterial({ color: 0xFFEB3B })
        );
        rangoliInner.rotation.x = -Math.PI / 2;
        rangoliInner.position.set(0, 0.025, 0);
        scene.add(rangoliInner);
        
        // String lights
        for (let i = 0; i < 10; i++) {
            const light = new THREE.Mesh(
                new THREE.SphereGeometry(0.15, 8, 6),
                new THREE.MeshBasicMaterial({ 
                    color: [0xF44336, 0xFFEB3B, 0x4CAF50, 0x2196F3, 0xFF9800][i % 5]
                })
            );
            light.position.set(-12 + i * 2.5, 4, -8);
            scene.add(light);
        }
        
        // Diyas (lamps)
        for (let i = 0; i < 8; i++) {
            const diya = new THREE.Group();
            
            const base = new THREE.Mesh(
                new THREE.CylinderGeometry(0.15, 0.1, 0.1, 8),
                new THREE.MeshLambertMaterial({ color: 0xD84315 })
            );
            diya.add(base);
            
            const flame = new THREE.Mesh(
                new THREE.ConeGeometry(0.05, 0.15, 6),
                new THREE.MeshBasicMaterial({ color: 0xFFEB3B })
            );
            flame.position.y = 0.12;
            diya.add(flame);
            
            const angle = (i / 8) * Math.PI * 2;
            diya.position.set(Math.cos(angle) * 5, 0.05, Math.sin(angle) * 5);
            scene.add(diya);
        }
        
        // People celebrating
        const celebrant1 = this.createPerson({ shirtColor: 0xE91E63, skinColor: 0xE0AC69, pantsColor: 0xAD1457, isFemale: true });
        celebrant1.position.set(-3, 0, 3);
        scene.add(celebrant1);
        this.registerPersonAnimation(celebrant1, 'dancing', { baseY: 0, baseRotation: 0, phase: 0 });
        
        const celebrant2 = this.createPerson({ shirtColor: 0x9C27B0, skinColor: 0xFFDBAC, pantsColor: 0x6A1B9A });
        celebrant2.position.set(3, 0, 3);
        scene.add(celebrant2);
        this.registerPersonAnimation(celebrant2, 'dancing', { baseY: 0, baseRotation: 0.5, phase: 1.2 });
        
        const celebrant3 = this.createPerson({ shirtColor: 0xFF9800, skinColor: 0xC68642, pantsColor: 0xE65100 });
        celebrant3.position.set(0, 0, 5);
        scene.add(celebrant3);
        this.registerPersonAnimation(celebrant3, 'celebrating', { baseY: 0, baseRotation: 0, phase: 2.5 });
        
        // Toran (door decoration)
        const toranGroup = new THREE.Group();
        for (let i = 0; i < 7; i++) {
            const leaf = new THREE.Mesh(
                new THREE.ConeGeometry(0.2, 0.4, 6),
                new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
            );
            leaf.position.set(-1.5 + i * 0.5, 0, 0);
            leaf.rotation.x = Math.PI;
            toranGroup.add(leaf);
        }
        toranGroup.position.set(0, 3.5, -10);
        scene.add(toranGroup);
        
        // Position at village center for festival - between zones
        scene.position.set(0, 0, 20);
        GameScene.scene.add(scene);
        
        this.scenes.festival = {
            group: scene,
            camera: {
                view1: { 
                    // Festival at (0, 20) - village center
                    position: { x: 10, y: 5, z: 32 }, 
                    lookAt: { x: 0, y: 1, z: 20 } 
                }
            }
        };
        
        // Create park gathering scene (people chatting under tree)
        this.createParkGatheringScene();
    },
    
    // Park gathering - people chatting under the peepal tree
    createParkGatheringScene() {
        const scene = new THREE.Group();
        scene.name = 'park-gathering-scene';
        scene.visible = true; // Always visible - part of the park environment
        
        // Peepal tree (large, spreading)
        const tree = new THREE.Group();
        
        // Tree trunk
        const trunkMat = new THREE.MeshLambertMaterial({ color: 0x5D4037 });
        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.5, 0.7, 4, 12),
            trunkMat
        );
        trunk.position.y = 2;
        tree.add(trunk);
        
        // Large spreading canopy
        const canopyMat = new THREE.MeshLambertMaterial({ color: 0x388E3C });
        for (let i = 0; i < 5; i++) {
            const angle = (i / 5) * Math.PI * 2;
            const canopyPart = new THREE.Mesh(
                new THREE.SphereGeometry(3.5 - i * 0.3, 16, 12),
                canopyMat
            );
            canopyPart.position.set(
                Math.cos(angle) * 2,
                5 + Math.random(),
                Math.sin(angle) * 2
            );
            canopyPart.scale.y = 0.6;
            tree.add(canopyPart);
        }
        
        // Central canopy
        const centralCanopy = new THREE.Mesh(
            new THREE.SphereGeometry(4, 20, 16),
            canopyMat
        );
        centralCanopy.position.y = 6;
        centralCanopy.scale.y = 0.5;
        tree.add(centralCanopy);
        
        scene.add(tree);
        
        // Stone platform/bench around tree
        const platform = new THREE.Mesh(
            new THREE.TorusGeometry(2.5, 0.4, 8, 24),
            new THREE.MeshLambertMaterial({ color: 0x9E9E9E })
        );
        platform.rotation.x = Math.PI / 2;
        platform.position.y = 0.2;
        scene.add(platform);
        
        // People sitting and chatting
        const sittingPositions = [
            { x: 2.5, z: 0, rot: -Math.PI / 2 },
            { x: -2.5, z: 0, rot: Math.PI / 2 },
            { x: 0, z: 2.5, rot: Math.PI },
            { x: 0, z: -2.5, rot: 0 },
            { x: 1.8, z: 1.8, rot: -Math.PI / 4 - Math.PI / 2 },
            { x: -1.8, z: 1.8, rot: Math.PI / 4 + Math.PI / 2 }
        ];
        
        const colors = [0x9C27B0, 0x2196F3, 0xFF5722, 0x4CAF50, 0xFFC107, 0xE91E63];
        
        sittingPositions.forEach((pos, i) => {
            const person = this.createPerson({
                shirtColor: colors[i % colors.length],
                skinColor: [0xFFDBAC, 0xE0AC69, 0xC68642][i % 3],
                hairColor: 0x1A1A1A
            });
            person.position.set(pos.x, 0.3, pos.z);
            person.rotation.y = pos.rot;
            scene.add(person);
            
            // Register for talking animation
            this.registerPersonAnimation(person, i % 2 === 0 ? 'talking' : 'idle', {
                offset: i * 0.7
            });
        });
        
        // Position at park location (-50, 45)
        scene.position.set(-50, 0, 45);
        GameScene.scene.add(scene);
        
        this.scenes.parkGathering = {
            group: scene,
            camera: {
                view1: {
                    position: { x: -45, y: 4, z: 55 },
                    lookAt: { x: -50, y: 2, z: 45 }
                }
            }
        };
    },
    
    // Helper: Create realistic person with proper proportions
    createRealisticPerson(config) {
        const {
            shirtColor = 0x2196F3,
            skinColor = 0xFFDBAC,
            pantsColor = 0x424242,
            hairColor = 0x1A1A1A,
            isDoctor = false,
            isNurse = false,
            isTeacher = false,
            isSeated = false,
            hasApron = false
        } = config;
        
        const person = new THREE.Group();
        const scale = isSeated ? 0.8 : 1;
        
        // TORSO - more realistic proportions
        const torso = new THREE.Group();
        
        // Main body
        const bodyUpper = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.25, 0.6, 12),
            new THREE.MeshLambertMaterial({ color: shirtColor })
        );
        bodyUpper.position.y = 0.3;
        torso.add(bodyUpper);
        
        // Shoulders
        const shoulders = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, 0.15, 0.2),
            new THREE.MeshLambertMaterial({ color: shirtColor })
        );
        shoulders.position.y = 0.55;
        torso.add(shoulders);
        
        // Collar for shirt
        const collar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.12, 0.15, 0.08, 8),
            new THREE.MeshLambertMaterial({ color: shirtColor })
        );
        collar.position.y = 0.62;
        torso.add(collar);
        
        // Doctor coat details
        if (isDoctor || isNurse) {
            const coat = new THREE.Mesh(
                new THREE.CylinderGeometry(0.22, 0.28, 0.7, 12),
                new THREE.MeshLambertMaterial({ color: 0xFAFAFA })
            );
            coat.position.y = 0.25;
            torso.add(coat);
            
            // Coat lapel
            const lapelMat = new THREE.MeshLambertMaterial({ color: 0xE0E0E0 });
            const leftLapel = new THREE.Mesh(
                new THREE.BoxGeometry(0.08, 0.3, 0.15),
                lapelMat
            );
            leftLapel.position.set(-0.1, 0.45, 0.12);
            torso.add(leftLapel);
            
            const rightLapel = leftLapel.clone();
            rightLapel.position.x = 0.1;
            torso.add(rightLapel);
            
            // Stethoscope for doctor
            if (isDoctor) {
                const stethoTube = new THREE.Mesh(
                    new THREE.TorusGeometry(0.12, 0.015, 8, 16, Math.PI),
                    new THREE.MeshLambertMaterial({ color: 0x424242 })
                );
                stethoTube.position.set(0, 0.5, 0.18);
                stethoTube.rotation.x = -0.3;
                torso.add(stethoTube);
            }
        }
        
        // Apron for shopkeeper
        if (hasApron) {
            const apron = new THREE.Mesh(
                new THREE.BoxGeometry(0.35, 0.45, 0.08),
                new THREE.MeshLambertMaterial({ color: 0xFFFFFF })
            );
            apron.position.set(0, 0.25, 0.15);
            torso.add(apron);
        }
        
        torso.position.y = isSeated ? 0.4 : 0.7;
        person.add(torso);
        
        // HEAD - detailed
        const headGroup = new THREE.Group();
        
        // Face/head
        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 16, 12),
            new THREE.MeshLambertMaterial({ color: skinColor })
        );
        headGroup.add(head);
        
        // Ears
        const earMat = new THREE.MeshLambertMaterial({ color: skinColor });
        const leftEar = new THREE.Mesh(
            new THREE.SphereGeometry(0.04, 8, 6),
            earMat
        );
        leftEar.position.set(-0.17, 0, 0);
        leftEar.scale.set(0.6, 1, 0.6);
        headGroup.add(leftEar);
        
        const rightEar = leftEar.clone();
        rightEar.position.x = 0.17;
        headGroup.add(rightEar);
        
        // Hair - more realistic
        const hairBase = new THREE.Mesh(
            new THREE.SphereGeometry(0.19, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
            new THREE.MeshLambertMaterial({ color: hairColor })
        );
        hairBase.position.y = 0.03;
        headGroup.add(hairBase);
        
        // Hair volume on sides
        const hairSide = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 8, 6),
            new THREE.MeshLambertMaterial({ color: hairColor })
        );
        hairSide.position.set(-0.12, 0.05, 0);
        headGroup.add(hairSide);
        
        const hairSide2 = hairSide.clone();
        hairSide2.position.x = 0.12;
        headGroup.add(hairSide2);
        
        // Eyes - more detailed
        const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
        const eyePupilMat = new THREE.MeshBasicMaterial({ color: 0x3E2723 });
        
        [-0.06, 0.06].forEach(xPos => {
            // Eye white
            const eyeWhite = new THREE.Mesh(
                new THREE.SphereGeometry(0.035, 10, 8),
                eyeWhiteMat
            );
            eyeWhite.position.set(xPos, 0.02, 0.15);
            eyeWhite.scale.z = 0.5;
            headGroup.add(eyeWhite);
            
            // Pupil
            const pupil = new THREE.Mesh(
                new THREE.SphereGeometry(0.018, 8, 6),
                eyePupilMat
            );
            pupil.position.set(xPos, 0.02, 0.17);
            headGroup.add(pupil);
        });
        
        // Eyebrows
        const eyebrowMat = new THREE.MeshLambertMaterial({ color: hairColor });
        [-0.06, 0.06].forEach(xPos => {
            const eyebrow = new THREE.Mesh(
                new THREE.BoxGeometry(0.05, 0.012, 0.02),
                eyebrowMat
            );
            eyebrow.position.set(xPos, 0.08, 0.15);
            headGroup.add(eyebrow);
        });
        
        // Nose
        const nose = new THREE.Mesh(
            new THREE.ConeGeometry(0.025, 0.05, 8),
            new THREE.MeshLambertMaterial({ color: skinColor })
        );
        nose.position.set(0, -0.02, 0.17);
        nose.rotation.x = Math.PI / 2;
        headGroup.add(nose);
        
        // Mouth/smile
        const mouth = new THREE.Mesh(
            new THREE.TorusGeometry(0.035, 0.008, 8, 12, Math.PI),
            new THREE.MeshBasicMaterial({ color: 0xE57373 })
        );
        mouth.position.set(0, -0.06, 0.14);
        mouth.rotation.x = Math.PI;
        headGroup.add(mouth);
        
        headGroup.position.y = isSeated ? 0.95 : 1.35;
        person.add(headGroup);
        
        // ARMS
        const armMat = new THREE.MeshLambertMaterial({ color: shirtColor });
        const handMat = new THREE.MeshLambertMaterial({ color: skinColor });
        
        [-1, 1].forEach(side => {
            const armGroup = new THREE.Group();
            
            // Upper arm
            const upperArm = new THREE.Mesh(
                new THREE.CylinderGeometry(0.045, 0.05, 0.3, 8),
                armMat
            );
            upperArm.position.y = -0.15;
            armGroup.add(upperArm);
            
            // Lower arm
            const lowerArm = new THREE.Mesh(
                new THREE.CylinderGeometry(0.04, 0.045, 0.28, 8),
                armMat
            );
            lowerArm.position.y = -0.4;
            armGroup.add(lowerArm);
            
            // Hand
            const hand = new THREE.Mesh(
                new THREE.SphereGeometry(0.045, 8, 6),
                handMat
            );
            hand.position.y = -0.55;
            hand.scale.y = 1.2;
            armGroup.add(hand);
            
            armGroup.position.set(side * 0.28, isSeated ? 0.95 : 1.25, 0);
            armGroup.rotation.z = side * 0.15;
            armGroup.rotation.x = isSeated ? -0.8 : 0;
            person.add(armGroup);
        });
        
        // LEGS
        if (!isSeated) {
            const legMat = new THREE.MeshLambertMaterial({ color: pantsColor });
            const shoeMat = new THREE.MeshLambertMaterial({ color: 0x212121 });
            
            [-1, 1].forEach(side => {
                // Upper leg
                const upperLeg = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.07, 0.08, 0.35, 8),
                    legMat
                );
                upperLeg.position.set(side * 0.1, 0.5, 0);
                person.add(upperLeg);
                
                // Lower leg
                const lowerLeg = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.06, 0.07, 0.35, 8),
                    legMat
                );
                lowerLeg.position.set(side * 0.1, 0.17, 0);
                person.add(lowerLeg);
                
                // Shoe
                const shoe = new THREE.Mesh(
                    new THREE.BoxGeometry(0.1, 0.06, 0.16),
                    shoeMat
                );
                shoe.position.set(side * 0.1, 0.03, 0.03);
                person.add(shoe);
            });
        } else {
            // Seated legs (bent)
            const legMat = new THREE.MeshLambertMaterial({ color: pantsColor });
            
            [-1, 1].forEach(side => {
                // Upper leg (horizontal)
                const upperLeg = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.07, 0.08, 0.3, 8),
                    legMat
                );
                upperLeg.rotation.x = Math.PI / 2;
                upperLeg.position.set(side * 0.12, 0.35, 0.15);
                person.add(upperLeg);
                
                // Lower leg (vertical down)
                const lowerLeg = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.06, 0.07, 0.3, 8),
                    legMat
                );
                lowerLeg.position.set(side * 0.12, 0.15, 0.3);
                person.add(lowerLeg);
            });
        }
        
        return person;
    },
    
    // Helper: Create wooden desk with realistic texture
    createWoodenDesk(width, height, depth, color) {
        const desk = new THREE.Group();
        
        // Desktop with wood grain effect (using multiple shades)
        const topColor = color;
        const darkColor = new THREE.Color(color).multiplyScalar(0.8).getHex();
        
        const desktop = new THREE.Mesh(
            new THREE.BoxGeometry(width, 0.08, depth),
            new THREE.MeshLambertMaterial({ color: topColor })
        );
        desktop.position.y = height;
        desk.add(desktop);
        
        // Wood grain lines
        for (let i = 0; i < 3; i++) {
            const grain = new THREE.Mesh(
                new THREE.BoxGeometry(width * 0.9, 0.01, 0.03),
                new THREE.MeshLambertMaterial({ color: darkColor })
            );
            grain.position.set(0, height + 0.045, -depth/3 + i * depth/3);
            desk.add(grain);
        }
        
        // Legs
        const legMat = new THREE.MeshLambertMaterial({ color: darkColor });
        const legPositions = [
            [-width/2 + 0.1, -depth/2 + 0.1],
            [width/2 - 0.1, -depth/2 + 0.1],
            [-width/2 + 0.1, depth/2 - 0.1],
            [width/2 - 0.1, depth/2 - 0.1]
        ];
        
        legPositions.forEach(([x, z]) => {
            const leg = new THREE.Mesh(
                new THREE.BoxGeometry(0.08, height - 0.04, 0.08),
                legMat
            );
            leg.position.set(x, height/2 - 0.02, z);
            desk.add(leg);
        });
        
        return desk;
    },
    
    // Helper: Create chair
    createChair(color) {
        const chair = new THREE.Group();
        const darkColor = new THREE.Color(color).multiplyScalar(0.85).getHex();
        
        // Seat
        const seat = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.06, 0.45),
            new THREE.MeshLambertMaterial({ color })
        );
        seat.position.y = 0.45;
        chair.add(seat);
        
        // Back
        const back = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.5, 0.06),
            new THREE.MeshLambertMaterial({ color })
        );
        back.position.set(0, 0.72, -0.2);
        chair.add(back);
        
        // Legs
        const legMat = new THREE.MeshLambertMaterial({ color: darkColor });
        [[-0.2, 0.15], [0.2, 0.15], [-0.2, -0.15], [0.2, -0.15]].forEach(([x, z]) => {
            const leg = new THREE.Mesh(
                new THREE.CylinderGeometry(0.03, 0.035, 0.45, 6),
                legMat
            );
            leg.position.set(x, 0.22, z);
            chair.add(leg);
        });
        
        return chair;
    },
    
    // Helper: Create simple person
    createSimplePerson(shirtColor, skinColor) {
        const person = new THREE.Group();
        
        // Body
        const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.25, 0.3, 1, 8),
            new THREE.MeshLambertMaterial({ color: shirtColor })
        );
        body.position.y = 0.8;
        person.add(body);
        
        // Head
        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.25, 10, 8),
            new THREE.MeshLambertMaterial({ color: skinColor })
        );
        head.position.y = 1.55;
        person.add(head);
        
        // Hair
        const hair = new THREE.Mesh(
            new THREE.SphereGeometry(0.26, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2),
            new THREE.MeshLambertMaterial({ color: 0x1A1A1A })
        );
        hair.position.y = 1.6;
        person.add(hair);
        
        // Legs
        const legMat = new THREE.MeshLambertMaterial({ color: 0x424242 });
        const leftLeg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.1, 0.6, 6),
            legMat
        );
        leftLeg.position.set(-0.1, 0.3, 0);
        person.add(leftLeg);
        
        const rightLeg = leftLeg.clone();
        rightLeg.position.x = 0.1;
        person.add(rightLeg);
        
        return person;
    },
    
    // Helper: Create detailed person with more features
    createDetailedPerson(shirtColor, skinColor, isDoctor = false) {
        const person = new THREE.Group();
        
        // Body/torso
        const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.28, 0.9, 10),
            new THREE.MeshLambertMaterial({ color: shirtColor })
        );
        body.position.y = 0.75;
        person.add(body);
        
        // If doctor/nurse, add coat details
        if (isDoctor) {
            // Coat lapel
            const lapel = new THREE.Mesh(
                new THREE.BoxGeometry(0.12, 0.4, 0.25),
                new THREE.MeshLambertMaterial({ color: 0xFFFFFF })
            );
            lapel.position.set(0, 0.9, 0.15);
            person.add(lapel);
            
            // Stethoscope
            const stetho = new THREE.Mesh(
                new THREE.TorusGeometry(0.12, 0.015, 8, 16, Math.PI),
                new THREE.MeshLambertMaterial({ color: 0x424242 })
            );
            stetho.position.set(0, 1.1, 0.2);
            stetho.rotation.x = -0.5;
            person.add(stetho);
        }
        
        // Head with more detail
        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 12, 10),
            new THREE.MeshLambertMaterial({ color: skinColor })
        );
        head.position.y = 1.5;
        person.add(head);
        
        // Ears
        const earMat = new THREE.MeshLambertMaterial({ color: skinColor });
        const leftEar = new THREE.Mesh(
            new THREE.SphereGeometry(0.05, 8, 6),
            earMat
        );
        leftEar.position.set(-0.22, 1.5, 0);
        person.add(leftEar);
        
        const rightEar = leftEar.clone();
        rightEar.position.x = 0.22;
        person.add(rightEar);
        
        // Hair
        const hair = new THREE.Mesh(
            new THREE.SphereGeometry(0.23, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
            new THREE.MeshLambertMaterial({ color: 0x1A1A1A })
        );
        hair.position.y = 1.55;
        person.add(hair);
        
        // Eyes
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const leftEye = new THREE.Mesh(
            new THREE.SphereGeometry(0.03, 8, 6),
            eyeMat
        );
        leftEye.position.set(-0.08, 1.52, 0.18);
        person.add(leftEye);
        
        const rightEye = leftEye.clone();
        rightEye.position.x = 0.08;
        person.add(rightEye);
        
        // Nose
        const nose = new THREE.Mesh(
            new THREE.ConeGeometry(0.03, 0.06, 6),
            new THREE.MeshLambertMaterial({ color: skinColor })
        );
        nose.position.set(0, 1.47, 0.2);
        nose.rotation.x = Math.PI / 2;
        person.add(nose);
        
        // Smile
        const smile = new THREE.Mesh(
            new THREE.TorusGeometry(0.05, 0.01, 8, 12, Math.PI),
            new THREE.MeshBasicMaterial({ color: 0xD32F2F })
        );
        smile.position.set(0, 1.42, 0.18);
        smile.rotation.x = Math.PI;
        person.add(smile);
        
        // Arms
        const armMat = new THREE.MeshLambertMaterial({ color: shirtColor });
        const leftArm = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.07, 0.5, 8),
            armMat
        );
        leftArm.position.set(-0.32, 0.85, 0);
        leftArm.rotation.z = 0.2;
        person.add(leftArm);
        
        const rightArm = leftArm.clone();
        rightArm.position.x = 0.32;
        rightArm.rotation.z = -0.2;
        person.add(rightArm);
        
        // Hands
        const handMat = new THREE.MeshLambertMaterial({ color: skinColor });
        const leftHand = new THREE.Mesh(
            new THREE.SphereGeometry(0.06, 8, 6),
            handMat
        );
        leftHand.position.set(-0.38, 0.55, 0);
        person.add(leftHand);
        
        const rightHand = leftHand.clone();
        rightHand.position.x = 0.38;
        person.add(rightHand);
        
        // Legs
        const legMat = new THREE.MeshLambertMaterial({ color: 0x37474F });
        const leftLeg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.07, 0.08, 0.55, 8),
            legMat
        );
        leftLeg.position.set(-0.1, 0.28, 0);
        person.add(leftLeg);
        
        const rightLeg = leftLeg.clone();
        rightLeg.position.x = 0.1;
        person.add(rightLeg);
        
        // Shoes
        const shoeMat = new THREE.MeshLambertMaterial({ color: 0x212121 });
        const leftShoe = new THREE.Mesh(
            new THREE.BoxGeometry(0.1, 0.06, 0.18),
            shoeMat
        );
        leftShoe.position.set(-0.1, 0.03, 0.03);
        person.add(leftShoe);
        
        const rightShoe = leftShoe.clone();
        rightShoe.position.x = 0.1;
        person.add(rightShoe);
        
        return person;
    },
    
    // Show interior
    showInterior(name) {
        if (!this.initialized) this.init();
        
        const scene = this.scenes[name];
        if (!scene) {
            console.warn(`Interior '${name}' not found`);
            return null;
        }
        
        if (this.activeScene && this.activeScene !== name) {
            this.hideInterior(this.activeScene);
        }
        
        scene.group.visible = true;
        this.activeScene = name;
        
        return scene.camera.inside || scene.camera.view1;
    },
    
    // Uruka Festival Scene - Bhela Ghar hut building (Magh Bihu, Assam)
    createUrukaScene() {
        const scene = new THREE.Group();
        scene.name = 'uruka-scene';
        scene.visible = false;
        
        // Ground - earthy festival ground
        const ground = new THREE.Mesh(
            new THREE.CircleGeometry(20, 32),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = 0.01;
        scene.add(ground);
        
        // Outer grass ring
        const grassRing = new THREE.Mesh(
            new THREE.RingGeometry(20, 30, 32),
            new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
        );
        grassRing.rotation.x = -Math.PI / 2;
        grassRing.position.y = 0.005;
        scene.add(grassRing);
        
        // Scattered hay on ground
        for (let i = 0; i < 25; i++) {
            const hay = new THREE.Mesh(
                new THREE.BoxGeometry(0.6 + Math.random() * 0.4, 0.05, 0.15),
                new THREE.MeshLambertMaterial({ color: 0xD4A574 })
            );
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.random() * 18;
            hay.position.set(Math.cos(angle) * dist, 0.03, Math.sin(angle) * dist);
            hay.rotation.y = Math.random() * Math.PI;
            scene.add(hay);
        }
        
        // ==================== BHELA GHAR - Traditional Conical Thatched Hut ====================
        const bhelaGhar = new THREE.Group();
        bhelaGhar.name = 'bhela-ghar';
        
        // Base platform - circular mud base
        const basePlatform = new THREE.Mesh(
            new THREE.CylinderGeometry(4, 4.2, 0.3, 16),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        basePlatform.position.y = 0.15;
        bhelaGhar.add(basePlatform);
        
        // Main bamboo poles - vertical supports in a circle
        const bambooMat = new THREE.MeshLambertMaterial({ color: 0x6B8E23 }); // Olive green bamboo
        const numPoles = 12;
        for (let i = 0; i < numPoles; i++) {
            const angle = (i / numPoles) * Math.PI * 2;
            const pole = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.1, 4.5, 8),
                bambooMat
            );
            pole.position.set(
                Math.cos(angle) * 3.2,
                2.25,
                Math.sin(angle) * 3.2
            );
            // Tilt poles slightly inward for conical effect
            pole.rotation.x = Math.sin(angle) * 0.15;
            pole.rotation.z = -Math.cos(angle) * 0.15;
            bhelaGhar.add(pole);
        }
        
        // Central tall pole
        const centerPole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.1, 0.12, 6, 8),
            bambooMat
        );
        centerPole.position.y = 3;
        bhelaGhar.add(centerPole);
        
        // Thatched conical roof - multiple layers for realistic look
        const thatchMat = new THREE.MeshLambertMaterial({ color: 0xC9A86C }); // Golden straw
        const thatchDarkMat = new THREE.MeshLambertMaterial({ color: 0xA67C52 }); // Darker straw
        
        // Main cone roof
        const mainRoof = new THREE.Mesh(
            new THREE.ConeGeometry(5.5, 4, 16),
            thatchMat
        );
        mainRoof.position.y = 5.5;
        bhelaGhar.add(mainRoof);
        
        // Roof layers for texture
        for (let layer = 0; layer < 4; layer++) {
            const layerRoof = new THREE.Mesh(
                new THREE.ConeGeometry(4.8 - layer * 0.6, 0.4, 16, 1, true),
                layer % 2 === 0 ? thatchMat : thatchDarkMat
            );
            layerRoof.position.y = 4 + layer * 0.8;
            bhelaGhar.add(layerRoof);
        }
        
        // Roof top decoration - bundled straw
        const roofTop = new THREE.Mesh(
            new THREE.ConeGeometry(0.4, 0.8, 8),
            thatchDarkMat
        );
        roofTop.position.y = 7.6;
        bhelaGhar.add(roofTop);
        
        // Woven wall sections between poles (not solid - open air hut)
        const weaveMat = new THREE.MeshLambertMaterial({ color: 0xD4B896, side: THREE.DoubleSide });
        for (let i = 0; i < numPoles; i++) {
            // Only create walls for 2/3 of the hut (leave front open)
            if (i < 4 || i > 8) {
                const angle = (i / numPoles) * Math.PI * 2;
                const nextAngle = ((i + 1) / numPoles) * Math.PI * 2;
                
                const wall = new THREE.Mesh(
                    new THREE.PlaneGeometry(1.6, 2.5),
                    weaveMat
                );
                wall.position.set(
                    Math.cos(angle + 0.26) * 3,
                    1.5,
                    Math.sin(angle + 0.26) * 3
                );
                wall.rotation.y = -angle - 0.26 + Math.PI / 2;
                bhelaGhar.add(wall);
            }
        }
        
        // Horizontal bamboo ring (support structure)
        const ringGeo = new THREE.TorusGeometry(3.3, 0.06, 8, 24);
        const supportRing = new THREE.Mesh(ringGeo, bambooMat);
        supportRing.rotation.x = Math.PI / 2;
        supportRing.position.y = 3.8;
        bhelaGhar.add(supportRing);
        
        const lowerRing = new THREE.Mesh(ringGeo, bambooMat);
        lowerRing.rotation.x = Math.PI / 2;
        lowerRing.position.y = 1.5;
        bhelaGhar.add(lowerRing);
        
        // Add hay bundles around the base
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const hayBundle = new THREE.Mesh(
                new THREE.CylinderGeometry(0.3, 0.35, 0.8, 8),
                thatchMat
            );
            hayBundle.position.set(
                Math.cos(angle) * 4.5,
                0.4,
                Math.sin(angle) * 4.5
            );
            hayBundle.rotation.x = Math.PI / 6;
            hayBundle.rotation.y = angle;
            bhelaGhar.add(hayBundle);
        }
        
        bhelaGhar.position.set(-5, 0, -3);
        scene.add(bhelaGhar);
        
        // ==================== BONFIRE - Central celebration point ====================
        const bonfireGroup = new THREE.Group();
        bonfireGroup.name = 'bonfire';
        
        // Stone circle around fire
        for (let i = 0; i < 10; i++) {
            const angle = (i / 10) * Math.PI * 2;
            const stone = new THREE.Mesh(
                new THREE.SphereGeometry(0.25 + Math.random() * 0.1, 8, 6),
                new THREE.MeshLambertMaterial({ color: 0x616161 })
            );
            stone.position.set(Math.cos(angle) * 1.2, 0.15, Math.sin(angle) * 1.2);
            stone.scale.y = 0.6;
            bonfireGroup.add(stone);
        }
        
        // Logs arranged in teepee style
        const logMat = new THREE.MeshLambertMaterial({ color: 0x4E342E });
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            const log = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.12, 1.5, 6),
                logMat
            );
            log.position.set(Math.cos(angle) * 0.3, 0.6, Math.sin(angle) * 0.3);
            log.rotation.x = 0.4;
            log.rotation.y = angle;
            bonfireGroup.add(log);
        }
        
        // Fire - animated flames
        const fireColors = [0xFF5722, 0xFF9800, 0xFFEB3B, 0xFFC107];
        for (let i = 0; i < 5; i++) {
            const flame = new THREE.Mesh(
                new THREE.ConeGeometry(0.25 - i * 0.03, 1.2 - i * 0.15, 8),
                new THREE.MeshBasicMaterial({ 
                    color: fireColors[i % fireColors.length],
                    transparent: true,
                    opacity: 0.9 - i * 0.1
                })
            );
            flame.position.set(
                (Math.random() - 0.5) * 0.3,
                0.8 + i * 0.2,
                (Math.random() - 0.5) * 0.3
            );
            flame.name = `flame-${i}`;
            bonfireGroup.add(flame);
        }
        
        // Embers/sparks
        for (let i = 0; i < 8; i++) {
            const ember = new THREE.Mesh(
                new THREE.SphereGeometry(0.03, 6, 4),
                new THREE.MeshBasicMaterial({ color: 0xFF6D00 })
            );
            ember.position.set(
                (Math.random() - 0.5) * 0.8,
                0.3 + Math.random() * 0.5,
                (Math.random() - 0.5) * 0.8
            );
            ember.name = `ember-${i}`;
            bonfireGroup.add(ember);
        }
        
        bonfireGroup.position.set(5, 0, 5);
        scene.add(bonfireGroup);
        
        // Register bonfire for animation
        this.animatedObjects.push({
            type: 'bonfire',
            mesh: bonfireGroup,
            phase: 0
        });
        
        // ==================== CELEBRATING PEOPLE ====================
        // Dancers around bonfire - in a circle, all doing celebratory animations
        const celebrantColors = [
            { shirt: 0xE91E63, pants: 0xAD1457, skin: 0xFFDBAC, female: true },
            { shirt: 0xFF9800, pants: 0xE65100, skin: 0xC68642, female: false },
            { shirt: 0x9C27B0, pants: 0x6A1B9A, skin: 0xE0AC69, female: true },
            { shirt: 0x2196F3, pants: 0x1565C0, skin: 0xFFDBAC, female: false },
            { shirt: 0x4CAF50, pants: 0x2E7D32, skin: 0xC68642, female: true },
            { shirt: 0xFFEB3B, pants: 0xF57F17, skin: 0xE0AC69, female: false },
            { shirt: 0xF44336, pants: 0xC62828, skin: 0xFFDBAC, female: true },
            { shirt: 0x00BCD4, pants: 0x00838F, skin: 0xC68642, female: false }
        ];
        
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const config = celebrantColors[i];
            const dancer = this.createPerson({
                shirtColor: config.shirt,
                skinColor: config.skin,
                pantsColor: config.pants,
                isFemale: config.female
            });
            dancer.position.set(
                5 + Math.cos(angle) * 4,
                0,
                5 + Math.sin(angle) * 4
            );
            dancer.rotation.y = angle + Math.PI; // Face bonfire
            dancer.name = `dancer-${i}`;
            scene.add(dancer);
            
            // Register for dancing animation
            this.animatedObjects.push({
                type: 'dancing',
                mesh: dancer,
                phase: i * 0.8,
                baseY: 0,
                baseRotation: angle + Math.PI
            });
        }
        
        // Builders near the hut
        const builder1 = this.createPerson({ 
            shirtColor: 0x795548, 
            skinColor: 0xC68642, 
            pantsColor: 0x5D4037 
        });
        builder1.position.set(-8, 0, -2);
        builder1.rotation.y = 0.5;
        scene.add(builder1);
        this.animatedObjects.push({ type: 'working', mesh: builder1, phase: 0 });
        
        const builder2 = this.createPerson({ 
            shirtColor: 0x6D4C41, 
            skinColor: 0xE0AC69, 
            pantsColor: 0x4E342E 
        });
        builder2.position.set(-8, 0, -5);
        builder2.rotation.y = 0.3;
        scene.add(builder2);
        this.animatedObjects.push({ type: 'working', mesh: builder2, phase: 1 });
        
        // Cooking area with people
        const cookingArea = new THREE.Group();
        
        // Large cooking pot on stand
        const potStand = new THREE.Group();
        for (let i = 0; i < 3; i++) {
            const leg = new THREE.Mesh(
                new THREE.CylinderGeometry(0.05, 0.06, 1, 6),
                new THREE.MeshLambertMaterial({ color: 0x424242 })
            );
            const angle = (i / 3) * Math.PI * 2;
            leg.position.set(Math.cos(angle) * 0.5, 0.5, Math.sin(angle) * 0.5);
            leg.rotation.x = Math.sin(angle) * 0.2;
            leg.rotation.z = -Math.cos(angle) * 0.2;
            potStand.add(leg);
        }
        
        const cookingPot = new THREE.Mesh(
            new THREE.SphereGeometry(0.6, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.7),
            new THREE.MeshLambertMaterial({ color: 0x37474F })
        );
        cookingPot.position.y = 0.9;
        potStand.add(cookingPot);
        
        // Steam from pot
        for (let i = 0; i < 3; i++) {
            const steam = new THREE.Mesh(
                new THREE.SphereGeometry(0.15, 8, 6),
                new THREE.MeshBasicMaterial({ 
                    color: 0xEEEEEE, 
                    transparent: true, 
                    opacity: 0.5 
                })
            );
            steam.position.set((Math.random() - 0.5) * 0.3, 1.3 + i * 0.3, (Math.random() - 0.5) * 0.3);
            steam.name = `steam-${i}`;
            potStand.add(steam);
        }
        
        potStand.position.set(-10, 0, 3);
        cookingArea.add(potStand);
        
        // Cook person
        const cook = this.createPerson({ 
            shirtColor: 0xFFFFFF, 
            skinColor: 0xE0AC69, 
            pantsColor: 0x424242,
            isFemale: true
        });
        cook.position.set(-11, 0, 4);
        cook.rotation.y = 0.8;
        cookingArea.add(cook);
        this.animatedObjects.push({ type: 'cooking', mesh: cook, phase: 0 });
        
        scene.add(cookingArea);
        
        // Feast items display - traditional pithas (rice cakes)
        const feastTable = new THREE.Mesh(
            new THREE.BoxGeometry(3, 0.2, 2),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        feastTable.position.set(10, 0.4, 0);
        scene.add(feastTable);
        
        // Arrange pithas on table
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 4; col++) {
                const pitha = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.12, 0.15, 0.06, 8),
                    new THREE.MeshLambertMaterial({ color: 0xFFE0B2 })
                );
                pitha.position.set(
                    9 + col * 0.35,
                    0.55,
                    -0.4 + row * 0.4
                );
                scene.add(pitha);
            }
        }
        
        // Banana leaf plates
        for (let i = 0; i < 3; i++) {
            const leaf = new THREE.Mesh(
                new THREE.PlaneGeometry(0.8, 0.5),
                new THREE.MeshLambertMaterial({ color: 0x558B2F, side: THREE.DoubleSide })
            );
            leaf.position.set(10.5 + i * 0.9, 0.52, -0.5);
            leaf.rotation.x = -Math.PI / 2;
            scene.add(leaf);
        }
        
        // Festive banner
        const bannerPole1 = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.1, 5, 8),
            new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
        );
        bannerPole1.position.set(-12, 2.5, -8);
        scene.add(bannerPole1);
        
        const bannerPole2 = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.1, 5, 8),
            new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
        );
        bannerPole2.position.set(0, 2.5, -8);
        scene.add(bannerPole2);
        
        const banner = new THREE.Mesh(
            new THREE.PlaneGeometry(12, 1.5),
            new THREE.MeshLambertMaterial({ color: 0xFF5722, side: THREE.DoubleSide })
        );
        banner.position.set(-6, 4.5, -8);
        scene.add(banner);
        
        // Banner text strip
        const bannerStripe = new THREE.Mesh(
            new THREE.PlaneGeometry(11, 0.3),
            new THREE.MeshLambertMaterial({ color: 0xFFEB3B, side: THREE.DoubleSide })
        );
        bannerStripe.position.set(-6, 4.5, -7.98);
        scene.add(bannerStripe);
        
        // Decorative flags/bunting
        for (let i = 0; i < 10; i++) {
            const flag = new THREE.Mesh(
                new THREE.PlaneGeometry(0.4, 0.6),
                new THREE.MeshLambertMaterial({ 
                    color: [0xFF5722, 0xFFEB3B, 0x4CAF50, 0x2196F3][i % 4],
                    side: THREE.DoubleSide
                })
            );
            flag.position.set(-11 + i * 1.1, 3.8, -8);
            flag.rotation.z = 0.2;
            flag.name = `flag-${i}`;
            scene.add(flag);
            
            this.animatedObjects.push({
                type: 'flag',
                mesh: flag,
                phase: i * 0.5
            });
        }
        
        // Position in open area
        scene.position.set(-85, 0, 25);
        GameScene.scene.add(scene);
        
        this.scenes.uruka = {
            group: scene,
            camera: {
                view1: { 
                    // Camera positioned from south, looking north at the hut
                    position: { x: -85, y: 8, z: 0 }, 
                    lookAt: { x: -85, y: 3, z: 25 } 
                },
                view2: {
                    // Alternative closer angle from southwest
                    position: { x: -100, y: 5, z: 15 },
                    lookAt: { x: -85, y: 3, z: 25 }
                }
            }
        };
    },
    
    // Pattal Scene - Leaf plate food sharing during Van Mahotsav
    createPattalScene() {
        const scene = new THREE.Group();
        scene.name = 'pattal-scene';
        scene.visible = false;
        
        // Ground
        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(25, 20),
            new THREE.MeshLambertMaterial({ color: 0x8BC34A })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = 0.01;
        scene.add(ground);
        
        // Long sitting mat
        const mat = new THREE.Mesh(
            new THREE.BoxGeometry(18, 0.05, 3),
            new THREE.MeshLambertMaterial({ color: 0x795548 })
        );
        mat.position.set(0, 0.03, 0);
        scene.add(mat);
        
        // PATTAL - Leaf plates with food
        const pattalMat = new THREE.MeshLambertMaterial({ color: 0x558B2F });
        for (let i = 0; i < 8; i++) {
            const pattalGroup = new THREE.Group();
            
            // Leaf plate (pattal)
            const plate = new THREE.Mesh(
                new THREE.CircleGeometry(0.5, 12),
                pattalMat
            );
            plate.rotation.x = -Math.PI / 2;
            plate.position.y = 0.08;
            pattalGroup.add(plate);
            
            // Leaf veins (detail)
            const vein = new THREE.Mesh(
                new THREE.BoxGeometry(0.8, 0.01, 0.03),
                new THREE.MeshLambertMaterial({ color: 0x33691E })
            );
            vein.position.y = 0.085;
            pattalGroup.add(vein);
            
            // Food on plate (rice mound)
            const rice = new THREE.Mesh(
                new THREE.SphereGeometry(0.2, 8, 6),
                new THREE.MeshLambertMaterial({ color: 0xFFFDE7 })
            );
            rice.scale.y = 0.5;
            rice.position.set(-0.1, 0.18, 0);
            pattalGroup.add(rice);
            
            // Dal/curry
            const curry = new THREE.Mesh(
                new THREE.CylinderGeometry(0.12, 0.15, 0.08, 8),
                new THREE.MeshLambertMaterial({ color: 0xFFA000 })
            );
            curry.position.set(0.15, 0.12, 0.1);
            pattalGroup.add(curry);
            
            // Sabzi (vegetable)
            const sabzi = new THREE.Mesh(
                new THREE.SphereGeometry(0.1, 6, 6),
                new THREE.MeshLambertMaterial({ color: 0x7CB342 })
            );
            sabzi.position.set(0.1, 0.12, -0.15);
            pattalGroup.add(sabzi);
            
            pattalGroup.position.set(-7 + i * 2, 0, 0);
            scene.add(pattalGroup);
        }
        
        // People sitting and eating
        const eater1 = this.createPerson({ shirtColor: 0x4CAF50, skinColor: 0xE0AC69, pantsColor: 0x1B5E20 });
        eater1.position.set(-6, 0, -2);
        scene.add(eater1);
        this.registerPersonAnimation(eater1, 'eating', { baseY: 0, baseRotation: 0, phase: 0 });
        
        const eater2 = this.createPerson({ shirtColor: 0x8BC34A, skinColor: 0xC68642, pantsColor: 0x33691E, isFemale: true });
        eater2.position.set(-2, 0, -2);
        scene.add(eater2);
        this.registerPersonAnimation(eater2, 'eating', { baseY: 0, baseRotation: 0.1, phase: 1.3 });
        
        const eater3 = this.createPerson({ shirtColor: 0x689F38, skinColor: 0xFFDBAC, pantsColor: 0x2E7D32 });
        eater3.position.set(2, 0, -2);
        scene.add(eater3);
        this.registerPersonAnimation(eater3, 'eating', { baseY: 0, baseRotation: -0.1, phase: 2.1 });
        
        const eater4 = this.createPerson({ shirtColor: 0x7CB342, skinColor: 0xC68642, pantsColor: 0x388E3C, isFemale: true });
        eater4.position.set(6, 0, -2);
        scene.add(eater4);
        this.registerPersonAnimation(eater4, 'eating', { baseY: 0, baseRotation: 0.05, phase: 3.4 });
        
        // Server with more pattal plates
        const server = this.createPerson({ shirtColor: 0xE8E4E0, skinColor: 0xE0AC69, pantsColor: 0x795548 });
        server.position.set(0, 0, 3);
        scene.add(server);
        this.registerPersonAnimation(server, 'talking', { baseY: 0, baseRotation: Math.PI, phase: 0.5 });
        
        // Compost pit (where used pattal goes)
        const compostPit = new THREE.Mesh(
            new THREE.CylinderGeometry(1.2, 1, 0.6, 12),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        compostPit.position.set(10, 0.3, -3);
        scene.add(compostPit);
        
        // Used plates in pit
        for (let i = 0; i < 4; i++) {
            const usedPlate = new THREE.Mesh(
                new THREE.CircleGeometry(0.4, 8),
                new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
            );
            usedPlate.rotation.x = -Math.PI / 2 + Math.random() * 0.5;
            usedPlate.position.set(10 + (Math.random() - 0.5), 0.65, -3 + (Math.random() - 0.5));
            scene.add(usedPlate);
        }
        
        // Sign explaining pattal
        const sign = new THREE.Mesh(
            new THREE.PlaneGeometry(4, 1),
            new THREE.MeshLambertMaterial({ color: 0x4CAF50, side: THREE.DoubleSide })
        );
        sign.position.set(0, 3, -6);
        scene.add(sign);
        
        // Position near the tree planting area
        scene.position.set(-85, 0, 55);
        GameScene.scene.add(scene);
        
        this.scenes.pattal = {
            group: scene,
            camera: {
                view1: { 
                    position: { x: -75, y: 4, z: 62 }, 
                    lookAt: { x: -85, y: 1, z: 55 } 
                }
            }
        };
    },
    
    // Khetala Scene - Sikkim farming helpers during harvest
    createKhetalaScene() {
        const scene = new THREE.Group();
        scene.name = 'khetala-scene';
        scene.visible = false;
        
        // Farm field ground
        const field = new THREE.Mesh(
            new THREE.PlaneGeometry(35, 30),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        field.rotation.x = -Math.PI / 2;
        field.position.y = 0.01;
        scene.add(field);
        
        // Crop rows (wheat/rice ready for harvest)
        const cropMat = new THREE.MeshLambertMaterial({ color: 0xFDD835 });
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 12; col++) {
                const crop = new THREE.Group();
                
                // Stalk
                const stalk = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.03, 0.04, 0.8, 4),
                    new THREE.MeshLambertMaterial({ color: 0xAED581 })
                );
                stalk.position.y = 0.4;
                crop.add(stalk);
                
                // Grain head
                const grain = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.08, 0.04, 0.25, 6),
                    cropMat
                );
                grain.position.y = 0.85;
                crop.add(grain);
                
                crop.position.set(-14 + col * 2.2, 0, -10 + row * 3);
                crop.rotation.y = Math.random() * 0.3;
                scene.add(crop);
            }
        }
        
        // Harvested bundles
        for (let i = 0; i < 5; i++) {
            const bundle = new THREE.Group();
            
            const sheaf = new THREE.Mesh(
                new THREE.CylinderGeometry(0.4, 0.5, 1.2, 8),
                new THREE.MeshLambertMaterial({ color: 0xD4A574 })
            );
            sheaf.position.y = 0.6;
            bundle.add(sheaf);
            
            // Tie
            const tie = new THREE.Mesh(
                new THREE.TorusGeometry(0.42, 0.05, 6, 12),
                new THREE.MeshLambertMaterial({ color: 0x5D4037 })
            );
            tie.rotation.x = Math.PI / 2;
            tie.position.y = 0.8;
            bundle.add(tie);
            
            bundle.position.set(12 + (i % 3) * 1.2, 0, 8 + Math.floor(i / 3) * 1.5);
            scene.add(bundle);
        }
        
        // Khetala farmers working
        const farmer1 = this.createPerson({ shirtColor: 0x8D6E63, skinColor: 0xC68642, pantsColor: 0x5D4037 });
        farmer1.position.set(-8, 0, 0);
        scene.add(farmer1);
        this.registerPersonAnimation(farmer1, 'harvesting', { baseY: 0, baseRotation: 0.3, phase: 0 });
        
        const farmer2 = this.createPerson({ shirtColor: 0x795548, skinColor: 0xE0AC69, pantsColor: 0x4E342E });
        farmer2.position.set(-4, 0, 3);
        scene.add(farmer2);
        this.registerPersonAnimation(farmer2, 'harvesting', { baseY: 0, baseRotation: -0.2, phase: 1.5 });
        
        const farmer3 = this.createPerson({ shirtColor: 0xA1887F, skinColor: 0xFFDBAC, pantsColor: 0x6D4C41, isFemale: true });
        farmer3.position.set(0, 0, 0);
        scene.add(farmer3);
        this.registerPersonAnimation(farmer3, 'harvesting', { baseY: 0, baseRotation: 0.1, phase: 2.8 });
        
        const farmer4 = this.createPerson({ shirtColor: 0x8D6E63, skinColor: 0xC68642, pantsColor: 0x5D4037 });
        farmer4.position.set(4, 0, 3);
        scene.add(farmer4);
        this.registerPersonAnimation(farmer4, 'harvesting', { baseY: 0, baseRotation: -0.1, phase: 4.2 });
        
        const farmer5 = this.createPerson({ shirtColor: 0x6D4C41, skinColor: 0xE0AC69, pantsColor: 0x4E342E, isFemale: true });
        farmer5.position.set(8, 0, 0);
        scene.add(farmer5);
        this.registerPersonAnimation(farmer5, 'harvesting', { baseY: 0, baseRotation: 0.2, phase: 5.5 });
        
        // Sickle tools
        for (let i = 0; i < 3; i++) {
            const sickle = new THREE.Mesh(
                new THREE.TorusGeometry(0.2, 0.03, 4, 8, Math.PI * 0.7),
                new THREE.MeshLambertMaterial({ color: 0x9E9E9E })
            );
            sickle.position.set(-6 + i * 6, 0.3, -5);
            sickle.rotation.z = Math.PI / 4;
            scene.add(sickle);
        }
        
        // Ox cart for carrying harvest
        const cart = new THREE.Group();
        
        const cartBase = new THREE.Mesh(
            new THREE.BoxGeometry(3, 0.2, 1.8),
            new THREE.MeshLambertMaterial({ color: 0x795548 })
        );
        cartBase.position.y = 0.8;
        cart.add(cartBase);
        
        // Wheels
        const wheelMat = new THREE.MeshLambertMaterial({ color: 0x5D4037 });
        const wheelGeom = new THREE.CylinderGeometry(0.5, 0.5, 0.15, 12);
        const wheel1 = new THREE.Mesh(wheelGeom, wheelMat);
        wheel1.rotation.z = Math.PI / 2;
        wheel1.position.set(-1.2, 0.5, 1);
        cart.add(wheel1);
        
        const wheel2 = new THREE.Mesh(wheelGeom, wheelMat);
        wheel2.rotation.z = Math.PI / 2;
        wheel2.position.set(-1.2, 0.5, -1);
        cart.add(wheel2);
        
        cart.position.set(15, 0, 0);
        scene.add(cart);
        
        // Mountains in background (representing Sikkim)
        const mountainMat = new THREE.MeshLambertMaterial({ color: 0x607D8B });
        const mountain1 = new THREE.Mesh(
            new THREE.ConeGeometry(8, 12, 6),
            mountainMat
        );
        mountain1.position.set(-15, 6, -20);
        scene.add(mountain1);
        
        const mountain2 = new THREE.Mesh(
            new THREE.ConeGeometry(6, 10, 6),
            mountainMat
        );
        mountain2.position.set(0, 5, -22);
        scene.add(mountain2);
        
        // Position in open area - represents Sikkim farmland
        scene.position.set(95, 0, 55);
        GameScene.scene.add(scene);
        
        this.scenes.khetala = {
            group: scene,
            camera: {
                view1: { 
                    position: { x: 105, y: 8, z: 70 }, 
                    lookAt: { x: 95, y: 2, z: 55 } 
                }
            }
        };
    },
    
    // Hide interior
    hideInterior(name) {
        const scene = this.scenes[name];
        if (scene) {
            scene.group.visible = false;
        }
        if (this.activeScene === name) {
            this.activeScene = null;
        }
    },
    
    // Show activity scene
    showActivity(name) {
        if (!this.initialized) this.init();
        
        const scene = this.scenes[name];
        if (!scene) {
            console.warn(`Activity '${name}' not found`);
            return null;
        }
        
        scene.group.visible = true;
        return scene.camera.view1;
    },
    
    // Hide activity scene
    hideActivity(name) {
        const scene = this.scenes[name];
        if (scene) {
            scene.group.visible = false;
        }
    },
    
    // Hide all interiors and activities
    hideAll() {
        Object.keys(this.scenes).forEach(name => {
            const scene = this.scenes[name];
            if (scene && scene.group) {
                // Don't hide cricket and park gathering scenes (always visible)
                if (name !== 'cricket' && name !== 'parkGathering') {
                    scene.group.visible = false;
                }
            }
        });
        this.activeScene = null;
    }
};
