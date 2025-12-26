// ==================== CLEAR 3D SCENE ====================
// Crystal clear 3D village environment

const GameScene = {
    scene: null,
    camera: null,
    renderer: null,
    clock: null,
    isInitialized: false,
    
    // Initialize the 3D scene
    init() {
        console.log('🎬 Initializing 3D Scene...');
        
        // Create scene with stylized sky (like Infinitown)
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87CEEB); // Soft sky blue
        
        // Add subtle distance fog for depth (Infinitown style)
        this.scene.fog = new THREE.Fog(0xB8D4E8, 80, 200);
        
        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            500
        );
        this.camera.position.set(0, 30, 60);
        this.camera.lookAt(0, 0, 0);
        
        // Create renderer - optimized for clarity
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.setClearColor(0x87CEEB, 1);
        
        // Add to DOM
        document.getElementById('canvas-container').appendChild(this.renderer.domElement);
        
        // Clock for animations
        this.clock = new THREE.Clock();
        
        // Add simple sky elements (no gradient haze)
        this.addSimpleSky();
        
        // Add lights
        this.setupLighting();
        
        // Handle window resize
        window.addEventListener('resize', () => this.onResize());
        
        this.isInitialized = true;
        console.log('✅ 3D Scene Initialized');
    },
    
    // Add simple sky elements - NO haze
    addSimpleSky() {
        // Simple sun
        const sunGeom = new THREE.CircleGeometry(6, 32);
        const sunMat = new THREE.MeshBasicMaterial({ 
            color: 0xFFEB3B,
            side: THREE.DoubleSide
        });
        const sun = new THREE.Mesh(sunGeom, sunMat);
        sun.position.set(-60, 50, -100);
        sun.lookAt(0, 0, 0);
        this.scene.add(sun);
        
        // Simple white clouds (flat, no transparency causing haze)
        const cloudPositions = [
            [-40, 35, -80], [20, 40, -90], [60, 38, -85],
            [-60, 42, -70], [0, 45, -95]
        ];
        
        cloudPositions.forEach(pos => {
            const cloud = this.createSimpleCloud();
            cloud.position.set(...pos);
            this.scene.add(cloud);
        });
    },
    
    // Create simple flat cloud - softer off-white
    createSimpleCloud() {
        const cloud = new THREE.Group();
        // Softer off-white/cream color instead of pure white
        const cloudMat = new THREE.MeshBasicMaterial({ color: 0xE8E4DF });
        
        // Simple ellipsoid cloud
        const body = new THREE.Mesh(
            new THREE.SphereGeometry(4, 12, 8),
            cloudMat
        );
        body.scale.set(2, 0.6, 1);
        cloud.add(body);
        
        // Puffs
        const puff1 = new THREE.Mesh(new THREE.SphereGeometry(2.5, 10, 8), cloudMat);
        puff1.position.set(-3, 0.5, 0);
        cloud.add(puff1);
        
        const puff2 = new THREE.Mesh(new THREE.SphereGeometry(2.5, 10, 8), cloudMat);
        puff2.position.set(3, 0.3, 0);
        cloud.add(puff2);
        
        return cloud;
    },
    
    // Setup KODE-inspired lighting with enhanced shadows - SOFTER tones
    setupLighting() {
        // Softer ambient light (warm cream, reduced intensity)
        const ambientLight = new THREE.AmbientLight(0xE8E0D5, 0.5);
        this.scene.add(ambientLight);
        
        // Hemisphere light for natural vertical gradient (KODE technique)
        // Softer sky color at top, muted green at bottom
        const hemiLight = new THREE.HemisphereLight(0x7AB8D6, 0x7DAE6E, 0.5);
        this.scene.add(hemiLight);
        
        // Main directional light (sun) - warm but not harsh
        this.sunLight = new THREE.DirectionalLight(0xF5E6D3, 0.9);
        this.sunLight.position.set(-50, 80, -30);
        this.sunLight.castShadow = true;
        
        // Enhanced shadow settings (KODE-inspired soft shadows)
        this.sunLight.shadow.mapSize.width = 4096;
        this.sunLight.shadow.mapSize.height = 4096;
        this.sunLight.shadow.camera.near = 0.5;
        this.sunLight.shadow.camera.far = 250;
        this.sunLight.shadow.camera.left = -100;
        this.sunLight.shadow.camera.right = 100;
        this.sunLight.shadow.camera.top = 100;
        this.sunLight.shadow.camera.bottom = -100;
        this.sunLight.shadow.bias = -0.0003;
        this.sunLight.shadow.normalBias = 0.02;
        this.sunLight.shadow.radius = 3; // Soft shadow blur
        
        this.scene.add(this.sunLight);
        
        // Fill light (softer blue from opposite side)
        const fillLight = new THREE.DirectionalLight(0xA8C4D8, 0.3);
        fillLight.position.set(40, 25, 60);
        this.scene.add(fillLight);
        
        // Rim/back light - softer off-white
        const rimLight = new THREE.DirectionalLight(0xE8E4DF, 0.25);
        rimLight.position.set(0, 30, -80);
        this.scene.add(rimLight);
        
        // Store reference for Effects module
        this.lights = { ambientLight, hemiLight, sunLight: this.sunLight, fillLight, rimLight };
    },
    
    // Handle window resize
    onResize() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        
        this.renderer.setSize(width, height);
    },
    
    // Set camera position
    setCameraPosition(x, y, z) {
        this.camera.position.set(x, y, z);
    },
    
    // Look at a point
    lookAt(x, y, z) {
        this.camera.lookAt(x, y, z);
    },
    
    // Render frame
    render() {
        if (this.isInitialized) {
            this.renderer.render(this.scene, this.camera);
        }
    },
    
    // Update scene
    update(delta) {
        // Any updates
    }
};

console.log('🎬 Scene Module Loaded');
