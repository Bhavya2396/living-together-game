// ==================== RAPIER PHYSICS INTEGRATION ====================
// High-performance physics using Rapier (vanilla Three.js)
// Reference: https://rapier.rs/docs/

const Physics = {
    RAPIER: null,
    world: null,
    rigidBodies: new Map(),
    colliders: new Map(),
    eventQueue: null,
    isInitialized: false,
    gravity: { x: 0, y: -9.81, z: 0 },
    
    // Initialize Rapier physics engine
    async init() {
        console.log('🎯 Initializing Rapier Physics...');
        
        try {
            // Import Rapier from CDN
            // Using dynamic import for the WASM-based physics engine
            await this.loadRapier();
            
            // Create physics world
            this.world = new this.RAPIER.World(this.gravity);
            this.eventQueue = new this.RAPIER.EventQueue(true);
            
            // Create ground plane
            this.createGround();
            
            this.isInitialized = true;
            console.log('✅ Rapier Physics Ready');
            return true;
        } catch (error) {
            console.warn('⚠️ Physics disabled (Rapier not loaded):', error.message);
            return false;
        }
    },
    
    // Load Rapier from CDN
    async loadRapier() {
        // Check if already loaded
        if (window.RAPIER) {
            this.RAPIER = window.RAPIER;
            return;
        }
        
        // Load via script injection for non-module compatibility
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.type = 'module';
            script.textContent = `
                import RAPIER from 'https://cdn.skypack.dev/@dimforge/rapier3d-compat';
                await RAPIER.init();
                window.RAPIER = RAPIER;
                window.dispatchEvent(new Event('rapier-loaded'));
            `;
            
            const timeout = setTimeout(() => {
                reject(new Error('Rapier load timeout'));
            }, 10000);
            
            window.addEventListener('rapier-loaded', () => {
                clearTimeout(timeout);
                this.RAPIER = window.RAPIER;
                resolve();
            }, { once: true });
            
            document.head.appendChild(script);
        });
    },
    
    // Create ground collider
    createGround() {
        if (!this.isReady()) return;
        
        // Ground as a fixed rigid body with cuboid collider
        const groundBodyDesc = this.RAPIER.RigidBodyDesc.fixed()
            .setTranslation(0, -0.5, 0);
        const groundBody = this.world.createRigidBody(groundBodyDesc);
        
        const groundColliderDesc = this.RAPIER.ColliderDesc.cuboid(125, 0.5, 125);
        this.world.createCollider(groundColliderDesc, groundBody);
    },
    
    // Check if physics is ready
    isReady() {
        return this.isInitialized && this.RAPIER && this.world;
    },
    
    // ==================== RIGID BODY CREATION ====================
    
    // Add physics to a Three.js mesh
    addBody(mesh, options = {}) {
        if (!this.isReady()) return null;
        
        const {
            type = 'dynamic', // 'dynamic', 'fixed', 'kinematic'
            mass = 1,
            restitution = 0.3,
            friction = 0.5,
            linearDamping = 0.1,
            angularDamping = 0.1,
            colliderType = 'auto', // 'box', 'sphere', 'capsule', 'auto'
            isSensor = false
        } = options;
        
        // Get mesh world position
        mesh.updateMatrixWorld();
        const position = new THREE.Vector3();
        const quaternion = new THREE.Quaternion();
        mesh.getWorldPosition(position);
        mesh.getWorldQuaternion(quaternion);
        
        // Create rigid body descriptor
        let bodyDesc;
        switch (type) {
            case 'fixed':
                bodyDesc = this.RAPIER.RigidBodyDesc.fixed();
                break;
            case 'kinematic':
                bodyDesc = this.RAPIER.RigidBodyDesc.kinematicPositionBased();
                break;
            default:
                bodyDesc = this.RAPIER.RigidBodyDesc.dynamic()
                    .setLinearDamping(linearDamping)
                    .setAngularDamping(angularDamping);
        }
        
        bodyDesc.setTranslation(position.x, position.y, position.z);
        bodyDesc.setRotation({ x: quaternion.x, y: quaternion.y, z: quaternion.z, w: quaternion.w });
        
        // Create rigid body
        const rigidBody = this.world.createRigidBody(bodyDesc);
        
        // Create collider based on geometry
        const colliderDesc = this.createColliderDesc(mesh, colliderType);
        if (colliderDesc) {
            colliderDesc.setRestitution(restitution);
            colliderDesc.setFriction(friction);
            if (isSensor) colliderDesc.setSensor(true);
            this.world.createCollider(colliderDesc, rigidBody);
        }
        
        // Store reference
        const id = mesh.uuid;
        this.rigidBodies.set(id, { mesh, rigidBody, options });
        
        return rigidBody;
    },
    
    // Auto-detect collider shape from geometry
    createColliderDesc(mesh, type) {
        if (!mesh.geometry) return null;
        
        mesh.geometry.computeBoundingBox();
        const box = mesh.geometry.boundingBox;
        const size = new THREE.Vector3();
        box.getSize(size);
        
        // Apply mesh scale
        size.multiply(mesh.scale);
        
        if (type === 'sphere' || (type === 'auto' && mesh.geometry.type.includes('Sphere'))) {
            const radius = Math.max(size.x, size.y, size.z) / 2;
            return this.RAPIER.ColliderDesc.ball(radius);
        } else if (type === 'capsule') {
            const radius = Math.max(size.x, size.z) / 2;
            const height = size.y - radius * 2;
            return this.RAPIER.ColliderDesc.capsule(height / 2, radius);
        } else {
            // Default to box
            return this.RAPIER.ColliderDesc.cuboid(size.x / 2, size.y / 2, size.z / 2);
        }
    },
    
    // Remove physics from mesh
    removeBody(mesh) {
        const id = mesh.uuid;
        const entry = this.rigidBodies.get(id);
        if (entry) {
            this.world.removeRigidBody(entry.rigidBody);
            this.rigidBodies.delete(id);
        }
    },
    
    // ==================== PRESET PHYSICS OBJECTS ====================
    
    // Create a physics-enabled ball
    createBall(radius = 0.5, position = { x: 0, y: 5, z: 0 }, color = 0xFF5722) {
        const geometry = new THREE.SphereGeometry(radius, 16, 16);
        const material = new THREE.MeshStandardMaterial({ 
            color: color,
            roughness: 0.3,
            metalness: 0.1
        });
        const ball = new THREE.Mesh(geometry, material);
        ball.position.set(position.x, position.y, position.z);
        ball.castShadow = true;
        
        // Add physics
        this.addBody(ball, {
            type: 'dynamic',
            restitution: 0.8,
            colliderType: 'sphere'
        });
        
        return ball;
    },
    
    // Create a physics-enabled box
    createBox(size = { x: 1, y: 1, z: 1 }, position = { x: 0, y: 5, z: 0 }, color = 0x2196F3) {
        const geometry = new THREE.BoxGeometry(size.x, size.y, size.z);
        const material = new THREE.MeshStandardMaterial({ 
            color: color,
            roughness: 0.5
        });
        const box = new THREE.Mesh(geometry, material);
        box.position.set(position.x, position.y, position.z);
        box.castShadow = true;
        
        this.addBody(box, {
            type: 'dynamic',
            restitution: 0.2,
            colliderType: 'box'
        });
        
        return box;
    },
    
    // Create stacked boxes demo
    createBoxStack(count = 5, basePosition = { x: 0, y: 0.5, z: 0 }) {
        const boxes = [];
        for (let i = 0; i < count; i++) {
            const box = this.createBox(
                { x: 1, y: 1, z: 1 },
                { x: basePosition.x, y: basePosition.y + i * 1.1, z: basePosition.z },
                new THREE.Color().setHSL(i / count, 0.7, 0.5).getHex()
            );
            boxes.push(box);
        }
        return boxes;
    },
    
    // ==================== FORCES & IMPULSES ====================
    
    // Apply force to a body
    applyForce(mesh, force) {
        const entry = this.rigidBodies.get(mesh.uuid);
        if (entry && entry.rigidBody.isDynamic()) {
            entry.rigidBody.addForce(force, true);
        }
    },
    
    // Apply impulse (instant velocity change)
    applyImpulse(mesh, impulse) {
        const entry = this.rigidBodies.get(mesh.uuid);
        if (entry && entry.rigidBody.isDynamic()) {
            entry.rigidBody.applyImpulse(impulse, true);
        }
    },
    
    // Apply torque impulse
    applyTorqueImpulse(mesh, torque) {
        const entry = this.rigidBodies.get(mesh.uuid);
        if (entry && entry.rigidBody.isDynamic()) {
            entry.rigidBody.applyTorqueImpulse(torque, true);
        }
    },
    
    // Kick a ball (for cricket/sports)
    kickBall(ball, direction, power = 10) {
        const impulse = {
            x: direction.x * power,
            y: direction.y * power + 2, // Add upward component
            z: direction.z * power
        };
        this.applyImpulse(ball, impulse);
    },
    
    // ==================== CHARACTER CONTROLLER ====================
    
    // Create a character controller (kinematic body)
    createCharacterController(mesh, options = {}) {
        if (!this.isReady()) return null;
        
        const {
            height = 1.7,
            radius = 0.3,
            offset = 0.01
        } = options;
        
        // Create kinematic rigid body
        const bodyDesc = this.RAPIER.RigidBodyDesc.kinematicPositionBased()
            .setTranslation(mesh.position.x, mesh.position.y, mesh.position.z);
        const rigidBody = this.world.createRigidBody(bodyDesc);
        
        // Capsule collider for character
        const colliderDesc = this.RAPIER.ColliderDesc.capsule(height / 2 - radius, radius);
        this.world.createCollider(colliderDesc, rigidBody);
        
        // Create character controller
        const controller = this.world.createCharacterController(offset);
        controller.enableAutostep(0.3, 0.2, true);
        controller.enableSnapToGround(0.2);
        
        const id = mesh.uuid;
        this.rigidBodies.set(id, { mesh, rigidBody, controller, options });
        
        return { rigidBody, controller };
    },
    
    // Move character
    moveCharacter(mesh, velocity, delta) {
        const entry = this.rigidBodies.get(mesh.uuid);
        if (!entry || !entry.controller) return;
        
        const { rigidBody, controller } = entry;
        
        // Get current collider
        const collider = rigidBody.collider(0);
        if (!collider) return;
        
        // Compute movement
        const movement = { x: velocity.x * delta, y: velocity.y * delta, z: velocity.z * delta };
        controller.computeColliderMovement(collider, movement);
        
        // Get corrected movement
        const correctedMovement = controller.computedMovement();
        
        // Apply to rigid body
        const currentPos = rigidBody.translation();
        rigidBody.setNextKinematicTranslation({
            x: currentPos.x + correctedMovement.x,
            y: currentPos.y + correctedMovement.y,
            z: currentPos.z + correctedMovement.z
        });
    },
    
    // ==================== RAYCASTING ====================
    
    // Cast a ray and get hit info
    raycast(origin, direction, maxDistance = 100) {
        if (!this.isReady()) return null;
        
        const ray = new this.RAPIER.Ray(origin, direction);
        const hit = this.world.castRay(ray, maxDistance, true);
        
        if (hit) {
            const hitPoint = ray.pointAt(hit.toi);
            return {
                point: { x: hitPoint.x, y: hitPoint.y, z: hitPoint.z },
                distance: hit.toi,
                normal: hit.normal
            };
        }
        return null;
    },
    
    // ==================== PHYSICS UPDATE ====================
    
    // Step physics simulation
    update(delta) {
        if (!this.isReady()) return;
        
        // Step the simulation
        this.world.timestep = Math.min(delta, 1/30); // Cap at 30fps minimum
        this.world.step(this.eventQueue);
        
        // Sync Three.js meshes with physics bodies
        this.rigidBodies.forEach((entry) => {
            const { mesh, rigidBody } = entry;
            
            if (rigidBody.isDynamic() || rigidBody.isKinematic()) {
                const position = rigidBody.translation();
                const rotation = rigidBody.rotation();
                
                mesh.position.set(position.x, position.y, position.z);
                mesh.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
            }
        });
        
        // Process collision events
        this.processCollisionEvents();
    },
    
    // Handle collision events
    processCollisionEvents() {
        this.eventQueue.drainCollisionEvents((handle1, handle2, started) => {
            // Collision callback - can be extended for game logic
            if (started) {
                // Collision started
                // console.log('Collision:', handle1, handle2);
            }
        });
    },
    
    // ==================== UTILITY ====================
    
    // Reset all dynamic bodies
    reset() {
        this.rigidBodies.forEach((entry) => {
            if (entry.rigidBody.isDynamic()) {
                this.world.removeRigidBody(entry.rigidBody);
            }
        });
        this.rigidBodies.clear();
    },
    
    // Get body velocity
    getVelocity(mesh) {
        const entry = this.rigidBodies.get(mesh.uuid);
        if (entry && entry.rigidBody.isDynamic()) {
            return entry.rigidBody.linvel();
        }
        return { x: 0, y: 0, z: 0 };
    },
    
    // Set body velocity directly
    setVelocity(mesh, velocity) {
        const entry = this.rigidBodies.get(mesh.uuid);
        if (entry && entry.rigidBody.isDynamic()) {
            entry.rigidBody.setLinvel(velocity, true);
        }
    },
    
    // Debug: visualize colliders
    createDebugMesh(mesh) {
        const entry = this.rigidBodies.get(mesh.uuid);
        if (!entry) return null;
        
        // Get collider shape
        const collider = entry.rigidBody.collider(0);
        if (!collider) return null;
        
        let debugGeometry;
        const shape = collider.shape;
        
        if (shape.type === this.RAPIER.ShapeType.Ball) {
            debugGeometry = new THREE.SphereGeometry(shape.radius, 16, 16);
        } else if (shape.type === this.RAPIER.ShapeType.Cuboid) {
            const halfExtents = shape.halfExtents;
            debugGeometry = new THREE.BoxGeometry(
                halfExtents.x * 2,
                halfExtents.y * 2,
                halfExtents.z * 2
            );
        }
        
        if (debugGeometry) {
            const debugMaterial = new THREE.MeshBasicMaterial({
                color: 0x00FF00,
                wireframe: true,
                transparent: true,
                opacity: 0.3
            });
            return new THREE.Mesh(debugGeometry, debugMaterial);
        }
        
        return null;
    }
};

console.log('🎯 Physics Module Loaded');

