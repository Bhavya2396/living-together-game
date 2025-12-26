// ==================== DYNAMIC ENVIRONMENT SYSTEM ====================
// Day/night cycle, weather effects, particles, and ambient life
// Creates a living, breathing world

const DynamicEnvironment = {
    // Time system
    timeOfDay: 9, // 0-24 hours
    daySpeed: 0.02, // Real seconds per game hour
    
    // References
    sunLight: null,
    ambientLight: null,
    skyDome: null,
    
    // Weather
    weather: 'clear', // clear, cloudy, rainy, foggy
    weatherTransition: 0,
    
    // Particle systems
    particles: {
        dust: null,
        leaves: null,
        birds: null,
        butterflies: null,
        fireflies: null
    },
    
    // Ambient sounds (references for later)
    sounds: {},
    
    // Color palettes for different times of day
    skyColors: {
        dawn: { top: 0xFFB347, bottom: 0xFF6B6B, sun: 0xFFAA33, ambient: 0xFFD5B8 },
        morning: { top: 0x87CEEB, bottom: 0xB8D4E8, sun: 0xFFFAF0, ambient: 0xFFFFFF },
        noon: { top: 0x6EB5FF, bottom: 0xB8D4E8, sun: 0xFFFFFF, ambient: 0xFFFFFF },
        afternoon: { top: 0x87CEEB, bottom: 0xE8D5B8, sun: 0xFFF5E0, ambient: 0xFFF8F0 },
        sunset: { top: 0xFF7E5F, bottom: 0xFEB47B, sun: 0xFF6B35, ambient: 0xFFD0A0 },
        dusk: { top: 0x2C3E50, bottom: 0x4A569D, sun: 0x8B4513, ambient: 0x9090B0 },
        night: { top: 0x0C1445, bottom: 0x1A237E, sun: 0x4A4A6A, ambient: 0x404060 }
    },
    
    init(scene, sunLight, ambientLight) {
        console.log('🌍 Initializing Dynamic Environment...');
        
        this.scene = scene;
        this.sunLight = sunLight;
        this.ambientLight = ambientLight;
        
        // Create particle systems
        this.createDustParticles();
        this.createLeafParticles();
        this.createBirds();
        this.createButterflies();
        
        console.log('✅ Dynamic Environment Ready');
    },
    
    // ==================== PARTICLE SYSTEMS ====================
    
    createDustParticles() {
        const particleCount = 500;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 200;
            positions[i * 3 + 1] = Math.random() * 30;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 200;
            
            velocities[i * 3] = (Math.random() - 0.5) * 0.5;
            velocities[i * 3 + 1] = Math.random() * 0.1;
            velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
        
        const material = new THREE.PointsMaterial({
            color: 0xFFFFFF,
            size: 0.1,
            transparent: true,
            opacity: 0.4,
            sizeAttenuation: true
        });
        
        this.particles.dust = new THREE.Points(geometry, material);
        this.particles.dust.userData.velocities = velocities;
        
        if (this.scene) {
            this.scene.add(this.particles.dust);
        }
    },
    
    createLeafParticles() {
        const leafCount = 50;
        const group = new THREE.Group();
        group.name = 'leaves';
        
        const leafGeom = new THREE.PlaneGeometry(0.3, 0.2);
        const leafColors = [0x4CAF50, 0x8BC34A, 0xCDDC39, 0xFF9800];
        
        for (let i = 0; i < leafCount; i++) {
            const material = new THREE.MeshBasicMaterial({
                color: leafColors[Math.floor(Math.random() * leafColors.length)],
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.8
            });
            
            const leaf = new THREE.Mesh(leafGeom, material);
            leaf.position.set(
                (Math.random() - 0.5) * 150,
                5 + Math.random() * 20,
                (Math.random() - 0.5) * 150
            );
            
            leaf.userData = {
                velocity: {
                    x: (Math.random() - 0.5) * 2,
                    y: -0.5 - Math.random() * 0.5,
                    z: (Math.random() - 0.5) * 2
                },
                rotationSpeed: {
                    x: (Math.random() - 0.5) * 2,
                    y: (Math.random() - 0.5) * 2,
                    z: (Math.random() - 0.5) * 2
                },
                swayPhase: Math.random() * Math.PI * 2
            };
            
            group.add(leaf);
        }
        
        this.particles.leaves = group;
        if (this.scene) {
            this.scene.add(group);
        }
    },
    
    createBirds() {
        const birdCount = 8;
        const group = new THREE.Group();
        group.name = 'birds';
        
        for (let i = 0; i < birdCount; i++) {
            const bird = this.createBirdMesh();
            bird.position.set(
                (Math.random() - 0.5) * 100,
                20 + Math.random() * 30,
                (Math.random() - 0.5) * 100
            );
            
            bird.userData = {
                centerX: bird.position.x,
                centerZ: bird.position.z,
                radius: 20 + Math.random() * 30,
                speed: 0.3 + Math.random() * 0.3,
                phase: Math.random() * Math.PI * 2,
                altitude: bird.position.y,
                flapSpeed: 8 + Math.random() * 4
            };
            
            group.add(bird);
        }
        
        this.particles.birds = group;
        if (this.scene) {
            this.scene.add(group);
        }
    },
    
    createBirdMesh() {
        const bird = new THREE.Group();
        
        // Body
        const bodyGeom = new THREE.ConeGeometry(0.15, 0.6, 8);
        const bodyMat = new THREE.MeshLambertMaterial({ color: 0x1A1A1A });
        const body = new THREE.Mesh(bodyGeom, bodyMat);
        body.rotation.z = -Math.PI / 2;
        bird.add(body);
        
        // Wings
        const wingGeom = new THREE.PlaneGeometry(0.8, 0.3);
        const wingMat = new THREE.MeshLambertMaterial({ 
            color: 0x2A2A2A, 
            side: THREE.DoubleSide 
        });
        
        const leftWing = new THREE.Mesh(wingGeom, wingMat);
        leftWing.position.set(0, 0.1, 0);
        leftWing.rotation.x = 0.3;
        bird.add(leftWing);
        bird.userData.leftWing = leftWing;
        
        const rightWing = new THREE.Mesh(wingGeom, wingMat);
        rightWing.position.set(0, -0.1, 0);
        rightWing.rotation.x = -0.3;
        bird.add(rightWing);
        bird.userData.rightWing = rightWing;
        
        return bird;
    },
    
    createButterflies() {
        const count = 15;
        const group = new THREE.Group();
        group.name = 'butterflies';
        
        const colors = [0xFF69B4, 0xFFD700, 0x87CEEB, 0xFF6347, 0x9370DB];
        
        for (let i = 0; i < count; i++) {
            const butterfly = this.createButterflyMesh(
                colors[Math.floor(Math.random() * colors.length)]
            );
            butterfly.position.set(
                (Math.random() - 0.5) * 80,
                1 + Math.random() * 4,
                (Math.random() - 0.5) * 80
            );
            
            butterfly.userData = {
                targetX: butterfly.position.x,
                targetZ: butterfly.position.z,
                speed: 1 + Math.random(),
                flapSpeed: 15 + Math.random() * 10,
                idleTimer: Math.random() * 5
            };
            
            group.add(butterfly);
        }
        
        this.particles.butterflies = group;
        if (this.scene) {
            this.scene.add(group);
        }
    },
    
    createButterflyMesh(color) {
        const butterfly = new THREE.Group();
        
        // Body (using cylinder instead of capsule for compatibility)
        const bodyGeom = new THREE.CylinderGeometry(0.02, 0.015, 0.12, 6);
        const bodyMat = new THREE.MeshLambertMaterial({ color: 0x1A1A1A });
        const body = new THREE.Mesh(bodyGeom, bodyMat);
        body.rotation.x = Math.PI / 2;
        butterfly.add(body);
        
        // Wings
        const wingShape = new THREE.Shape();
        wingShape.moveTo(0, 0);
        wingShape.quadraticCurveTo(0.1, 0.05, 0.15, 0);
        wingShape.quadraticCurveTo(0.1, -0.05, 0, 0);
        
        const wingGeom = new THREE.ShapeGeometry(wingShape);
        const wingMat = new THREE.MeshBasicMaterial({
            color: color,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8
        });
        
        const leftWing = new THREE.Mesh(wingGeom, wingMat);
        leftWing.position.set(0, 0, 0.02);
        leftWing.scale.set(1, 1, 1);
        butterfly.add(leftWing);
        butterfly.userData.leftWing = leftWing;
        
        const rightWing = new THREE.Mesh(wingGeom, wingMat);
        rightWing.position.set(0, 0, -0.02);
        rightWing.scale.set(-1, 1, 1);
        butterfly.add(rightWing);
        butterfly.userData.rightWing = rightWing;
        
        return butterfly;
    },
    
    // ==================== DAY/NIGHT CYCLE ====================
    
    updateTimeOfDay(delta) {
        this.timeOfDay += delta * this.daySpeed;
        if (this.timeOfDay >= 24) this.timeOfDay -= 24;
        
        this.updateLighting();
        this.updateSkyColor();
    },
    
    getTimePhase() {
        const hour = this.timeOfDay;
        
        if (hour >= 5 && hour < 7) return { phase: 'dawn', blend: (hour - 5) / 2 };
        if (hour >= 7 && hour < 10) return { phase: 'morning', blend: (hour - 7) / 3 };
        if (hour >= 10 && hour < 14) return { phase: 'noon', blend: (hour - 10) / 4 };
        if (hour >= 14 && hour < 17) return { phase: 'afternoon', blend: (hour - 14) / 3 };
        if (hour >= 17 && hour < 19) return { phase: 'sunset', blend: (hour - 17) / 2 };
        if (hour >= 19 && hour < 21) return { phase: 'dusk', blend: (hour - 19) / 2 };
        return { phase: 'night', blend: 1 };
    },
    
    updateLighting() {
        if (!this.sunLight || !this.ambientLight) return;
        
        const { phase } = this.getTimePhase();
        const colors = this.skyColors[phase];
        
        // Update sun position based on time
        const sunAngle = (this.timeOfDay / 24) * Math.PI * 2 - Math.PI / 2;
        const sunHeight = Math.sin(sunAngle);
        const sunX = Math.cos(sunAngle) * 80;
        const sunY = Math.max(10, sunHeight * 80 + 40);
        
        this.sunLight.position.set(sunX, sunY, -30);
        
        // Update colors
        this.sunLight.color.setHex(colors.sun);
        this.ambientLight.color.setHex(colors.ambient);
        
        // Adjust intensity based on time
        const dayIntensity = Math.max(0.2, sunHeight * 0.5 + 0.5);
        this.sunLight.intensity = dayIntensity * 1.2;
        this.ambientLight.intensity = dayIntensity * 0.6;
    },
    
    updateSkyColor() {
        if (!this.scene) return;
        
        const { phase } = this.getTimePhase();
        const colors = this.skyColors[phase];
        
        // Update background color
        if (this.scene.background) {
            this.scene.background.setHex(colors.top);
        }
        
        // Update fog if present
        if (this.scene.fog) {
            this.scene.fog.color.setHex(colors.bottom);
        }
    },
    
    // ==================== WEATHER SYSTEM ====================
    
    setWeather(weather) {
        this.weather = weather;
        this.weatherTransition = 0;
        
        switch (weather) {
            case 'cloudy':
                this.sunLight.intensity *= 0.6;
                this.ambientLight.intensity *= 0.8;
                break;
            case 'rainy':
                this.sunLight.intensity *= 0.4;
                this.createRainParticles();
                break;
            case 'foggy':
                this.scene.fog.near = 20;
                this.scene.fog.far = 80;
                break;
            case 'clear':
            default:
                // Reset to normal
                break;
        }
    },
    
    createRainParticles() {
        // Would create rain particle system
        // Simplified for performance
        console.log('🌧️ Rain started');
    },
    
    // ==================== UPDATE LOOP ====================
    
    update(delta) {
        // Update time of day
        this.updateTimeOfDay(delta);
        
        // Update particles
        this.updateDustParticles(delta);
        this.updateLeafParticles(delta);
        this.updateBirds(delta);
        this.updateButterflies(delta);
    },
    
    updateDustParticles(delta) {
        if (!this.particles.dust) return;
        
        const positions = this.particles.dust.geometry.attributes.position.array;
        const velocities = this.particles.dust.userData.velocities;
        
        for (let i = 0; i < positions.length / 3; i++) {
            // Apply velocity with wind
            positions[i * 3] += velocities[i * 3] * delta * 10;
            positions[i * 3 + 1] += velocities[i * 3 + 1] * delta * 10;
            positions[i * 3 + 2] += velocities[i * 3 + 2] * delta * 10;
            
            // Wrap around bounds
            if (positions[i * 3] > 100) positions[i * 3] = -100;
            if (positions[i * 3] < -100) positions[i * 3] = 100;
            if (positions[i * 3 + 2] > 100) positions[i * 3 + 2] = -100;
            if (positions[i * 3 + 2] < -100) positions[i * 3 + 2] = 100;
            
            // Reset if too high or low
            if (positions[i * 3 + 1] > 30 || positions[i * 3 + 1] < 0) {
                positions[i * 3 + 1] = Math.random() * 30;
            }
        }
        
        this.particles.dust.geometry.attributes.position.needsUpdate = true;
    },
    
    updateLeafParticles(delta) {
        if (!this.particles.leaves) return;
        
        const time = performance.now() * 0.001;
        
        this.particles.leaves.children.forEach(leaf => {
            const data = leaf.userData;
            
            // Apply physics
            leaf.position.x += data.velocity.x * delta;
            leaf.position.y += data.velocity.y * delta;
            leaf.position.z += data.velocity.z * delta;
            
            // Sway in wind
            leaf.position.x += Math.sin(time + data.swayPhase) * delta * 0.5;
            
            // Rotate
            leaf.rotation.x += data.rotationSpeed.x * delta;
            leaf.rotation.y += data.rotationSpeed.y * delta;
            leaf.rotation.z += data.rotationSpeed.z * delta;
            
            // Reset when hit ground
            if (leaf.position.y < 0) {
                leaf.position.y = 15 + Math.random() * 10;
                leaf.position.x = (Math.random() - 0.5) * 150;
                leaf.position.z = (Math.random() - 0.5) * 150;
            }
        });
    },
    
    updateBirds(delta) {
        if (!this.particles.birds) return;
        
        const time = performance.now() * 0.001;
        
        this.particles.birds.children.forEach(bird => {
            const data = bird.userData;
            
            // Circular flight path
            const angle = time * data.speed + data.phase;
            bird.position.x = data.centerX + Math.cos(angle) * data.radius;
            bird.position.z = data.centerZ + Math.sin(angle) * data.radius;
            bird.position.y = data.altitude + Math.sin(time * 0.5) * 3;
            
            // Face flight direction
            bird.rotation.y = angle + Math.PI / 2;
            
            // Wing flapping
            const flapAngle = Math.sin(time * data.flapSpeed) * 0.5;
            if (bird.userData.leftWing) {
                bird.userData.leftWing.rotation.x = 0.3 + flapAngle;
            }
            if (bird.userData.rightWing) {
                bird.userData.rightWing.rotation.x = -0.3 - flapAngle;
            }
        });
    },
    
    updateButterflies(delta) {
        if (!this.particles.butterflies) return;
        
        const time = performance.now() * 0.001;
        
        this.particles.butterflies.children.forEach(butterfly => {
            const data = butterfly.userData;
            
            // Move towards target
            const dx = data.targetX - butterfly.position.x;
            const dz = data.targetZ - butterfly.position.z;
            const dist = Math.sqrt(dx * dx + dz * dz);
            
            if (dist > 0.5) {
                butterfly.position.x += (dx / dist) * data.speed * delta;
                butterfly.position.z += (dz / dist) * data.speed * delta;
                butterfly.rotation.y = Math.atan2(dx, dz);
            } else {
                // Pick new target
                data.idleTimer -= delta;
                if (data.idleTimer <= 0) {
                    data.targetX = butterfly.position.x + (Math.random() - 0.5) * 20;
                    data.targetZ = butterfly.position.z + (Math.random() - 0.5) * 20;
                    data.idleTimer = 2 + Math.random() * 5;
                }
            }
            
            // Bobbing flight
            butterfly.position.y = 1.5 + Math.sin(time * 3) * 0.3;
            
            // Wing flapping
            const flapAngle = Math.sin(time * data.flapSpeed) * 0.8;
            if (butterfly.userData.leftWing) {
                butterfly.userData.leftWing.rotation.y = flapAngle;
            }
            if (butterfly.userData.rightWing) {
                butterfly.userData.rightWing.rotation.y = -flapAngle;
            }
        });
    },
    
    // ==================== UTILITY ====================
    
    // Set time directly (0-24)
    setTime(hour) {
        this.timeOfDay = hour % 24;
        this.updateLighting();
        this.updateSkyColor();
    },
    
    // Get formatted time string
    getTimeString() {
        const hours = Math.floor(this.timeOfDay);
        const minutes = Math.floor((this.timeOfDay % 1) * 60);
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHour = hours % 12 || 12;
        return `${displayHour}:${minutes.toString().padStart(2, '0')} ${ampm}`;
    },
    
    // Speed up or slow down time
    setTimeSpeed(speed) {
        this.daySpeed = speed;
    }
};

console.log('🌍 Dynamic Environment Module Loaded');

