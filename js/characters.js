// ==================== ENHANCED CHARACTERS ====================
// Higher fidelity character models with detailed animations

const Characters = {
    npcs: [],
    helpers: {},
    riya: null,
    animationMixers: [],
    
    // Skin tone palette
    skinTones: {
        light: 0xFFDBAC,
        medium: 0xE0AC69,
        tan: 0xC68642,
        brown: 0x8D5524
    },
    
    // Create all characters
    create() {
        console.log('👥 Creating Enhanced Characters...');
        
        // Create Riya (main character) - more detailed
        this.createRiya();
        
        // Create community helpers with profession-specific details
        this.createHelpers();
        
        // Create villagers
        this.createVillagers();
        
        // Add floating name labels
        this.createNameLabels();
        
        console.log('✅ Enhanced Characters Created');
    },
    
    // Create Riya - the main character using People module
    createRiya() {
        let riya;
        
        // Use People module for consistent character style
        if (typeof People !== 'undefined') {
            riya = People.create({
                shirtColor: 0xF5F0EB,     // Off-white school shirt
                skinColor: 0xE0AC69,       // Medium skin tone
                pantsColor: 0x2196F3,      // Blue skirt/pants
                hairColor: 0x1A1A1A,       // Black hair
                isFemale: true,
                height: 1.5                // Slightly shorter (child)
            });
            
            // Add school bag
            const bag = new THREE.Group();
            const bagBody = new THREE.Mesh(
                new THREE.BoxGeometry(0.3, 0.35, 0.12),
                new THREE.MeshLambertMaterial({ color: 0xE91E63 })
            );
            bag.add(bagBody);
            
            // Bag straps
            const strapMat = new THREE.MeshLambertMaterial({ color: 0xAD1457 });
            [-0.1, 0.1].forEach(x => {
                const strap = new THREE.Mesh(
                    new THREE.BoxGeometry(0.04, 0.3, 0.02),
                    strapMat
                );
                strap.position.set(x, 0.15, 0.06);
                bag.add(strap);
            });
            
            bag.position.set(0, 0.9, -0.22);
            riya.add(bag);
            
            // Add pink ribbon in hair
            const ribbon = new THREE.Mesh(
                new THREE.BoxGeometry(0.15, 0.06, 0.04),
                new THREE.MeshLambertMaterial({ color: 0xE91E63 })
            );
            ribbon.position.set(0.1, 1.58, -0.05);
            riya.add(ribbon);
            
            riya.position.set(-25, 0, -10);
            
            GameScene.scene.add(riya);
            
            // Register for animation
            People.registerAnimation(riya, 'idle', {
                baseRotation: riya.rotation.y
            });
        } else {
            // Fallback to old method
            riya = new THREE.Group();
            const torso = this.createTorso(0xFFFFFF, 0xE91E63);
            riya.add(torso);
            
            const head = this.createDetailedHead({
                skinTone: this.skinTones.medium,
                hairColor: 0x1A1A1A,
                hairStyle: 'long',
                eyeColor: 0x3E2723,
                hasEyebrows: true,
                hasSmile: true,
                hasBindi: true
            });
            head.position.y = 1.9;
            riya.add(head);
            
            riya.add(this.createArm(this.skinTones.medium, 'left'));
            riya.add(this.createArm(this.skinTones.medium, 'right'));
            riya.add(this.createLegsWithSkirt(0x2196F3));
            riya.add(this.createShoes(0x1A1A1A));
            
            riya.position.set(-25, 0, -10);
            GameScene.scene.add(riya);
        }
        
        riya.userData = { name: 'Riya', type: 'main', isGirl: true };
        
        this.riya = { 
            group: riya,
            animations: {
                idle: this.createIdleAnimation(riya),
                wave: this.createWaveAnimation(riya),
                walk: this.createWalkAnimation(riya)
            },
            currentAnimation: 'idle'
        };
        this.npcs.push(this.riya);
        
        // Add name label
        this.addNameLabel(riya, '⭐ Riya', 0xE91E63);
    },
    
    // Create detailed head with facial features
    createDetailedHead({ skinTone, hairColor, hairStyle, eyeColor, hasEyebrows, hasSmile, hasBindi }) {
        const head = new THREE.Group();
        
        // Head shape (slightly oval)
        const headGeom = new THREE.SphereGeometry(0.35, 24, 24);
        headGeom.scale(1, 1.1, 0.95);
        const headMesh = new THREE.Mesh(
            headGeom,
            new THREE.MeshLambertMaterial({ color: skinTone })
        );
        headMesh.castShadow = true;
        head.add(headMesh);
        
        // Ears
        const earGeom = new THREE.SphereGeometry(0.08, 8, 8);
        const earMat = new THREE.MeshLambertMaterial({ color: skinTone });
        
        const leftEar = new THREE.Mesh(earGeom, earMat);
        leftEar.position.set(-0.33, 0, 0);
        head.add(leftEar);
        
        const rightEar = new THREE.Mesh(earGeom, earMat);
        rightEar.position.set(0.33, 0, 0);
        head.add(rightEar);
        
        // Eyes - larger and more expressive
        const eyeGroup = this.createEyes(eyeColor);
        eyeGroup.position.set(0, 0.05, 0.28);
        head.add(eyeGroup);
        
        // Eyebrows
        if (hasEyebrows) {
            const eyebrows = this.createEyebrows(hairColor);
            eyebrows.position.set(0, 0.18, 0.3);
            head.add(eyebrows);
        }
        
        // Nose
        const nose = this.createNose(skinTone);
        nose.position.set(0, -0.02, 0.32);
        head.add(nose);
        
        // Mouth
        const mouth = this.createMouth(hasSmile);
        mouth.position.set(0, -0.12, 0.3);
        head.add(mouth);
        
        // Bindi (small red dot)
        if (hasBindi) {
            const bindi = new THREE.Mesh(
                new THREE.CircleGeometry(0.025, 16),
                new THREE.MeshBasicMaterial({ color: 0xFF0000 })
            );
            bindi.position.set(0, 0.22, 0.34);
            head.add(bindi);
        }
        
        // Hair based on style
        const hair = this.createHair(hairColor, hairStyle);
        head.add(hair);
        
        return head;
    },
    
    // Create expressive eyes
    createEyes(irisColor) {
        const eyes = new THREE.Group();
        
        [-0.12, 0.12].forEach((x, i) => {
            const eyeGroup = new THREE.Group();
            
            // Eye white
            const eyeWhite = new THREE.Mesh(
                new THREE.SphereGeometry(0.06, 16, 16),
                new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
            );
            eyeGroup.add(eyeWhite);
            
            // Iris
            const iris = new THREE.Mesh(
                new THREE.CircleGeometry(0.04, 16),
                new THREE.MeshBasicMaterial({ color: irisColor })
            );
            iris.position.z = 0.055;
            eyeGroup.add(iris);
            
            // Pupil
            const pupil = new THREE.Mesh(
                new THREE.CircleGeometry(0.02, 16),
                new THREE.MeshBasicMaterial({ color: 0x000000 })
            );
            pupil.position.z = 0.057;
            eyeGroup.add(pupil);
            
            // Eye shine
            const shine = new THREE.Mesh(
                new THREE.CircleGeometry(0.01, 8),
                new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
            );
            shine.position.set(0.015, 0.015, 0.058);
            eyeGroup.add(shine);
            
            eyeGroup.position.x = x;
            eyes.add(eyeGroup);
        });
        
        return eyes;
    },
    
    // Create eyebrows
    createEyebrows(color) {
        const eyebrows = new THREE.Group();
        
        [-0.12, 0.12].forEach((x, i) => {
            const curve = new THREE.QuadraticBezierCurve3(
                new THREE.Vector3(-0.04, 0, 0),
                new THREE.Vector3(0, 0.02, 0),
                new THREE.Vector3(0.04, 0, 0)
            );
            const points = curve.getPoints(10);
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const material = new THREE.LineBasicMaterial({ color: color, linewidth: 2 });
            const eyebrow = new THREE.Line(geometry, material);
            eyebrow.position.x = x;
            eyebrows.add(eyebrow);
        });
        
        return eyebrows;
    },
    
    // Create nose
    createNose(skinTone) {
        const nose = new THREE.Group();
        
        // Simple triangular nose
        const noseGeom = new THREE.ConeGeometry(0.03, 0.08, 4);
        const noseMesh = new THREE.Mesh(
            noseGeom,
            new THREE.MeshLambertMaterial({ color: skinTone })
        );
        noseMesh.rotation.x = Math.PI;
        nose.add(noseMesh);
        
        return nose;
    },
    
    // Create mouth
    createMouth(isSmiling) {
        const mouth = new THREE.Group();
        
        if (isSmiling) {
            // Smiling mouth curve
            const curve = new THREE.QuadraticBezierCurve3(
                new THREE.Vector3(-0.06, 0, 0),
                new THREE.Vector3(0, -0.03, 0.01),
                new THREE.Vector3(0.06, 0, 0)
            );
            const points = curve.getPoints(15);
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const material = new THREE.LineBasicMaterial({ color: 0xCC6666, linewidth: 2 });
            const smile = new THREE.Line(geometry, material);
            mouth.add(smile);
        } else {
            // Neutral mouth
            const mouthMesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.08, 0.015, 0.01),
                new THREE.MeshBasicMaterial({ color: 0xCC6666 })
            );
            mouth.add(mouthMesh);
        }
        
        return mouth;
    },
    
    // Create different hair styles
    createHair(color, style) {
        const hair = new THREE.Group();
        const hairMat = new THREE.MeshLambertMaterial({ color: color });
        
        if (style === 'long') {
            // Top hair cap
            const topHair = new THREE.Mesh(
                new THREE.SphereGeometry(0.38, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2),
                hairMat
            );
            topHair.position.y = 0.05;
            hair.add(topHair);
            
            // Side hair (left)
            const leftHair = new THREE.Mesh(
                new THREE.BoxGeometry(0.15, 0.6, 0.1),
                hairMat
            );
            leftHair.position.set(-0.32, -0.2, 0);
            hair.add(leftHair);
            
            // Side hair (right)
            const rightHair = new THREE.Mesh(
                new THREE.BoxGeometry(0.15, 0.6, 0.1),
                hairMat
            );
            rightHair.position.set(0.32, -0.2, 0);
            hair.add(rightHair);
            
            // Back hair
            const backHair = new THREE.Mesh(
                new THREE.BoxGeometry(0.5, 0.8, 0.15),
                hairMat
            );
            backHair.position.set(0, -0.25, -0.2);
            hair.add(backHair);
            
            // Pony tail / braid
            const braid = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.05, 0.5, 8),
                hairMat
            );
            braid.position.set(0, -0.6, -0.15);
            hair.add(braid);
            
            // Hair ribbon
            const ribbon = new THREE.Mesh(
                new THREE.BoxGeometry(0.15, 0.06, 0.06),
                new THREE.MeshBasicMaterial({ color: 0xE91E63 })
            );
            ribbon.position.set(0, -0.35, -0.15);
            hair.add(ribbon);
            
        } else if (style === 'short') {
            // Short male hair
            const topHair = new THREE.Mesh(
                new THREE.SphereGeometry(0.37, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2),
                hairMat
            );
            topHair.position.y = 0.05;
            hair.add(topHair);
            
        } else if (style === 'bun') {
            // Hair with bun
            const topHair = new THREE.Mesh(
                new THREE.SphereGeometry(0.38, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2),
                hairMat
            );
            topHair.position.y = 0.05;
            hair.add(topHair);
            
            // Bun
            const bun = new THREE.Mesh(
                new THREE.SphereGeometry(0.15, 12, 12),
                hairMat
            );
            bun.position.set(0, 0.25, -0.25);
            hair.add(bun);
        }
        
        return hair;
    },
    
    // Create torso with clothing details
    createTorso(shirtColor, accentColor) {
        const torso = new THREE.Group();
        
        // Main body
        const bodyGeom = new THREE.BoxGeometry(0.7, 1.0, 0.4);
        const bodyMat = new THREE.MeshLambertMaterial({ color: shirtColor });
        const body = new THREE.Mesh(bodyGeom, bodyMat);
        body.position.y = 1.3;
        body.castShadow = true;
        torso.add(body);
        
        // Collar
        const collar = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.15, 0.42),
            new THREE.MeshLambertMaterial({ color: shirtColor })
        );
        collar.position.y = 1.82;
        torso.add(collar);
        
        // Buttons
        for (let i = 0; i < 3; i++) {
            const button = new THREE.Mesh(
                new THREE.CircleGeometry(0.03, 8),
                new THREE.MeshBasicMaterial({ color: accentColor })
            );
            button.position.set(0, 1.6 - i * 0.2, 0.21);
            torso.add(button);
        }
        
        return torso;
    },
    
    // Create arm with hand
    createArm(skinTone, side) {
        const arm = new THREE.Group();
        const x = side === 'left' ? -0.48 : 0.48;
        
        // Upper arm
        const upperArm = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.1, 0.45),
            new THREE.MeshLambertMaterial({ color: skinTone })
        );
        upperArm.position.set(x, 1.5, 0);
        arm.add(upperArm);
        
        // Lower arm
        const lowerArm = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.08, 0.4),
            new THREE.MeshLambertMaterial({ color: skinTone })
        );
        lowerArm.position.set(x, 1.1, 0);
        arm.add(lowerArm);
        
        // Hand
        const hand = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 12, 12),
            new THREE.MeshLambertMaterial({ color: skinTone })
        );
        hand.position.set(x, 0.85, 0);
        arm.add(hand);
        
        return arm;
    },
    
    // Create legs with skirt (for girls)
    createLegsWithSkirt(skirtColor) {
        const legs = new THREE.Group();
        
        // Skirt
        const skirtGeom = new THREE.CylinderGeometry(0.25, 0.4, 0.5, 12);
        const skirt = new THREE.Mesh(
            skirtGeom,
            new THREE.MeshLambertMaterial({ color: skirtColor })
        );
        skirt.position.y = 0.6;
        legs.add(skirt);
        
        // Left leg
        const leftLeg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.1, 0.6),
            new THREE.MeshLambertMaterial({ color: this.skinTones.medium })
        );
        leftLeg.position.set(-0.15, 0.3, 0);
        leftLeg.castShadow = true;
        legs.add(leftLeg);
        
        // Right leg
        const rightLeg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.1, 0.6),
            new THREE.MeshLambertMaterial({ color: this.skinTones.medium })
        );
        rightLeg.position.set(0.15, 0.3, 0);
        rightLeg.castShadow = true;
        legs.add(rightLeg);
        
        return legs;
    },
    
    // Create school bag
    createSchoolBag() {
        const bag = new THREE.Group();
        
        const bagBody = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.5, 0.2),
            new THREE.MeshLambertMaterial({ color: 0xE91E63 })
        );
        bag.add(bagBody);
        
        // Pocket
        const pocket = new THREE.Mesh(
            new THREE.BoxGeometry(0.25, 0.2, 0.05),
            new THREE.MeshLambertMaterial({ color: 0xC2185B })
        );
        pocket.position.set(0, -0.1, -0.12);
        bag.add(pocket);
        
        return bag;
    },
    
    // Create shoes
    createShoes(color) {
        const shoes = new THREE.Group();
        
        [-0.15, 0.15].forEach(x => {
            const shoe = new THREE.Mesh(
                new THREE.BoxGeometry(0.12, 0.06, 0.2),
                new THREE.MeshLambertMaterial({ color: color })
            );
            shoe.position.set(x, 0.03, 0.05);
            shoes.add(shoe);
        });
        
        return shoes;
    },
    
    // Create community helpers with detailed profession-specific looks
    createHelpers() {
        // Start animation system
        if (typeof People !== 'undefined') {
            People.startAnimations();
        }
        
        Object.entries(ChapterData.helpers).forEach(([id, data]) => {
            let helper;
            
            // Use People module if available for realistic characters
            if (typeof People !== 'undefined') {
                const config = this.getHelperConfigForPeople(id);
                const person = People.create(config);
                person.position.set(data.location.x, 0, data.location.z);
                
                GameScene.scene.add(person);
                
                // Create work scene with props around the helper
                const workScene = this.createWorkScene(id, data.location.x, data.location.z);
                if (workScene) {
                    GameScene.scene.add(workScene);
                    person.userData.workScene = workScene;
                }
                
                // Get job-specific animation type
                const animationType = this.getHelperAnimationType(id);
                
                // Register for animation - start with idle, can switch to job animation when focused
                const animEntry = People.registerAnimation(person, 'idle', {
                    baseRotation: person.rotation.y,
                    offset: Math.random() * Math.PI * 2,
                    head: person.userData?.headGroup,
                    arm: person.userData?.arms?.[1], // Right arm
                    tool: person.userData?.tool
                });
                
                // Store animation data for job-specific animations
                person.userData.animData = {
                    type: 'idle',
                    jobType: animationType,
                    phase: Math.random() * Math.PI * 2,
                    isWorking: false
                };
                
                // === REGISTER WITH NPC BEHAVIOR SYSTEM ===
                if (typeof NPCBehavior !== 'undefined') {
                    NPCBehavior.registerNPC(person, {
                        id: id,
                        name: data.name,
                        profession: this.getProfessionForBehavior(id),
                        homeLocation: { x: data.location.x + 20, y: 0, z: data.location.z + 20 },
                        workLocation: { x: data.location.x, y: 0, z: data.location.z },
                        walkSpeed: 1.5 + Math.random() * 0.5
                    });
                }
                
                // === REGISTER WITH ANIMATION SYSTEM ===
                if (typeof AnimationSystem !== 'undefined') {
                    AnimationSystem.registerCharacter(person, {
                        id: id,
                        animationSpeed: 0.8 + Math.random() * 0.4,
                        emotion: 'neutral'
                    });
                }
                
                // Add name label
                this.addNameLabel(person, `${data.emoji} ${data.name}`, config.labelColor || 0x2196F3);
                
                helper = {
                    id: id,
                    group: person,
                    data: data,
                    currentAnimation: 'idle',
                    jobAnimation: animationType,
                    animEntry: animEntry // Store reference to change animation
                };
            } else {
                // Fallback to old method
                helper = this.createDetailedHelper(id, data);
            }
            
            this.helpers[id] = helper;
            this.npcs.push(helper);
        });
    },
    
    // Create work scene with props specific to each helper's profession
    createWorkScene(helperId, x, z) {
        const scene = new THREE.Group();
        scene.position.set(x, 0, z);
        
        switch(helperId) {
            case 'teacher':
                // Blackboard and desk
                const blackboard = new THREE.Mesh(
                    new THREE.BoxGeometry(2.5, 1.5, 0.1),
                    new THREE.MeshLambertMaterial({ color: 0x1B5E20 })
                );
                blackboard.position.set(0, 1.5, -1.5);
                scene.add(blackboard);
                
                // Chalk tray
                const chalkTray = new THREE.Mesh(
                    new THREE.BoxGeometry(2.2, 0.08, 0.15),
                    new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
                );
                chalkTray.position.set(0, 0.7, -1.45);
                scene.add(chalkTray);
                
                // Teacher's desk
                const teacherDesk = new THREE.Mesh(
                    new THREE.BoxGeometry(1.2, 0.8, 0.6),
                    new THREE.MeshLambertMaterial({ color: 0x5D4037 })
                );
                teacherDesk.position.set(1.5, 0.4, -0.5);
                scene.add(teacherDesk);
                
                // Books on desk
                for (let i = 0; i < 3; i++) {
                    const book = new THREE.Mesh(
                        new THREE.BoxGeometry(0.15, 0.22, 0.12),
                        new THREE.MeshLambertMaterial({ color: [0xE53935, 0x1976D2, 0x4CAF50][i] })
                    );
                    book.position.set(1.3 + i * 0.2, 0.92, -0.5);
                    book.rotation.z = 0.1 * (i - 1);
                    scene.add(book);
                }
                break;
                
            case 'doctor':
                // Medical examination table
                const examTable = new THREE.Mesh(
                    new THREE.BoxGeometry(2, 0.5, 0.8),
                    new THREE.MeshLambertMaterial({ color: 0x90A4AE })
                );
                examTable.position.set(0, 0.5, 1.5);
                scene.add(examTable);
                
                // Patient pillow
                const pillow = new THREE.Mesh(
                    new THREE.BoxGeometry(0.4, 0.12, 0.3),
                    new THREE.MeshLambertMaterial({ color: 0xF5F0EB })
                );
                pillow.position.set(-0.7, 0.8, 1.5);
                scene.add(pillow);
                
                // Medicine cabinet
                const cabinet = new THREE.Mesh(
                    new THREE.BoxGeometry(0.6, 1.2, 0.3),
                    new THREE.MeshLambertMaterial({ color: 0xECEFF1 })
                );
                cabinet.position.set(-1.5, 0.6, 0);
                scene.add(cabinet);
                
                // Medical chart on stand
                const chartStand = new THREE.Group();
                const pole = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8),
                    new THREE.MeshLambertMaterial({ color: 0x9E9E9E })
                );
                pole.position.y = 0.75;
                chartStand.add(pole);
                const chart = new THREE.Mesh(
                    new THREE.BoxGeometry(0.6, 0.8, 0.02),
                    new THREE.MeshLambertMaterial({ color: 0xFFFDE7 })
                );
                chart.position.set(0, 1.4, 0.05);
                chartStand.add(chart);
                chartStand.position.set(1.5, 0, 0.5);
                scene.add(chartStand);
                break;
                
            case 'postman':
                // Bicycle
                const bicycle = this.createBicycle(0x1976D2);
                bicycle.position.set(1.5, 0, 0);
                bicycle.rotation.y = Math.PI * 0.3;
                scene.add(bicycle);
                
                // Mail bag on ground
                const mailBag = new THREE.Mesh(
                    new THREE.BoxGeometry(0.5, 0.4, 0.3),
                    new THREE.MeshLambertMaterial({ color: 0x795548 })
                );
                mailBag.position.set(-0.8, 0.2, 0.5);
                scene.add(mailBag);
                
                // Letters sticking out
                for (let i = 0; i < 5; i++) {
                    const letter = new THREE.Mesh(
                        new THREE.BoxGeometry(0.15, 0.1, 0.01),
                        new THREE.MeshBasicMaterial({ color: 0xFFFDE7 })
                    );
                    letter.position.set(-0.7 + i * 0.1, 0.45, 0.5);
                    letter.rotation.z = Math.random() * 0.3 - 0.15;
                    scene.add(letter);
                }
                break;
                
            case 'milkman':
                // Milk crate with bottles
                const crate = new THREE.Mesh(
                    new THREE.BoxGeometry(0.6, 0.3, 0.4),
                    new THREE.MeshLambertMaterial({ color: 0x5D4037 })
                );
                crate.position.set(-0.8, 0.15, 0.5);
                scene.add(crate);
                
                // Milk bottles in crate
                for (let i = 0; i < 6; i++) {
                    const bottle = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.05, 0.04, 0.25, 8),
                        new THREE.MeshLambertMaterial({ color: 0xF5F5F5, transparent: true, opacity: 0.8 })
                    );
                    bottle.position.set(-0.9 + (i % 3) * 0.15, 0.4, 0.4 + Math.floor(i / 3) * 0.12);
                    scene.add(bottle);
                }
                
                // Cycle
                const milkCycle = this.createBicycle(0x2E7D32);
                milkCycle.position.set(1.5, 0, 0);
                scene.add(milkCycle);
                break;
                
            case 'sweeper':
                // Trash pile
                const trashPile = new THREE.Group();
                for (let i = 0; i < 8; i++) {
                    const trash = new THREE.Mesh(
                        new THREE.SphereGeometry(0.08 + Math.random() * 0.08, 6, 6),
                        new THREE.MeshLambertMaterial({ color: [0x8D6E63, 0x4E342E, 0x6D4C41, 0xBCAAA4][i % 4] })
                    );
                    trash.position.set(
                        1 + Math.random() * 0.5 - 0.25,
                        0.05 + Math.random() * 0.1,
                        0.3 + Math.random() * 0.4
                    );
                    trashPile.add(trash);
                }
                scene.add(trashPile);
                
                // Dustbin nearby
                const dustbin = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.25, 0.2, 0.5, 12),
                    new THREE.MeshLambertMaterial({ color: 0x2E7D32 })
                );
                dustbin.position.set(1.8, 0.25, 0);
                scene.add(dustbin);
                
                // Dustpan
                const dustpan = new THREE.Mesh(
                    new THREE.BoxGeometry(0.3, 0.02, 0.25),
                    new THREE.MeshLambertMaterial({ color: 0x424242 })
                );
                dustpan.position.set(-0.5, 0.01, 0.8);
                dustpan.rotation.x = -0.1;
                scene.add(dustpan);
                break;
                
            case 'gardener':
                // Flower bed
                const flowerBed = new THREE.Mesh(
                    new THREE.BoxGeometry(2, 0.15, 1),
                    new THREE.MeshLambertMaterial({ color: 0x5D4037 })
                );
                flowerBed.position.set(0, 0.075, 1.5);
                scene.add(flowerBed);
                
                // Flowers in bed
                const flowerColors = [0xE91E63, 0xFFEB3B, 0x9C27B0, 0xFF5722, 0xF44336];
                for (let i = 0; i < 12; i++) {
                    const flower = new THREE.Group();
                    const stem = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.015, 0.015, 0.25, 6),
                        new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
                    );
                    stem.position.y = 0.125;
                    flower.add(stem);
                    const bloom = new THREE.Mesh(
                        new THREE.SphereGeometry(0.06, 8, 8),
                        new THREE.MeshLambertMaterial({ color: flowerColors[i % 5] })
                    );
                    bloom.position.y = 0.28;
                    flower.add(bloom);
                    flower.position.set(
                        -0.8 + (i % 6) * 0.3,
                        0.15,
                        1.3 + Math.floor(i / 6) * 0.3
                    );
                    scene.add(flower);
                }
                
                // Plant pots
                for (let i = 0; i < 3; i++) {
                    const pot = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.15, 0.1, 0.2, 8),
                        new THREE.MeshLambertMaterial({ color: 0xBF360C })
                    );
                    pot.position.set(-1.5 + i * 0.5, 0.1, 0);
                    scene.add(pot);
                    
                    const plant = new THREE.Mesh(
                        new THREE.SphereGeometry(0.15, 8, 8),
                        new THREE.MeshLambertMaterial({ color: 0x388E3C })
                    );
                    plant.position.set(-1.5 + i * 0.5, 0.3, 0);
                    scene.add(plant);
                }
                break;
                
            case 'electrician':
                // Ladder against light pole
                const ladder = new THREE.Group();
                const ladderSide1 = new THREE.Mesh(
                    new THREE.BoxGeometry(0.05, 3, 0.05),
                    new THREE.MeshLambertMaterial({ color: 0x9E9E9E })
                );
                ladderSide1.position.x = -0.2;
                ladder.add(ladderSide1);
                const ladderSide2 = ladderSide1.clone();
                ladderSide2.position.x = 0.2;
                ladder.add(ladderSide2);
                for (let i = 0; i < 8; i++) {
                    const rung = new THREE.Mesh(
                        new THREE.BoxGeometry(0.35, 0.03, 0.03),
                        new THREE.MeshLambertMaterial({ color: 0x757575 })
                    );
                    rung.position.y = -1.2 + i * 0.35;
                    ladder.add(rung);
                }
                ladder.position.set(0, 1.5, 0.8);
                ladder.rotation.x = 0.15;
                scene.add(ladder);
                
                // Light pole
                const lightPole = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.08, 0.1, 5, 8),
                    new THREE.MeshLambertMaterial({ color: 0x424242 })
                );
                lightPole.position.set(0, 2.5, 1);
                scene.add(lightPole);
                
                // Light fixture (being fixed)
                const fixture = new THREE.Mesh(
                    new THREE.BoxGeometry(0.5, 0.15, 0.3),
                    new THREE.MeshLambertMaterial({ color: 0x616161 })
                );
                fixture.position.set(0, 4.8, 1);
                scene.add(fixture);
                
                // Toolbox on ground
                const toolbox = new THREE.Mesh(
                    new THREE.BoxGeometry(0.4, 0.25, 0.2),
                    new THREE.MeshLambertMaterial({ color: 0xD32F2F })
                );
                toolbox.position.set(-1, 0.125, 0);
                scene.add(toolbox);
                break;
                
            case 'carpenter':
                // Workbench
                const workbench = new THREE.Mesh(
                    new THREE.BoxGeometry(2, 0.8, 0.8),
                    new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
                );
                workbench.position.set(0, 0.4, 1);
                scene.add(workbench);
                
                // Sawhorses
                for (let i = 0; i < 2; i++) {
                    const sawhorse = new THREE.Group();
                    const top = new THREE.Mesh(
                        new THREE.BoxGeometry(0.8, 0.06, 0.15),
                        new THREE.MeshLambertMaterial({ color: 0x5D4037 })
                    );
                    top.position.y = 0.5;
                    sawhorse.add(top);
                    for (let j = 0; j < 4; j++) {
                        const leg = new THREE.Mesh(
                            new THREE.BoxGeometry(0.04, 0.5, 0.04),
                            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
                        );
                        leg.position.set((j < 2 ? -0.3 : 0.3), 0.25, (j % 2 === 0 ? -0.04 : 0.04));
                        leg.rotation.z = (j < 2 ? 0.1 : -0.1);
                        sawhorse.add(leg);
                    }
                    sawhorse.position.set(-1.5 + i * 3, 0, -0.5);
                    scene.add(sawhorse);
                }
                
                // Wood planks
                for (let i = 0; i < 4; i++) {
                    const plank = new THREE.Mesh(
                        new THREE.BoxGeometry(1.5, 0.05, 0.2),
                        new THREE.MeshLambertMaterial({ color: 0xD7CCC8 })
                    );
                    plank.position.set(-1.2, 0.1 + i * 0.06, 0.5);
                    scene.add(plank);
                }
                
                // Sawdust on ground
                for (let i = 0; i < 15; i++) {
                    const dust = new THREE.Mesh(
                        new THREE.BoxGeometry(0.03, 0.01, 0.03),
                        new THREE.MeshLambertMaterial({ color: 0xFFE0B2 })
                    );
                    dust.position.set(
                        Math.random() * 2 - 1,
                        0.005,
                        0.8 + Math.random() * 0.5
                    );
                    scene.add(dust);
                }
                break;
                
            case 'mason':
                // Brick pile
                const brickPile = new THREE.Group();
                for (let layer = 0; layer < 3; layer++) {
                    for (let i = 0; i < 4 - layer; i++) {
                        const brick = new THREE.Mesh(
                            new THREE.BoxGeometry(0.25, 0.1, 0.12),
                            new THREE.MeshLambertMaterial({ color: 0xBF360C })
                        );
                        brick.position.set(
                            -0.4 + i * 0.28 + layer * 0.14,
                            0.05 + layer * 0.11,
                            1.2
                        );
                        brickPile.add(brick);
                    }
                }
                scene.add(brickPile);
                
                // Partial wall being built
                const partialWall = new THREE.Group();
                for (let row = 0; row < 5; row++) {
                    for (let col = 0; col < 6; col++) {
                        if (row >= 3 && col >= 4) continue; // Incomplete part
                        const brick = new THREE.Mesh(
                            new THREE.BoxGeometry(0.25, 0.1, 0.12),
                            new THREE.MeshLambertMaterial({ color: 0xD84315 })
                        );
                        brick.position.set(
                            col * 0.27 + (row % 2) * 0.135,
                            row * 0.11 + 0.05,
                            0
                        );
                        partialWall.add(brick);
                    }
                }
                partialWall.position.set(0.5, 0, 1.8);
                scene.add(partialWall);
                
                // Cement mixer bucket
                const cementBucket = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.25, 0.2, 0.35, 12),
                    new THREE.MeshLambertMaterial({ color: 0x757575 })
                );
                cementBucket.position.set(-1, 0.175, 0.5);
                scene.add(cementBucket);
                
                // Cement inside
                const cement = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.22, 0.22, 0.1, 12),
                    new THREE.MeshLambertMaterial({ color: 0x9E9E9E })
                );
                cement.position.set(-1, 0.3, 0.5);
                scene.add(cement);
                break;
                
            case 'shopkeeper':
                // Shop counter
                const counter = new THREE.Mesh(
                    new THREE.BoxGeometry(2, 1, 0.5),
                    new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
                );
                counter.position.set(0, 0.5, 1);
                scene.add(counter);
                
                // Display goods on counter
                const goods = [
                    { geo: new THREE.BoxGeometry(0.15, 0.2, 0.1), color: 0xFFC107, x: -0.6 },
                    { geo: new THREE.CylinderGeometry(0.08, 0.08, 0.2, 8), color: 0x4CAF50, x: -0.3 },
                    { geo: new THREE.BoxGeometry(0.12, 0.15, 0.08), color: 0xF44336, x: 0 },
                    { geo: new THREE.SphereGeometry(0.08, 8, 8), color: 0xFF9800, x: 0.3 },
                    { geo: new THREE.BoxGeometry(0.18, 0.12, 0.12), color: 0x2196F3, x: 0.6 }
                ];
                goods.forEach(g => {
                    const item = new THREE.Mesh(g.geo, new THREE.MeshLambertMaterial({ color: g.color }));
                    item.position.set(g.x, 1.1, 1);
                    scene.add(item);
                });
                
                // Scale on counter
                const scaleBase = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.15, 0.18, 0.05, 12),
                    new THREE.MeshLambertMaterial({ color: 0x424242 })
                );
                scaleBase.position.set(0.8, 1.05, 1);
                scene.add(scaleBase);
                break;
                
            case 'garbageCollector':
                // Garbage truck (simplified)
                const truck = new THREE.Group();
                const truckBody = new THREE.Mesh(
                    new THREE.BoxGeometry(2.5, 1.2, 1.2),
                    new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
                );
                truckBody.position.y = 0.8;
                truck.add(truckBody);
                
                const cabin = new THREE.Mesh(
                    new THREE.BoxGeometry(0.8, 0.9, 1.1),
                    new THREE.MeshLambertMaterial({ color: 0x388E3C })
                );
                cabin.position.set(1.4, 0.65, 0);
                truck.add(cabin);
                
                // Wheels
                for (let i = 0; i < 4; i++) {
                    const wheel = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.25, 0.25, 0.15, 12),
                        new THREE.MeshLambertMaterial({ color: 0x212121 })
                    );
                    wheel.rotation.x = Math.PI / 2;
                    wheel.position.set(i < 2 ? -0.8 : 0.8, 0.25, i % 2 === 0 ? 0.6 : -0.6);
                    truck.add(wheel);
                }
                truck.position.set(2, 0, 0);
                truck.rotation.y = Math.PI * 0.3;
                scene.add(truck);
                
                // Trash bins
                for (let i = 0; i < 2; i++) {
                    const bin = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.25, 0.2, 0.6, 10),
                        new THREE.MeshLambertMaterial({ color: 0x616161 })
                    );
                    bin.position.set(-1 - i * 0.7, 0.3, 0.5);
                    scene.add(bin);
                }
                break;
                
            case 'deliveryPerson':
                // Delivery scooter
                const scooter = new THREE.Group();
                const scooterBody = new THREE.Mesh(
                    new THREE.BoxGeometry(0.4, 0.5, 1.2),
                    new THREE.MeshLambertMaterial({ color: 0xF44336 })
                );
                scooterBody.position.set(0, 0.5, 0);
                scooter.add(scooterBody);
                
                // Delivery box on back
                const deliveryBox = new THREE.Mesh(
                    new THREE.BoxGeometry(0.5, 0.4, 0.4),
                    new THREE.MeshLambertMaterial({ color: 0xFFEB3B })
                );
                deliveryBox.position.set(0, 0.8, -0.5);
                scooter.add(deliveryBox);
                
                // Wheels
                const frontWheel = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.2, 0.2, 0.1, 12),
                    new THREE.MeshLambertMaterial({ color: 0x212121 })
                );
                frontWheel.rotation.x = Math.PI / 2;
                frontWheel.position.set(0, 0.2, 0.5);
                scooter.add(frontWheel);
                const backWheel = frontWheel.clone();
                backWheel.position.z = -0.4;
                scooter.add(backWheel);
                
                scooter.position.set(1.5, 0, 0);
                scooter.rotation.y = -Math.PI * 0.2;
                scene.add(scooter);
                
                // Packages being delivered
                for (let i = 0; i < 3; i++) {
                    const pkg = new THREE.Mesh(
                        new THREE.BoxGeometry(0.25 + Math.random() * 0.1, 0.2 + Math.random() * 0.1, 0.2),
                        new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
                    );
                    pkg.position.set(-1 + i * 0.4, 0.15, 0.8);
                    scene.add(pkg);
                }
                break;
        }
        
        return scene;
    },
    
    // Create simple bicycle
    createBicycle(color) {
        const bike = new THREE.Group();
        
        // Frame
        const frame = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.05, 0.05),
            new THREE.MeshLambertMaterial({ color: color })
        );
        frame.position.set(0, 0.5, 0);
        frame.rotation.z = 0.2;
        bike.add(frame);
        
        // Seat post
        const seatPost = new THREE.Mesh(
            new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6),
            new THREE.MeshLambertMaterial({ color: color })
        );
        seatPost.position.set(-0.2, 0.65, 0);
        bike.add(seatPost);
        
        // Seat
        const seat = new THREE.Mesh(
            new THREE.BoxGeometry(0.15, 0.03, 0.1),
            new THREE.MeshLambertMaterial({ color: 0x3E2723 })
        );
        seat.position.set(-0.2, 0.87, 0);
        bike.add(seat);
        
        // Wheels
        for (let i = 0; i < 2; i++) {
            const wheel = new THREE.Mesh(
                new THREE.TorusGeometry(0.25, 0.03, 8, 16),
                new THREE.MeshLambertMaterial({ color: 0x212121 })
            );
            wheel.rotation.x = Math.PI / 2;
            wheel.position.set(i === 0 ? 0.4 : -0.4, 0.25, 0);
            bike.add(wheel);
        }
        
        // Handlebars
        const handlebar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6),
            new THREE.MeshLambertMaterial({ color: 0x9E9E9E })
        );
        handlebar.rotation.x = Math.PI / 2;
        handlebar.position.set(0.4, 0.7, 0);
        bike.add(handlebar);
        
        return bike;
    },
    
    // Map helper IDs to profession types for NPCBehavior
    getProfessionForBehavior(id) {
        const professionMap = {
            teacher: 'teacher',
            doctor: 'doctor',
            postman: 'postman',
            milkman: 'farmer',
            sweeper: 'sweeper',
            gardener: 'farmer',
            electrician: 'shopkeeper',
            carpenter: 'shopkeeper',
            mason: 'shopkeeper',
            shopkeeper: 'shopkeeper',
            garbageCollector: 'sweeper',
            deliveryPerson: 'postman'
        };
        return professionMap[id] || 'villager';
    },
    
    // Get job-specific animation type for helper
    getHelperAnimationType(id) {
        const animationMap = {
            teacher: 'teaching',
            doctor: 'doctoring',
            postman: 'delivering',
            milkman: 'carrying',
            sweeper: 'sweeping',
            gardener: 'watering',
            electrician: 'fixing',
            carpenter: 'sawing',
            mason: 'building',
            shopkeeper: 'serving',
            garbageCollector: 'collecting',
            deliveryPerson: 'delivering'
        };
        return animationMap[id] || 'idle';
    },
    
    // Config mapping for People module
    getHelperConfigForPeople(id) {
        const configs = {
            teacher: { shirtColor: 0x3F51B5, skinColor: 0xE0AC69, pantsColor: 0x1A237E, hairColor: 0x1A1A1A, isFemale: true, profession: 'teacher', labelColor: 0x3F51B5 },
            doctor: { shirtColor: 0xE3F2FD, skinColor: 0xFFDBAC, pantsColor: 0xE3F2FD, hairColor: 0x3E2723, profession: 'doctor', labelColor: 0xF44336 },
            postman: { shirtColor: 0x795548, skinColor: 0xC68642, pantsColor: 0x5D4037, hairColor: 0x1A1A1A, profession: 'postman', labelColor: 0x795548 },
            milkman: { shirtColor: 0xF5F0EB, skinColor: 0xE0AC69, pantsColor: 0x424242, hairColor: 0x3E2723, hasTool: 'bucket', labelColor: 0x9E9E9E },
            sweeper: { shirtColor: 0xFF9800, skinColor: 0xC68642, pantsColor: 0xFF6F00, hairColor: 0x1A1A1A, hasTool: 'broom', labelColor: 0xFF9800 },
            gardener: { shirtColor: 0x4CAF50, skinColor: 0xE0AC69, pantsColor: 0x388E3C, hairColor: 0x3E2723, isFemale: true, labelColor: 0x4CAF50 },
            electrician: { shirtColor: 0x2196F3, skinColor: 0xFFDBAC, pantsColor: 0x1565C0, hairColor: 0x1A1A1A, labelColor: 0x2196F3 },
            carpenter: { shirtColor: 0x8D6E63, skinColor: 0xC68642, pantsColor: 0x5D4037, hairColor: 0x1A1A1A, labelColor: 0x8D6E63 },
            mason: { shirtColor: 0x9E9E9E, skinColor: 0xE0AC69, pantsColor: 0x616161, hairColor: 0x1A1A1A, labelColor: 0x9E9E9E },
            shopkeeper: { shirtColor: 0xFFE0B2, skinColor: 0xC68642, pantsColor: 0x5D4037, hairColor: 0x1A1A1A, hasApron: true, labelColor: 0xFF9800 },
            garbageCollector: { shirtColor: 0x4CAF50, skinColor: 0x8D5524, pantsColor: 0x388E3C, hairColor: 0x1A1A1A, labelColor: 0x4CAF50 },
            deliveryPerson: { shirtColor: 0xF44336, skinColor: 0xFFDBAC, pantsColor: 0x424242, hairColor: 0x3E2723, hasBag: true, labelColor: 0xF44336 }
        };
        return configs[id] || { shirtColor: 0x2196F3, skinColor: 0xFFDBAC, pantsColor: 0x424242, hairColor: 0x1A1A1A };
    },
    
    // Create detailed helper character
    createDetailedHelper(id, data) {
        const character = new THREE.Group();
        const config = this.getHelperConfig(id);
        
        // Body with uniform
        const torso = this.createHelperTorso(config);
        character.add(torso);
        
        // Head with appropriate features
        const head = this.createDetailedHead({
            skinTone: config.skinTone,
            hairColor: config.hairColor,
            hairStyle: config.hairStyle,
            eyeColor: 0x3E2723,
            hasEyebrows: true,
            hasSmile: true,
            hasBindi: config.isGirl && Math.random() > 0.5
        });
        head.position.y = 1.9;
        character.add(head);
        
        // Profession-specific headwear
        if (config.hat) {
            const hat = this.createHelperHat(config.hat, config.hatColor);
            hat.position.y = 2.4;
            character.add(hat);
        }
        
        // Arms
        const leftArm = this.createArm(config.skinTone, 'left');
        const rightArm = this.createArm(config.skinTone, 'right');
        character.add(leftArm, rightArm);
        
        // Legs
        const legs = config.isGirl 
            ? this.createLegsWithSkirt(config.pantsColor)
            : this.createPantLegs(config.pantsColor);
        character.add(legs);
        
        // Shoes
        const shoes = this.createShoes(config.shoeColor);
        character.add(shoes);
        
        // Profession-specific tool/item
        this.addProfessionItem(character, id, config);
        
        character.position.set(data.location.x, 0, data.location.z);
        character.userData = {
            id: id,
            name: data.name,
            type: 'helper',
            description: data.description,
            tools: data.tools
        };
        
        GameScene.scene.add(character);
        
        // Add name label with profession emoji
        this.addNameLabel(character, `${data.emoji} ${data.name}`, config.labelColor);
        
        return {
            id: id,
            group: character,
            data: data,
            animations: {
                idle: this.createIdleAnimation(character),
                work: this.createWorkAnimation(character, id)
            },
            currentAnimation: 'idle'
        };
    },
    
    // Get detailed config for each helper
    getHelperConfig(id) {
        const configs = {
            teacher: {
                skinTone: this.skinTones.medium,
                hairColor: 0x1A1A1A,
                hairStyle: 'bun',
                shirtColor: 0x2196F3,
                pantsColor: 0x1565C0,
                shoeColor: 0x5D4037,
                hat: null,
                isGirl: true,
                labelColor: 0x2196F3
            },
            doctor: {
                skinTone: this.skinTones.light,
                hairColor: 0x3E2723,
                hairStyle: 'short',
                shirtColor: 0xF5F0EB,
                pantsColor: 0xF5F0EB,
                shoeColor: 0xF5F0EB,
                hat: 'cap',
                hatColor: 0xF5F0EB,
                isGirl: false,
                labelColor: 0xF44336
            },
            postman: {
                skinTone: this.skinTones.tan,
                hairColor: 0x1A1A1A,
                hairStyle: 'short',
                shirtColor: 0x795548,
                pantsColor: 0x5D4037,
                shoeColor: 0x3E2723,
                hat: 'postman',
                hatColor: 0x795548,
                isGirl: false,
                labelColor: 0x795548
            },
            milkman: {
                skinTone: this.skinTones.medium,
                hairColor: 0x3E2723,
                hairStyle: 'short',
                shirtColor: 0xFFFFFF,
                pantsColor: 0x424242,
                shoeColor: 0x5D4037,
                hat: null,
                isGirl: false,
                labelColor: 0x9E9E9E
            },
            sweeper: {
                skinTone: this.skinTones.tan,
                hairColor: 0x1A1A1A,
                hairStyle: 'short',
                shirtColor: 0xFF9800,
                pantsColor: 0xFF6F00,
                shoeColor: 0x5D4037,
                hat: null,
                isGirl: false,
                labelColor: 0xFF9800
            },
            gardener: {
                skinTone: this.skinTones.medium,
                hairColor: 0x3E2723,
                hairStyle: 'long',
                shirtColor: 0x4CAF50,
                pantsColor: 0x388E3C,
                shoeColor: 0x5D4037,
                hat: 'sun',
                hatColor: 0xFFEB3B,
                isGirl: true,
                labelColor: 0x4CAF50
            },
            electrician: {
                skinTone: this.skinTones.tan,
                hairColor: 0x1A1A1A,
                hairStyle: 'short',
                shirtColor: 0x607D8B,
                pantsColor: 0x455A64,
                shoeColor: 0x212121,
                hat: 'helmet',
                hatColor: 0xFFEB3B,
                isGirl: false,
                labelColor: 0xFFEB3B
            },
            carpenter: {
                skinTone: this.skinTones.brown,
                hairColor: 0x1A1A1A,
                hairStyle: 'short',
                shirtColor: 0x8D6E63,
                pantsColor: 0x5D4037,
                shoeColor: 0x3E2723,
                hat: null,
                isGirl: false,
                labelColor: 0x8D6E63
            },
            mason: {
                skinTone: this.skinTones.brown,
                hairColor: 0x1A1A1A,
                hairStyle: 'short',
                shirtColor: 0x9E9E9E,
                pantsColor: 0x616161,
                shoeColor: 0x424242,
                hat: 'helmet',
                hatColor: 0xFFFFFF,
                isGirl: false,
                labelColor: 0x9E9E9E
            },
            shopkeeper: {
                skinTone: this.skinTones.medium,
                hairColor: 0x3E2723,
                hairStyle: 'short',
                shirtColor: 0x9C27B0,
                pantsColor: 0x424242,
                shoeColor: 0x5D4037,
                hat: null,
                isGirl: false,
                labelColor: 0x9C27B0
            },
            garbageCollector: {
                skinTone: this.skinTones.tan,
                hairColor: 0x1A1A1A,
                hairStyle: 'short',
                shirtColor: 0x388E3C,
                pantsColor: 0x2E7D32,
                shoeColor: 0x1B5E20,
                hat: 'cap',
                hatColor: 0x388E3C,
                isGirl: false,
                labelColor: 0x388E3C
            },
            deliveryPerson: {
                skinTone: this.skinTones.medium,
                hairColor: 0x1A1A1A,
                hairStyle: 'short',
                shirtColor: 0xFF5722,
                pantsColor: 0x424242,
                shoeColor: 0x212121,
                hat: 'helmet',
                hatColor: 0xFF5722,
                isGirl: false,
                labelColor: 0xFF5722
            }
        };
        
        return configs[id] || configs.teacher;
    },
    
    // Create helper torso with uniform
    createHelperTorso(config) {
        const torso = new THREE.Group();
        
        // Main body
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.7, 1.0, 0.4),
            new THREE.MeshLambertMaterial({ color: config.shirtColor })
        );
        body.position.y = 1.3;
        body.castShadow = true;
        torso.add(body);
        
        // Collar
        const collar = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.12, 0.42),
            new THREE.MeshLambertMaterial({ color: config.shirtColor })
        );
        collar.position.y = 1.82;
        torso.add(collar);
        
        return torso;
    },
    
    // Create pants/legs for male characters
    createPantLegs(color) {
        const legs = new THREE.Group();
        
        // Pants upper
        const pantsUpper = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.3, 0.35),
            new THREE.MeshLambertMaterial({ color: color })
        );
        pantsUpper.position.y = 0.7;
        legs.add(pantsUpper);
        
        // Left leg
        const leftLeg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.1, 0.08, 0.7),
            new THREE.MeshLambertMaterial({ color: color })
        );
        leftLeg.position.set(-0.15, 0.35, 0);
        leftLeg.castShadow = true;
        legs.add(leftLeg);
        
        // Right leg
        const rightLeg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.1, 0.08, 0.7),
            new THREE.MeshLambertMaterial({ color: color })
        );
        rightLeg.position.set(0.15, 0.35, 0);
        rightLeg.castShadow = true;
        legs.add(rightLeg);
        
        return legs;
    },
    
    // Create profession-specific hats
    createHelperHat(type, color) {
        const hat = new THREE.Group();
        
        switch (type) {
            case 'cap':
                const cap = new THREE.Mesh(
                    new THREE.SphereGeometry(0.25, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2),
                    new THREE.MeshLambertMaterial({ color: color })
                );
                hat.add(cap);
                // Brim
                const brim = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.15, 0.2, 0.05, 12, 1, false, 0, Math.PI),
                    new THREE.MeshLambertMaterial({ color: color })
                );
                brim.rotation.x = Math.PI / 2;
                brim.position.set(0, -0.1, 0.2);
                hat.add(brim);
                break;
                
            case 'helmet':
                const helmet = new THREE.Mesh(
                    new THREE.SphereGeometry(0.3, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2),
                    new THREE.MeshLambertMaterial({ color: color })
                );
                hat.add(helmet);
                break;
                
            case 'sun':
                const sunHat = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.35, 0.35, 0.1, 16),
                    new THREE.MeshLambertMaterial({ color: color })
                );
                sunHat.position.y = 0.1;
                hat.add(sunHat);
                const crown = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.2, 0.2, 0.15, 16),
                    new THREE.MeshLambertMaterial({ color: color })
                );
                crown.position.y = 0.2;
                hat.add(crown);
                break;
                
            case 'postman':
                const postmanCap = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.22, 0.25, 0.15, 8),
                    new THREE.MeshLambertMaterial({ color: color })
                );
                hat.add(postmanCap);
                const visor = new THREE.Mesh(
                    new THREE.BoxGeometry(0.25, 0.03, 0.15),
                    new THREE.MeshLambertMaterial({ color: 0x1A1A1A })
                );
                visor.position.set(0, -0.05, 0.2);
                visor.rotation.x = -0.2;
                hat.add(visor);
                break;
        }
        
        return hat;
    },
    
    // Add profession-specific items/tools
    addProfessionItem(character, id, config) {
        const items = new THREE.Group();
        
        switch (id) {
            case 'teacher':
                // Book and pointer
                const book = new THREE.Mesh(
                    new THREE.BoxGeometry(0.3, 0.4, 0.05),
                    new THREE.MeshLambertMaterial({ color: 0xF44336 })
                );
                book.position.set(0.5, 1.0, 0.2);
                book.rotation.z = 0.3;
                items.add(book);
                break;
                
            case 'doctor':
                // Stethoscope
                const stethTube = new THREE.Mesh(
                    new THREE.TorusGeometry(0.15, 0.015, 8, 16, Math.PI),
                    new THREE.MeshBasicMaterial({ color: 0x424242 })
                );
                stethTube.position.set(0, 1.7, 0.25);
                items.add(stethTube);
                
                // Clipboard
                const clipboard = new THREE.Mesh(
                    new THREE.BoxGeometry(0.25, 0.35, 0.03),
                    new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
                );
                clipboard.position.set(-0.5, 1.0, 0.1);
                items.add(clipboard);
                break;
                
            case 'postman':
                // Mail bag
                const mailBag = new THREE.Mesh(
                    new THREE.BoxGeometry(0.35, 0.4, 0.15),
                    new THREE.MeshLambertMaterial({ color: 0x5D4037 })
                );
                mailBag.position.set(0.45, 1.0, 0);
                items.add(mailBag);
                
                // Letter sticking out
                const letter = new THREE.Mesh(
                    new THREE.BoxGeometry(0.15, 0.1, 0.01),
                    new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
                );
                letter.position.set(0.45, 1.25, 0.08);
                items.add(letter);
                break;
                
            case 'milkman':
                // Milk crate
                const crate = new THREE.Mesh(
                    new THREE.BoxGeometry(0.4, 0.25, 0.3),
                    new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
                );
                crate.position.set(0.5, 0.5, 0);
                items.add(crate);
                
                // Milk bottles
                for (let i = 0; i < 3; i++) {
                    const bottle = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.04, 0.05, 0.2, 8),
                        new THREE.MeshLambertMaterial({ color: 0xFFFFFF })
                    );
                    bottle.position.set(0.4 + i * 0.1, 0.75, 0);
                    items.add(bottle);
                }
                break;
                
            case 'sweeper':
                // Broom
                const broomStick = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.025, 0.025, 1.5),
                    new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
                );
                broomStick.position.set(0.5, 1.2, 0);
                broomStick.rotation.z = 0.2;
                items.add(broomStick);
                
                const broomHead = new THREE.Mesh(
                    new THREE.BoxGeometry(0.3, 0.3, 0.08),
                    new THREE.MeshLambertMaterial({ color: 0xFFEB3B })
                );
                broomHead.position.set(0.65, 0.45, 0);
                items.add(broomHead);
                break;
                
            case 'gardener':
                // Watering can
                const can = new THREE.Group();
                const canBody = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.12, 0.15, 0.25, 12),
                    new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
                );
                can.add(canBody);
                
                const canSpout = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.02, 0.04, 0.2, 8),
                    new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
                );
                canSpout.position.set(0.15, 0.1, 0);
                canSpout.rotation.z = -0.5;
                can.add(canSpout);
                
                can.position.set(0.55, 0.8, 0);
                items.add(can);
                
                // Flower pot
                const pot = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.1, 0.08, 0.15, 12),
                    new THREE.MeshLambertMaterial({ color: 0xD84315 })
                );
                pot.position.set(-0.5, 0.5, 0);
                items.add(pot);
                
                // Plant
                const plant = new THREE.Mesh(
                    new THREE.SphereGeometry(0.12, 8, 8),
                    new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
                );
                plant.position.set(-0.5, 0.7, 0);
                items.add(plant);
                break;
                
            case 'electrician':
                // Toolbox
                const toolbox = new THREE.Mesh(
                    new THREE.BoxGeometry(0.3, 0.2, 0.15),
                    new THREE.MeshLambertMaterial({ color: 0xF44336 })
                );
                toolbox.position.set(0.5, 0.5, 0);
                items.add(toolbox);
                
                // Wire coil
                const coil = new THREE.Mesh(
                    new THREE.TorusGeometry(0.1, 0.02, 8, 16),
                    new THREE.MeshBasicMaterial({ color: 0xFFEB3B })
                );
                coil.position.set(-0.45, 1.0, 0.2);
                items.add(coil);
                break;
                
            case 'carpenter':
                // Saw
                const saw = new THREE.Group();
                const sawBlade = new THREE.Mesh(
                    new THREE.BoxGeometry(0.4, 0.15, 0.01),
                    new THREE.MeshLambertMaterial({ color: 0xBDBDBD })
                );
                saw.add(sawBlade);
                const sawHandle = new THREE.Mesh(
                    new THREE.BoxGeometry(0.12, 0.1, 0.05),
                    new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
                );
                sawHandle.position.set(-0.2, 0.05, 0);
                saw.add(sawHandle);
                saw.position.set(0.55, 0.8, 0.1);
                saw.rotation.z = -0.3;
                items.add(saw);
                
                // Wood planks
                const plank = new THREE.Mesh(
                    new THREE.BoxGeometry(0.5, 0.1, 0.08),
                    new THREE.MeshLambertMaterial({ color: 0xD7CCC8 })
                );
                plank.position.set(-0.3, 0.4, 0.3);
                items.add(plank);
                break;
                
            case 'mason':
                // Trowel
                const trowel = new THREE.Group();
                const trowelBlade = new THREE.Mesh(
                    new THREE.BoxGeometry(0.1, 0.15, 0.01),
                    new THREE.MeshLambertMaterial({ color: 0xBDBDBD })
                );
                trowel.add(trowelBlade);
                const trowelHandle = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.02, 0.02, 0.12),
                    new THREE.MeshLambertMaterial({ color: 0x5D4037 })
                );
                trowelHandle.position.set(0, -0.13, 0);
                trowelHandle.rotation.x = Math.PI / 2;
                trowel.add(trowelHandle);
                trowel.position.set(0.5, 1.0, 0.15);
                items.add(trowel);
                
                // Bricks
                for (let i = 0; i < 3; i++) {
                    const brick = new THREE.Mesh(
                        new THREE.BoxGeometry(0.15, 0.08, 0.08),
                        new THREE.MeshLambertMaterial({ color: 0xD84315 })
                    );
                    brick.position.set(-0.4, 0.3 + i * 0.1, 0.2);
                    items.add(brick);
                }
                break;
                
            case 'shopkeeper':
                // Counter/register
                const register = new THREE.Mesh(
                    new THREE.BoxGeometry(0.3, 0.2, 0.2),
                    new THREE.MeshLambertMaterial({ color: 0x424242 })
                );
                register.position.set(0.4, 0.8, 0.2);
                items.add(register);
                
                // Goods basket
                const basket = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.15, 0.12, 0.2, 8),
                    new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
                );
                basket.position.set(-0.45, 0.5, 0);
                items.add(basket);
                break;
                
            case 'garbageCollector':
                // Garbage bin
                const bin = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.2, 0.25, 0.5, 12),
                    new THREE.MeshLambertMaterial({ color: 0x388E3C })
                );
                bin.position.set(0.55, 0.6, 0);
                items.add(bin);
                
                // Gloves (colored hands)
                const glove = new THREE.Mesh(
                    new THREE.SphereGeometry(0.1, 8, 8),
                    new THREE.MeshLambertMaterial({ color: 0xFFEB3B })
                );
                glove.position.set(-0.48, 0.85, 0);
                items.add(glove);
                break;
                
            case 'deliveryPerson':
                // Package box
                const package1 = new THREE.Mesh(
                    new THREE.BoxGeometry(0.3, 0.25, 0.2),
                    new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
                );
                package1.position.set(0.45, 1.1, 0);
                items.add(package1);
                
                // Delivery bag
                const deliveryBag = new THREE.Mesh(
                    new THREE.BoxGeometry(0.35, 0.4, 0.2),
                    new THREE.MeshLambertMaterial({ color: 0xFF5722 })
                );
                deliveryBag.position.set(0, 1.1, -0.35);
                items.add(deliveryBag);
                break;
        }
        
        character.add(items);
    },
    
    // Add floating name label above character
    addNameLabel(character, text, color) {
        // Create canvas for text
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;
        
        // Background
        context.fillStyle = 'rgba(255, 255, 255, 0.9)';
        context.roundRect(0, 0, 256, 64, 10);
        context.fill();
        
        // Border
        context.strokeStyle = '#' + color.toString(16).padStart(6, '0');
        context.lineWidth = 4;
        context.roundRect(2, 2, 252, 60, 10);
        context.stroke();
        
        // Text
        context.fillStyle = '#333333';
        context.font = 'bold 28px Nunito, sans-serif';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(text, 128, 32);
        
        // Create texture and sprite
        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ 
            map: texture,
            transparent: true
        });
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.scale.set(2, 0.5, 1);
        sprite.position.y = 3.0;
        
        character.add(sprite);
    },
    
    // Create idle animation
    createIdleAnimation(character) {
        return {
            update: (time) => {
                // Gentle breathing motion
                const breathe = Math.sin(time * 2) * 0.02;
                character.scale.y = 1 + breathe;
                
                // Slight sway
                const sway = Math.sin(time * 1.5) * 0.02;
                character.rotation.z = sway;
            }
        };
    },
    
    // Create wave animation
    createWaveAnimation(character) {
        return {
            update: (time) => {
                // Wave motion for right arm (simplified)
                const wave = Math.sin(time * 5) * 0.3;
                // In a full implementation, we'd animate the arm bone
            }
        };
    },
    
    // Create walk animation
    createWalkAnimation(character) {
        return {
            update: (time) => {
                // Bob up and down
                character.position.y = Math.abs(Math.sin(time * 8)) * 0.1;
            }
        };
    },
    
    // Create work animation specific to profession
    createWorkAnimation(character, helperId) {
        return {
            update: (time) => {
                // Profession-specific working motion
                const motion = Math.sin(time * 3) * 0.1;
                character.rotation.y += 0.001;
            }
        };
    },
    
    // Create dynamic village life with activities
    createVillagers() {
        if (typeof People === 'undefined') {
            console.warn('People module not loaded');
            return;
        }
        
        // === ACTIVITY SCENES ===
        
        // 1. People talking near the community center
        const talkingPair1 = People.createTalkingPair(5, 25);
        GameScene.scene.add(talkingPair1);
        
        // 2. Another conversation near houses
        const talkingPair2 = People.createTalkingPair(-15, -25);
        talkingPair2.rotation.y = Math.PI / 4;
        GameScene.scene.add(talkingPair2);
        
        // 3. Children playing in the park (at correct park location)
        const playingKids = People.createPlayingChildren(-48, 48, 5);
        GameScene.scene.add(playingKids);
        
        // 4. Person reading on bench (near park)
        const benchReader = People.createBenchReader(-45, 50, Math.PI / 3);
        GameScene.scene.add(benchReader);
        
        // 9. More children playing near school
        const schoolKids = People.createPlayingChildren(35, -25, 3);
        GameScene.scene.add(schoolKids);
        
        // 10. Another talking pair near residential area
        const talkingPair3 = People.createTalkingPair(55, 35);
        GameScene.scene.add(talkingPair3);
        
        // 11. Person reading near library
        const libraryReader = People.createBenchReader(-60, -28, -Math.PI / 4);
        GameScene.scene.add(libraryReader);
        
        // 5. Fruit vendor with cart near market
        const fruitVendor = People.createVendor(25, -28, 'fruit');
        fruitVendor.rotation.y = Math.PI / 2;
        GameScene.scene.add(fruitVendor);
        
        // 6. Vegetable vendor
        const vegVendor = People.createVendor(32, -22, 'vegetable');
        vegVendor.rotation.y = -Math.PI / 4;
        GameScene.scene.add(vegVendor);
        
        // 7. Cyclist moving around (more cyclists)
        const cyclist = People.createCyclist(0, 35, Math.PI / 6);
        GameScene.scene.add(cyclist);
        
        // 8. Another cyclist
        const cyclist2 = People.createCyclist(-40, 20, -Math.PI / 3);
        GameScene.scene.add(cyclist2);
        
        // 12. More cyclists
        const cyclist3 = People.createCyclist(30, -20, Math.PI / 3);
        GameScene.scene.add(cyclist3);
        
        const cyclist4 = People.createCyclist(-20, -30, -Math.PI / 6);
        GameScene.scene.add(cyclist4);
        
        const cyclist5 = People.createCyclist(50, 25, -Math.PI / 4);
        GameScene.scene.add(cyclist5);
        
        // === WALKING VILLAGERS (More populated) ===
        const walkers = [
            // Near market area
            { x: 8, z: -25, color: 0x9C27B0, female: true },
            { x: -8, z: -28, color: 0x2196F3, female: false },
            { x: 12, z: -32, color: 0xFF5722, female: false },
            // Near school
            { x: 35, z: -25, color: 0x00BCD4, female: true },
            { x: 45, z: -28, color: 0xFF9800, female: false },
            // Near hospital
            { x: 60, z: -40, color: 0xE91E63, female: true },
            { x: 70, z: -42, color: 0x795548, female: false },
            // Near park
            { x: -45, z: 40, color: 0x4CAF50, female: true },
            { x: -48, z: 50, color: 0x9C27B0, female: false },
            // Near residential
            { x: 50, z: 30, color: 0xFFC107, female: true },
            { x: 65, z: 35, color: 0x607D8B, female: false },
            { x: 75, z: 40, color: 0xE91E63, female: true },
            // Near temple
            { x: -50, z: -40, color: 0xFFEB3B, female: false },
            { x: -55, z: -42, color: 0xFF9800, female: true },
            // Center area
            { x: 5, z: 8, color: 0x9E9E9E, female: false },
            { x: -5, z: 12, color: 0x00BCD4, female: true }
        ];
        
        walkers.forEach((w, i) => {
            const walker = People.create({
                shirtColor: w.color,
                skinColor: [0xFFDBAC, 0xE0AC69, 0xC68642, 0x8D5524][i % 4],
                isFemale: w.female,
                height: 1.6 + Math.random() * 0.3
            });
            walker.position.set(w.x, 0, w.z);
            walker.rotation.y = Math.random() * Math.PI * 2;
            GameScene.scene.add(walker);
            
            People.registerAnimation(walker, 'walking', {
                baseY: 0,
                boundaryX: 80,
                boundaryZ: 70,
                offset: i * 0.3
            });
            
            // Register walker with NPC Behavior for dynamic walking
            if (typeof NPCBehavior !== 'undefined') {
                const walkerId = `walker_${i}`;
                NPCBehavior.registerNPC(walker, {
                    id: walkerId,
                    name: `Villager ${i + 1}`,
                    profession: 'villager',
                    walkSpeed: 1.5 + Math.random() * 1
                });
                // Start in walking state
                NPCBehavior.npcs.get(walkerId).currentState = NPCBehavior.States.WALKING;
                NPCBehavior.npcs.get(walkerId).targetPosition = {
                    x: w.x + (Math.random() - 0.5) * 40,
                    y: 0,
                    z: w.z + (Math.random() - 0.5) * 40
                };
            }
            
            // Register with AnimationSystem
            if (typeof AnimationSystem !== 'undefined') {
                AnimationSystem.registerCharacter(walker, {
                    id: `walker_${i}`,
                    animationSpeed: 0.8 + Math.random() * 0.4
                });
                AnimationSystem.playAnimation(`walker_${i}`, AnimationSystem.Animations.WALK);
            }
        });
        
        // === STANDING/IDLE VILLAGERS (More populated) ===
        const standingVillagers = [
            // Near buildings
            { x: 42, z: -28, color: 0xE91E63, female: true },
            { x: 38, z: -32, color: 0x795548, female: false },
            { x: 68, z: -42, color: 0x607D8B, female: false },
            { x: 72, z: -48, color: 0x4CAF50, female: true },
            // Near market
            { x: 5, z: -28, color: 0xFF9800, female: false },
            { x: -5, z: -32, color: 0x9C27B0, female: true },
            // Near park
            { x: -42, z: 42, color: 0x00BCD4, female: false },
            { x: -48, z: 48, color: 0xFF5722, female: true },
            { x: -52, z: 40, color: 0x4CAF50, female: false },
            // Near residential
            { x: 48, z: 28, color: 0xFFC107, female: true },
            { x: 58, z: 32, color: 0xE91E63, female: false },
            { x: 68, z: 38, color: 0x9C27B0, female: true },
            { x: 78, z: 42, color: 0x607D8B, female: false },
            // Near temple/post office
            { x: -38, z: -28, color: 0xFFEB3B, female: false },
            { x: -45, z: -32, color: 0xFF9800, female: true },
            { x: -62, z: -28, color: 0x9E9E9E, female: false },
            // Center area
            { x: 12, z: 5, color: 0x00BCD4, female: true },
            { x: -12, z: 8, color: 0x4CAF50, female: false },
            { x: 8, z: -8, color: 0xFF5722, female: true },
            { x: -8, z: -12, color: 0x9C27B0, female: false }
        ];
        
        standingVillagers.forEach((v, i) => {
            const villager = People.create({
                shirtColor: v.color,
                skinColor: [0xE0AC69, 0xC68642, 0xFFDBAC, 0x8D5524][i % 4],
                isFemale: v.female,
                height: 1.6 + Math.random() * 0.3
            });
            villager.position.set(v.x, 0, v.z);
            villager.rotation.y = Math.random() * Math.PI * 2;
            GameScene.scene.add(villager);
            
            People.registerAnimation(villager, 'idle', {
                baseRotation: villager.rotation.y,
                offset: i * 0.5
            });
            
            // Register with NPC Behavior for dynamic idle/talking
            if (typeof NPCBehavior !== 'undefined') {
                const villagerId = `villager_${i}`;
                NPCBehavior.registerNPC(villager, {
                    id: villagerId,
                    name: `Villager ${i + 1}`,
                    profession: 'villager',
                    walkSpeed: 1 + Math.random() * 0.5,
                    personality: {
                        sociability: 0.3 + Math.random() * 0.7,
                        curiosity: Math.random() * 0.5,
                        friendliness: 0.5 + Math.random() * 0.5
                    }
                });
            }
            
            // Register with AnimationSystem for procedural idle
            if (typeof AnimationSystem !== 'undefined') {
                AnimationSystem.registerCharacter(villager, {
                    id: `villager_${i}`,
                    animationSpeed: 0.7 + Math.random() * 0.3,
                    emotion: ['neutral', 'happy', 'neutral'][Math.floor(Math.random() * 3)]
                });
            }
            
            this.npcs.push({ 
                group: villager,
                animations: {},
                behaviorId: `villager_${i}`
            });
        });
        
        // === PERSON WATERING PLANTS ===
        const gardener = People.create({
            shirtColor: 0x66BB6A,
            skinColor: 0xE0AC69,
            isFemale: true,
            hasTool: 'wateringCan'
        });
        gardener.position.set(-38, 0, -25);
        gardener.rotation.y = Math.PI / 4;
        GameScene.scene.add(gardener);
        
        People.registerAnimation(gardener, 'watering', {
            tool: gardener.userData.tool
        });
    },
    
    // Create name labels (called after all characters created)
    createNameLabels() {
        // Labels are now added inline when creating each character
    },
    
    // Get helper by ID
    getHelper(helperId) {
        return this.helpers[helperId];
    },
    
    // Face character towards camera/position
    facePlayer(character, targetPos) {
        if (character && character.group) {
            const direction = new THREE.Vector3(
                targetPos.x - character.group.position.x,
                0,
                targetPos.z - character.group.position.z
            );
            character.group.rotation.y = Math.atan2(direction.x, direction.z);
        }
    },
    
    // Update all character animations and sync with behavior
    update(delta) {
        const time = Date.now() * 0.001;
        
        // Basic NPC animation updates
        this.npcs.forEach((npc) => {
            if (npc.animations && npc.animations.idle) {
                npc.animations.idle.update(time);
            }
            
            // Sync NPC behavior state with AnimationSystem
            if (npc.behaviorId && typeof NPCBehavior !== 'undefined' && typeof AnimationSystem !== 'undefined') {
                const behaviorNPC = NPCBehavior.npcs.get(npc.behaviorId);
                if (behaviorNPC) {
                    // Map behavior state to animation
                    const stateToAnimation = {
                        'idle': AnimationSystem.Animations.IDLE,
                        'walking': AnimationSystem.Animations.WALK,
                        'working': AnimationSystem.Animations.WORK,
                        'talking': AnimationSystem.Animations.TALK,
                        'resting': AnimationSystem.Animations.SIT
                    };
                    
                    const targetAnim = stateToAnimation[behaviorNPC.currentState] || AnimationSystem.Animations.IDLE;
                    const currentChar = AnimationSystem.characters.get(npc.behaviorId);
                    
                    if (currentChar && currentChar.currentAnimation !== targetAnim) {
                        AnimationSystem.playAnimation(npc.behaviorId, targetAnim);
                    }
                }
            }
        });
        
        // Update helpers - sync their job animations when focused
        Object.values(this.helpers).forEach(helper => {
            if (helper.id && typeof AnimationSystem !== 'undefined') {
                const char = AnimationSystem.characters.get(helper.id);
                if (char && helper.isBeingViewed) {
                    // When camera is on helper, play work animation
                    if (char.currentAnimation !== AnimationSystem.Animations.WORK) {
                        AnimationSystem.playAnimation(helper.id, AnimationSystem.Animations.WORK);
                    }
                }
            }
        });
        
        // Update helper work animations (custom job-specific animations)
        this.updateHelperAnimations(time);
    },
    
    // Mark a helper as being viewed (called by story-mode when focusing on helper)
    setHelperViewed(helperId, isViewed) {
        if (this.helpers[helperId]) {
            const helper = this.helpers[helperId];
            helper.isBeingViewed = isViewed;
            
            // Trigger work animation when viewed
            if (helper.group && helper.group.userData.animData) {
                helper.group.userData.animData.isWorking = isViewed;
                helper.group.userData.animData.workPhase = 0; // Reset animation phase
            }
        }
    },
    
    // Update helper work animations (called from main game loop)
    updateHelperAnimations(time) {
        Object.values(this.helpers).forEach(helper => {
            if (!helper.group || !helper.group.userData.animData) return;
            
            const animData = helper.group.userData.animData;
            const mesh = helper.group;
            
            if (animData.isWorking) {
                // Job-specific animations
                this.playJobAnimation(mesh, animData.jobType, time, animData);
            } else {
                // Idle breathing animation
                const breathe = Math.sin(time * 2 + (animData.phase || 0)) * 0.01;
                mesh.scale.y = 1 + breathe;
            }
        });
    },
    
    // Play job-specific animations
    playJobAnimation(mesh, jobType, time, animData) {
        const speed = 2;
        const t = time * speed;
        
        // Find body parts
        const torso = mesh.children.find(c => c.userData?.isTorso);
        const arms = mesh.userData?.arms || [];
        const rightArm = arms[1];
        const leftArm = arms[0];
        const head = mesh.userData?.headGroup;
        
        switch(jobType) {
            case 'teaching':
                // Pointing and gesturing animation
                if (rightArm) {
                    rightArm.rotation.x = Math.sin(t) * 0.3 - 0.5;
                    rightArm.rotation.z = Math.sin(t * 0.5) * 0.2 + 0.3;
                }
                if (head) {
                    head.rotation.y = Math.sin(t * 0.7) * 0.15;
                }
                // Slight body sway
                mesh.rotation.y = Math.sin(t * 0.3) * 0.05 + (animData.baseRotation || 0);
                break;
                
            case 'examining':
                // Using stethoscope motion
                if (rightArm) {
                    rightArm.rotation.x = -0.8 + Math.sin(t * 0.5) * 0.1;
                    rightArm.rotation.z = 0.2;
                }
                if (leftArm) {
                    leftArm.rotation.x = -0.3;
                }
                if (head) {
                    head.rotation.x = 0.15; // Looking down at patient
                }
                break;
                
            case 'delivering':
                // Walking with bag motion
                mesh.position.x += Math.sin(t * 2) * 0.001;
                if (rightArm) {
                    rightArm.rotation.x = Math.sin(t * 2) * 0.3;
                }
                if (leftArm) {
                    leftArm.rotation.x = -Math.sin(t * 2) * 0.3;
                }
                // Bob slightly
                mesh.position.y = Math.abs(Math.sin(t * 2)) * 0.02;
                break;
                
            case 'carrying':
                // Carrying heavy load motion
                if (rightArm && leftArm) {
                    rightArm.rotation.x = -0.5;
                    leftArm.rotation.x = -0.5;
                    rightArm.rotation.z = 0.3;
                    leftArm.rotation.z = -0.3;
                }
                // Slight effort wobble
                mesh.rotation.z = Math.sin(t * 3) * 0.02;
                break;
                
            case 'sweeping':
                // Sweeping motion
                if (rightArm) {
                    rightArm.rotation.x = -0.7;
                    rightArm.rotation.y = Math.sin(t * 3) * 0.4;
                }
                if (leftArm) {
                    leftArm.rotation.x = -0.5;
                }
                // Body follows sweep
                mesh.rotation.y = Math.sin(t * 3) * 0.1 + (animData.baseRotation || 0);
                if (torso) {
                    torso.rotation.x = 0.1; // Slight lean forward
                }
                break;
                
            case 'watering':
                // Watering can motion
                if (rightArm) {
                    rightArm.rotation.x = -0.6;
                    rightArm.rotation.z = Math.sin(t) * 0.15 + 0.4;
                }
                // Tilt for pouring
                mesh.rotation.z = Math.sin(t * 0.5) * 0.05;
                break;
                
            case 'fixing':
                // Working overhead with tools
                if (rightArm) {
                    rightArm.rotation.x = -2.5; // Arm raised high
                    rightArm.rotation.z = Math.sin(t * 4) * 0.1;
                }
                if (leftArm) {
                    leftArm.rotation.x = -2.2;
                }
                if (head) {
                    head.rotation.x = -0.3; // Looking up
                }
                break;
                
            case 'sawing':
                // Sawing wood motion
                if (rightArm) {
                    rightArm.rotation.x = -0.5 + Math.sin(t * 4) * 0.3;
                }
                if (leftArm) {
                    leftArm.rotation.x = -0.7;
                }
                // Body follows saw motion
                mesh.position.z += Math.sin(t * 4) * 0.005;
                if (torso) {
                    torso.rotation.x = 0.15;
                }
                break;
                
            case 'building':
                // Laying bricks with trowel
                if (rightArm) {
                    // Scooping and placing motion
                    const cycle = (t % 4) / 4;
                    if (cycle < 0.5) {
                        rightArm.rotation.x = -0.3 - cycle;
                        rightArm.rotation.z = 0.2;
                    } else {
                        rightArm.rotation.x = -0.8 + (cycle - 0.5);
                        rightArm.rotation.z = 0.4;
                    }
                }
                if (leftArm) {
                    leftArm.rotation.x = -0.4;
                }
                if (torso) {
                    torso.rotation.x = 0.1;
                }
                break;
                
            case 'serving':
                // Showing items and gesturing
                if (rightArm) {
                    rightArm.rotation.x = Math.sin(t) * 0.2 - 0.3;
                    rightArm.rotation.z = 0.3;
                }
                if (head) {
                    head.rotation.y = Math.sin(t * 0.8) * 0.2;
                }
                break;
                
            case 'collecting':
                // Picking up and throwing motion
                const collectCycle = (t % 3) / 3;
                if (rightArm) {
                    if (collectCycle < 0.5) {
                        // Bending to pick
                        rightArm.rotation.x = -0.2 - collectCycle * 1.5;
                        if (torso) torso.rotation.x = collectCycle * 0.3;
                    } else {
                        // Throwing
                        rightArm.rotation.x = -1 + (collectCycle - 0.5) * 2;
                        if (torso) torso.rotation.x = 0.3 - (collectCycle - 0.5) * 0.6;
                    }
                }
                break;
        }
    }
};

// Polyfill for roundRect
if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
        if (w < 2 * r) r = w / 2;
        if (h < 2 * r) r = h / 2;
        this.beginPath();
        this.moveTo(x + r, y);
        this.arcTo(x + w, y, x + w, y + h, r);
        this.arcTo(x + w, y + h, x, y + h, r);
        this.arcTo(x, y + h, x, y, r);
        this.arcTo(x, y, x + w, y, r);
        this.closePath();
        return this;
    };
}

// Log characters module loaded
console.log('👥 Enhanced Characters Module Loaded');
