// ==================== PROCEDURAL TEXTURES ====================
// High-quality procedural textures for characters and environment

const Textures = {
    cache: {},
    
    // Initialize texture system
    init() {
        console.log('🎨 Initializing Texture System...');
        this.generateAllTextures();
        console.log('✅ Textures Generated');
    },
    
    // Generate all textures upfront
    generateAllTextures() {
        // Ground textures
        this.cache.grass = this.createGrassTexture();
        this.cache.dirt = this.createDirtTexture();
        this.cache.stone = this.createStoneTexture();
        
        // Material textures
        this.cache.wood = this.createWoodTexture();
        this.cache.woodDark = this.createWoodTexture(0x5D4037, 0x3E2723);
        this.cache.brick = this.createBrickTexture();
        this.cache.concrete = this.createConcreteTexture();
        this.cache.metal = this.createMetalTexture();
        
        // Fabric textures (various colors)
        this.cache.fabricWhite = this.createFabricTexture(0xFFFFFF);
        this.cache.fabricBlue = this.createFabricTexture(0x2196F3);
        this.cache.fabricRed = this.createFabricTexture(0xF44336);
        this.cache.fabricGreen = this.createFabricTexture(0x4CAF50);
        this.cache.fabricOrange = this.createFabricTexture(0xFF9800);
        this.cache.fabricPurple = this.createFabricTexture(0x9C27B0);
        this.cache.fabricBrown = this.createFabricTexture(0x795548);
        
        // Skin textures
        this.cache.skinLight = this.createSkinTexture(0xFFDBAC);
        this.cache.skinMedium = this.createSkinTexture(0xE0AC69);
        this.cache.skinTan = this.createSkinTexture(0xC68642);
        this.cache.skinDark = this.createSkinTexture(0x8D5524);
    },
    
    // ==================== GRASS TEXTURE ====================
    createGrassTexture() {
        const size = 512;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        // Base gradient
        const gradient = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
        gradient.addColorStop(0, '#7CB342');
        gradient.addColorStop(0.5, '#689F38');
        gradient.addColorStop(1, '#558B2F');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
        
        // Individual grass blades (500+)
        const grassColors = ['#8BC34A', '#7CB342', '#689F38', '#558B2F', '#9CCC65', '#AED581'];
        for (let i = 0; i < 600; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const length = 3 + Math.random() * 8;
            const angle = -Math.PI/2 + (Math.random() - 0.5) * 0.6;
            
            ctx.strokeStyle = grassColors[Math.floor(Math.random() * grassColors.length)];
            ctx.lineWidth = 1 + Math.random();
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
            ctx.stroke();
        }
        
        // Random dirt spots
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const radius = 2 + Math.random() * 6;
            
            ctx.fillStyle = `rgba(139, 119, 101, ${0.3 + Math.random() * 0.4})`;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Small stones
        for (let i = 0; i < 15; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            ctx.fillStyle = `rgba(158, 158, 158, ${0.5 + Math.random() * 0.3})`;
            ctx.beginPath();
            ctx.ellipse(x, y, 2 + Math.random() * 3, 1 + Math.random() * 2, Math.random() * Math.PI, 0, Math.PI * 2);
            ctx.fill();
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(10, 10);
        return texture;
    },
    
    // ==================== DIRT/PATH TEXTURE ====================
    createDirtTexture() {
        const size = 512;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        // Base brown with gradient
        const gradient = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size * 0.7);
        gradient.addColorStop(0, '#8D6E63');
        gradient.addColorStop(0.5, '#795548');
        gradient.addColorStop(1, '#6D4C41');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
        
        // Rocky particles (2000+)
        for (let i = 0; i < 2500; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const radius = 0.5 + Math.random() * 2;
            const brightness = 0.6 + Math.random() * 0.4;
            
            ctx.fillStyle = `rgba(${Math.floor(100 * brightness)}, ${Math.floor(80 * brightness)}, ${Math.floor(60 * brightness)}, ${0.3 + Math.random() * 0.5})`;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Visible pebbles
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const rx = 3 + Math.random() * 6;
            const ry = 2 + Math.random() * 4;
            const color = Math.random() > 0.5 ? '#9E9E9E' : '#757575';
            
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
            ctx.fill();
            
            // Highlight
            ctx.fillStyle = 'rgba(255,255,255,0.2)';
            ctx.beginPath();
            ctx.ellipse(x - rx * 0.2, y - ry * 0.2, rx * 0.4, ry * 0.4, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(8, 8);
        return texture;
    },
    
    // ==================== STONE TEXTURE ====================
    createStoneTexture() {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        // Base grey
        ctx.fillStyle = '#9E9E9E';
        ctx.fillRect(0, 0, size, size);
        
        // Texture particles (1000+)
        for (let i = 0; i < 1200; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const brightness = 0.7 + Math.random() * 0.5;
            
            ctx.fillStyle = `rgba(${Math.floor(158 * brightness)}, ${Math.floor(158 * brightness)}, ${Math.floor(158 * brightness)}, ${0.3 + Math.random() * 0.4})`;
            ctx.beginPath();
            ctx.arc(x, y, 1 + Math.random() * 2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Cracks
        for (let i = 0; i < 8; i++) {
            ctx.strokeStyle = 'rgba(80, 80, 80, 0.4)';
            ctx.lineWidth = 0.5 + Math.random();
            ctx.beginPath();
            
            let x = Math.random() * size;
            let y = Math.random() * size;
            ctx.moveTo(x, y);
            
            for (let j = 0; j < 5; j++) {
                x += (Math.random() - 0.5) * 40;
                y += (Math.random() - 0.5) * 40;
                ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(4, 4);
        return texture;
    },
    
    // ==================== WOOD TEXTURE ====================
    createWoodTexture(baseColor = 0x8D6E63, darkColor = 0x5D4037) {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        // Convert hex to RGB
        const baseR = (baseColor >> 16) & 255;
        const baseG = (baseColor >> 8) & 255;
        const baseB = baseColor & 255;
        const darkR = (darkColor >> 16) & 255;
        const darkG = (darkColor >> 8) & 255;
        const darkB = darkColor & 255;
        
        // Base color
        ctx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
        ctx.fillRect(0, 0, size, size);
        
        // Wood grain lines (flowing curves)
        for (let i = 0; i < 40; i++) {
            const y = (i / 40) * size;
            const variation = Math.sin(i * 0.3) * 10;
            
            ctx.strokeStyle = `rgba(${darkR}, ${darkG}, ${darkB}, ${0.2 + Math.random() * 0.3})`;
            ctx.lineWidth = 1 + Math.random() * 2;
            ctx.beginPath();
            ctx.moveTo(0, y + variation);
            
            // Bezier curves for natural flow
            for (let x = 0; x < size; x += 30) {
                const cp1x = x + 15;
                const cp1y = y + variation + (Math.random() - 0.5) * 8;
                const cp2x = x + 30;
                const cp2y = y + variation + (Math.random() - 0.5) * 8;
                ctx.quadraticCurveTo(cp1x, cp1y, cp2x, cp2y);
            }
            ctx.stroke();
        }
        
        // Wood knots
        for (let i = 0; i < 3; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const radius = 5 + Math.random() * 10;
            
            const knotGradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
            knotGradient.addColorStop(0, `rgba(${darkR - 30}, ${darkG - 30}, ${darkB - 30}, 0.8)`);
            knotGradient.addColorStop(0.5, `rgba(${darkR}, ${darkG}, ${darkB}, 0.5)`);
            knotGradient.addColorStop(1, 'rgba(0,0,0,0)');
            
            ctx.fillStyle = knotGradient;
            ctx.beginPath();
            ctx.ellipse(x, y, radius, radius * 0.7, Math.random() * Math.PI, 0, Math.PI * 2);
            ctx.fill();
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        return texture;
    },
    
    // ==================== BRICK TEXTURE ====================
    createBrickTexture() {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        // Mortar base
        ctx.fillStyle = '#9E9E9E';
        ctx.fillRect(0, 0, size, size);
        
        const brickWidth = 40;
        const brickHeight = 20;
        const mortarWidth = 3;
        
        const brickColors = ['#C62828', '#B71C1C', '#D32F2F', '#E53935', '#A52714'];
        
        // Draw bricks
        for (let row = 0; row < size / brickHeight; row++) {
            const offset = (row % 2) * (brickWidth / 2);
            
            for (let col = -1; col < size / brickWidth + 1; col++) {
                const x = col * brickWidth + offset;
                const y = row * brickHeight;
                
                // Brick base
                const brickColor = brickColors[Math.floor(Math.random() * brickColors.length)];
                ctx.fillStyle = brickColor;
                ctx.fillRect(x + mortarWidth/2, y + mortarWidth/2, brickWidth - mortarWidth, brickHeight - mortarWidth);
                
                // Texture spots on brick
                for (let i = 0; i < 15; i++) {
                    const spotX = x + mortarWidth + Math.random() * (brickWidth - mortarWidth * 2);
                    const spotY = y + mortarWidth + Math.random() * (brickHeight - mortarWidth * 2);
                    const brightness = 0.8 + Math.random() * 0.4;
                    
                    ctx.fillStyle = `rgba(0, 0, 0, ${0.1 + Math.random() * 0.15})`;
                    ctx.beginPath();
                    ctx.arc(spotX, spotY, 1 + Math.random() * 2, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(2, 2);
        return texture;
    },
    
    // ==================== CONCRETE TEXTURE ====================
    createConcreteTexture() {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        // Base grey
        ctx.fillStyle = '#BDBDBD';
        ctx.fillRect(0, 0, size, size);
        
        // Noise particles
        for (let i = 0; i < 3000; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const brightness = 0.7 + Math.random() * 0.6;
            
            ctx.fillStyle = `rgba(${Math.floor(180 * brightness)}, ${Math.floor(180 * brightness)}, ${Math.floor(180 * brightness)}, ${0.2 + Math.random() * 0.3})`;
            ctx.beginPath();
            ctx.arc(x, y, 0.5 + Math.random() * 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Weathering marks
        for (let i = 0; i < 5; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const width = 20 + Math.random() * 40;
            const height = 10 + Math.random() * 20;
            
            ctx.fillStyle = `rgba(100, 100, 100, ${0.1 + Math.random() * 0.15})`;
            ctx.beginPath();
            ctx.ellipse(x, y, width, height, Math.random() * Math.PI, 0, Math.PI * 2);
            ctx.fill();
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(3, 3);
        return texture;
    },
    
    // ==================== METAL TEXTURE ====================
    createMetalTexture() {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        // Brushed metal gradient
        const gradient = ctx.createLinearGradient(0, 0, size, size);
        gradient.addColorStop(0, '#9E9E9E');
        gradient.addColorStop(0.3, '#BDBDBD');
        gradient.addColorStop(0.5, '#9E9E9E');
        gradient.addColorStop(0.7, '#BDBDBD');
        gradient.addColorStop(1, '#9E9E9E');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
        
        // Brush strokes
        for (let i = 0; i < 100; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const length = 10 + Math.random() * 30;
            
            ctx.strokeStyle = `rgba(200, 200, 200, ${0.1 + Math.random() * 0.2})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + length, y + (Math.random() - 0.5) * 2);
            ctx.stroke();
        }
        
        // Scratches
        for (let i = 0; i < 8; i++) {
            ctx.strokeStyle = `rgba(60, 60, 60, ${0.2 + Math.random() * 0.2})`;
            ctx.lineWidth = 0.5 + Math.random();
            ctx.beginPath();
            ctx.moveTo(Math.random() * size, Math.random() * size);
            ctx.lineTo(Math.random() * size, Math.random() * size);
            ctx.stroke();
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        return texture;
    },
    
    // ==================== FABRIC TEXTURE ====================
    createFabricTexture(color) {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        // Convert hex to RGB
        const r = (color >> 16) & 255;
        const g = (color >> 8) & 255;
        const b = color & 255;
        
        // Base color
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(0, 0, size, size);
        
        // Weave pattern (horizontal threads)
        for (let y = 0; y < size; y += 2) {
            ctx.strokeStyle = `rgba(${Math.max(0, r - 20)}, ${Math.max(0, g - 20)}, ${Math.max(0, b - 20)}, 0.3)`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(size, y);
            ctx.stroke();
        }
        
        // Vertical threads
        for (let x = 0; x < size; x += 2) {
            ctx.strokeStyle = `rgba(${Math.min(255, r + 15)}, ${Math.min(255, g + 15)}, ${Math.min(255, b + 15)}, 0.2)`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, size);
            ctx.stroke();
        }
        
        // Random noise for realism
        for (let i = 0; i < 500; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const variation = (Math.random() - 0.5) * 30;
            
            ctx.fillStyle = `rgba(${Math.max(0, Math.min(255, r + variation))}, ${Math.max(0, Math.min(255, g + variation))}, ${Math.max(0, Math.min(255, b + variation))}, 0.3)`;
            ctx.fillRect(x, y, 1, 1);
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(3, 3);
        return texture;
    },
    
    // ==================== SKIN TEXTURE ====================
    createSkinTexture(color) {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        // Convert hex to RGB
        const r = (color >> 16) & 255;
        const g = (color >> 8) & 255;
        const b = color & 255;
        
        // Base skin color with subtle gradient
        const gradient = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
        gradient.addColorStop(0, `rgb(${Math.min(255, r + 10)}, ${Math.min(255, g + 8)}, ${Math.min(255, b + 5)})`);
        gradient.addColorStop(1, `rgb(${r}, ${g}, ${b})`);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
        
        // Subtle pores
        for (let i = 0; i < 200; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            
            ctx.fillStyle = `rgba(${Math.max(0, r - 15)}, ${Math.max(0, g - 15)}, ${Math.max(0, b - 15)}, ${0.05 + Math.random() * 0.1})`;
            ctx.beginPath();
            ctx.arc(x, y, 0.5 + Math.random() * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Natural variations
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const radius = 5 + Math.random() * 15;
            const variation = (Math.random() - 0.5) * 15;
            
            ctx.fillStyle = `rgba(${Math.max(0, Math.min(255, r + variation))}, ${Math.max(0, Math.min(255, g + variation))}, ${Math.max(0, Math.min(255, b + variation))}, 0.15)`;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        return texture;
    },
    
    // ==================== HELPER METHODS ====================
    
    // Get fabric texture for a color (create if not cached)
    getFabricTexture(color) {
        const key = `fabric_${color}`;
        if (!this.cache[key]) {
            this.cache[key] = this.createFabricTexture(color);
        }
        return this.cache[key];
    },
    
    // Get skin texture for a color
    getSkinTexture(color) {
        const key = `skin_${color}`;
        if (!this.cache[key]) {
            this.cache[key] = this.createSkinTexture(color);
        }
        return this.cache[key];
    },
    
    // Create textured material for fabric
    createFabricMaterial(color) {
        return new THREE.MeshLambertMaterial({
            map: this.getFabricTexture(color),
            color: color
        });
    },
    
    // Create textured material for skin
    createSkinMaterial(color) {
        return new THREE.MeshLambertMaterial({
            map: this.getSkinTexture(color),
            color: color
        });
    },
    
    // Create wood material
    createWoodMaterial(light = true) {
        return new THREE.MeshLambertMaterial({
            map: light ? this.cache.wood : this.cache.woodDark,
            color: light ? 0x8D6E63 : 0x5D4037
        });
    },
    
    // Create brick material with color options
    createBrickMaterial(color = 'red') {
        const colors = {
            red: 0xC62828,
            orange: 0xE64A19,
            yellow: 0xFBC02D,
            cream: 0xFFE0B2,
            brown: 0x6D4C41,
            grey: 0x78909C
        };
        return new THREE.MeshLambertMaterial({
            map: this.cache.brick,
            color: colors[color] || colors.red
        });
    },
    
    // Create plaster/stucco material with color options
    createPlasterMaterial(color = 'white') {
        const colors = {
            white: 0xFAFAFA,
            cream: 0xFFF8E1,
            peach: 0xFFCCBC,
            pink: 0xF8BBD9,
            blue: 0xBBDEFB,
            green: 0xC8E6C9,
            yellow: 0xFFF9C4,
            terracotta: 0xFFAB91
        };
        return new THREE.MeshLambertMaterial({
            map: this.cache.concrete,
            color: colors[color] || colors.white
        });
    },
    
    // Create stone material with color options
    createStoneMaterial(color = 'grey') {
        const colors = {
            grey: 0x9E9E9E,
            brown: 0x8D6E63,
            cream: 0xD7CCC8,
            sandstone: 0xFFE082
        };
        return new THREE.MeshLambertMaterial({
            map: this.cache.stone,
            color: colors[color] || colors.grey
        });
    },
    
    // Create concrete material
    createConcreteMaterial() {
        return new THREE.MeshLambertMaterial({
            map: this.cache.concrete,
            color: 0xBDBDBD
        });
    },
    
    // Create terracotta tile material
    createTerracottaMaterial() {
        return new THREE.MeshLambertMaterial({
            map: this.cache.brick,
            color: 0xE64A19
        });
    },
    
    // Create whitewash material (traditional Indian)
    createWhitewashMaterial() {
        return new THREE.MeshLambertMaterial({
            map: this.cache.concrete,
            color: 0xF5F5F5
        });
    },
    
    // Create metal material
    createMetalMaterial() {
        return new THREE.MeshLambertMaterial({
            map: this.cache.metal,
            color: 0x9E9E9E
        });
    },
    
    // Create grass material
    createGrassMaterial() {
        return new THREE.MeshLambertMaterial({
            map: this.cache.grass,
            color: 0x7CB342
        });
    },
    
    // Create dirt/path material
    createDirtMaterial() {
        return new THREE.MeshLambertMaterial({
            map: this.cache.dirt,
            color: 0x795548
        });
    },
    
    // Create tile floor material
    createTileMaterial(color = 'white') {
        const colors = {
            white: 0xECEFF1,
            cream: 0xFFF3E0,
            terracotta: 0xBF360C,
            blue: 0x1976D2,
            green: 0x388E3C
        };
        return new THREE.MeshLambertMaterial({
            map: this.cache.concrete,
            color: colors[color] || colors.white
        });
    }
};

