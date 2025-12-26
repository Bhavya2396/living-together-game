// ==================== PEOPLE MODULE ====================
// Realistic character creation with animations and activities

const People = {
    animatedPeople: [],
    animationRunning: false,
    activityGroups: [], // Groups of people doing activities together
    
    // Start global animation loop
    startAnimations() {
        if (this.animationRunning) return;
        this.animationRunning = true;
        
        const animate = () => {
            if (!this.animationRunning) return;
            requestAnimationFrame(animate);
            
            const time = Date.now() * 0.001;
            
            this.animatedPeople.forEach(obj => {
                if (!obj.mesh) return;
                
                // Check visibility
                let isVisible = obj.mesh.visible;
                let parent = obj.mesh.parent;
                while (parent) {
                    if (parent.visible === false) {
                        isVisible = false;
                        break;
                    }
                    parent = parent.parent;
                }
                if (!isVisible) return;
                
                this.animatePerson(obj, time);
            });
            
            // Animate activity groups
            this.activityGroups.forEach(group => {
                if (group.animate) group.animate(time);
            });
        };
        animate();
    },
    
    // Animate individual person based on their activity type
    animatePerson(obj, time) {
        const t = time + obj.offset;
        
        switch (obj.type) {
            case 'breathing':
                obj.mesh.scale.y = obj.baseScale + Math.sin(t * 2) * 0.012;
                break;
                
            case 'idle':
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 0.8) * 0.03;
                if (obj.mesh.children[0]) {
                    obj.mesh.children[0].rotation.z = Math.sin(t * 1.2) * 0.02;
                }
                break;
                
            case 'walking':
                // Walking motion - bob up and down, swing arms
                obj.mesh.position.y = obj.baseY + Math.abs(Math.sin(t * 5)) * 0.06;
                // Move forward slowly
                const walkSpeed = 0.3;
                obj.mesh.position.x += Math.sin(obj.mesh.rotation.y) * walkSpeed * 0.016;
                obj.mesh.position.z += Math.cos(obj.mesh.rotation.y) * walkSpeed * 0.016;
                // Boundary check - turn around
                if (Math.abs(obj.mesh.position.x) > obj.boundaryX || Math.abs(obj.mesh.position.z) > obj.boundaryZ) {
                    obj.mesh.rotation.y += Math.PI;
                }
                break;
                
            case 'talking':
                // Subtle head movement and gesturing
                if (obj.head) {
                    obj.head.rotation.y = Math.sin(t * 2) * 0.15;
                    obj.head.rotation.x = Math.sin(t * 1.5) * 0.08;
                }
                if (obj.arm) {
                    obj.arm.rotation.z = -0.3 + Math.sin(t * 2.5) * 0.25;
                }
                break;
                
            case 'sweeping':
                // Sweeping motion with broom
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 0.3) * 0.1;
                if (obj.tool) {
                    obj.tool.rotation.z = -0.3 + Math.sin(t * 3) * 0.4;
                    obj.tool.position.x = 0.3 + Math.sin(t * 3) * 0.15;
                }
                break;
                
            case 'watering':
                // Watering plants motion
                if (obj.tool) {
                    obj.tool.rotation.x = -0.5 + Math.sin(t * 1.5) * 0.3;
                }
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 0.5) * 0.2;
                break;
                
            case 'reading':
                // Subtle page turning and head movement
                if (obj.head) {
                    obj.head.rotation.x = -0.2 + Math.sin(t * 0.5) * 0.05;
                }
                break;
                
            case 'waving':
                if (obj.arm) {
                    obj.arm.rotation.z = -1.2 + Math.sin(t * 5) * 0.4;
                    obj.arm.rotation.x = Math.sin(t * 5) * 0.2;
                }
                break;
                
            case 'cycling':
                // Pedaling motion
                obj.mesh.position.x += Math.sin(obj.direction || 0) * 0.8 * 0.016;
                obj.mesh.position.z += Math.cos(obj.direction || 0) * 0.8 * 0.016;
                if (obj.wheels) {
                    obj.wheels.forEach(w => w.rotation.x = t * 8);
                }
                // Boundary
                if (Math.abs(obj.mesh.position.x) > 70 || Math.abs(obj.mesh.position.z) > 70) {
                    obj.direction = (obj.direction || 0) + Math.PI;
                    obj.mesh.rotation.y += Math.PI;
                }
                break;
                
            case 'playing':
                // Playful jumping/bouncing
                obj.mesh.position.y = obj.baseY + Math.abs(Math.sin(t * 4)) * 0.15;
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 2) * 0.3;
                break;
                
            case 'sitting':
                // Subtle seated animation
                if (obj.head) {
                    obj.head.rotation.y = Math.sin(t * 0.5) * 0.1;
                }
                break;
                
            case 'working':
                // Generic working motion
                if (obj.arm) {
                    obj.arm.rotation.x = Math.sin(t * 2) * 0.3;
                }
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 0.3) * 0.05;
                break;
                
            case 'teaching':
                // Teacher pointing and gesturing
                if (obj.arm) {
                    obj.arm.rotation.z = -0.5 + Math.sin(t * 1.5) * 0.3;
                    obj.arm.rotation.x = Math.sin(t * 1.5) * 0.2;
                }
                if (obj.head) {
                    obj.head.rotation.y = Math.sin(t * 0.8) * 0.1;
                }
                break;
                
            case 'doctoring':
                // Doctor checking patient, using stethoscope
                if (obj.arm) {
                    obj.arm.rotation.x = -0.3 + Math.sin(t * 1.2) * 0.15;
                    obj.arm.rotation.z = 0.2 + Math.sin(t * 1.2) * 0.1;
                }
                if (obj.head) {
                    obj.head.rotation.x = -0.1 + Math.sin(t * 0.6) * 0.05;
                }
                break;
                
            case 'delivering':
                // Postman/delivery person handling packages
                if (obj.arm) {
                    obj.arm.rotation.x = -0.4 + Math.sin(t * 2) * 0.2;
                    obj.arm.rotation.z = 0.3 + Math.sin(t * 2) * 0.15;
                }
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 0.5) * 0.1;
                break;
                
            case 'building':
                // Mason building wall with trowel
                if (obj.arm) {
                    obj.arm.rotation.x = -0.2 + Math.sin(t * 3) * 0.25;
                    obj.arm.rotation.z = 0.4 + Math.sin(t * 3) * 0.2;
                }
                if (obj.tool) {
                    obj.tool.rotation.x = Math.sin(t * 3) * 0.3;
                }
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 0.4) * 0.15;
                break;
                
            case 'sawing':
                // Carpenter sawing wood
                if (obj.arm) {
                    obj.arm.rotation.x = -0.3 + Math.sin(t * 4) * 0.3;
                    obj.arm.rotation.z = 0.2;
                }
                if (obj.tool) {
                    obj.tool.rotation.z = Math.sin(t * 4) * 0.2;
                    obj.tool.position.x = 0.4 + Math.sin(t * 4) * 0.1;
                }
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 0.5) * 0.1;
                break;
                
            case 'fixing':
                // Electrician fixing wires
                if (obj.arm) {
                    obj.arm.rotation.x = -0.2 + Math.sin(t * 2.5) * 0.2;
                    obj.arm.rotation.z = 0.3 + Math.sin(t * 2.5) * 0.15;
                }
                if (obj.head) {
                    obj.head.rotation.x = -0.15 + Math.sin(t * 0.8) * 0.05;
                }
                break;
                
            case 'serving':
                // Shopkeeper serving customers
                if (obj.arm) {
                    obj.arm.rotation.x = -0.3 + Math.sin(t * 2) * 0.25;
                    obj.arm.rotation.z = 0.2 + Math.sin(t * 2) * 0.1;
                }
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 0.6) * 0.15;
                if (obj.head) {
                    obj.head.rotation.y = Math.sin(t * 1) * 0.1;
                }
                break;
                
            case 'collecting':
                // Garbage collector picking up trash
                obj.mesh.position.y = obj.baseY + Math.sin(t * 1.5) * 0.05;
                if (obj.arm) {
                    obj.arm.rotation.x = -0.5 + Math.sin(t * 1.5) * 0.3;
                    obj.arm.rotation.z = 0.2;
                }
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 0.4) * 0.1;
                break;
                
            case 'carrying':
                // Milkman/delivery person carrying items
                obj.mesh.position.y = obj.baseY + Math.abs(Math.sin(t * 2)) * 0.03;
                if (obj.arm) {
                    obj.arm.rotation.x = -0.2 + Math.sin(t * 2) * 0.15;
                }
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 0.3) * 0.05;
                break;
                
            case 'planting':
                // Planting/digging animation - bending forward and back
                obj.mesh.rotation.x = Math.sin(t * 1.5) * 0.25;
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 0.8) * 0.1;
                obj.mesh.position.y = obj.baseY + Math.sin(t * 1.5) * 0.08;
                break;
                
            case 'eating':
                // Eating animation - subtle motion while seated
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 0.5) * 0.05;
                obj.mesh.rotation.z = Math.sin(t * 1) * 0.03;
                obj.mesh.scale.y = obj.baseScale + Math.sin(t * 2) * 0.02;
                break;
                
            case 'harvesting':
                // Harvesting animation - swinging arm motion with body bend
                obj.mesh.rotation.x = Math.sin(t * 2) * 0.2;
                obj.mesh.rotation.z = Math.sin(t * 2 + Math.PI/2) * 0.1;
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 0.5) * 0.15;
                obj.mesh.position.y = obj.baseY + Math.abs(Math.sin(t * 2)) * 0.1;
                break;
                
            case 'celebrating':
                // Celebration - jumping and clapping
                obj.mesh.position.y = obj.baseY + Math.abs(Math.sin(t * 3)) * 0.12;
                obj.mesh.rotation.z = Math.sin(t * 4) * 0.08;
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 1.5) * 0.15;
                break;
                
            case 'dancing':
                // Dancing animation - bobbing, swaying
                obj.mesh.position.y = obj.baseY + Math.abs(Math.sin(t * 4)) * 0.15;
                obj.mesh.rotation.z = Math.sin(t * 2) * 0.1;
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 1.5) * 0.2;
                const pulseScale = 1 + Math.sin(t * 4) * 0.03;
                obj.mesh.scale.setScalar(pulseScale);
                break;
                
            case 'cooking':
                // Cooking animation - stirring motion
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 2) * 0.2;
                if (obj.arm) {
                    obj.arm.rotation.x = Math.sin(t * 3) * 0.3;
                }
                break;
                
            case 'cleaning':
                // Cleaning/sweeping animation
                obj.mesh.rotation.y = obj.baseRotation + Math.sin(t * 2) * 0.25;
                obj.mesh.rotation.x = 0.1 + Math.sin(t * 2) * 0.05;
                break;
        }
    },
    
    // Register a person for animation
    registerAnimation(mesh, type, options = {}) {
        const entry = {
            mesh,
            type,
            baseScale: options.baseScale || 1,
            baseRotation: options.baseRotation || mesh.rotation.y || 0,
            baseY: options.baseY || mesh.position.y || 0,
            offset: options.offset || Math.random() * Math.PI * 2,
            tool: options.tool || null,
            arm: options.arm || null,
            head: options.head || null,
            wheels: options.wheels || null,
            direction: options.direction || 0,
            boundaryX: options.boundaryX || 40,
            boundaryZ: options.boundaryZ || 40
        };
        this.animatedPeople.push(entry);
        return entry;
    },
    
    // Create a realistic person with proper face details and smooth proportions
    create(config = {}) {
        const {
            shirtColor = 0x2196F3,
            skinColor = 0xE0AC69,
            pantsColor = 0x424242,
            hairColor = 0x1A1A1A,
            shoeColor = 0x3E2723,
            height = 1.8,
            isSeated = false,
            isFemale = false,
            hasHat = false,
            hatColor = 0x795548,
            hasBag = false,
            hasApron = false,
            hasCoat = false,
            coatColor = 0xFAFAFA,
            hasTool = null,
            profession = null
        } = config;
        
        const person = new THREE.Group();
        const scale = height / 1.8;
        
        // IMPROVED: Materials with rim lighting (KODE-inspired character pop)
        const useEnhanced = typeof Effects !== 'undefined';
        
        const skinMat = useEnhanced 
            ? Effects.createEnhancedMaterial(skinColor, { rimColor: 0xFFE4C4, rimStrength: 0.25, roughness: 0.8 })
            : new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.8, metalness: 0.0 });
        
        const shirtMat = useEnhanced
            ? Effects.createEnhancedMaterial(shirtColor, { rimColor: 0xFFFFFF, rimStrength: 0.3, roughness: 0.9 })
            : new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.9, metalness: 0.0 });
        
        const pantsMat = useEnhanced
            ? Effects.createEnhancedMaterial(pantsColor, { rimColor: 0xFFFFFF, rimStrength: 0.2, roughness: 0.85 })
            : new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.85, metalness: 0.0 });
        
        const shoeMat = useEnhanced
            ? Effects.createEnhancedMaterial(shoeColor, { rimColor: 0xFFFFFF, rimStrength: 0.15, roughness: 0.7, metalness: 0.1 })
            : new THREE.MeshStandardMaterial({ color: shoeColor, roughness: 0.7, metalness: 0.1 });
        
        const hairMat = useEnhanced
            ? Effects.createEnhancedMaterial(hairColor, { rimColor: 0x444444, rimStrength: 0.2, roughness: 0.95 })
            : new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.95, metalness: 0.0 });
        
        // ===== LEGS (Higher poly for smoother look) =====
        const legGroup = new THREE.Group();
        
        if (!isSeated) {
            [-0.12, 0.12].forEach((xOffset) => {
                // Hip joint sphere
                const hip = new THREE.Mesh(
                    new THREE.SphereGeometry(0.095, 16, 12),
                    pantsMat
                );
                hip.position.set(xOffset, 0.78, 0);
                hip.scale.set(1, 0.8, 1);
                legGroup.add(hip);
                
                // Upper thigh - tapered
                const upperLeg = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.075, 0.095, 0.42, 20),
                    pantsMat
                );
                upperLeg.position.set(xOffset, 0.52, 0);
                legGroup.add(upperLeg);
                
                // Knee joint
                const knee = new THREE.Mesh(
                    new THREE.SphereGeometry(0.07, 14, 10),
                    pantsMat
                );
                knee.position.set(xOffset, 0.32, 0.01);
                knee.scale.set(1, 0.85, 1.1);
                legGroup.add(knee);
                
                // Lower leg (calf)
                const lowerLeg = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.055, 0.075, 0.38, 20),
                    pantsMat
                );
                lowerLeg.position.set(xOffset, 0.12, 0);
                legGroup.add(lowerLeg);
                
                // Ankle
                const ankle = new THREE.Mesh(
                    new THREE.SphereGeometry(0.045, 12, 10),
                    skinMat
                );
                ankle.position.set(xOffset, 0.05, 0);
                legGroup.add(ankle);
                
                // Improved shoe with rounded toe
                const shoeBody = new THREE.Mesh(
                    new THREE.BoxGeometry(0.11, 0.065, 0.18),
                    shoeMat
                );
                shoeBody.position.set(xOffset, 0.032, 0.02);
                legGroup.add(shoeBody);
                
                const shoeToe = new THREE.Mesh(
                    new THREE.SphereGeometry(0.055, 12, 8),
                    shoeMat
                );
                shoeToe.position.set(xOffset, 0.032, 0.1);
                shoeToe.scale.set(1, 0.6, 1);
                legGroup.add(shoeToe);
            });
        } else {
            [-0.14, 0.14].forEach(xOffset => {
                const upperLeg = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.075, 0.09, 0.38, 18),
                    pantsMat
                );
                upperLeg.rotation.x = Math.PI / 2;
                upperLeg.position.set(xOffset, 0.42, 0.18);
                legGroup.add(upperLeg);
                
                const knee = new THREE.Mesh(
                    new THREE.SphereGeometry(0.07, 12, 10),
                    pantsMat
                );
                knee.position.set(xOffset, 0.42, 0.38);
                legGroup.add(knee);
                
                const lowerLeg = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.052, 0.07, 0.38, 18),
                    pantsMat
                );
                lowerLeg.position.set(xOffset, 0.22, 0.38);
                legGroup.add(lowerLeg);
            });
        }
        person.add(legGroup);
        
        // ===== TORSO (More organic shape) =====
        const torsoGroup = new THREE.Group();
        
        // Improved torso with organic shape
        const bodyWidth = isFemale ? 0.22 : 0.26;
        
        // Lower torso (waist/hips)
        const hips = new THREE.Mesh(
            new THREE.CylinderGeometry(bodyWidth * 0.95, bodyWidth * 1.05, 0.22, 24),
            shirtMat
        );
        hips.position.y = -0.15;
        torsoGroup.add(hips);
        
        // Main torso (ribcage)
        const body = new THREE.Mesh(
            new THREE.CylinderGeometry(bodyWidth * 0.85, bodyWidth * 0.95, 0.45, 24),
            shirtMat
        );
        body.position.y = 0.12;
        body.castShadow = true;
        torsoGroup.add(body);
        
        // Upper chest
        const upperChest = new THREE.Mesh(
            new THREE.SphereGeometry(bodyWidth * 0.9, 20, 16),
            shirtMat
        );
        upperChest.position.y = 0.28;
        upperChest.scale.set(1.1, 0.6, 0.8);
        torsoGroup.add(upperChest);
        
        // Shoulders (rounded)
        const shoulderWidth = isFemale ? 0.42 : 0.52;
        const shoulderL = new THREE.Mesh(
            new THREE.SphereGeometry(0.1, 16, 12),
            shirtMat
        );
        shoulderL.position.set(-shoulderWidth / 2, 0.32, 0);
        shoulderL.scale.set(1.1, 0.9, 0.9);
        torsoGroup.add(shoulderL);
        
        const shoulderR = new THREE.Mesh(
            new THREE.SphereGeometry(0.1, 16, 12),
            shirtMat
        );
        shoulderR.position.set(shoulderWidth / 2, 0.32, 0);
        shoulderR.scale.set(1.1, 0.9, 0.9);
        torsoGroup.add(shoulderR);
        
        // Neck (slightly curved)
        const neck = new THREE.Mesh(
            new THREE.CylinderGeometry(0.065, 0.085, 0.14, 16),
            skinMat
        );
        neck.position.y = 0.42;
        torsoGroup.add(neck);
        
        // Professional clothing
        if (hasCoat || profession === 'doctor' || profession === 'nurse') {
            const coatMat = new THREE.MeshLambertMaterial({ color: coatColor });
            const coat = new THREE.Mesh(
                new THREE.CylinderGeometry(bodyWidth + 0.02, bodyWidth + 0.04, 0.6, 14),
                coatMat
            );
            coat.position.y = -0.02;
            torsoGroup.add(coat);
            
            if (profession === 'doctor') {
                const stethTube = new THREE.Mesh(
                    new THREE.TorusGeometry(0.12, 0.015, 8, 20, Math.PI),
                    new THREE.MeshLambertMaterial({ color: 0x37474F })
                );
                stethTube.position.set(0, 0.22, 0.18);
                stethTube.rotation.x = -0.4;
                torsoGroup.add(stethTube);
            }
        }
        
        if (hasApron) {
            const apron = new THREE.Mesh(
                new THREE.BoxGeometry(0.35, 0.45, 0.08),
                new THREE.MeshLambertMaterial({ color: 0xFAFAFA })
            );
            apron.position.set(0, -0.08, 0.15);
            torsoGroup.add(apron);
        }
        
        if (profession === 'postman' || hasBag) {
            const strap = new THREE.Mesh(
                new THREE.BoxGeometry(0.06, 0.5, 0.06),
                new THREE.MeshLambertMaterial({ color: 0x5D4037 })
            );
            strap.position.set(-0.18, 0.05, 0.1);
            strap.rotation.z = 0.35;
            torsoGroup.add(strap);
            
            const bag = new THREE.Mesh(
                new THREE.BoxGeometry(0.25, 0.3, 0.12),
                new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
            );
            bag.position.set(-0.3, -0.2, 0.08);
            torsoGroup.add(bag);
        }
        
        torsoGroup.position.y = (isSeated ? 0.7 : 1.0);
        person.add(torsoGroup);
        
        // ===== ARMS (Natural pose with better proportions) =====
        const arms = [];
        [-1, 1].forEach((side) => {
            const armGroup = new THREE.Group();
            
            // Upper arm with natural taper
            const upperArm = new THREE.Mesh(
                new THREE.CylinderGeometry(0.048, 0.062, 0.32, 20),
                shirtMat
            );
            upperArm.position.y = -0.16;
            upperArm.castShadow = true;
            armGroup.add(upperArm);
            
            // Elbow joint (smooth sphere)
            const elbow = new THREE.Mesh(
                new THREE.SphereGeometry(0.052, 16, 12),
                skinMat
            );
            elbow.position.y = -0.34;
            elbow.scale.set(1, 0.8, 1.1);
            armGroup.add(elbow);
            
            // Forearm (tapered)
            const forearm = new THREE.Mesh(
                new THREE.CylinderGeometry(0.038, 0.048, 0.28, 20),
                skinMat
            );
            forearm.position.y = -0.48;
            forearm.castShadow = true;
            armGroup.add(forearm);
            
            // Wrist
            const wrist = new THREE.Mesh(
                new THREE.SphereGeometry(0.035, 12, 10),
                skinMat
            );
            wrist.position.y = -0.62;
            armGroup.add(wrist);
            
            // Palm of hand
            const palm = new THREE.Mesh(
                new THREE.BoxGeometry(0.065, 0.08, 0.035),
                skinMat
            );
            palm.position.y = -0.68;
            armGroup.add(palm);
            
            // Fingers (4 grouped)
            const fingerGroup = new THREE.Mesh(
                new THREE.BoxGeometry(0.06, 0.065, 0.028),
                skinMat
            );
            fingerGroup.position.y = -0.74;
            armGroup.add(fingerGroup);
            
            // Thumb
            const thumb = new THREE.Mesh(
                new THREE.CylinderGeometry(0.015, 0.018, 0.055, 10),
                skinMat
            );
            thumb.position.set(side * 0.038, -0.66, 0.025);
            thumb.rotation.z = side * 0.4;
            thumb.rotation.x = 0.3;
            armGroup.add(thumb);
            
            armGroup.position.set(
                side * (shoulderWidth / 2 + 0.02),
                (isSeated ? 0.95 : 1.25),
                0
            );
            armGroup.rotation.z = side * 0.12;
            armGroup.rotation.x = 0.05; // Slight forward lean
            
            if (isSeated) {
                armGroup.rotation.x = -0.45;
            }
            
            person.add(armGroup);
            arms.push(armGroup);
        });
        
        // ===== HEAD WITH DETAILED FACE =====
        const headGroup = new THREE.Group();
        
        // Smooth head with proper skull shape
        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.155, 32, 28),
            skinMat
        );
        head.scale.set(0.95, 1.08, 0.92);
        head.castShadow = true;
        headGroup.add(head);
        
        // Chin definition
        const chin = new THREE.Mesh(
            new THREE.SphereGeometry(0.065, 18, 14),
            skinMat
        );
        chin.position.set(0, -0.1, 0.06);
        chin.scale.set(0.9, 0.7, 0.75);
        headGroup.add(chin);
        
        // Cheekbones
        [-0.085, 0.085].forEach(x => {
            const cheek = new THREE.Mesh(
                new THREE.SphereGeometry(0.045, 14, 12),
                skinMat
            );
            cheek.position.set(x, -0.02, 0.1);
            cheek.scale.set(1, 0.8, 0.6);
            headGroup.add(cheek);
        });
        
        // Ears with detail
        [-0.15, 0.15].forEach((x) => {
            const earBase = new THREE.Mesh(
                new THREE.SphereGeometry(0.04, 14, 12),
                skinMat
            );
            earBase.position.set(x, -0.01, -0.02);
            earBase.scale.set(0.35, 1, 0.65);
            headGroup.add(earBase);
            
            // Inner ear
            const innerEar = new THREE.Mesh(
                new THREE.SphereGeometry(0.025, 10, 8),
                new THREE.MeshStandardMaterial({ color: this.darkenColor(skinColor, 0.9), roughness: 0.9 })
            );
            innerEar.position.set(x * 0.95, -0.01, 0);
            innerEar.scale.set(0.3, 0.7, 0.5);
            headGroup.add(innerEar);
        });
        
        // Eye materials
        const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xFFFFF8, roughness: 0.3 });
        const irisMat = new THREE.MeshStandardMaterial({ color: 0x4A3728, roughness: 0.5 });
        const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0A0A0A });
        
        // Eyes with depth
        [-0.048, 0.048].forEach((x) => {
            // Eye socket depression
            const socketDark = new THREE.Mesh(
                new THREE.SphereGeometry(0.03, 18, 14),
                new THREE.MeshStandardMaterial({ color: this.darkenColor(skinColor, 0.85), roughness: 0.8 })
            );
            socketDark.position.set(x, 0.022, 0.115);
            socketDark.scale.set(1.2, 0.9, 0.5);
            headGroup.add(socketDark);
            
            // Eye white (properly shaped)
            const eyeWhite = new THREE.Mesh(
                new THREE.SphereGeometry(0.028, 24, 18),
                eyeWhiteMat
            );
            eyeWhite.position.set(x, 0.022, 0.128);
            eyeWhite.scale.set(1.1, 0.85, 0.45);
            headGroup.add(eyeWhite);
            
            // Iris (colored ring)
            const iris = new THREE.Mesh(
                new THREE.CircleGeometry(0.016, 24),
                irisMat
            );
            iris.position.set(x, 0.022, 0.142);
            headGroup.add(iris);
            
            // Pupil (dark center)
            const pupil = new THREE.Mesh(
                new THREE.CircleGeometry(0.008, 20),
                pupilMat
            );
            pupil.position.set(x, 0.022, 0.1425);
            headGroup.add(pupil);
            
            // Eye shine (life in eyes)
            const shine = new THREE.Mesh(
                new THREE.CircleGeometry(0.004, 10),
                new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
            );
            shine.position.set(x + 0.006, 0.028, 0.143);
            headGroup.add(shine);
            
            // Eyelid upper
            const upperLid = new THREE.Mesh(
                new THREE.SphereGeometry(0.032, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.35),
                skinMat
            );
            upperLid.position.set(x, 0.032, 0.125);
            upperLid.scale.set(1, 0.6, 0.5);
            headGroup.add(upperLid);
        });
        
        // Eyebrows (curved, natural shape)
        [-0.048, 0.048].forEach((x, i) => {
            const eyebrowInner = new THREE.Mesh(
                new THREE.BoxGeometry(0.025, 0.01, 0.012),
                hairMat
            );
            eyebrowInner.position.set(x * 0.6, 0.062, 0.125);
            eyebrowInner.rotation.z = i === 0 ? 0.12 : -0.12;
            headGroup.add(eyebrowInner);
            
            const eyebrowOuter = new THREE.Mesh(
                new THREE.BoxGeometry(0.028, 0.008, 0.01),
                hairMat
            );
            eyebrowOuter.position.set(x * 1.3, 0.058, 0.12);
            eyebrowOuter.rotation.z = i === 0 ? 0.2 : -0.2;
            headGroup.add(eyebrowOuter);
        });
        
        // Nose with natural shape
        const noseBridge = new THREE.Mesh(
            new THREE.BoxGeometry(0.018, 0.065, 0.025),
            skinMat
        );
        noseBridge.position.set(0, 0.005, 0.125);
        headGroup.add(noseBridge);
        
        const noseTip = new THREE.Mesh(
            new THREE.SphereGeometry(0.025, 18, 14),
            skinMat
        );
        noseTip.position.set(0, -0.025, 0.148);
        noseTip.scale.set(1, 0.75, 0.7);
        headGroup.add(noseTip);
        
        // Nostrils
        [-0.014, 0.014].forEach(x => {
            const nostril = new THREE.Mesh(
                new THREE.SphereGeometry(0.008, 10, 8),
                new THREE.MeshStandardMaterial({ color: this.darkenColor(skinColor, 0.7), roughness: 0.9 })
            );
            nostril.position.set(x, -0.035, 0.14);
            nostril.scale.set(1, 0.5, 0.7);
            headGroup.add(nostril);
        });
        
        // Mouth with natural lips
        // Lip area (philtrum and surrounding skin)
        const mouthArea = new THREE.Mesh(
            new THREE.SphereGeometry(0.035, 16, 12),
            skinMat
        );
        mouthArea.position.set(0, -0.055, 0.115);
        mouthArea.scale.set(1.2, 0.6, 0.5);
        headGroup.add(mouthArea);
        
        // Upper lip
        const upperLip = new THREE.Mesh(
            new THREE.TorusGeometry(0.02, 0.0055, 12, 20, Math.PI),
            new THREE.MeshStandardMaterial({ color: 0xC47070, roughness: 0.6 })
        );
        upperLip.position.set(0, -0.054, 0.128);
        upperLip.rotation.z = Math.PI;
        upperLip.scale.x = 1.15;
        headGroup.add(upperLip);
        
        // Lower lip
        const lowerLip = new THREE.Mesh(
            new THREE.TorusGeometry(0.022, 0.006, 12, 20, Math.PI),
            new THREE.MeshStandardMaterial({ color: 0xD88080, roughness: 0.5 })
        );
        lowerLip.position.set(0, -0.072, 0.126);
        lowerLip.rotation.z = 0;
        lowerLip.scale.x = 1.1;
        headGroup.add(lowerLip);
        
        // Mouth line
        const mouthLine = new THREE.Mesh(
            new THREE.BoxGeometry(0.038, 0.003, 0.005),
            new THREE.MeshBasicMaterial({ color: 0x8B4040 })
        );
        mouthLine.position.set(0, -0.062, 0.132);
        headGroup.add(mouthLine);
        
        // Hair
        if (isFemale) {
            const hairTop = new THREE.Mesh(
                new THREE.SphereGeometry(0.17, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
                hairMat
            );
            hairTop.position.y = 0.03;
            headGroup.add(hairTop);
            
            [-0.12, 0.12].forEach(x => {
                const hairSide = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.06, 0.07, 0.35, 10),
                    hairMat
                );
                hairSide.position.set(x, -0.12, -0.04);
                headGroup.add(hairSide);
            });
        } else {
            const hairTop = new THREE.Mesh(
                new THREE.SphereGeometry(0.165, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.45),
                hairMat
            );
            hairTop.position.y = 0.025;
            headGroup.add(hairTop);
        }
        
        // Hat
        if (hasHat || profession === 'postman') {
            const brim = new THREE.Mesh(
                new THREE.CylinderGeometry(0.2, 0.2, 0.025, 20),
                new THREE.MeshLambertMaterial({ color: hatColor })
            );
            brim.position.y = 0.14;
            headGroup.add(brim);
            
            const crown = new THREE.Mesh(
                new THREE.CylinderGeometry(0.13, 0.15, 0.12, 18),
                new THREE.MeshLambertMaterial({ color: hatColor })
            );
            crown.position.y = 0.2;
            headGroup.add(crown);
        }
        
        headGroup.position.y = (isSeated ? 1.2 : 1.5);
        person.add(headGroup);
        
        // ===== TOOLS =====
        let tool = null;
        if (hasTool === 'broom' || profession === 'sweeper') {
            tool = new THREE.Group();
            const handle = new THREE.Mesh(
                new THREE.CylinderGeometry(0.018, 0.018, 1.3, 10),
                new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
            );
            handle.position.y = 0.65;
            tool.add(handle);
            
            const bristles = new THREE.Mesh(
                new THREE.CylinderGeometry(0.1, 0.12, 0.22, 10),
                new THREE.MeshLambertMaterial({ color: 0xFDD835 })
            );
            tool.add(bristles);
            
            tool.position.set(0.35, 0.55, 0.12);
            tool.rotation.z = -0.25;
            person.add(tool);
        }
        
        if (hasTool === 'bucket' || profession === 'milkman') {
            tool = new THREE.Group();
            const bucket = new THREE.Mesh(
                new THREE.CylinderGeometry(0.14, 0.11, 0.28, 14),
                new THREE.MeshLambertMaterial({ color: 0x78909C })
            );
            tool.add(bucket);
            
            tool.position.set(0.4, 0.18, 0);
            person.add(tool);
        }
        
        if (hasTool === 'book' || profession === 'teacher') {
            tool = new THREE.Mesh(
                new THREE.BoxGeometry(0.18, 0.25, 0.04),
                new THREE.MeshLambertMaterial({ color: 0xD32F2F })
            );
            tool.position.set(0.28, 0.9, 0.18);
            tool.rotation.z = 0.25;
            person.add(tool);
        }
        
        if (hasTool === 'wateringCan') {
            tool = new THREE.Group();
            const can = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.1, 0.2, 10),
                new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
            );
            tool.add(can);
            
            const spout = new THREE.Mesh(
                new THREE.CylinderGeometry(0.02, 0.03, 0.15, 8),
                new THREE.MeshLambertMaterial({ color: 0x388E3C })
            );
            spout.position.set(0.08, 0.05, 0);
            spout.rotation.z = -0.8;
            tool.add(spout);
            
            tool.position.set(0.35, 0.7, 0.15);
            person.add(tool);
        }
        
        // Store references
        person.userData = {
            arms,
            headGroup,
            tool,
            config
        };
        
        return person;
    },
    
    // ==================== ACTIVITY SCENES ====================
    
    // Create two people talking to each other
    createTalkingPair(x, z) {
        const group = new THREE.Group();
        
        const person1 = this.create({ 
            shirtColor: 0x5C6BC0, 
            skinColor: 0xE0AC69,
            isFemale: true 
        });
        person1.position.set(-0.8, 0, 0);
        person1.rotation.y = 0.3;
        group.add(person1);
        
        const person2 = this.create({ 
            shirtColor: 0x26A69A, 
            skinColor: 0xC68642 
        });
        person2.position.set(0.8, 0, 0);
        person2.rotation.y = Math.PI - 0.3;
        group.add(person2);
        
        group.position.set(x, 0, z);
        
        // Register animations
        this.registerAnimation(person1, 'talking', {
            head: person1.userData.headGroup,
            arm: person1.userData.arms[1]
        });
        this.registerAnimation(person2, 'talking', {
            head: person2.userData.headGroup,
            arm: person2.userData.arms[0]
        });
        
        return group;
    },
    
    // Create person on bicycle
    createCyclist(x, z, direction = 0) {
        const group = new THREE.Group();
        
        // Bicycle
        const bike = new THREE.Group();
        
        // Frame
        const frame = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.05, 0.05),
            new THREE.MeshLambertMaterial({ color: 0x1565C0 })
        );
        frame.position.y = 0.5;
        bike.add(frame);
        
        // Seat post
        const seatPost = new THREE.Mesh(
            new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8),
            new THREE.MeshLambertMaterial({ color: 0x1565C0 })
        );
        seatPost.position.set(-0.2, 0.65, 0);
        bike.add(seatPost);
        
        // Seat
        const seat = new THREE.Mesh(
            new THREE.BoxGeometry(0.15, 0.04, 0.1),
            new THREE.MeshLambertMaterial({ color: 0x424242 })
        );
        seat.position.set(-0.2, 0.82, 0);
        bike.add(seat);
        
        // Handlebars
        const handlebar = new THREE.Mesh(
            new THREE.BoxGeometry(0.05, 0.25, 0.4),
            new THREE.MeshLambertMaterial({ color: 0x1565C0 })
        );
        handlebar.position.set(0.35, 0.7, 0);
        bike.add(handlebar);
        
        // Wheels
        const wheelMat = new THREE.MeshLambertMaterial({ color: 0x212121 });
        const wheels = [];
        [-0.35, 0.35].forEach(xPos => {
            const wheel = new THREE.Mesh(
                new THREE.TorusGeometry(0.25, 0.03, 8, 20),
                wheelMat
            );
            wheel.position.set(xPos, 0.25, 0);
            wheel.rotation.y = Math.PI / 2;
            bike.add(wheel);
            wheels.push(wheel);
            
            // Spokes
            for (let i = 0; i < 8; i++) {
                const spoke = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.005, 0.005, 0.45, 4),
                    new THREE.MeshLambertMaterial({ color: 0x9E9E9E })
                );
                spoke.rotation.z = (i / 8) * Math.PI;
                spoke.position.set(xPos, 0.25, 0);
                bike.add(spoke);
            }
        });
        
        group.add(bike);
        
        // Cyclist (seated position)
        const cyclist = this.create({
            shirtColor: 0xFF7043,
            skinColor: 0xE0AC69,
            isSeated: true
        });
        cyclist.position.set(-0.2, 0.35, 0);
        cyclist.rotation.x = -0.2;
        group.add(cyclist);
        
        group.position.set(x, 0, z);
        group.rotation.y = direction;
        
        // Register animation
        this.registerAnimation(group, 'cycling', {
            wheels,
            direction,
            boundaryX: 70,
            boundaryZ: 70
        });
        
        return group;
    },
    
    // Create children playing
    createPlayingChildren(x, z, count = 3) {
        const group = new THREE.Group();
        
        const colors = [0xE91E63, 0x2196F3, 0xFFC107, 0x4CAF50, 0x9C27B0];
        
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const child = this.create({
                shirtColor: colors[i % colors.length],
                skinColor: [0xFFDBAC, 0xE0AC69, 0xC68642][i % 3],
                height: 1.2 + Math.random() * 0.3,
                isFemale: i % 2 === 0
            });
            
            child.position.set(
                Math.cos(angle) * 1.5,
                0,
                Math.sin(angle) * 1.5
            );
            child.rotation.y = angle + Math.PI;
            group.add(child);
            
            this.registerAnimation(child, 'playing', {
                baseY: 0,
                offset: i * 0.5
            });
        }
        
        // Ball in center
        const ball = new THREE.Mesh(
            new THREE.SphereGeometry(0.15, 16, 12),
            new THREE.MeshLambertMaterial({ color: 0xF44336 })
        );
        ball.position.y = 0.5;
        group.add(ball);
        
        // Animate ball
        this.activityGroups.push({
            animate: (time) => {
                ball.position.y = 0.15 + Math.abs(Math.sin(time * 3)) * 0.8;
                ball.position.x = Math.sin(time * 1.5) * 0.5;
            }
        });
        
        group.position.set(x, 0, z);
        return group;
    },
    
    // Create person on bench reading
    createBenchReader(x, z, rotation = 0) {
        const group = new THREE.Group();
        
        // Bench
        const benchSeat = new THREE.Mesh(
            new THREE.BoxGeometry(1.5, 0.08, 0.4),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        benchSeat.position.y = 0.45;
        group.add(benchSeat);
        
        // Bench legs
        [[-0.6, 0.2], [-0.6, -0.15], [0.6, 0.2], [0.6, -0.15]].forEach(([bx, bz]) => {
            const leg = new THREE.Mesh(
                new THREE.BoxGeometry(0.08, 0.45, 0.08),
                new THREE.MeshLambertMaterial({ color: 0x5D4037 })
            );
            leg.position.set(bx, 0.22, bz);
            group.add(leg);
        });
        
        // Bench back
        const benchBack = new THREE.Mesh(
            new THREE.BoxGeometry(1.5, 0.4, 0.06),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        benchBack.position.set(0, 0.7, -0.18);
        group.add(benchBack);
        
        // Person seated
        const reader = this.create({
            shirtColor: 0x7E57C2,
            skinColor: 0xE0AC69,
            isSeated: true,
            isFemale: true,
            hasTool: 'book'
        });
        reader.position.set(0, 0.02, 0.05);
        group.add(reader);
        
        this.registerAnimation(reader, 'reading', {
            head: reader.userData.headGroup
        });
        
        group.position.set(x, 0, z);
        group.rotation.y = rotation;
        return group;
    },
    
    // Create vendor with cart
    createVendor(x, z, vendorType = 'fruit') {
        const group = new THREE.Group();
        
        // Cart
        const cart = new THREE.Group();
        
        const cartBase = new THREE.Mesh(
            new THREE.BoxGeometry(1.2, 0.1, 0.8),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        cartBase.position.y = 0.8;
        cart.add(cartBase);
        
        // Cart sides
        const sideMat = new THREE.MeshLambertMaterial({ color: 0x6D4C41 });
        [[-0.55, 0], [0.55, 0], [0, -0.35], [0, 0.35]].forEach(([sx, sz], i) => {
            const side = new THREE.Mesh(
                new THREE.BoxGeometry(i < 2 ? 0.05 : 1.1, 0.25, i < 2 ? 0.7 : 0.05),
                sideMat
            );
            side.position.set(sx, 0.97, sz);
            cart.add(side);
        });
        
        // Wheels
        [-0.4, 0.4].forEach(xPos => {
            const wheel = new THREE.Mesh(
                new THREE.CylinderGeometry(0.15, 0.15, 0.08, 16),
                new THREE.MeshLambertMaterial({ color: 0x424242 })
            );
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(xPos, 0.15, 0.45);
            cart.add(wheel);
        });
        
        // Handle
        const handle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.02, 0.02, 0.8, 8),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        handle.rotation.x = 0.5;
        handle.position.set(0, 0.85, -0.6);
        cart.add(handle);
        
        // Products on cart
        const productColors = vendorType === 'fruit' 
            ? [0xF44336, 0xFFEB3B, 0xFF9800, 0x8BC34A] 
            : [0x4CAF50, 0x8BC34A, 0xCDDC39, 0xFFC107];
        
        for (let i = 0; i < 12; i++) {
            const product = new THREE.Mesh(
                new THREE.SphereGeometry(0.08, 8, 6),
                new THREE.MeshLambertMaterial({ 
                    color: productColors[i % productColors.length] 
                })
            );
            product.position.set(
                -0.35 + (i % 4) * 0.25,
                0.93,
                -0.2 + Math.floor(i / 4) * 0.2
            );
            cart.add(product);
        }
        
        group.add(cart);
        
        // Vendor
        const vendor = this.create({
            shirtColor: 0xFFB74D,
            skinColor: 0xC68642,
            hasApron: true
        });
        vendor.position.set(0, 0, -1);
        vendor.rotation.y = 0;
        group.add(vendor);
        
        this.registerAnimation(vendor, 'working', {
            arm: vendor.userData.arms[1]
        });
        
        group.position.set(x, 0, z);
        return group;
    },
    
    // Utility functions
    darkenColor(color, factor) {
        const c = new THREE.Color(color);
        c.multiplyScalar(factor);
        return c.getHex();
    },
    
    lightenColor(color, factor) {
        const c = new THREE.Color(color);
        c.r = Math.min(1, c.r * factor);
        c.g = Math.min(1, c.g * factor);
        c.b = Math.min(1, c.b * factor);
        return c.getHex();
    },
    
    // Simple person for performance
    createSimple(color = 0x2196F3, skinColor = 0xE0AC69) {
        const person = new THREE.Group();
        
        const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.26, 0.95, 10),
            new THREE.MeshLambertMaterial({ color })
        );
        body.position.y = 0.72;
        person.add(body);
        
        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.16, 14, 12),
            new THREE.MeshLambertMaterial({ color: skinColor })
        );
        head.position.y = 1.38;
        person.add(head);
        
        const hair = new THREE.Mesh(
            new THREE.SphereGeometry(0.165, 14, 12, 0, Math.PI * 2, 0, Math.PI / 2),
            new THREE.MeshLambertMaterial({ color: 0x1A1A1A })
        );
        hair.position.y = 1.42;
        person.add(hair);
        
        const legMat = new THREE.MeshLambertMaterial({ color: 0x424242 });
        [-0.09, 0.09].forEach(x => {
            const leg = new THREE.Mesh(
                new THREE.CylinderGeometry(0.07, 0.08, 0.55, 8),
                legMat
            );
            leg.position.set(x, 0.27, 0);
            person.add(leg);
        });
        
        return person;
    }
};
