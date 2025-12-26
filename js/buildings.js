// ==================== STYLIZED LOW-POLY CITY ====================
// Colorful, clean geometric buildings inspired by modern low-poly style

const Buildings = {
    interactables: [],
    decorations: [],
    
    // ========== VIBRANT COLOR PALETTE (Low-Poly Style) ==========
    palette: {
        // Building colors (main body)
        coral: 0xE57373,      // Salmon/coral pink
        teal: 0x4DB6AC,       // Teal/mint green
        cream: 0xF5F5DC,      // Cream/beige
        yellow: 0xFFD54F,     // Warm yellow
        blue: 0x64B5F6,       // Sky blue
        green: 0x81C784,      // Fresh green
        gray: 0x90A4AE,       // Cool gray
        brown: 0xA1887F,      // Warm brown
        pink: 0xF48FB1,       // Light pink
        purple: 0xB39DDB,     // Soft purple
        orange: 0xFFB74D,     // Orange
        red: 0xE57373,        // Muted red
        
        // Trim/accent colors
        trimDark: 0x455A64,   // Dark trim
        trimTeal: 0x26A69A,   // Teal trim
        trimGreen: 0x66BB6A,  // Green trim
        trimBlue: 0x42A5F5,   // Blue trim
        trimOrange: 0xFF8A65, // Orange trim
        
        // Roof colors
        roofGray: 0x78909C,
        roofDark: 0x546E7A,
        roofTeal: 0x009688,
        roofBlue: 0x1976D2,
        
        // Environment
        road: 0x616161,       // Asphalt gray
        sidewalk: 0xE0E0E0,   // Light sidewalk
        grass: 0x8BC34A,      // Vibrant grass
        white: 0xFFFFFF
    },
    
    // Legacy colors mapping
    colors: {
        school: { main: 0x64B5F6, accent: 0x1976D2, roof: 0x455A64 },
        hospital: { main: 0xFFFFFF, accent: 0xF44336, roof: 0xE0E0E0 },
        market: { main: 0xA1887F, accent: 0xFF8A65, roof: 0x78909C },
        temple: { main: 0xFFD54F, accent: 0xFFFFFF, roof: 0xFF8F00 },
        communityCenter: { main: 0xB39DDB, accent: 0x7E57C2, roof: 0x5E35B1 },
        postOffice: { main: 0xA1887F, accent: 0xFFD54F, roof: 0x78909C },
        house1: { main: 0xE57373, accent: 0xD32F2F, roof: 0x78909C },
        house2: { main: 0x81C784, accent: 0x4CAF50, roof: 0x546E7A },
        house3: { main: 0x64B5F6, accent: 0x1976D2, roof: 0x455A64 },
        house4: { main: 0xF5F5DC, accent: 0x26A69A, roof: 0x78909C },
        house5: { main: 0xF48FB1, accent: 0xE91E63, roof: 0x546E7A },
        grass: 0x8BC34A,
        path: 0xE0E0E0,
        water: 0x4FC3F7,
        fence: 0x8D6E63
    },
    
    // ========== BUILDING HELPER FUNCTIONS ==========
    
    // Create a stylized low-poly building with trim
    createStylizedBuilding(config) {
        const {
            width = 10, height = 8, depth = 8,
            mainColor = this.palette.cream,
            trimColor = this.palette.trimTeal,
            roofColor = this.palette.roofGray,
            hasAwning = false,
            awningColor1 = this.palette.white,
            awningColor2 = this.palette.trimOrange,
            awningWidth = 8,
            signText = null,
            signColor = 0x5D4037,
            windowRows = 2,
            windowCols = 3
        } = config;
        
        const building = new THREE.Group();
        
        // Main body
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(width, height, depth),
            new THREE.MeshLambertMaterial({ color: mainColor })
        );
        body.position.y = height / 2;
        body.castShadow = true;
        body.receiveShadow = true;
        building.add(body);
        
        // Bottom trim band
        const bottomTrim = new THREE.Mesh(
            new THREE.BoxGeometry(width + 0.2, 0.4, depth + 0.2),
            new THREE.MeshLambertMaterial({ color: trimColor })
        );
        bottomTrim.position.y = 0.2;
        building.add(bottomTrim);
        
        // Top trim band
        const topTrim = new THREE.Mesh(
            new THREE.BoxGeometry(width + 0.2, 0.3, depth + 0.2),
            new THREE.MeshLambertMaterial({ color: trimColor })
        );
        topTrim.position.y = height - 0.15;
        building.add(topTrim);
        
        // Flat roof
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(width + 0.4, 0.5, depth + 0.4),
            new THREE.MeshLambertMaterial({ color: roofColor })
        );
        roof.position.y = height + 0.25;
        building.add(roof);
        
        // Windows
        const windowMat = new THREE.MeshBasicMaterial({ color: 0x90CAF9, transparent: true, opacity: 0.8 });
        const frameMat = new THREE.MeshLambertMaterial({ color: this.palette.white });
        
        const winWidth = (width - 2) / windowCols - 0.5;
        const winHeight = (height - 3) / windowRows - 0.8;
        
        for (let row = 0; row < windowRows; row++) {
            for (let col = 0; col < windowCols; col++) {
                const winX = -width/2 + 1.5 + col * (winWidth + 0.5) + winWidth/2;
                const winY = 2 + row * (winHeight + 1) + winHeight/2;
                
                // Window frame
                const frame = new THREE.Mesh(
                    new THREE.BoxGeometry(winWidth + 0.2, winHeight + 0.2, 0.1),
                    frameMat
                );
                frame.position.set(winX, winY, depth/2 + 0.05);
                building.add(frame);
                
                // Glass
                const glass = new THREE.Mesh(
                    new THREE.PlaneGeometry(winWidth, winHeight),
                    windowMat
                );
                glass.position.set(winX, winY, depth/2 + 0.12);
                building.add(glass);
            }
        }
        
        // Striped awning
        if (hasAwning) {
            const awning = this.createStripedAwning(awningWidth, 2, awningColor1, awningColor2);
            awning.position.set(0, height * 0.45, depth/2 + 1);
            building.add(awning);
        }
        
        // Sign
        if (signText) {
            const sign = this.createShopSign(signText, signColor, awningWidth * 0.8);
            sign.position.set(0, height * 0.7, depth/2 + 0.15);
            building.add(sign);
        }
        
        return building;
    },
    
    // Create striped awning
    createStripedAwning(width, depth, color1, color2) {
        const awning = new THREE.Group();
        const stripeCount = 6;
        const stripeWidth = width / stripeCount;
        
        for (let i = 0; i < stripeCount; i++) {
            const stripe = new THREE.Mesh(
                new THREE.BoxGeometry(stripeWidth - 0.05, 0.15, depth),
                new THREE.MeshLambertMaterial({ color: i % 2 === 0 ? color1 : color2 })
            );
            stripe.position.x = -width/2 + stripeWidth/2 + i * stripeWidth;
            stripe.rotation.x = 0.15;
            awning.add(stripe);
        }
        
        // Awning front edge (curved look approximation)
        const edge = new THREE.Mesh(
            new THREE.BoxGeometry(width + 0.2, 0.25, 0.2),
            new THREE.MeshLambertMaterial({ color: color2 })
        );
        edge.position.set(0, -0.1, depth/2);
        edge.rotation.x = 0.15;
        awning.add(edge);
        
        return awning;
    },
    
    // Create shop sign
    createShopSign(text, bgColor, width) {
        const sign = new THREE.Group();
        
        // Sign board
        const board = new THREE.Mesh(
            new THREE.BoxGeometry(width, 1.2, 0.15),
            new THREE.MeshLambertMaterial({ color: bgColor })
        );
        sign.add(board);
        
        // Sign border
        const border = new THREE.Mesh(
            new THREE.BoxGeometry(width + 0.15, 1.35, 0.1),
            new THREE.MeshLambertMaterial({ color: 0x3E2723 })
        );
        border.position.z = -0.05;
        sign.add(border);
        
        return sign;
    },
    
    // Create stylized cone tree
    createStylizedTree(height = 4, trunkHeight = 1) {
        const tree = new THREE.Group();
        
        // Trunk
        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.3, trunkHeight, 8),
            new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
        );
        trunk.position.y = trunkHeight / 2;
        tree.add(trunk);
        
        // Foliage layers (cone style like in reference)
        const foliageColors = [0x2E7D32, 0x388E3C, 0x43A047];
        const layerHeights = [height * 0.4, height * 0.35, height * 0.3];
        let currentY = trunkHeight;
        
        layerHeights.forEach((h, i) => {
            const foliage = new THREE.Mesh(
                new THREE.ConeGeometry(height * 0.3 - i * 0.15, h, 8),
                new THREE.MeshLambertMaterial({ color: foliageColors[i] })
            );
            foliage.position.y = currentY + h/2;
            foliage.castShadow = true;
            tree.add(foliage);
            currentY += h * 0.6;
        });
        
        return tree;
    },
    
    // Create round bush tree (like in reference)
    createRoundTree(height = 3) {
        const tree = new THREE.Group();
        
        // Trunk
        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.25, 1.2, 8),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        trunk.position.y = 0.6;
        tree.add(trunk);
        
        // Round foliage
        const foliage = new THREE.Mesh(
            new THREE.SphereGeometry(height * 0.45, 12, 10),
            new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
        );
        foliage.position.y = 1.2 + height * 0.35;
        foliage.scale.y = 0.85;
        foliage.castShadow = true;
        tree.add(foliage);
        
        return tree;
    },
    
    // Create outdoor seating with umbrella
    createOutdoorSeating(umbrellaColor = 0xFF5722) {
        const seating = new THREE.Group();
        
        // Table
        const tableTop = new THREE.Mesh(
            new THREE.CylinderGeometry(0.6, 0.6, 0.08, 12),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        tableTop.position.y = 0.75;
        seating.add(tableTop);
        
        const tableLeg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, 0.75, 8),
            new THREE.MeshLambertMaterial({ color: 0x4E342E })
        );
        tableLeg.position.y = 0.375;
        seating.add(tableLeg);
        
        // Umbrella pole
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.03, 2.5, 8),
            new THREE.MeshLambertMaterial({ color: 0x795548 })
        );
        pole.position.y = 1.25;
        seating.add(pole);
        
        // Umbrella canopy
        const umbrella = new THREE.Mesh(
            new THREE.ConeGeometry(1.2, 0.4, 8),
            new THREE.MeshLambertMaterial({ color: umbrellaColor })
        );
        umbrella.position.y = 2.3;
        umbrella.rotation.x = Math.PI;
        seating.add(umbrella);
        
        // Chairs (2)
        [-0.8, 0.8].forEach(x => {
            const chair = new THREE.Mesh(
                new THREE.BoxGeometry(0.4, 0.5, 0.4),
                new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
            );
            chair.position.set(x, 0.25, 0);
            seating.add(chair);
        });
        
        return seating;
    },
    
    // Create stylized vehicle
    createVehicle(type = 'car', color = 0x2196F3) {
        const vehicle = new THREE.Group();
        
        if (type === 'car') {
            // Car body
            const body = new THREE.Mesh(
                new THREE.BoxGeometry(2.2, 0.6, 1.2),
                new THREE.MeshLambertMaterial({ color })
            );
            body.position.y = 0.5;
            vehicle.add(body);
            
            // Cabin
            const cabin = new THREE.Mesh(
                new THREE.BoxGeometry(1.2, 0.5, 1.1),
                new THREE.MeshLambertMaterial({ color })
            );
            cabin.position.set(-0.2, 0.95, 0);
            vehicle.add(cabin);
            
            // Windows
            const windowMat = new THREE.MeshBasicMaterial({ color: 0x81D4FA });
            const frontWin = new THREE.Mesh(
                new THREE.PlaneGeometry(0.5, 0.4),
                windowMat
            );
            frontWin.position.set(0.35, 0.95, 0.56);
            vehicle.add(frontWin);
            
        } else if (type === 'truck') {
            // Truck cab
            const cab = new THREE.Mesh(
                new THREE.BoxGeometry(1.5, 1.2, 1.4),
                new THREE.MeshLambertMaterial({ color })
            );
            cab.position.set(0.8, 0.8, 0);
            vehicle.add(cab);
            
            // Truck bed
            const bed = new THREE.Mesh(
                new THREE.BoxGeometry(2.5, 0.8, 1.5),
                new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
            );
            bed.position.set(-0.8, 0.6, 0);
            vehicle.add(bed);
        }
        
        // Wheels
        const wheelMat = new THREE.MeshLambertMaterial({ color: 0x212121 });
        const wheelPositions = type === 'car' 
            ? [[-0.7, 0.2, 0.6], [0.7, 0.2, 0.6], [-0.7, 0.2, -0.6], [0.7, 0.2, -0.6]]
            : [[-1.5, 0.25, 0.75], [0.8, 0.25, 0.75], [-1.5, 0.25, -0.75], [0.8, 0.25, -0.75]];
        
        wheelPositions.forEach(pos => {
            const wheel = new THREE.Mesh(
                new THREE.CylinderGeometry(0.25, 0.25, 0.15, 12),
                wheelMat
            );
            wheel.rotation.x = Math.PI / 2;
            wheel.position.set(...pos);
            vehicle.add(wheel);
        });
        
        return vehicle;
    },
    
    // Create traffic light
    createTrafficLight() {
        const light = new THREE.Group();
        
        // Pole
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.1, 4, 8),
            new THREE.MeshLambertMaterial({ color: 0x424242 })
        );
        pole.position.y = 2;
        light.add(pole);
        
        // Light housing
        const housing = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 1.2, 0.3),
            new THREE.MeshLambertMaterial({ color: 0x212121 })
        );
        housing.position.set(0, 3.6, 0);
        light.add(housing);
        
        // Lights
        const lightColors = [0xF44336, 0xFFEB3B, 0x4CAF50];
        lightColors.forEach((color, i) => {
            const bulb = new THREE.Mesh(
                new THREE.CircleGeometry(0.12, 12),
                new THREE.MeshBasicMaterial({ color })
            );
            bulb.position.set(0, 4 - i * 0.35, 0.16);
            light.add(bulb);
        });
        
        return light;
    },
    
    // Create street lamp
    createStreetLamp() {
        const lamp = new THREE.Group();
        
        // Pole
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.1, 5, 8),
            new THREE.MeshLambertMaterial({ color: 0x37474F })
        );
        pole.position.y = 2.5;
        lamp.add(pole);
        
        // Lamp head
        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.3, 12, 10),
            new THREE.MeshBasicMaterial({ color: 0xFFF9C4 })
        );
        head.position.y = 5;
        head.scale.y = 0.6;
        lamp.add(head);
        
        // Arm
        const arm = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.08, 0.08),
            new THREE.MeshLambertMaterial({ color: 0x37474F })
        );
        arm.position.set(0.35, 4.8, 0);
        lamp.add(arm);
        
        return lamp;
    },
    
    // Create park bench
    createBench() {
        const bench = new THREE.Group();
        
        // Seat
        const seat = new THREE.Mesh(
            new THREE.BoxGeometry(1.8, 0.1, 0.5),
            new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
        );
        seat.position.y = 0.5;
        bench.add(seat);
        
        // Back
        const back = new THREE.Mesh(
            new THREE.BoxGeometry(1.8, 0.6, 0.08),
            new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
        );
        back.position.set(0, 0.85, -0.22);
        bench.add(back);
        
        // Legs
        [[-0.7, 0.25, 0.15], [0.7, 0.25, 0.15], [-0.7, 0.25, -0.15], [0.7, 0.25, -0.15]].forEach(pos => {
            const leg = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, 0.5, 0.1),
                new THREE.MeshLambertMaterial({ color: 0x37474F })
            );
            leg.position.set(...pos);
            bench.add(leg);
        });
        
        // Arm rests
        [-0.85, 0.85].forEach(x => {
            const arm = new THREE.Mesh(
                new THREE.BoxGeometry(0.08, 0.4, 0.5),
                new THREE.MeshLambertMaterial({ color: 0x37474F })
            );
            arm.position.set(x, 0.7, 0);
            bench.add(arm);
        });
        
        return bench;
    },
    
    // Create all buildings and community assets - ORGANIZED LAYOUT
    create() {
        console.log('🏗️ Creating Village Community...');
        
        // Foundation
        this.createGround();
        this.createPaths();
        
        // ============================================================
        // MASTER VILLAGE LAYOUT - Clear zones, no overlapping
        // ============================================================
        // Main road: horizontal at z=0 (width: 8 units)
        // Cross road: vertical at x=0 (width: 8 units)
        // Safe building zone: keep 10 units away from roads
        //
        // QUADRANT LAYOUT:
        // NW (-x, +z): Park with Peepal tree + Cricket Ground
        // NE (+x, +z): Residential houses
        // SW (-x, -z): Temple, Post Office, Library
        // SE (+x, -z): School, Hospital, Police, Fire Station
        // CENTER: Market, Bank, Bus Stop
        // ============================================================
        
        // === NORTHWEST QUADRANT: Recreation Zone ===
        this.createPark();             // (-50, 45) - Large park with peepal tree
        // Cricket ground is created in interiors.js at same location
        
        // === NORTHEAST QUADRANT: Residential Zone ===
        this.createHouses();           // Spread from (25, 25) to (70, 55)
        
        // === SOUTHEAST QUADRANT: Education & Emergency ===
        this.createSchool();           // (40, -30)
        this.createHospital();         // (65, -45)
        this.createPoliceStation();    // (40, -55)
        this.createFireStation();      // (65, -25)
        
        // === SOUTHWEST QUADRANT: Civic & Spiritual ===
        this.createTemple();           // (-55, -45)
        this.createPostOffice();       // (-40, -30)
        this.createLibrary();          // (-65, -30)
        this.createCommunityHall();    // (-55, -55)
        
        // === CENTER: Commercial Zone (around intersection) ===
        this.createMarket();           // (0, -30)
        this.createBank();             // (20, -20)
        this.createBusStop();          // (-15, 8)
        this.createWaterTank();        // (15, 15)
        this.createNoticeBoard();      // (5, 5)
        
        // === ADDITIONAL SHOPS & SERVICES ===
        this.createPharmacy();         // (80, -35) - Near hospital
        this.createDhaba();            // (-30, -15) - Restaurant
        this.createBarberShop();       // (32, -15) - Barber
        this.createTailorShop();       // (-25, -50) - Tailor
        this.createTeaStall();         // (10, 12) - Small tea kiosk
        this.createDairyBooth();       // (30, 15) - Milk booth
        this.createMechanicShop();     // (85, -55) - Vehicle repair
        this.createGrainStorage();     // (-80, 35) - Godown
        
        // === ENVIRONMENTAL DETAILS ===
        this.createTrees();
        this.createStreetLights();
        this.createFlowerBeds();
        this.createParkedVehicles();
        this.createEnvironmentDetails();
        
        // === VILLAGE LIFE ASSETS ===
        this.createWells();
        this.createVendorCarts();
        this.createAnimals();
        this.createFarmPlots();
        this.createPonds();
        this.createVillageFurniture();
        
        console.log('✅ Village Community Created');
    },
    
    // Clean stylized ground with vibrant grass
    createGround() {
        const groundGroup = new THREE.Group();
        
        // Vibrant grass color (matches reference)
        const grassMat = new THREE.MeshLambertMaterial({ color: this.palette.grass });
        
        // Base ground
        const baseGround = new THREE.Mesh(
            new THREE.PlaneGeometry(250, 250),
            grassMat
        );
        baseGround.rotation.x = -Math.PI / 2;
        baseGround.receiveShadow = true;
        groundGroup.add(baseGround);
        
        // Dirt patches with texture
        const dirtMat = typeof Textures !== 'undefined'
            ? Textures.createDirtMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x8D6E63 });
            
        const dirtPositions = [
            [0, 10], [0, -10], [20, 0], [-20, 0],
            [30, 5], [-30, -15], [45, -20]
        ];
        dirtPositions.forEach(([x, z]) => {
            const dirt = new THREE.Mesh(
                new THREE.CircleGeometry(3 + Math.random() * 2, 12),
                dirtMat
            );
            dirt.rotation.x = -Math.PI / 2;
            dirt.position.set(x + (Math.random() - 0.5) * 5, 0.01, z + (Math.random() - 0.5) * 5);
            groundGroup.add(dirt);
        });
        
        // Small rocks/stones scattered
        for (let i = 0; i < 20; i++) {
            const rock = new THREE.Mesh(
                new THREE.DodecahedronGeometry(0.2 + Math.random() * 0.3, 0),
                new THREE.MeshLambertMaterial({ 
                    color: [0x757575, 0x9E9E9E, 0x616161][i % 3]
                })
            );
            rock.position.set(
                Math.random() * 160 - 80,
                0.1,
                Math.random() * 160 - 80
            );
            rock.scale.y = 0.5;
            rock.rotation.y = Math.random() * Math.PI;
            groundGroup.add(rock);
        }
        
        GameScene.scene.add(groundGroup);
    },
    
    // Clean asphalt roads with proper markings (like reference)
    createPaths() {
        const roadMat = new THREE.MeshLambertMaterial({ color: this.palette.road });
        const sidewalkMat = new THREE.MeshLambertMaterial({ color: this.palette.sidewalk });
        const markingMat = new THREE.MeshBasicMaterial({ color: 0xE8E4E0 });
        
        // === MAIN HORIZONTAL ROAD ===
        const mainRoad = new THREE.Mesh(
            new THREE.PlaneGeometry(200, 12),
            roadMat
        );
        mainRoad.rotation.x = -Math.PI / 2;
        mainRoad.position.y = 0.02;
        GameScene.scene.add(mainRoad);
        
        // Sidewalks along main road
        [-7.5, 7.5].forEach(z => {
            const sidewalk = new THREE.Mesh(
                new THREE.PlaneGeometry(200, 3),
                sidewalkMat
            );
            sidewalk.rotation.x = -Math.PI / 2;
            sidewalk.position.set(0, 0.03, z);
            GameScene.scene.add(sidewalk);
        });
        
        // Center lane markings (dashed yellow)
        const yellowMat = new THREE.MeshBasicMaterial({ color: 0xFFEB3B });
        for (let i = -95; i < 95; i += 8) {
            const mark = new THREE.Mesh(
                new THREE.PlaneGeometry(4, 0.2),
                yellowMat
            );
            mark.rotation.x = -Math.PI / 2;
            mark.position.set(i, 0.025, 0);
            GameScene.scene.add(mark);
        }
        
        // Edge lane markings (solid white)
        [-5, 5].forEach(z => {
            const edgeLine = new THREE.Mesh(
                new THREE.PlaneGeometry(200, 0.15),
                markingMat
            );
            edgeLine.rotation.x = -Math.PI / 2;
            edgeLine.position.set(0, 0.025, z);
            GameScene.scene.add(edgeLine);
        });
        
        // === VERTICAL CROSS ROAD ===
        const crossRoad = new THREE.Mesh(
            new THREE.PlaneGeometry(12, 150),
            roadMat
        );
        crossRoad.rotation.x = -Math.PI / 2;
        crossRoad.position.y = 0.02;
        GameScene.scene.add(crossRoad);
        
        // Sidewalks along cross road
        [-7.5, 7.5].forEach(x => {
            const sidewalk = new THREE.Mesh(
                new THREE.PlaneGeometry(3, 150),
                sidewalkMat
            );
            sidewalk.rotation.x = -Math.PI / 2;
            sidewalk.position.set(x, 0.03, 0);
            GameScene.scene.add(sidewalk);
        });
        
        // === CROSSWALKS (zebra stripes) ===
        const crosswalkPositions = [
            { x: 15, z: 0, rot: 0 },     // East of intersection
            { x: -15, z: 0, rot: 0 },    // West of intersection
            { x: 0, z: 15, rot: Math.PI/2 },  // North of intersection
            { x: 0, z: -15, rot: Math.PI/2 }  // South of intersection
        ];
        
        crosswalkPositions.forEach(pos => {
            for (let i = -5; i <= 5; i += 1.2) {
                const stripe = new THREE.Mesh(
                    new THREE.PlaneGeometry(0.6, 4),
                    markingMat
                );
                stripe.rotation.x = -Math.PI / 2;
                stripe.rotation.z = pos.rot;
                if (pos.rot === 0) {
                    stripe.position.set(pos.x + i, 0.028, pos.z);
                } else {
                    stripe.position.set(pos.x, 0.028, pos.z + i);
                }
                GameScene.scene.add(stripe);
            }
        });
        
        // === ADDITIONAL PATHS ===
        // Path to park
        const parkPath = new THREE.Mesh(
            new THREE.PlaneGeometry(4, 40),
            sidewalkMat
        );
        parkPath.rotation.x = -Math.PI / 2;
        parkPath.position.set(-50, 0.025, 28);
        GameScene.scene.add(parkPath);
        
        // Path to residential
        const resPath = new THREE.Mesh(
            new THREE.PlaneGeometry(4, 35),
            sidewalkMat
        );
        resPath.rotation.x = -Math.PI / 2;
        resPath.position.set(55, 0.025, 25);
        GameScene.scene.add(resPath);
    },
    
    // School building with brick texture
    createSchool() {
        const school = new THREE.Group();
        
        // Use cream/yellow brick for school (educational/bright)
        const brickMat = typeof Textures !== 'undefined'
            ? Textures.createBrickMaterial('cream')
            : new THREE.MeshLambertMaterial({ color: 0xFFE0B2 });
        
        const woodMat = typeof Textures !== 'undefined'
            ? Textures.createWoodMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x8D6E63 });
        
        // Main building with cream brick texture
        const mainGroup = new THREE.Group();
        
        // Base structure with brick
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(18, 10, 12),
            brickMat
        );
        main.position.y = 5;
        main.castShadow = true;
        mainGroup.add(main);
        
        // Brick lines (horizontal)
        for (let y = 0; y < 5; y++) {
            const brickLine = new THREE.Mesh(
                new THREE.BoxGeometry(18.02, 0.08, 0.1),
                new THREE.MeshLambertMaterial({ color: 0x283593 })
            );
            brickLine.position.set(0, 1 + y * 2, 6.05);
            mainGroup.add(brickLine);
        }
        
        school.add(mainGroup);
        
        // Sloped tile roof
        const roofGroup = new THREE.Group();
        const roofBase = new THREE.Mesh(
            new THREE.BoxGeometry(20, 0.5, 14),
            new THREE.MeshLambertMaterial({ color: 0xD84315 }) // Terracotta roof
        );
        roofBase.position.y = 10.25;
        roofGroup.add(roofBase);
        
        // Roof edge trim
        const roofTrim = new THREE.Mesh(
            new THREE.BoxGeometry(20.5, 0.3, 0.5),
            new THREE.MeshLambertMaterial({ color: 0xE8E4E0 })
        );
        roofTrim.position.set(0, 10.5, 7);
        roofGroup.add(roofTrim);
        
        school.add(roofGroup);
        
        // Windows with frames (3x2 grid)
        const windowMat = new THREE.MeshBasicMaterial({ color: 0x81D4FA });
        const frameMat = new THREE.MeshLambertMaterial({ color: 0xE8E4E0 });
        
        for (let row = 0; row < 2; row++) {
            for (let col = 0; col < 3; col++) {
                // Window frame
                const frame = new THREE.Mesh(
                    new THREE.BoxGeometry(2.8, 2.3, 0.15),
                    frameMat
                );
                frame.position.set(-5 + col * 5, 4 + row * 3.5, 6.05);
                school.add(frame);
                
                // Glass
                const win = new THREE.Mesh(
                    new THREE.PlaneGeometry(2.4, 1.9),
                    windowMat
                );
                win.position.set(-5 + col * 5, 4 + row * 3.5, 6.15);
                school.add(win);
                
                // Window divider
                const dividerV = new THREE.Mesh(
                    new THREE.BoxGeometry(0.08, 1.9, 0.05),
                    frameMat
                );
                dividerV.position.set(-5 + col * 5, 4 + row * 3.5, 6.18);
                school.add(dividerV);
            }
        }
        
        // Double door with wood texture
        const doorGroup = new THREE.Group();
        
        const doorFrame = new THREE.Mesh(
            new THREE.BoxGeometry(3.5, 4.5, 0.3),
            new THREE.MeshLambertMaterial({ color: 0x4E342E })
        );
        doorFrame.position.y = 2.25;
        doorGroup.add(doorFrame);
        
        // Left door
        const leftDoor = new THREE.Mesh(
            new THREE.BoxGeometry(1.4, 4, 0.15),
            new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
        );
        leftDoor.position.set(-0.75, 2, 0.15);
        doorGroup.add(leftDoor);
        
        // Right door
        const rightDoor = leftDoor.clone();
        rightDoor.position.x = 0.75;
        doorGroup.add(rightDoor);
        
        // Door handles
        const handleMat = new THREE.MeshLambertMaterial({ color: 0xFFD700 });
        const leftHandle = new THREE.Mesh(
            new THREE.SphereGeometry(0.1, 8, 6),
            handleMat
        );
        leftHandle.position.set(-0.3, 2, 0.25);
        doorGroup.add(leftHandle);
        
        const rightHandle = leftHandle.clone();
        rightHandle.position.x = 0.3;
        doorGroup.add(rightHandle);
        
        doorGroup.position.set(0, 0, 6);
        school.add(doorGroup);
        
        // Steps
        for (let i = 0; i < 3; i++) {
            const step = new THREE.Mesh(
                new THREE.BoxGeometry(5, 0.2, 0.8),
                new THREE.MeshLambertMaterial({ color: 0xBDBDBD })
            );
            step.position.set(0, i * 0.2, 6.5 + i * 0.4);
            school.add(step);
        }
        
        // Sign board
        const signBoard = new THREE.Mesh(
            new THREE.BoxGeometry(10, 1.8, 0.3),
            new THREE.MeshLambertMaterial({ color: 0xE8E4E0 })
        );
        signBoard.position.set(0, 9, 6.15);
        school.add(signBoard);
        
        // Sign text simulation (blue bar)
        const signText = new THREE.Mesh(
            new THREE.BoxGeometry(8, 0.8, 0.1),
            new THREE.MeshLambertMaterial({ color: 0x1565C0 })
        );
        signText.position.set(0, 9, 6.35);
        school.add(signText);
        
        // Flagpole with base
        const poleBase = new THREE.Mesh(
            new THREE.CylinderGeometry(0.3, 0.4, 0.5, 12),
            new THREE.MeshLambertMaterial({ color: 0x757575 })
        );
        poleBase.position.set(12, 0.25, 8);
        school.add(poleBase);
        
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.1, 8),
            new THREE.MeshLambertMaterial({ color: 0xBDBDBD })
        );
        pole.position.set(12, 4.5, 8);
        school.add(pole);
        
        // Indian flag (tri-color)
        const flagGroup = new THREE.Group();
        const flagColors = [0xFF9933, 0xFFFFFF, 0x138808];
        flagColors.forEach((color, i) => {
            const stripe = new THREE.Mesh(
                new THREE.PlaneGeometry(2, 0.4),
                new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
            );
            stripe.position.y = 0.4 - i * 0.4;
            flagGroup.add(stripe);
        });
        
        // Ashoka chakra (simplified)
        const chakra = new THREE.Mesh(
            new THREE.RingGeometry(0.12, 0.15, 24),
            new THREE.MeshBasicMaterial({ color: 0x000080, side: THREE.DoubleSide })
        );
        chakra.position.z = 0.01;
        flagGroup.add(chakra);
        
        flagGroup.position.set(13, 8, 8);
        school.add(flagGroup);
        
        // Position: Southeast quadrant
        school.position.set(40, 0, -30);
        GameScene.scene.add(school);
        
        this.interactables.push({
            type: 'school',
            name: 'Village School',
            position: new THREE.Vector3(30, 0, 0),
            object: school
        });
    },
    
    // Hospital building
    createHospital() {
        const hospital = new THREE.Group();
        
        // Use white plaster for hospital (clean medical look)
        const plasterMat = typeof Textures !== 'undefined'
            ? Textures.createPlasterMaterial('white')
            : new THREE.MeshLambertMaterial({ color: 0xFAFAFA });
        
        // Blue accent trim
        const accentMat = typeof Textures !== 'undefined'
            ? Textures.createPlasterMaterial('blue')
            : new THREE.MeshLambertMaterial({ color: 0xBBDEFB });
        
        // Main building with white plaster
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(16, 12, 14),
            plasterMat
        );
        main.position.y = 6;
        main.castShadow = true;
        hospital.add(main);
        
        // Blue accent band at top
        const blueBand = new THREE.Mesh(
            new THREE.BoxGeometry(16.1, 1, 14.1),
            accentMat
        );
        blueBand.position.y = 11;
        hospital.add(blueBand);
        
        // Roof
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(18, 1, 16),
            new THREE.MeshLambertMaterial({ color: 0x90A4AE }) // Grey roof
        );
        roof.position.y = 12.5;
        hospital.add(roof);
        
        // Red cross
        const crossH = new THREE.Mesh(
            new THREE.BoxGeometry(4, 1, 0.2),
            new THREE.MeshBasicMaterial({ color: 0xF44336 }) // Red
        );
        crossH.position.set(0, 9, 7.1);
        hospital.add(crossH);
        
        const crossV = new THREE.Mesh(
            new THREE.BoxGeometry(1, 4, 0.2),
            new THREE.MeshBasicMaterial({ color: 0xF44336 }) // Red
        );
        crossV.position.set(0, 9, 7.1);
        hospital.add(crossV);
        
        // Windows
        const windowMat = new THREE.MeshBasicMaterial({ color: 0xE3F2FD });
        for (let row = 0; row < 2; row++) {
            for (let col = 0; col < 3; col++) {
                const win = new THREE.Mesh(
                    new THREE.PlaneGeometry(2, 2.5),
                    windowMat
                );
                win.position.set(-4 + col * 4, 4 + row * 4, 7.01);
                hospital.add(win);
            }
        }
        
        // Entrance
        const entrance = new THREE.Mesh(
            new THREE.BoxGeometry(5, 4, 3),
            new THREE.MeshLambertMaterial({ color: 0xE8EAF6 })
        );
        entrance.position.set(0, 2, 8.5);
        hospital.add(entrance);
        
        // Ambulance symbol area
        const ambulanceArea = new THREE.Mesh(
            new THREE.PlaneGeometry(6, 4),
            new THREE.MeshLambertMaterial({ color: 0xE0E0E0 })
        );
        ambulanceArea.rotation.x = -Math.PI / 2;
        ambulanceArea.position.set(10, 0.02, 5);
        hospital.add(ambulanceArea);
        
        // Southeast - Emergency services area
        hospital.position.set(65, 0, -45);
        GameScene.scene.add(hospital);
        
        this.interactables.push({
            type: 'hospital',
            name: 'Community Hospital',
            position: new THREE.Vector3(50, 0, -25),
            object: hospital
        });
    },
    
    // Market building
    createMarket() {
        const market = new THREE.Group();
        
        // === STYLIZED MARKET (Infinitown style) ===
        // Main building - warm brown with striped awning
        const mainBody = new THREE.Mesh(
            new THREE.BoxGeometry(22, 7, 14),
            new THREE.MeshLambertMaterial({ color: 0xA1887F }) // Warm brown
        );
        mainBody.position.y = 3.5;
        mainBody.castShadow = true;
        market.add(mainBody);
        
        // Bottom trim (darker)
        const bottomTrim = new THREE.Mesh(
            new THREE.BoxGeometry(22.3, 0.5, 14.3),
            new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
        );
        bottomTrim.position.y = 0.25;
        market.add(bottomTrim);
        
        // Top trim
        const topTrim = new THREE.Mesh(
            new THREE.BoxGeometry(22.3, 0.4, 14.3),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        topTrim.position.y = 6.8;
        market.add(topTrim);
        
        // Flat roof
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(23, 0.5, 15),
            new THREE.MeshLambertMaterial({ color: 0x78909C })
        );
        roof.position.y = 7.25;
        market.add(roof);
        
        // Striped main awning (orange/white)
        const mainAwning = this.createStripedAwning(20, 3, 0xFFFFFF, 0xFF8A65);
        mainAwning.position.set(0, 5, 8.5);
        market.add(mainAwning);
        
        // "COFFEE SHOP" style sign
        const signBoard = new THREE.Mesh(
            new THREE.BoxGeometry(12, 1.8, 0.2),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        signBoard.position.set(0, 5.8, 7.15);
        market.add(signBoard);
        
        // Sign backing
        const signBack = new THREE.Mesh(
            new THREE.BoxGeometry(12.3, 2, 0.15),
            new THREE.MeshLambertMaterial({ color: 0x3E2723 })
        );
        signBack.position.set(0, 5.8, 7.05);
        market.add(signBack);
        
        // Individual shop stalls with colorful awnings
        const stallConfigs = [
            { x: -7.5, color1: 0xFFFFFF, color2: 0xF44336 }, // Red
            { x: -2.5, color1: 0xFFFFFF, color2: 0x4CAF50 }, // Green
            { x: 2.5, color1: 0xFFFFFF, color2: 0x2196F3 },  // Blue
            { x: 7.5, color1: 0xFFFFFF, color2: 0xFFEB3B }   // Yellow
        ];
        
        stallConfigs.forEach(stall => {
            const awning = this.createStripedAwning(4.5, 2, stall.color1, stall.color2);
            awning.position.set(stall.x, 3.5, 8);
            market.add(awning);
            
            // Counter
            const counter = new THREE.Mesh(
                new THREE.BoxGeometry(4.2, 1.2, 1.5),
                new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
            );
            counter.position.set(stall.x, 0.6, 7);
            market.add(counter);
        });
        
        // Windows on sides
        const windowMat = new THREE.MeshBasicMaterial({ color: 0x90CAF9, transparent: true, opacity: 0.8 });
        [-9, -3, 3, 9].forEach(x => {
            const win = new THREE.Mesh(
                new THREE.PlaneGeometry(2, 2.5),
                windowMat
            );
            win.position.set(x, 4, -7.01);
            win.rotation.y = Math.PI;
            market.add(win);
        });
        
        // Center-South - Commercial zone
        market.position.set(0, 0, -30);
        GameScene.scene.add(market);
        
        this.interactables.push({
            type: 'market',
            name: 'Village Market',
            position: new THREE.Vector3(0, 0, -35),
            object: market
        });
    },
    
    // Community Center
    createCommunityCenter() {
        const center = new THREE.Group();
        const c = this.colors.communityCenter;
        
        // Main building - use brick texture
        const brickMat = typeof Textures !== 'undefined'
            ? Textures.createBrickMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x5D4037 });
            
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(14, 8, 10),
            brickMat
        );
        main.position.y = 4;
        main.castShadow = true;
        center.add(main);
        
        // Dome
        const dome = new THREE.Mesh(
            new THREE.SphereGeometry(4, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
            new THREE.MeshLambertMaterial({ color: 0xD84315 }) // Terracotta
        );
        dome.position.y = 8;
        center.add(dome);
        
        // Pillars
        for (let i = 0; i < 4; i++) {
            const pillar = new THREE.Mesh(
                new THREE.CylinderGeometry(0.4, 0.5, 6),
                new THREE.MeshLambertMaterial({ color: 0xE0E0E0 }) // Light grey
            );
            pillar.position.set(-4 + (i % 2) * 8, 3, 5.5);
            if (i >= 2) pillar.position.z = -5.5;
            center.add(pillar);
        }
        
        // Steps
        for (let i = 0; i < 3; i++) {
            const step = new THREE.Mesh(
                new THREE.BoxGeometry(8, 0.3, 1.5),
                new THREE.MeshLambertMaterial({ color: 0xE0E0E0 })
            );
            step.position.set(0, i * 0.3, 6 + i * 0.5);
            center.add(step);
        }
        
        center.position.set(-40, 0, -20);
        GameScene.scene.add(center);
        
        this.interactables.push({
            type: 'communityCenter',
            name: 'Community Center',
            position: new THREE.Vector3(-40, 0, -20),
            object: center
        });
    },
    
    // Park with Peepal Tree - Recreation zone in Northwest
    createPark() {
        const park = new THREE.Group();
        
        // Create park grass material with polygon offset to prevent z-fighting
        const parkGrassMat = new THREE.MeshLambertMaterial({ 
            color: 0x4CAF50, // Slightly darker green for park grass
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1
        });
        
        // Stone path material with polygon offset
        const stoneMat = new THREE.MeshLambertMaterial({ 
            color: 0xBCAAA4,
            polygonOffset: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -2
        });
        
        // Large grass area for park (radius 25) - raised higher to avoid z-fighting
        const grass = new THREE.Mesh(
            new THREE.CircleGeometry(25, 32),
            parkGrassMat
        );
        grass.rotation.x = -Math.PI / 2;
        grass.position.y = 0.05; // Raised from 0.01 to 0.05
        grass.renderOrder = 1; // Ensure it renders after base ground
        park.add(grass);
        
        // Peepal tree (on one side, not center)
        const peepalTree = this.createPeepalTree();
        peepalTree.position.set(-12, 0, -8);
        park.add(peepalTree);
        
        // Smaller trees around the edges
        const treePositions = [[-10, 6], [8, -7], [-7, -10], [12, 8]];
        treePositions.forEach(([x, z]) => {
            const tree = this.createSimpleTree(3 + Math.random() * 2);
            tree.position.set(x, 0, z);
            park.add(tree);
        });
        
        // Flower beds
        for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2;
            const flowerBed = this.createFlowerBed();
            flowerBed.position.set(Math.cos(angle) * 12, 0, Math.sin(angle) * 12);
            park.add(flowerBed);
        }
        
        // Benches with texture
        for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
            const bench = this.createBench();
            bench.position.set(Math.cos(angle) * 9, 0, Math.sin(angle) * 9);
            bench.rotation.y = angle + Math.PI;
            park.add(bench);
        }
        
        // Fountain
        const fountain = this.createFountain();
        fountain.position.set(0, 0, 8);
        park.add(fountain);
        
        // Walking path with stone texture - raised higher
        const pathRing = new THREE.Mesh(
            new THREE.RingGeometry(7, 9, 32),
            stoneMat
        );
        pathRing.rotation.x = -Math.PI / 2;
        pathRing.position.y = 0.08; // Raised from 0.02 to 0.08
        pathRing.renderOrder = 2; // Render after park grass
        park.add(pathRing);
        
        // Position: Northwest area - large recreation zone
        park.position.set(-50, 0, 45);
        GameScene.scene.add(park);
        
        this.interactables.push({
            type: 'park',
            name: 'Village Park',
            position: new THREE.Vector3(-50, 0, 45),
            object: park
        });
    },
    
    // Cricket Ground - inside the park area
    createCricketGround() {
        const ground = new THREE.Group();
        
        // Cricket pitch (brown dirt strip in center)
        const pitchMat = typeof Textures !== 'undefined'
            ? Textures.createDirtMaterial()
            : new THREE.MeshLambertMaterial({ color: 0xD7CCC8 });
        
        const pitch = new THREE.Mesh(
            new THREE.PlaneGeometry(3, 18),
            pitchMat
        );
        pitch.rotation.x = -Math.PI / 2;
        pitch.position.y = 0.02;
        ground.add(pitch);
        
        // Boundary circle (white line)
        const boundaryMat = new THREE.MeshBasicMaterial({ color: 0xE8E4E0 });
        const boundary = new THREE.Mesh(
            new THREE.RingGeometry(14, 14.3, 32),
            boundaryMat
        );
        boundary.rotation.x = -Math.PI / 2;
        boundary.position.y = 0.02;
        ground.add(boundary);
        
        // Stumps at each end
        const stumpMat = new THREE.MeshLambertMaterial({ color: 0xE8E4E0 });
        [-8, 8].forEach(z => {
            for (let i = 0; i < 3; i++) {
                const stump = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6),
                    stumpMat
                );
                stump.position.set(-0.1 + i * 0.1, 0.35, z);
                ground.add(stump);
            }
            // Bails
            const bail = new THREE.Mesh(
                new THREE.BoxGeometry(0.15, 0.02, 0.02),
                stumpMat
            );
            bail.position.set(0, 0.71, z);
            ground.add(bail);
        });
        
        // Position inside the park area
        ground.position.set(-50, 0, 40);
        GameScene.scene.add(ground);
    },
    
    // Police Station
    createPoliceStation() {
        const station = new THREE.Group();
        
        const brickMat = typeof Textures !== 'undefined'
            ? Textures.createBrickMaterial('grey')
            : new THREE.MeshLambertMaterial({ color: 0x78909C });
        
        // Main building
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(12, 8, 10),
            brickMat
        );
        main.position.y = 4;
        main.castShadow = true;
        station.add(main);
        
        // Blue stripe (police color)
        const stripe = new THREE.Mesh(
            new THREE.BoxGeometry(12.1, 1.5, 10.1),
            new THREE.MeshLambertMaterial({ color: 0x1565C0 })
        );
        stripe.position.y = 7;
        station.add(stripe);
        
        // Roof
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(14, 0.5, 12),
            new THREE.MeshLambertMaterial({ color: 0x455A64 })
        );
        roof.position.y = 8.25;
        station.add(roof);
        
        // Police sign
        const sign = new THREE.Mesh(
            new THREE.BoxGeometry(4, 1, 0.1),
            new THREE.MeshLambertMaterial({ color: 0x1565C0 })
        );
        sign.position.set(0, 6, 5.1);
        station.add(sign);
        
        // Door
        const door = new THREE.Mesh(
            new THREE.PlaneGeometry(2.5, 4),
            new THREE.MeshLambertMaterial({ color: 0x37474F })
        );
        door.position.set(0, 2, 5.01);
        station.add(door);
        
        // Windows
        const windowMat = new THREE.MeshBasicMaterial({ color: 0xBBDEFB });
        [-3.5, 3.5].forEach(x => {
            const win = new THREE.Mesh(
                new THREE.PlaneGeometry(2, 2),
                windowMat
            );
            win.position.set(x, 5, 5.01);
            station.add(win);
        });
        
        station.position.set(40, 0, -55);
        GameScene.scene.add(station);
        
        this.interactables.push({
            type: 'policeStation',
            name: 'Police Station',
            position: new THREE.Vector3(40, 0, -55),
            object: station
        });
    },
    
    // Fire Station
    createFireStation() {
        const station = new THREE.Group();
        
        const brickMat = typeof Textures !== 'undefined'
            ? Textures.createBrickMaterial('red')
            : new THREE.MeshLambertMaterial({ color: 0xC62828 });
        
        // Main building
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(14, 10, 12),
            brickMat
        );
        main.position.y = 5;
        main.castShadow = true;
        station.add(main);
        
        // Large garage door
        const garageDoor = new THREE.Mesh(
            new THREE.PlaneGeometry(8, 6),
            new THREE.MeshLambertMaterial({ color: 0xE8E4E0 })
        );
        garageDoor.position.set(0, 3, 6.01);
        station.add(garageDoor);
        
        // Red stripe on door
        const redStripe = new THREE.Mesh(
            new THREE.PlaneGeometry(8, 1),
            new THREE.MeshLambertMaterial({ color: 0xD32F2F })
        );
        redStripe.position.set(0, 5, 6.02);
        station.add(redStripe);
        
        // Watch tower
        const tower = new THREE.Mesh(
            new THREE.BoxGeometry(4, 6, 4),
            brickMat
        );
        tower.position.set(-4, 13, -2);
        station.add(tower);
        
        // Tower windows
        for (let i = 0; i < 4; i++) {
            const win = new THREE.Mesh(
                new THREE.PlaneGeometry(1, 2),
                new THREE.MeshBasicMaterial({ color: 0xFFCDD2 })
            );
            const angle = (i / 4) * Math.PI * 2;
            win.position.set(-4 + Math.cos(angle) * 2.01, 13, -2 + Math.sin(angle) * 2.01);
            win.rotation.y = angle;
            station.add(win);
        }
        
        // Roof
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(16, 0.5, 14),
            new THREE.MeshLambertMaterial({ color: 0xB71C1C })
        );
        roof.position.y = 10.25;
        station.add(roof);
        
        station.position.set(65, 0, -25);
        GameScene.scene.add(station);
        
        this.interactables.push({
            type: 'fireStation',
            name: 'Fire Station',
            position: new THREE.Vector3(65, 0, -25),
            object: station
        });
    },
    
    // Library
    createLibrary() {
        const library = new THREE.Group();
        
        const stoneMat = typeof Textures !== 'undefined'
            ? Textures.createStoneMaterial('cream')
            : new THREE.MeshLambertMaterial({ color: 0xD7CCC8 });
        
        // Main building (classical style)
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(14, 8, 10),
            stoneMat
        );
        main.position.y = 4;
        main.castShadow = true;
        library.add(main);
        
        // Columns at front
        const columnMat = new THREE.MeshLambertMaterial({ color: 0xECEFF1 });
        for (let i = 0; i < 4; i++) {
            const column = new THREE.Mesh(
                new THREE.CylinderGeometry(0.4, 0.5, 7, 12),
                columnMat
            );
            column.position.set(-4.5 + i * 3, 3.5, 5.5);
            library.add(column);
        }
        
        // Triangular pediment
        const pedimentGeom = new THREE.BufferGeometry();
        const vertices = new Float32Array([
            -8, 8, 5.5,   8, 8, 5.5,   0, 11, 5.5
        ]);
        pedimentGeom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
        pedimentGeom.computeVertexNormals();
        const pediment = new THREE.Mesh(
            pedimentGeom,
            stoneMat
        );
        library.add(pediment);
        
        // Roof
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(16, 0.5, 12),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        roof.position.y = 8.25;
        library.add(roof);
        
        // Door
        const door = new THREE.Mesh(
            new THREE.PlaneGeometry(3, 5),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        door.position.set(0, 2.5, 5.01);
        library.add(door);
        
        // Windows
        const windowMat = new THREE.MeshBasicMaterial({ color: 0xFFF9C4 });
        [-4.5, 4.5].forEach(x => {
            const win = new THREE.Mesh(
                new THREE.PlaneGeometry(2, 3),
                windowMat
            );
            win.position.set(x, 4.5, 5.01);
            library.add(win);
        });
        
        // "LIBRARY" text placeholder (simple box)
        const signBoard = new THREE.Mesh(
            new THREE.BoxGeometry(6, 1, 0.1),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        signBoard.position.set(0, 9.5, 5.6);
        library.add(signBoard);
        
        library.position.set(-65, 0, -30);
        GameScene.scene.add(library);
        
        this.interactables.push({
            type: 'library',
            name: 'Public Library',
            position: new THREE.Vector3(-65, 0, -30),
            object: library
        });
    },
    
    // Community Hall
    createCommunityHall() {
        const hall = new THREE.Group();
        
        const plasterMat = typeof Textures !== 'undefined'
            ? Textures.createPlasterMaterial('yellow')
            : new THREE.MeshLambertMaterial({ color: 0xFFF9C4 });
        
        // Main building (large hall)
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(18, 8, 14),
            plasterMat
        );
        main.position.y = 4;
        main.castShadow = true;
        hall.add(main);
        
        // Decorative trim
        const trimMat = new THREE.MeshLambertMaterial({ color: 0xFF8F00 });
        const trim = new THREE.Mesh(
            new THREE.BoxGeometry(18.2, 0.5, 14.2),
            trimMat
        );
        trim.position.y = 7.8;
        hall.add(trim);
        
        // Arched entrance
        const archMat = new THREE.MeshLambertMaterial({ color: 0xFFE082 });
        const arch = new THREE.Mesh(
            new THREE.BoxGeometry(5, 6, 0.5),
            archMat
        );
        arch.position.set(0, 3, 7);
        hall.add(arch);
        
        // Large doors
        const doorMat = new THREE.MeshLambertMaterial({ color: 0x8D6E63 });
        [-1.2, 1.2].forEach(x => {
            const door = new THREE.Mesh(
                new THREE.PlaneGeometry(2, 5),
                doorMat
            );
            door.position.set(x, 2.5, 7.26);
            hall.add(door);
        });
        
        // Windows on sides
        const windowMat = new THREE.MeshBasicMaterial({ color: 0x81D4FA });
        for (let i = 0; i < 3; i++) {
            const win = new THREE.Mesh(
                new THREE.PlaneGeometry(2, 2.5),
                windowMat
            );
            win.position.set(-6 + i * 6, 4.5, 7.01);
            if (i !== 1) hall.add(win);
        }
        
        // Sloped roof
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(20, 1, 16),
            new THREE.MeshLambertMaterial({ color: 0xBF360C })
        );
        roof.position.y = 8.5;
        hall.add(roof);
        
        hall.position.set(-55, 0, -60);
        GameScene.scene.add(hall);
        
        this.interactables.push({
            type: 'communityHall',
            name: 'Community Hall',
            position: new THREE.Vector3(-55, 0, -60),
            object: hall
        });
    },
    
    // Bank
    createBank() {
        const bank = new THREE.Group();
        
        const concreteMat = typeof Textures !== 'undefined'
            ? Textures.createConcreteMaterial()
            : new THREE.MeshLambertMaterial({ color: 0xECEFF1 });
        
        // Main building (modern style)
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(12, 8, 10),
            concreteMat
        );
        main.position.y = 4;
        main.castShadow = true;
        bank.add(main);
        
        // Green accent (bank color)
        const accent = new THREE.Mesh(
            new THREE.BoxGeometry(12.1, 1, 10.1),
            new THREE.MeshLambertMaterial({ color: 0x2E7D32 })
        );
        accent.position.y = 7.5;
        bank.add(accent);
        
        // Glass front
        const glassMat = new THREE.MeshBasicMaterial({ 
            color: 0xB2EBF2, 
            transparent: true, 
            opacity: 0.6 
        });
        const glass = new THREE.Mesh(
            new THREE.PlaneGeometry(8, 5),
            glassMat
        );
        glass.position.set(0, 3.5, 5.01);
        bank.add(glass);
        
        // Door
        const door = new THREE.Mesh(
            new THREE.PlaneGeometry(2.5, 4),
            new THREE.MeshLambertMaterial({ color: 0x1B5E20 })
        );
        door.position.set(0, 2, 5.02);
        bank.add(door);
        
        // ATM machine on side
        const atm = new THREE.Mesh(
            new THREE.BoxGeometry(1, 1.8, 0.5),
            new THREE.MeshLambertMaterial({ color: 0x1565C0 })
        );
        atm.position.set(5.5, 0.9, 3);
        bank.add(atm);
        
        // Bank sign
        const sign = new THREE.Mesh(
            new THREE.BoxGeometry(5, 1.5, 0.2),
            new THREE.MeshLambertMaterial({ color: 0x1B5E20 })
        );
        sign.position.set(0, 6.5, 5.1);
        bank.add(sign);
        
        bank.position.set(20, 0, -20);
        GameScene.scene.add(bank);
        
        this.interactables.push({
            type: 'bank',
            name: 'State Bank',
            position: new THREE.Vector3(20, 0, -20),
            object: bank
        });
    },
    
    // Pharmacy (near hospital)
    createPharmacy() {
        const pharmacy = new THREE.Group();
        
        const brickMat = typeof Textures !== 'undefined'
            ? Textures.createBrickMaterial('#ECEFF1')
            : new THREE.MeshLambertMaterial({ color: 0xECEFF1 });
        
        // Main building
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(8, 6, 7),
            brickMat
        );
        main.position.y = 3;
        main.castShadow = true;
        pharmacy.add(main);
        
        // Green cross sign
        const signBoard = new THREE.Mesh(
            new THREE.BoxGeometry(2, 2, 0.2),
            new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
        );
        signBoard.position.set(0, 5.5, 3.6);
        pharmacy.add(signBoard);
        
        // Cross
        const crossH = new THREE.Mesh(
            new THREE.BoxGeometry(1.5, 0.4, 0.1),
            new THREE.MeshBasicMaterial({ color: 0xE8E4E0 })
        );
        crossH.position.set(0, 5.5, 3.75);
        pharmacy.add(crossH);
        
        const crossV = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 1.5, 0.1),
            new THREE.MeshBasicMaterial({ color: 0xE8E4E0 })
        );
        crossV.position.set(0, 5.5, 3.75);
        pharmacy.add(crossV);
        
        // Awning
        const awning = new THREE.Mesh(
            new THREE.BoxGeometry(8.5, 0.2, 2),
            new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
        );
        awning.position.set(0, 4.5, 4.5);
        awning.rotation.x = 0.15;
        pharmacy.add(awning);
        
        // Door
        const door = new THREE.Mesh(
            new THREE.PlaneGeometry(2, 3.5),
            new THREE.MeshLambertMaterial({ color: 0x90A4AE })
        );
        door.position.set(0, 1.75, 3.51);
        pharmacy.add(door);
        
        // Windows with medicine displays
        [-2.5, 2.5].forEach(x => {
            const windowFrame = new THREE.Mesh(
                new THREE.BoxGeometry(2, 2.5, 0.1),
                new THREE.MeshLambertMaterial({ color: 0xB3E5FC, transparent: true, opacity: 0.7 })
            );
            windowFrame.position.set(x, 2.5, 3.51);
            pharmacy.add(windowFrame);
        });
        
        pharmacy.position.set(80, 0, -35);
        GameScene.scene.add(pharmacy);
        
        this.interactables.push({
            type: 'pharmacy',
            name: 'Pharmacy',
            position: new THREE.Vector3(80, 0, -35),
            object: pharmacy
        });
    },
    
    // Restaurant/Dhaba
    createDhaba() {
        const dhaba = new THREE.Group();
        
        // === STYLIZED DHABA (Bakery style from reference) ===
        // Main building - warm cream color
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(11, 5.5, 9),
            new THREE.MeshLambertMaterial({ color: 0xF5F5DC }) // Cream
        );
        main.position.y = 2.75;
        main.castShadow = true;
        dhaba.add(main);
        
        // Bottom trim - terracotta
        const bottomTrim = new THREE.Mesh(
            new THREE.BoxGeometry(11.3, 0.5, 9.3),
            new THREE.MeshLambertMaterial({ color: 0xA1887F })
        );
        bottomTrim.position.y = 0.25;
        dhaba.add(bottomTrim);
        
        // Top trim - terracotta
        const topTrim = new THREE.Mesh(
            new THREE.BoxGeometry(11.3, 0.4, 9.3),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        topTrim.position.y = 5.3;
        dhaba.add(topTrim);
        
        // Flat roof
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(11.5, 0.4, 9.5),
            new THREE.MeshLambertMaterial({ color: 0x78909C })
        );
        roof.position.y = 5.7;
        dhaba.add(roof);
        
        // Striped awning (brown/white like bakery)
        const awning = this.createStripedAwning(10, 2.5, 0xFFFFFF, 0xA1887F);
        awning.position.set(0, 4, 5.5);
        dhaba.add(awning);
        
        // Sign board
        const signBack = new THREE.Mesh(
            new THREE.BoxGeometry(5, 1.2, 0.15),
            new THREE.MeshLambertMaterial({ color: 0x4E342E })
        );
        signBack.position.set(0, 4.6, 4.6);
        dhaba.add(signBack);
        
        const sign = new THREE.Mesh(
            new THREE.BoxGeometry(4.8, 1, 0.2),
            new THREE.MeshLambertMaterial({ color: 0x388E3C })
        );
        sign.position.set(0, 4.6, 4.7);
        dhaba.add(sign);
        
        // Tables and benches outside
        [-3, 3].forEach(x => {
            const table = new THREE.Mesh(
                new THREE.BoxGeometry(2, 0.1, 1.2),
                new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
            );
            table.position.set(x, 0.75, 7);
            dhaba.add(table);
            
            const tableLeg = new THREE.Mesh(
                new THREE.CylinderGeometry(0.1, 0.1, 0.75, 8),
                new THREE.MeshLambertMaterial({ color: 0x5D4037 })
            );
            tableLeg.position.set(x, 0.375, 7);
            dhaba.add(tableLeg);
            
            // Benches
            [-0.8, 0.8].forEach(z => {
                const bench = new THREE.Mesh(
                    new THREE.BoxGeometry(1.8, 0.08, 0.3),
                    new THREE.MeshLambertMaterial({ color: 0x795548 })
                );
                bench.position.set(x, 0.5, 7 + z);
                dhaba.add(bench);
            });
        });
        
        // Cooking area visible
        const tandoor = new THREE.Mesh(
            new THREE.CylinderGeometry(0.4, 0.5, 0.8, 12),
            new THREE.MeshLambertMaterial({ color: 0xB71C1C })
        );
        tandoor.position.set(-3, 0.4, 2);
        dhaba.add(tandoor);
        
        dhaba.position.set(-30, 0, -15);
        GameScene.scene.add(dhaba);
        
        this.interactables.push({
            type: 'dhaba',
            name: 'Village Dhaba',
            position: new THREE.Vector3(-30, 0, -15),
            object: dhaba
        });
    },
    
    // Barber Shop
    createBarberShop() {
        const shop = new THREE.Group();
        
        const brickMat = typeof Textures !== 'undefined'
            ? Textures.createBrickMaterial('#E1F5FE')
            : new THREE.MeshLambertMaterial({ color: 0xE1F5FE });
        
        // Main building (small)
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(6, 4, 5),
            brickMat
        );
        main.position.y = 2;
        main.castShadow = true;
        shop.add(main);
        
        // Flat roof
        const roofTop = new THREE.Mesh(
            new THREE.BoxGeometry(6.5, 0.3, 5.5),
            new THREE.MeshLambertMaterial({ color: 0x78909C })
        );
        roofTop.position.y = 4.15;
        shop.add(roofTop);
        
        // Barber pole (iconic)
        const pole = new THREE.Group();
        const poleBody = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.15, 2, 12),
            new THREE.MeshLambertMaterial({ color: 0xE8E4E0 })
        );
        pole.add(poleBody);
        
        // Red stripes (simplified)
        for (let i = 0; i < 4; i++) {
            const stripe = new THREE.Mesh(
                new THREE.BoxGeometry(0.32, 0.12, 0.1),
                new THREE.MeshLambertMaterial({ color: 0xF44336 })
            );
            stripe.position.y = -0.7 + i * 0.5;
            stripe.rotation.z = i * 0.3;
            pole.add(stripe);
        }
        
        pole.position.set(-3.2, 3, 2.8);
        shop.add(pole);
        
        // Large front window
        const window = new THREE.Mesh(
            new THREE.PlaneGeometry(3, 2.5),
            new THREE.MeshLambertMaterial({ color: 0xB3E5FC, transparent: true, opacity: 0.6 })
        );
        window.position.set(0.5, 2.2, 2.51);
        shop.add(window);
        
        // Door
        const door = new THREE.Mesh(
            new THREE.PlaneGeometry(1.5, 3),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        door.position.set(-1.8, 1.5, 2.51);
        shop.add(door);
        
        // Sign
        const sign = new THREE.Mesh(
            new THREE.BoxGeometry(4, 0.8, 0.1),
            new THREE.MeshLambertMaterial({ color: 0x0288D1 })
        );
        sign.position.set(0, 3.8, 2.6);
        shop.add(sign);
        
        shop.position.set(32, 0, -15);
        GameScene.scene.add(shop);
        
        this.interactables.push({
            type: 'barber',
            name: 'Barber Shop',
            position: new THREE.Vector3(32, 0, -15),
            object: shop
        });
    },
    
    // Tailor Shop
    createTailorShop() {
        const shop = new THREE.Group();
        
        const brickMat = typeof Textures !== 'undefined'
            ? Textures.createBrickMaterial('#FCE4EC')
            : new THREE.MeshLambertMaterial({ color: 0xFCE4EC });
        
        // Main building
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(7, 4.5, 6),
            brickMat
        );
        main.position.y = 2.25;
        main.castShadow = true;
        shop.add(main);
        
        // Sloped tin roof
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(8, 0.15, 7),
            new THREE.MeshLambertMaterial({ color: 0x78909C })
        );
        roof.position.set(0, 4.7, -0.5);
        roof.rotation.x = 0.1;
        shop.add(roof);
        
        // Display window with mannequin silhouette
        const displayWindow = new THREE.Mesh(
            new THREE.PlaneGeometry(3, 3),
            new THREE.MeshLambertMaterial({ color: 0xB3E5FC, transparent: true, opacity: 0.5 })
        );
        displayWindow.position.set(1, 2, 3.01);
        shop.add(displayWindow);
        
        // Mannequin
        const mannequin = new THREE.Group();
        const mBody = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.25, 1, 8),
            new THREE.MeshLambertMaterial({ color: 0xE0E0E0 })
        );
        mBody.position.y = 0.8;
        mannequin.add(mBody);
        const mHead = new THREE.Mesh(
            new THREE.SphereGeometry(0.15, 8, 6),
            new THREE.MeshLambertMaterial({ color: 0xE0E0E0 })
        );
        mHead.position.y = 1.45;
        mannequin.add(mHead);
        
        mannequin.position.set(1, 0.5, 2.5);
        shop.add(mannequin);
        
        // Door
        const door = new THREE.Mesh(
            new THREE.PlaneGeometry(1.5, 3),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        door.position.set(-1.8, 1.5, 3.01);
        shop.add(door);
        
        // Colorful fabric rolls outside
        const fabricColors = [0xE91E63, 0x2196F3, 0x4CAF50, 0xFF9800, 0x9C27B0];
        fabricColors.forEach((color, i) => {
            const roll = new THREE.Mesh(
                new THREE.CylinderGeometry(0.15, 0.15, 1, 12),
                new THREE.MeshLambertMaterial({ color })
            );
            roll.rotation.z = Math.PI / 2;
            roll.position.set(-2 + i * 0.5, 4.2, 3.3);
            shop.add(roll);
        });
        
        // Sign
        const sign = new THREE.Mesh(
            new THREE.BoxGeometry(4.5, 0.8, 0.1),
            new THREE.MeshLambertMaterial({ color: 0xE91E63 })
        );
        sign.position.set(0, 4, 3.1);
        shop.add(sign);
        
        shop.position.set(-25, 0, -50);
        GameScene.scene.add(shop);
        
        this.interactables.push({
            type: 'tailor',
            name: 'Tailor Shop',
            position: new THREE.Vector3(-25, 0, -50),
            object: shop
        });
    },
    
    // Tea Stall (small kiosk)
    createTeaStall() {
        const stall = new THREE.Group();
        
        // Small wooden structure
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(3, 2.5, 2.5),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        main.position.y = 1.25;
        stall.add(main);
        
        // Roof (slanted)
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(4, 0.15, 3.5),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        roof.position.set(0, 2.7, 0.5);
        roof.rotation.x = 0.2;
        stall.add(roof);
        
        // Counter opening
        const counter = new THREE.Mesh(
            new THREE.BoxGeometry(2.5, 0.1, 0.8),
            new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
        );
        counter.position.set(0, 1, 1.4);
        stall.add(counter);
        
        // Tea kettle
        const kettle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.25, 0.35, 12),
            new THREE.MeshLambertMaterial({ color: 0x757575 })
        );
        kettle.position.set(-0.5, 1.3, 0.5);
        stall.add(kettle);
        
        // Cups
        for (let i = 0; i < 4; i++) {
            const cup = new THREE.Mesh(
                new THREE.CylinderGeometry(0.06, 0.05, 0.1, 8),
                new THREE.MeshLambertMaterial({ color: 0xE8E4E0 })
            );
            cup.position.set(-0.8 + i * 0.4, 1.15, 1.2);
            stall.add(cup);
        }
        
        // Biscuit jar
        const jar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.15, 0.3, 12),
            new THREE.MeshLambertMaterial({ color: 0xB2EBF2, transparent: true, opacity: 0.8 })
        );
        jar.position.set(0.6, 1.25, 1.2);
        stall.add(jar);
        
        // Bench beside
        const bench = new THREE.Mesh(
            new THREE.BoxGeometry(2, 0.1, 0.5),
            new THREE.MeshLambertMaterial({ color: 0x795548 })
        );
        bench.position.set(0, 0.45, 2.5);
        stall.add(bench);
        
        // Bench legs
        [[0.8, 2.35], [-0.8, 2.35], [0.8, 2.65], [-0.8, 2.65]].forEach(([x, z]) => {
            const leg = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, 0.45, 0.1),
                new THREE.MeshLambertMaterial({ color: 0x5D4037 })
            );
            leg.position.set(x, 0.22, z);
            stall.add(leg);
        });
        
        stall.position.set(10, 0, 12);
        GameScene.scene.add(stall);
        
        this.interactables.push({
            type: 'teastall',
            name: 'Tea Stall',
            position: new THREE.Vector3(10, 0, 12),
            object: stall
        });
    },
    
    // Dairy/Milk Booth
    createDairyBooth() {
        const booth = new THREE.Group();
        
        // Main structure
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(4, 3.5, 3),
            new THREE.MeshLambertMaterial({ color: 0xE3F2FD })
        );
        main.position.y = 1.75;
        booth.add(main);
        
        // Roof
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(4.5, 0.2, 3.5),
            new THREE.MeshLambertMaterial({ color: 0x1565C0 })
        );
        roof.position.y = 3.6;
        booth.add(roof);
        
        // Counter window
        const windowFrame = new THREE.Mesh(
            new THREE.BoxGeometry(2, 1.5, 0.1),
            new THREE.MeshLambertMaterial({ color: 0x1565C0 })
        );
        windowFrame.position.set(0, 2, 1.51);
        booth.add(windowFrame);
        
        // Milk cans
        for (let i = 0; i < 3; i++) {
            const can = new THREE.Mesh(
                new THREE.CylinderGeometry(0.2, 0.25, 0.5, 12),
                new THREE.MeshLambertMaterial({ color: 0xBDBDBD })
            );
            can.position.set(-0.8 + i * 0.6, 0.25, 0);
            booth.add(can);
        }
        
        // Sign with cow icon
        const sign = new THREE.Mesh(
            new THREE.BoxGeometry(3, 0.8, 0.1),
            new THREE.MeshLambertMaterial({ color: 0x1565C0 })
        );
        sign.position.set(0, 3.2, 1.55);
        booth.add(sign);
        
        booth.position.set(30, 0, 15);
        GameScene.scene.add(booth);
        
        this.interactables.push({
            type: 'dairy',
            name: 'Dairy Booth',
            position: new THREE.Vector3(30, 0, 15),
            object: booth
        });
    },
    
    // Mechanic Workshop
    createMechanicShop() {
        const workshop = new THREE.Group();
        
        // Open shed structure
        const shed = new THREE.Mesh(
            new THREE.BoxGeometry(12, 0.2, 10),
            new THREE.MeshLambertMaterial({ color: 0x78909C })
        );
        shed.position.y = 4.5;
        workshop.add(shed);
        
        // Support pillars
        [[-5.5, -4.5], [5.5, -4.5], [-5.5, 4.5], [5.5, 4.5]].forEach(([x, z]) => {
            const pillar = new THREE.Mesh(
                new THREE.BoxGeometry(0.4, 4.5, 0.4),
                new THREE.MeshLambertMaterial({ color: 0x616161 })
            );
            pillar.position.set(x, 2.25, z);
            workshop.add(pillar);
        });
        
        // Back wall
        const wall = new THREE.Mesh(
            new THREE.BoxGeometry(12, 4.5, 0.3),
            new THREE.MeshLambertMaterial({ color: 0x90A4AE })
        );
        wall.position.set(0, 2.25, -5);
        workshop.add(wall);
        
        // Tool board on wall
        const toolBoard = new THREE.Mesh(
            new THREE.BoxGeometry(4, 2, 0.1),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        toolBoard.position.set(-2, 2.5, -4.8);
        workshop.add(toolBoard);
        
        // Tools (simplified)
        const toolColors = [0x757575, 0xF44336, 0xFFEB3B, 0x2196F3];
        for (let i = 0; i < 4; i++) {
            const tool = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, 0.6, 0.05),
                new THREE.MeshLambertMaterial({ color: toolColors[i] })
            );
            tool.position.set(-3.2 + i * 0.8, 2.5, -4.75);
            workshop.add(tool);
        }
        
        // Vehicle being repaired (simplified auto)
        const auto = new THREE.Group();
        const autoBody = new THREE.Mesh(
            new THREE.BoxGeometry(2, 1.2, 3),
            new THREE.MeshLambertMaterial({ color: 0xFFEB3B })
        );
        autoBody.position.y = 0.8;
        auto.add(autoBody);
        
        // Wheels
        [[-1, 1], [-1, -1], [1, 1], [1, -1]].forEach(([x, z]) => {
            const wheel = new THREE.Mesh(
                new THREE.CylinderGeometry(0.3, 0.3, 0.2, 12),
                new THREE.MeshLambertMaterial({ color: 0x212121 })
            );
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(x * 0.9, 0.3, z);
            auto.add(wheel);
        });
        
        auto.position.set(2, 0, 1);
        workshop.add(auto);
        
        // Oil drums
        const drumColors = [0x1565C0, 0xC62828, 0x2E7D32];
        drumColors.forEach((color, i) => {
            const drum = new THREE.Mesh(
                new THREE.CylinderGeometry(0.4, 0.4, 1, 12),
                new THREE.MeshLambertMaterial({ color })
            );
            drum.position.set(-4 + i * 0.9, 0.5, 3);
            workshop.add(drum);
        });
        
        workshop.position.set(85, 0, -55);
        GameScene.scene.add(workshop);
        
        this.interactables.push({
            type: 'mechanic',
            name: 'Mechanic Workshop',
            position: new THREE.Vector3(85, 0, -55),
            object: workshop
        });
    },
    
    // Grain Storage/Godown
    createGrainStorage() {
        const godown = new THREE.Group();
        
        const brickMat = typeof Textures !== 'undefined'
            ? Textures.createBrickMaterial('#BCAAA4')
            : new THREE.MeshLambertMaterial({ color: 0xBCAAA4 });
        
        // Main warehouse
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(14, 6, 10),
            brickMat
        );
        main.position.y = 3;
        main.castShadow = true;
        godown.add(main);
        
        // Arched roof
        const roof = new THREE.Mesh(
            new THREE.CylinderGeometry(5.5, 5.5, 14.5, 16, 1, false, 0, Math.PI),
            new THREE.MeshLambertMaterial({ color: 0x78909C })
        );
        roof.rotation.z = Math.PI / 2;
        roof.position.y = 5.5;
        godown.add(roof);
        
        // Large doors
        const doorMat = new THREE.MeshLambertMaterial({ color: 0x5D4037 });
        [-3, 3].forEach(x => {
            const door = new THREE.Mesh(
                new THREE.PlaneGeometry(2.5, 5),
                doorMat
            );
            door.position.set(x, 2.5, 5.01);
            godown.add(door);
        });
        
        // Sacks outside
        for (let i = 0; i < 6; i++) {
            const sack = new THREE.Mesh(
                new THREE.BoxGeometry(0.8, 0.5, 0.5),
                new THREE.MeshLambertMaterial({ color: i % 2 === 0 ? 0xD7CCC8 : 0xBCAAA4 })
            );
            sack.position.set(-2 + (i % 3) * 2, 0.25 + Math.floor(i / 3) * 0.5, 7);
            godown.add(sack);
        }
        
        godown.position.set(-80, 0, 35);
        GameScene.scene.add(godown);
        
        this.interactables.push({
            type: 'storage',
            name: 'Grain Storage',
            position: new THREE.Vector3(-80, 0, 35),
            object: godown
        });
    },
    
    // Peepal Tree
    createPeepalTree() {
        const tree = new THREE.Group();
        
        // Get wood texture for trunk
        const woodMat = typeof Textures !== 'undefined'
            ? Textures.createWoodMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x5D4037 });
        
        // Trunk with wood texture
        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.6, 1, 5, 10),
            woodMat
        );
        trunk.position.y = 2.5;
        trunk.castShadow = true;
        tree.add(trunk);
        
        // Branches
        for (let i = 0; i < 4; i++) {
            const branch = new THREE.Mesh(
                new THREE.CylinderGeometry(0.1, 0.2, 3),
                woodMat
            );
            const angle = (i / 4) * Math.PI * 2;
            branch.position.set(Math.cos(angle) * 0.8, 4, Math.sin(angle) * 0.8);
            branch.rotation.z = 0.6;
            branch.rotation.y = angle;
            tree.add(branch);
        }
        
        // Large canopy
        const canopy = new THREE.Mesh(
            new THREE.SphereGeometry(5, 16, 12),
            new THREE.MeshLambertMaterial({ color: 0x2E7D32 })
        );
        canopy.position.y = 7;
        canopy.scale.y = 0.7;
        canopy.castShadow = true;
        tree.add(canopy);
        
        // Secondary canopy
        const canopy2 = new THREE.Mesh(
            new THREE.SphereGeometry(3, 12, 10),
            new THREE.MeshLambertMaterial({ color: 0x388E3C })
        );
        canopy2.position.set(2, 6, 1);
        tree.add(canopy2);
        
        // Platform around tree
        const platform = new THREE.Mesh(
            new THREE.CylinderGeometry(2.5, 2.8, 0.4, 12),
            new THREE.MeshLambertMaterial({ color: 0xBCAAA4 })
        );
        platform.position.y = 0.2;
        tree.add(platform);
        
        return tree;
    },
    
    // Realistic tree with bark texture and varied foliage
    createSimpleTree(height = 4) {
        const tree = new THREE.Group();
        
        // Get wood texture for trunk
        const woodMat = typeof Textures !== 'undefined'
            ? Textures.createWoodMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x5D4037 });
        
        // Trunk with bark texture effect
        const trunkGroup = new THREE.Group();
        
        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.12, 0.22, height * 0.5, 10),
            woodMat
        );
        trunkGroup.add(trunk);
        
        // Bark ridges
        for (let i = 0; i < 5; i++) {
            const ridge = new THREE.Mesh(
                new THREE.BoxGeometry(0.04, height * 0.4, 0.06),
                new THREE.MeshLambertMaterial({ color: 0x4E342E })
            );
            const angle = (i / 5) * Math.PI * 2;
            ridge.position.set(
                Math.cos(angle) * 0.15,
                0,
                Math.sin(angle) * 0.15
            );
            ridge.rotation.y = angle;
            trunkGroup.add(ridge);
        }
        
        trunkGroup.position.y = height * 0.25;
        trunkGroup.castShadow = true;
        tree.add(trunkGroup);
        
        // Small branches
        for (let i = 0; i < 3; i++) {
            const branch = new THREE.Mesh(
                new THREE.CylinderGeometry(0.02, 0.04, height * 0.2, 6),
                new THREE.MeshLambertMaterial({ color: 0x5D4037 })
            );
            const angle = (i / 3) * Math.PI * 2 + Math.random();
            branch.position.set(
                Math.cos(angle) * 0.15,
                height * 0.4,
                Math.sin(angle) * 0.15
            );
            branch.rotation.z = 0.5 + Math.random() * 0.3;
            branch.rotation.y = angle;
            tree.add(branch);
        }
        
        // Multi-layered canopy for more realistic look
        const canopyColors = [0x388E3C, 0x43A047, 0x2E7D32];
        
        // Main canopy
        const mainCanopy = new THREE.Mesh(
            new THREE.SphereGeometry(height * 0.38, 12, 10),
            new THREE.MeshLambertMaterial({ color: canopyColors[0] })
        );
        mainCanopy.position.y = height * 0.65;
        mainCanopy.scale.y = 0.85;
        mainCanopy.castShadow = true;
        tree.add(mainCanopy);
        
        // Secondary foliage clusters
        for (let i = 0; i < 4; i++) {
            const cluster = new THREE.Mesh(
                new THREE.SphereGeometry(height * 0.2, 8, 6),
                new THREE.MeshLambertMaterial({ color: canopyColors[i % 3] })
            );
            const angle = (i / 4) * Math.PI * 2;
            cluster.position.set(
                Math.cos(angle) * height * 0.25,
                height * 0.6 + Math.random() * 0.2,
                Math.sin(angle) * height * 0.25
            );
            tree.add(cluster);
        }
        
        return tree;
    },
    
    // Flower bed
    createFlowerBed() {
        const bed = new THREE.Group();
        
        // Bed outline
        const outline = new THREE.Mesh(
            new THREE.RingGeometry(1.5, 2, 8),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        outline.rotation.x = -Math.PI / 2;
        outline.position.y = 0.05;
        bed.add(outline);
        
        // Soil
        const soil = new THREE.Mesh(
            new THREE.CircleGeometry(1.5, 8),
            new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
        );
        soil.rotation.x = -Math.PI / 2;
        soil.position.y = 0.06;
        bed.add(soil);
        
        // Flowers
        const flowerColors = [0xE91E63, 0xFFEB3B, 0xFF5722, 0x9C27B0];
        for (let i = 0; i < 8; i++) {
            const flower = new THREE.Mesh(
                new THREE.SphereGeometry(0.15, 6, 6),
                new THREE.MeshLambertMaterial({ color: flowerColors[i % 4] })
            );
            const angle = (i / 8) * Math.PI * 2;
            flower.position.set(Math.cos(angle) * 0.8, 0.25, Math.sin(angle) * 0.8);
            bed.add(flower);
        }
        
        return bed;
    },
    
    // Fountain
    createFountain() {
        const fountain = new THREE.Group();
        
        // Stone material with texture
        const stoneMat = typeof Textures !== 'undefined'
            ? Textures.createStoneMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x9E9E9E });
        
        const concreteMat = typeof Textures !== 'undefined'
            ? Textures.createConcreteMaterial()
            : new THREE.MeshLambertMaterial({ color: 0xBDBDBD });
        
        // Base with stone texture
        const base = new THREE.Mesh(
            new THREE.CylinderGeometry(2.5, 3, 0.5, 16),
            stoneMat
        );
        base.position.y = 0.25;
        fountain.add(base);
        
        // Decorative edge
        const edge = new THREE.Mesh(
            new THREE.TorusGeometry(2.5, 0.15, 8, 24),
            stoneMat
        );
        edge.rotation.x = Math.PI / 2;
        edge.position.y = 0.5;
        fountain.add(edge);
        
        // Water pool
        const pool = new THREE.Mesh(
            new THREE.CylinderGeometry(2, 2.2, 0.3, 16),
            new THREE.MeshLambertMaterial({ color: 0x4FC3F7, transparent: true, opacity: 0.8 })
        );
        pool.position.y = 0.5;
        fountain.add(pool);
        
        // Center pillar with concrete texture
        const pillar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.3, 0.4, 1.5, 12),
            concreteMat
        );
        pillar.position.y = 1;
        fountain.add(pillar);
        
        // Pillar details
        for (let i = 0; i < 3; i++) {
            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(0.35, 0.05, 8, 16),
                stoneMat
            );
            ring.rotation.x = Math.PI / 2;
            ring.position.y = 0.4 + i * 0.5;
            fountain.add(ring);
        }
        
        // Top bowl with stone texture
        const bowl = new THREE.Mesh(
            new THREE.SphereGeometry(0.6, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
            stoneMat
        );
        bowl.rotation.x = Math.PI;
        bowl.position.y = 1.8;
        fountain.add(bowl);
        
        return fountain;
    },
    
    // Temple
    createTemple() {
        const temple = new THREE.Group();
        
        // Use sandstone for temple (traditional Indian style)
        const stoneMat = typeof Textures !== 'undefined'
            ? Textures.createStoneMaterial('sandstone')
            : new THREE.MeshLambertMaterial({ color: 0xFFE082 });
        
        const woodMat = typeof Textures !== 'undefined'
            ? Textures.createWoodMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x8D6E63 });
        
        // Cream colored trim
        const creamMat = typeof Textures !== 'undefined'
            ? Textures.createStoneMaterial('cream')
            : new THREE.MeshLambertMaterial({ color: 0xD7CCC8 });
        
        // Base platform with stone texture
        const platform = new THREE.Mesh(
            new THREE.BoxGeometry(12, 1, 12),
            creamMat
        );
        platform.position.y = 0.5;
        temple.add(platform);
        
        // Main structure with sandstone texture
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(8, 6, 8),
            stoneMat
        );
        main.position.y = 4;
        main.castShadow = true;
        temple.add(main);
        
        // Decorative red border
        const borderMat = new THREE.MeshLambertMaterial({ color: 0xC62828 });
        const border = new THREE.Mesh(
            new THREE.BoxGeometry(8.2, 0.3, 8.2),
            borderMat
        );
        border.position.y = 7;
        temple.add(border);
        
        // Shikhara (tower)
        const shikhara = new THREE.Mesh(
            new THREE.ConeGeometry(4, 6, 8),
            new THREE.MeshLambertMaterial({ color: 0xFFD54F }) // Golden
        );
        shikhara.position.y = 10;
        temple.add(shikhara);
        
        // Kalash (top)
        const kalash = new THREE.Mesh(
            new THREE.SphereGeometry(0.5, 12, 8),
            new THREE.MeshLambertMaterial({ color: 0xFFD700 })
        );
        kalash.position.y = 13.5;
        temple.add(kalash);
        
        // Door with wood texture
        const door = new THREE.Mesh(
            new THREE.PlaneGeometry(2.5, 4),
            woodMat
        );
        door.position.set(0, 3, 4.01);
        temple.add(door);
        
        // Bell
        const bell = new THREE.Mesh(
            new THREE.ConeGeometry(0.3, 0.6, 8),
            new THREE.MeshLambertMaterial({ color: 0xFFD700 })
        );
        bell.position.set(0, 6.5, 4.5);
        bell.rotation.x = Math.PI;
        temple.add(bell);
        
        // Southwest - Spiritual zone
        temple.position.set(-55, 0, -45);
        GameScene.scene.add(temple);
        
        this.interactables.push({
            type: 'temple',
            name: 'Village Temple',
            position: new THREE.Vector3(-55, 0, -35),
            object: temple
        });
    },
    
    // Post Office
    createPostOffice() {
        const postOffice = new THREE.Group();
        
        // Use red brick for post office (traditional government building)
        const brickMat = typeof Textures !== 'undefined'
            ? Textures.createBrickMaterial('red')
            : new THREE.MeshLambertMaterial({ color: 0xC62828 });
        
        const woodMat = typeof Textures !== 'undefined'
            ? Textures.createWoodMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x3E2723 });
        
        // White trim for official look
        const whiteMat = typeof Textures !== 'undefined'
            ? Textures.createWhitewashMaterial()
            : new THREE.MeshLambertMaterial({ color: 0xF5F5F5 });
        
        // Main building with red brick texture
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(10, 6, 8),
            brickMat
        );
        main.position.y = 3;
        main.castShadow = true;
        postOffice.add(main);
        
        // White window frames
        const frameW = new THREE.Mesh(
            new THREE.BoxGeometry(3.5, 2.5, 0.15),
            whiteMat
        );
        frameW.position.set(0, 4.5, 4.05);
        postOffice.add(frameW);
        
        // Roof
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(12, 1, 10),
            new THREE.MeshLambertMaterial({ color: 0x795548 }) // Brown roof
        );
        roof.position.y = 6.5;
        postOffice.add(roof);
        
        // Yellow accent band (Post office signature color)
        const band = new THREE.Mesh(
            new THREE.BoxGeometry(10.1, 0.8, 8.1),
            new THREE.MeshLambertMaterial({ color: 0xFFEB3B }) // Yellow
        );
        band.position.y = 5.5;
        postOffice.add(band);
        
        // Post box
        const postBox = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 1.5, 0.6),
            new THREE.MeshLambertMaterial({ color: 0xF44336 })
        );
        postBox.position.set(6, 0.75, 3);
        postOffice.add(postBox);
        
        // Window
        const win = new THREE.Mesh(
            new THREE.PlaneGeometry(3, 2),
            new THREE.MeshBasicMaterial({ color: 0xE3F2FD })
        );
        win.position.set(0, 4, 4.01);
        postOffice.add(win);
        
        // Door with wood texture
        const door = new THREE.Mesh(
            new THREE.PlaneGeometry(2, 3.5),
            woodMat
        );
        door.position.set(0, 1.75, 4.01);
        postOffice.add(door);
        
        // Southwest - Civic services
        postOffice.position.set(-40, 0, -30);
        GameScene.scene.add(postOffice);
        
        this.interactables.push({
            type: 'postOffice',
            name: 'Post Office',
            position: new THREE.Vector3(-60, 0, 15),
            object: postOffice
        });
    },
    
    // Houses
    createHouses() {
        // NORTHEAST QUADRANT - Residential zone
        // Houses placed FAR from any activity areas
        // Activity scenes are in NORTHWEST, so houses are in FAR EAST
        const houseConfigs = [
            // Row 1: z=25 (south of residential)
            { pos: [40, 0, 25], wallColor: 'peach', roofColor: 0xD84315 },
            { pos: [60, 0, 25], wallColor: 'blue', roofColor: 0x455A64 },
            { pos: [80, 0, 25], wallColor: 'cream', roofColor: 0xE64A19 },
            // Row 2: z=45 (middle residential)
            { pos: [35, 0, 45], wallColor: 'yellow', roofColor: 0xBF360C },
            { pos: [55, 0, 45], wallColor: 'green', roofColor: 0x5D4037 },
            { pos: [75, 0, 45], wallColor: 'pink', roofColor: 0xAD1457 },
            // Row 3: z=65 (far north residential)
            { pos: [40, 0, 65], wallColor: 'terracotta', roofColor: 0x795548 },
            { pos: [60, 0, 65], wallColor: 'white', roofColor: 0x795548 },
            { pos: [80, 0, 65], wallColor: 'peach', roofColor: 0xBF360C }
        ];
        
        houseConfigs.forEach((config, i) => {
            const house = this.createColoredHouse(config.wallColor, config.roofColor);
            house.position.set(...config.pos);
            // Slight rotation variation
            house.rotation.y = (i % 2 === 0) ? 0 : Math.PI / 12;
            GameScene.scene.add(house);
            
            this.interactables.push({
                type: 'house',
                name: `House ${i + 1}`,
                position: new THREE.Vector3(...config.pos),
                object: house
            });
        });
    },
    
    // Create a house with specific wall and roof colors
    createColoredHouse(wallColor, roofColor) {
        const house = new THREE.Group();
        
        // Wall material based on color name
        const wallMat = typeof Textures !== 'undefined'
            ? Textures.createPlasterMaterial(wallColor)
            : new THREE.MeshLambertMaterial({ color: 0xFFE0B2 });
        
        const concreteMat = typeof Textures !== 'undefined'
            ? Textures.createConcreteMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x757575 });
        
        const woodMat = typeof Textures !== 'undefined'
            ? Textures.createWoodMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x8D6E63 });
        
        // Foundation
        const foundation = new THREE.Mesh(
            new THREE.BoxGeometry(8.4, 0.4, 6.4),
            concreteMat
        );
        foundation.position.y = 0.2;
        house.add(foundation);
        
        // Main walls with colored plaster
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(8, 5, 6),
            wallMat
        );
        main.position.y = 2.9;
        main.castShadow = true;
        house.add(main);
        
        // Roof with specific color
        const roofMat = new THREE.MeshLambertMaterial({ color: roofColor });
        const roof = new THREE.Mesh(
            new THREE.ConeGeometry(6, 2.5, 4),
            roofMat
        );
        roof.position.y = 6.75;
        roof.rotation.y = Math.PI / 4;
        house.add(roof);
        
        // Door
        const door = new THREE.Mesh(
            new THREE.PlaneGeometry(1.5, 2.5),
            woodMat
        );
        door.position.set(0, 1.75, 3.01);
        house.add(door);
        
        // Windows
        const windowMat = new THREE.MeshBasicMaterial({ color: 0x81D4FA });
        [-2.5, 2.5].forEach(x => {
            const win = new THREE.Mesh(
                new THREE.PlaneGeometry(1.2, 1.2),
                windowMat
            );
            win.position.set(x, 3.5, 3.01);
            house.add(win);
        });
        
        return house;
    },
    
    // Realistic house with textures
    createHouse(colors) {
        const house = new THREE.Group();
        
        // Get textures
        const brickMat = typeof Textures !== 'undefined'
            ? Textures.createBrickMaterial()
            : new THREE.MeshLambertMaterial({ color: colors.main });
        
        const concreteMat = typeof Textures !== 'undefined'
            ? Textures.createConcreteMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x757575 });
        
        // Foundation with concrete texture
        const foundation = new THREE.Mesh(
            new THREE.BoxGeometry(8.4, 0.4, 6.4),
            concreteMat
        );
        foundation.position.y = 0.2;
        house.add(foundation);
        
        // Main structure with brick texture
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(8, 5, 6),
            brickMat
        );
        main.position.y = 2.9;
        main.castShadow = true;
        house.add(main);
        
        // Wall texture lines (accent color)
        const textureMat = new THREE.MeshLambertMaterial({ 
            color: new THREE.Color(colors.main).multiplyScalar(0.95).getHex()
        });
        for (let y = 0; y < 3; y++) {
            const line = new THREE.Mesh(
                new THREE.BoxGeometry(8.02, 0.05, 0.05),
                textureMat
            );
            line.position.set(0, 1.5 + y * 1.5, 3.02);
            house.add(line);
        }
        
        // Sloped tile roof
        const roofGeom = new THREE.BufferGeometry();
        const verts = new Float32Array([
            -4.5, 5.4, -3.5,  4.5, 5.4, -3.5,  0, 7.8, 0,
            4.5, 5.4, -3.5,   4.5, 5.4, 3.5,   0, 7.8, 0,
            4.5, 5.4, 3.5,   -4.5, 5.4, 3.5,   0, 7.8, 0,
            -4.5, 5.4, 3.5,  -4.5, 5.4, -3.5,  0, 7.8, 0
        ]);
        roofGeom.setAttribute('position', new THREE.BufferAttribute(verts, 3));
        roofGeom.computeVertexNormals();
        const roof = new THREE.Mesh(
            roofGeom,
            new THREE.MeshLambertMaterial({ color: colors.roof, side: THREE.DoubleSide })
        );
        house.add(roof);
        
        // Roof edge
        const roofEdge = new THREE.Mesh(
            new THREE.BoxGeometry(9, 0.15, 0.3),
            new THREE.MeshLambertMaterial({ color: colors.roof })
        );
        roofEdge.position.set(0, 5.45, 3.4);
        house.add(roofEdge);
        
        // Door with frame
        const doorFrame = new THREE.Mesh(
            new THREE.BoxGeometry(1.8, 2.8, 0.15),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        doorFrame.position.set(0, 1.4, 3.05);
        house.add(doorFrame);
        
        const door = new THREE.Mesh(
            new THREE.BoxGeometry(1.5, 2.5, 0.1),
            new THREE.MeshLambertMaterial({ color: colors.accent })
        );
        door.position.set(0, 1.25, 3.1);
        house.add(door);
        
        // Door handle
        const handle = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 8, 6),
            new THREE.MeshLambertMaterial({ color: 0xFFD700 })
        );
        handle.position.set(0.5, 1.25, 3.18);
        house.add(handle);
        
        // Windows with frames and curtains
        const windowPositions = [[-2.5, 3.2], [2.5, 3.2]];
        windowPositions.forEach(([x, y]) => {
            // Frame
            const frame = new THREE.Mesh(
                new THREE.BoxGeometry(1.5, 1.5, 0.12),
                new THREE.MeshLambertMaterial({ color: 0xE8E4E0 })
            );
            frame.position.set(x, y, 3.04);
            house.add(frame);
            
            // Glass
            const glass = new THREE.Mesh(
                new THREE.PlaneGeometry(1.2, 1.2),
                new THREE.MeshBasicMaterial({ color: 0x81D4FA })
            );
            glass.position.set(x, y, 3.12);
            house.add(glass);
            
            // Divider
            const divV = new THREE.Mesh(
                new THREE.BoxGeometry(0.06, 1.2, 0.03),
                new THREE.MeshLambertMaterial({ color: 0xE8E4E0 })
            );
            divV.position.set(x, y, 3.14);
            house.add(divV);
            
            const divH = new THREE.Mesh(
                new THREE.BoxGeometry(1.2, 0.06, 0.03),
                new THREE.MeshLambertMaterial({ color: 0xE8E4E0 })
            );
            divH.position.set(x, y, 3.14);
            house.add(divH);
            
            // Curtain (inside)
            const curtain = new THREE.Mesh(
                new THREE.PlaneGeometry(0.4, 1),
                new THREE.MeshLambertMaterial({ color: colors.accent, side: THREE.DoubleSide })
            );
            curtain.position.set(x - 0.35, y, 3);
            house.add(curtain);
        });
        
        // Chimney
        const chimney = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 1.5, 0.8),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        chimney.position.set(2.5, 6.8, -1);
        house.add(chimney);
        
        // Porch
        const porch = new THREE.Mesh(
            new THREE.BoxGeometry(3, 0.15, 1.5),
            new THREE.MeshLambertMaterial({ color: 0xBCAAA4 })
        );
        porch.position.set(0, 0.08, 3.7);
        house.add(porch);
        
        // Flower pot
        const pot = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.15, 0.3, 8),
            new THREE.MeshLambertMaterial({ color: 0xD84315 })
        );
        pot.position.set(-1.2, 0.15, 3.5);
        house.add(pot);
        
        const plant = new THREE.Mesh(
            new THREE.SphereGeometry(0.2, 8, 6),
            new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
        );
        plant.position.set(-1.2, 0.4, 3.5);
        house.add(plant);
        
        return house;
    },
    
    // Trees around village
    createTrees() {
        // Stylized cone trees (Infinitown style) - clustered like reference
        const treePositions = [
            // Park area cluster (northwest)
            [-55, 35], [-58, 38], [-52, 32], [-60, 40], [-48, 36],
            [-62, 35], [-56, 42], [-50, 40], [-65, 38],
            // Near residential (northeast)
            [45, 55], [48, 58], [52, 52], [55, 60], [42, 58],
            [78, 50], [82, 45], [75, 55],
            // Along roads
            [25, 10], [35, 10], [-25, 10], [-35, 10],
            [10, 25], [10, 35], [-10, 25], [-10, 35],
            // Building surroundings
            [30, -35], [50, -40], [-45, -35], [-70, -35],
            [75, -30], [85, -40], [-75, -45],
            // Boundary trees
            [90, 20], [90, 0], [90, -20], [-90, 20], [-90, 0], [-90, -20],
            [40, 70], [0, 70], [-40, 70], [40, -70], [0, -70], [-40, -70]
        ];
        
        treePositions.forEach(([x, z], i) => {
            // Alternate between cone trees and round trees
            const tree = i % 3 === 0 
                ? this.createRoundTree(2.5 + Math.random())
                : this.createStylizedTree(3 + Math.random() * 1.5, 0.8);
            tree.position.set(x, 0, z);
            GameScene.scene.add(tree);
        });
        
        // Small tree clusters (like in reference - groups of 3-4)
        const clusterPositions = [
            [-40, 30], [60, 35], [-30, 50], [30, 45],
            [-55, -25], [40, -50], [-20, 60], [70, 55]
        ];
        
        clusterPositions.forEach(([x, z]) => {
            for (let i = 0; i < 3; i++) {
                const smallTree = this.createStylizedTree(2 + Math.random(), 0.5);
                smallTree.position.set(
                    x + (Math.random() - 0.5) * 4,
                    0,
                    z + (Math.random() - 0.5) * 4
                );
                GameScene.scene.add(smallTree);
            }
        });
    },
    
    // Street lights along roads
    createStreetLights() {
        const positions = [
            // Along main horizontal road (z=0)
            [30, 5], [-30, 5], [60, 5], [-60, 5], [0, 5],
            // Along vertical road (x=0)
            [5, 15], [5, -15], [5, -35], [5, -55],
            // Near buildings
            [35, -25], [60, -40], [-50, -40], [-60, -25]
        ];
        
        positions.forEach(([x, z]) => {
            const light = this.createStreetLight();
            light.position.set(x, 0, z);
            GameScene.scene.add(light);
        });
    },
    
    // Street light
    createStreetLight() {
        const light = new THREE.Group();
        
        // Metal texture for pole and arm
        const metalMat = typeof Textures !== 'undefined'
            ? Textures.createMetalMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x424242 });
        
        // Pole with metal texture
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.1, 0.12, 5, 8),
            metalMat
        );
        pole.position.y = 2.5;
        light.add(pole);
        
        // Arm with metal texture
        const arm = new THREE.Mesh(
            new THREE.BoxGeometry(1.2, 0.1, 0.1),
            metalMat
        );
        arm.position.set(0.6, 5, 0);
        light.add(arm);
        
        // Lamp
        const lamp = new THREE.Mesh(
            new THREE.SphereGeometry(0.25, 10, 10),
            new THREE.MeshBasicMaterial({ color: 0xFFF9C4 })
        );
        lamp.position.set(1.2, 4.9, 0);
        light.add(lamp);
        
        return light;
    },
    
    // Bench
    createBench() {
        const bench = new THREE.Group();
        
        // Wood material with texture
        const woodMat = typeof Textures !== 'undefined'
            ? Textures.createWoodMaterial(true)
            : new THREE.MeshLambertMaterial({ color: 0x8D6E63 });
        
        // Metal material for legs
        const metalMat = typeof Textures !== 'undefined'
            ? Textures.createMetalMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x424242 });
        
        // Seat with wood grain
        const seat = new THREE.Mesh(
            new THREE.BoxGeometry(2, 0.12, 0.5),
            woodMat
        );
        seat.position.y = 0.45;
        bench.add(seat);
        
        // Individual wood planks on seat
        for (let i = 0; i < 4; i++) {
            const plank = new THREE.Mesh(
                new THREE.BoxGeometry(1.9, 0.02, 0.1),
                new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
            );
            plank.position.set(0, 0.52, -0.15 + i * 0.1);
            bench.add(plank);
        }
        
        // Back with wood grain
        const back = new THREE.Mesh(
            new THREE.BoxGeometry(2, 0.6, 0.1),
            woodMat
        );
        back.position.set(0, 0.75, -0.2);
        bench.add(back);
        
        // Back slats
        for (let i = 0; i < 3; i++) {
            const slat = new THREE.Mesh(
                new THREE.BoxGeometry(1.9, 0.15, 0.02),
                new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
            );
            slat.position.set(0, 0.55 + i * 0.2, -0.14);
            bench.add(slat);
        }
        
        // Metal legs with texture
        [[-0.8, 0], [0.8, 0]].forEach(([x, z]) => {
            const leg = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, 0.45, 0.4),
                metalMat
            );
            leg.position.set(x, 0.22, z);
            bench.add(leg);
        });
        
        return bench;
    },
    
    // ==================== NEW COMMUNITY ASSETS ====================
    
    // Bus Stop near main intersection
    createBusStop() {
        const busStop = new THREE.Group();
        
        // Get textures
        const metalMat = typeof Textures !== 'undefined'
            ? Textures.createMetalMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x1565C0 });
        
        const woodMat = typeof Textures !== 'undefined'
            ? Textures.createWoodMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x8D6E63 });
        
        // Shelter roof with metal
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(4, 0.15, 2),
            metalMat
        );
        roof.position.y = 2.8;
        busStop.add(roof);
        
        // Support poles with metal texture
        [[-1.8, -0.8], [-1.8, 0.8], [1.8, -0.8], [1.8, 0.8]].forEach(([x, z]) => {
            const pole = new THREE.Mesh(
                new THREE.CylinderGeometry(0.05, 0.05, 2.8, 8),
                metalMat
            );
            pole.position.set(x, 1.4, z);
            busStop.add(pole);
        });
        
        // Bench inside with wood texture
        const bench = new THREE.Mesh(
            new THREE.BoxGeometry(3.2, 0.1, 0.5),
            woodMat
        );
        bench.position.set(0, 0.5, -0.6);
        busStop.add(bench);
        
        // Back panel with metal texture
        const backPanel = new THREE.Mesh(
            new THREE.BoxGeometry(3.6, 2, 0.1),
            metalMat
        );
        backPanel.position.set(0, 1.4, -0.9);
        busStop.add(backPanel);
        
        // Bus sign
        const sign = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.6, 0.05),
            new THREE.MeshLambertMaterial({ color: 0xFFEB3B })
        );
        sign.position.set(2.2, 2.2, 0);
        busStop.add(sign);
        
        // Sign pole
        const signPole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.03, 2.5, 6),
            metalMat
        );
        signPole.position.set(2.2, 1.1, 0);
        busStop.add(signPole);
        
        // Near main intersection
        busStop.position.set(-15, 0, 10);
        GameScene.scene.add(busStop);
    },
    
    // Water tank - community water source
    createWaterTank() {
        const waterTank = new THREE.Group();
        
        // Get metal texture
        const metalMat = typeof Textures !== 'undefined'
            ? Textures.createMetalMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x616161 });
        
        // Tank stand
        const stand = new THREE.Group();
        [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, z]) => {
            const leg = new THREE.Mesh(
                new THREE.CylinderGeometry(0.1, 0.15, 4, 8),
                metalMat
            );
            leg.position.set(x * 1.2, 2, z * 1.2);
            stand.add(leg);
        });
        
        // Cross braces with metal
        for (let y = 1; y < 4; y += 1.5) {
            const brace = new THREE.Mesh(
                new THREE.BoxGeometry(2.8, 0.08, 0.08),
                metalMat
            );
            brace.position.y = y;
            stand.add(brace);
            
            const brace2 = new THREE.Mesh(
                new THREE.BoxGeometry(0.08, 0.08, 2.8),
                metalMat
            );
            brace2.position.y = y;
            stand.add(brace2);
        }
        waterTank.add(stand);
        
        // Tank
        const tank = new THREE.Mesh(
            new THREE.CylinderGeometry(1.5, 1.5, 2, 16),
            new THREE.MeshLambertMaterial({ color: 0x1976D2 })
        );
        tank.position.y = 5;
        waterTank.add(tank);
        
        // Tank lid
        const lid = new THREE.Mesh(
            new THREE.ConeGeometry(1.6, 0.5, 16),
            new THREE.MeshLambertMaterial({ color: 0x0D47A1 })
        );
        lid.position.y = 6.25;
        waterTank.add(lid);
        
        // Pipe
        const pipe = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, 5, 8),
            new THREE.MeshLambertMaterial({ color: 0x424242 })
        );
        pipe.position.set(1.5, 2.5, 0);
        waterTank.add(pipe);
        
        // Tap
        const tap = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8),
            new THREE.MeshLambertMaterial({ color: 0x9E9E9E })
        );
        tap.rotation.z = Math.PI / 2;
        tap.position.set(1.7, 0.5, 0);
        waterTank.add(tap);
        
        // North side, near residential
        waterTank.position.set(15, 0, 15);
        GameScene.scene.add(waterTank);
    },
    
    // Playground near school
    createPlayground() {
        const playground = new THREE.Group();
        
        // Swing set
        const swingSet = new THREE.Group();
        const frameMat = new THREE.MeshLambertMaterial({ color: 0xF44336 });
        
        // A-frame supports
        [[-1.5, 0], [1.5, 0]].forEach(([x, z]) => {
            const leftPole = new THREE.Mesh(
                new THREE.CylinderGeometry(0.06, 0.06, 3.5, 8),
                frameMat
            );
            leftPole.position.set(x - 0.8, 1.6, z);
            leftPole.rotation.z = 0.2;
            swingSet.add(leftPole);
            
            const rightPole = new THREE.Mesh(
                new THREE.CylinderGeometry(0.06, 0.06, 3.5, 8),
                frameMat
            );
            rightPole.position.set(x + 0.8, 1.6, z);
            rightPole.rotation.z = -0.2;
            swingSet.add(rightPole);
        });
        
        // Top bar
        const topBar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.05, 3.2, 8),
            frameMat
        );
        topBar.rotation.z = Math.PI / 2;
        topBar.position.y = 3.2;
        swingSet.add(topBar);
        
        // Swings
        [-0.8, 0.8].forEach(x => {
            // Chains
            const chain = new THREE.Mesh(
                new THREE.CylinderGeometry(0.015, 0.015, 2, 6),
                new THREE.MeshLambertMaterial({ color: 0x9E9E9E })
            );
            chain.position.set(x, 2.2, 0);
            swingSet.add(chain);
            
            // Seat
            const seat = new THREE.Mesh(
                new THREE.BoxGeometry(0.4, 0.05, 0.2),
                new THREE.MeshLambertMaterial({ color: 0x212121 })
            );
            seat.position.set(x, 1.2, 0);
            swingSet.add(seat);
        });
        
        playground.add(swingSet);
        
        // Slide
        const slide = new THREE.Group();
        
        // Ladder
        const ladderMat = new THREE.MeshLambertMaterial({ color: 0x4CAF50 });
        const ladder = new THREE.Mesh(
            new THREE.BoxGeometry(0.6, 2.5, 0.1),
            ladderMat
        );
        ladder.position.set(3.5, 1.25, -1);
        ladder.rotation.x = -0.3;
        slide.add(ladder);
        
        // Platform
        const platform = new THREE.Mesh(
            new THREE.BoxGeometry(1.2, 0.15, 1.2),
            ladderMat
        );
        platform.position.set(3.5, 2.4, 0);
        slide.add(platform);
        
        // Slide surface
        const slideSurface = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.05, 3),
            new THREE.MeshLambertMaterial({ color: 0xFFEB3B })
        );
        slideSurface.position.set(3.5, 1.2, 1.8);
        slideSurface.rotation.x = 0.4;
        slide.add(slideSurface);
        
        // Side rails
        [-0.45, 0.45].forEach(x => {
            const rail = new THREE.Mesh(
                new THREE.BoxGeometry(0.08, 0.3, 3.2),
                ladderMat
            );
            rail.position.set(3.5 + x, 1.35, 1.8);
            rail.rotation.x = 0.4;
            slide.add(rail);
        });
        
        playground.add(slide);
        
        // See-saw
        const seeSaw = new THREE.Group();
        
        // Base
        const seeSawBase = new THREE.Mesh(
            new THREE.ConeGeometry(0.4, 0.6, 8),
            new THREE.MeshLambertMaterial({ color: 0x795548 })
        );
        seeSawBase.position.set(-3, 0.3, 0);
        seeSaw.add(seeSawBase);
        
        // Plank
        const plank = new THREE.Mesh(
            new THREE.BoxGeometry(3, 0.1, 0.4),
            new THREE.MeshLambertMaterial({ color: 0x2196F3 })
        );
        plank.position.set(-3, 0.65, 0);
        plank.rotation.z = 0.1;
        seeSaw.add(plank);
        
        // Handles
        [-1.3, 1.3].forEach(x => {
            const handle = new THREE.Mesh(
                new THREE.CylinderGeometry(0.03, 0.03, 0.4, 6),
                new THREE.MeshLambertMaterial({ color: 0xF44336 })
            );
            handle.position.set(-3 + x, 0.85, 0);
            seeSaw.add(handle);
        });
        
        playground.add(seeSaw);
        
        // Sandbox
        const sandbox = new THREE.Mesh(
            new THREE.BoxGeometry(2.5, 0.3, 2.5),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        sandbox.position.set(0, 0.15, 3);
        playground.add(sandbox);
        
        const sand = new THREE.Mesh(
            new THREE.BoxGeometry(2.3, 0.25, 2.3),
            new THREE.MeshLambertMaterial({ color: 0xFFE0B2 })
        );
        sand.position.set(0, 0.28, 3);
        playground.add(sand);
        
        playground.position.set(50, 0, 15);
        playground.rotation.y = -0.3;
        GameScene.scene.add(playground);
    },
    
    // Community notice board
    createNoticeBoard() {
        const board = new THREE.Group();
        
        // Get wood texture
        const woodMat = typeof Textures !== 'undefined'
            ? Textures.createWoodMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x5D4037 });
        
        // Posts with wood texture
        [-0.9, 0.9].forEach(x => {
            const post = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.1, 2.5, 8),
                woodMat
            );
            post.position.set(x, 1.25, 0);
            board.add(post);
        });
        
        // Board background with wood texture
        const background = new THREE.Mesh(
            new THREE.BoxGeometry(2, 1.2, 0.1),
            woodMat
        );
        background.position.set(0, 1.8, 0);
        board.add(background);
        
        // Cork board
        const cork = new THREE.Mesh(
            new THREE.BoxGeometry(1.8, 1, 0.05),
            new THREE.MeshLambertMaterial({ color: 0xD7CCC8 })
        );
        cork.position.set(0, 1.8, 0.08);
        board.add(cork);
        
        // Header
        const header = new THREE.Mesh(
            new THREE.BoxGeometry(1.9, 0.25, 0.08),
            new THREE.MeshLambertMaterial({ color: 0x1976D2 })
        );
        header.position.set(0, 2.35, 0.08);
        board.add(header);
        
        // Sample notices (colored papers)
        const noticeColors = [0xFFEB3B, 0xE1F5FE, 0xFFCDD2, 0xC8E6C9, 0xFFE0B2];
        for (let i = 0; i < 5; i++) {
            const notice = new THREE.Mesh(
                new THREE.BoxGeometry(0.35, 0.4, 0.02),
                new THREE.MeshLambertMaterial({ color: noticeColors[i] })
            );
            notice.position.set(-0.6 + (i % 3) * 0.5, 1.6 + Math.floor(i / 3) * 0.5, 0.12);
            notice.rotation.z = (Math.random() - 0.5) * 0.15;
            board.add(notice);
        }
        
        // Near center intersection
        board.position.set(8, 0, 8);
        GameScene.scene.add(board);
    },
    
    // Community vegetable garden
    createVegetableGarden() {
        const garden = new THREE.Group();
        
        // Fence around garden
        const fenceMat = new THREE.MeshLambertMaterial({ color: 0x8D6E63 });
        
        // Fence posts and rails
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const x = Math.cos(angle) * 5;
            const z = Math.sin(angle) * 5;
            
            const post = new THREE.Mesh(
                new THREE.CylinderGeometry(0.06, 0.08, 1, 6),
                fenceMat
            );
            post.position.set(x, 0.5, z);
            garden.add(post);
        }
        
        // Garden beds
        const bedColors = [0x8D6E63, 0x795548, 0x6D4C41];
        const plantColors = [0x4CAF50, 0x66BB6A, 0x81C784, 0x388E3C];
        
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 2; col++) {
                // Raised bed
                const bed = new THREE.Mesh(
                    new THREE.BoxGeometry(2.5, 0.4, 1.2),
                    new THREE.MeshLambertMaterial({ color: bedColors[row % 3] })
                );
                bed.position.set(-1.5 + col * 3, 0.2, -2 + row * 2);
                garden.add(bed);
                
                // Soil
                const soil = new THREE.Mesh(
                    new THREE.BoxGeometry(2.3, 0.35, 1),
                    new THREE.MeshLambertMaterial({ color: 0x5D4037 })
                );
                soil.position.set(-1.5 + col * 3, 0.38, -2 + row * 2);
                garden.add(soil);
                
                // Plants in rows
                for (let p = 0; p < 6; p++) {
                    const plant = new THREE.Mesh(
                        new THREE.SphereGeometry(0.15 + Math.random() * 0.1, 8, 6),
                        new THREE.MeshLambertMaterial({ color: plantColors[p % 4] })
                    );
                    plant.position.set(
                        -2.3 + col * 3 + (p % 3) * 0.8,
                        0.6 + Math.random() * 0.2,
                        -2.3 + row * 2 + Math.floor(p / 3) * 0.6
                    );
                    garden.add(plant);
                }
            }
        }
        
        // Water tap
        const tap = new THREE.Mesh(
            new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8),
            new THREE.MeshLambertMaterial({ color: 0x9E9E9E })
        );
        tap.position.set(4, 0.4, 0);
        garden.add(tap);
        
        // Watering can
        const can = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.12, 0.3, 10),
            new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
        );
        can.position.set(3.5, 0.15, 0.5);
        garden.add(can);
        
        // Sign
        const sign = new THREE.Group();
        const signPost = new THREE.Mesh(
            new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6),
            fenceMat
        );
        signPost.position.y = 0.6;
        sign.add(signPost);
        
        const signBoard = new THREE.Mesh(
            new THREE.BoxGeometry(1, 0.4, 0.05),
            new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
        );
        signBoard.position.y = 1.3;
        sign.add(signBoard);
        
        sign.position.set(0, 0, 5);
        garden.add(sign);
        
        garden.position.set(-70, 0, -10);
        GameScene.scene.add(garden);
    },
    
    // Flower beds around the community
    createFlowerBeds() {
        const flowerColors = [0xE91E63, 0xFFEB3B, 0x9C27B0, 0xFF5722, 0xF44336, 0xFF9800];
        
        // Flower bed positions - along roads and near buildings
        const bedPositions = [
            { x: 12, z: 6, length: 4 },     // Near crossroads
            { x: -12, z: 6, length: 3 },    // Near crossroads
            { x: 35, z: -20, length: 4 },   // Near school
            { x: 15, z: -18, length: 3 },   // Near bank
            { x: -35, z: -25, length: 4 },  // Near post office
            { x: 0, z: -22, length: 5 },    // Near market
        ];
        
        bedPositions.forEach(pos => {
            const bed = new THREE.Group();
            
            // Bed border
            const border = new THREE.Mesh(
                new THREE.BoxGeometry(pos.length, 0.15, 1),
                new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
            );
            border.position.y = 0.075;
            bed.add(border);
            
            // Soil
            const soil = new THREE.Mesh(
                new THREE.BoxGeometry(pos.length - 0.2, 0.12, 0.8),
                new THREE.MeshLambertMaterial({ color: 0x5D4037 })
            );
            soil.position.y = 0.13;
            bed.add(soil);
            
            // Flowers
            const flowerCount = Math.floor(pos.length * 4);
            for (let i = 0; i < flowerCount; i++) {
                const flower = new THREE.Group();
                
                // Stem
                const stem = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.015, 0.02, 0.25, 6),
                    new THREE.MeshLambertMaterial({ color: 0x388E3C })
                );
                stem.position.y = 0.125;
                flower.add(stem);
                
                // Bloom
                const bloom = new THREE.Mesh(
                    new THREE.SphereGeometry(0.08, 8, 6),
                    new THREE.MeshLambertMaterial({ color: flowerColors[i % flowerColors.length] })
                );
                bloom.position.y = 0.3;
                flower.add(bloom);
                
                // Leaves
                const leaf = new THREE.Mesh(
                    new THREE.SphereGeometry(0.05, 6, 4),
                    new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
                );
                leaf.position.set(0.05, 0.1, 0);
                leaf.scale.set(1, 0.3, 0.6);
                flower.add(leaf);
                
                flower.position.set(
                    -pos.length/2 + 0.3 + (i % (flowerCount/2)) * (pos.length - 0.6) / (flowerCount/2),
                    0.15,
                    -0.2 + Math.floor(i / (flowerCount/2)) * 0.4
                );
                bed.add(flower);
            }
            
            bed.position.set(pos.x, 0, pos.z);
            GameScene.scene.add(bed);
        });
    },
    
    // Parked vehicles in the community
    createParkedVehicles() {
        // === STYLIZED VEHICLES (Infinitown style) ===
        
        // Cars along roads with varied colors (like reference)
        const carConfigs = [
            { x: 25, z: 4, rot: 0, color: 0x2196F3 },      // Blue car
            { x: 45, z: 4, rot: 0, color: 0xFFEB3B },      // Yellow taxi
            { x: -35, z: 4, rot: Math.PI, color: 0xE57373 }, // Coral car
            { x: -55, z: 4, rot: Math.PI, color: 0x9C27B0 }, // Purple car
            { x: 5, z: -45, rot: Math.PI/2, color: 0x81C784 }, // Green car
            { x: 5, z: 25, rot: -Math.PI/2, color: 0x64B5F6 }, // Light blue
        ];
        
        carConfigs.forEach(cfg => {
            const car = this.createVehicle('car', cfg.color);
            car.position.set(cfg.x, 0, cfg.z);
            car.rotation.y = cfg.rot;
            GameScene.scene.add(car);
        });
        
        // Trucks
        const truckConfigs = [
            { x: 65, z: -4, rot: 0, color: 0x8D6E63 },     // Brown truck
            { x: -75, z: -4, rot: Math.PI, color: 0x1565C0 }, // Blue truck
            { x: -5, z: 40, rot: Math.PI/2, color: 0xFF8A65 }, // Orange truck
        ];
        
        truckConfigs.forEach(cfg => {
            const truck = this.createVehicle('truck', cfg.color);
            truck.position.set(cfg.x, 0, cfg.z);
            truck.rotation.y = cfg.rot;
            GameScene.scene.add(truck);
        });
        
        // Traffic lights at intersections
        const trafficLightPositions = [
            { x: 8, z: 8 },
            { x: -8, z: -8 },
            { x: 8, z: -8 },
            { x: -8, z: 8 }
        ];
        
        trafficLightPositions.forEach(pos => {
            const light = this.createTrafficLight();
            light.position.set(pos.x, 0, pos.z);
            light.rotation.y = Math.atan2(-pos.x, -pos.z);
            GameScene.scene.add(light);
        });
        
        // Bicycle rack near school
        const bikeRack = new THREE.Group();
        const metalMat = new THREE.MeshLambertMaterial({ color: 0x616161 });
        
        const rackBar = new THREE.Mesh(
            new THREE.BoxGeometry(3, 0.08, 0.08),
            metalMat
        );
        rackBar.position.y = 0.5;
        bikeRack.add(rackBar);
        
        for (let i = 0; i < 6; i++) {
            const stand = new THREE.Mesh(
                new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6),
                metalMat
            );
            stand.position.set(-1.25 + i * 0.5, 0.25, 0);
            bikeRack.add(stand);
        }
        
        for (let i = 0; i < 4; i++) {
            const bike = this.createBicycle();
            bike.position.set(-1 + i * 0.6, 0, 0.3);
            bike.rotation.y = (Math.random() - 0.5) * 0.3;
            bikeRack.add(bike);
        }
        
        bikeRack.position.set(50, 0, -12);
        GameScene.scene.add(bikeRack);
        
        // Auto rickshaw
        const auto = this.createAutoRickshaw();
        auto.position.set(-15, 0, -40);
        auto.rotation.y = Math.PI / 4;
        GameScene.scene.add(auto);
    },
    
    // Helper: Create bicycle
    createBicycle() {
        const bike = new THREE.Group();
        const frameMat = new THREE.MeshLambertMaterial({ color: 0x1565C0 });
        const wheelMat = new THREE.MeshLambertMaterial({ color: 0x212121 });
        
        // Frame
        const frame = new THREE.Mesh(
            new THREE.BoxGeometry(0.6, 0.03, 0.03),
            frameMat
        );
        frame.position.y = 0.4;
        bike.add(frame);
        
        // Wheels
        [-0.25, 0.25].forEach(x => {
            const wheel = new THREE.Mesh(
                new THREE.TorusGeometry(0.2, 0.02, 8, 16),
                wheelMat
            );
            wheel.position.set(x, 0.2, 0);
            wheel.rotation.y = Math.PI / 2;
            bike.add(wheel);
        });
        
        // Seat
        const seat = new THREE.Mesh(
            new THREE.BoxGeometry(0.1, 0.03, 0.08),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        seat.position.set(-0.1, 0.55, 0);
        bike.add(seat);
        
        // Handlebar
        const handlebar = new THREE.Mesh(
            new THREE.BoxGeometry(0.03, 0.15, 0.25),
            frameMat
        );
        handlebar.position.set(0.2, 0.5, 0);
        bike.add(handlebar);
        
        return bike;
    },
    
    // Helper: Create auto rickshaw
    createAutoRickshaw() {
        const auto = new THREE.Group();
        
        // Body
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(1.5, 1.2, 1.2),
            new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
        );
        body.position.y = 0.9;
        auto.add(body);
        
        // Roof
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(1.6, 0.1, 1.3),
            new THREE.MeshLambertMaterial({ color: 0xFFEB3B })
        );
        roof.position.y = 1.55;
        auto.add(roof);
        
        // Front
        const front = new THREE.Mesh(
            new THREE.BoxGeometry(0.6, 0.8, 0.8),
            new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
        );
        front.position.set(1, 0.7, 0);
        auto.add(front);
        
        // Wheels
        const wheelMat = new THREE.MeshLambertMaterial({ color: 0x212121 });
        [[0.9, 0], [-0.5, 0.5], [-0.5, -0.5]].forEach(([x, z]) => {
            const wheel = new THREE.Mesh(
                new THREE.CylinderGeometry(0.25, 0.25, 0.1, 12),
                wheelMat
            );
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(x, 0.25, z);
            auto.add(wheel);
        });
        
        // Headlight
        const headlight = new THREE.Mesh(
            new THREE.SphereGeometry(0.1, 8, 6),
            new THREE.MeshLambertMaterial({ color: 0xE8E4E0 })
        );
        headlight.position.set(1.3, 0.8, 0);
        auto.add(headlight);
        
        return auto;
    },
    
    // Helper: Create bullock cart
    createBullockCart() {
        const cart = new THREE.Group();
        
        // Cart body
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(2, 0.6, 1.2),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        body.position.y = 0.8;
        cart.add(body);
        
        // Wheels
        const wheelMat = new THREE.MeshLambertMaterial({ color: 0x5D4037 });
        [-0.6, 0.6].forEach(z => {
            const wheel = new THREE.Mesh(
                new THREE.TorusGeometry(0.4, 0.08, 8, 16),
                wheelMat
            );
            wheel.position.set(-0.5, 0.4, z);
            wheel.rotation.y = Math.PI / 2;
            cart.add(wheel);
            
            // Spokes
            for (let i = 0; i < 6; i++) {
                const spoke = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.02, 0.02, 0.7, 4),
                    wheelMat
                );
                spoke.position.set(-0.5, 0.4, z);
                spoke.rotation.x = (i / 6) * Math.PI;
                cart.add(spoke);
            }
        });
        
        // Yoke/handle
        const yoke = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.05, 2, 8),
            new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
        );
        yoke.rotation.z = Math.PI / 2;
        yoke.position.set(1.5, 0.6, 0);
        cart.add(yoke);
        
        return cart;
    },
    
    // Environment details (dustbins, etc.)
    createEnvironmentDetails() {
        // === OUTDOOR SEATING WITH UMBRELLAS (Infinitown style) ===
        const seatingPositions = [
            { x: 12, z: -38, color: 0xFF5722 },   // Near market - orange
            { x: -12, z: -38, color: 0x4CAF50 },  // Near market - green
            { x: -35, z: -12, color: 0xFF5722 },  // Near dhaba - orange (moved to avoid Riya)
            { x: -38, z: -8, color: 0xFFEB3B },   // Near dhaba - yellow (moved)
            { x: 15, z: 15, color: 0x2196F3 },    // Near tea stall - blue
        ];
        
        seatingPositions.forEach(pos => {
            const seating = this.createOutdoorSeating(pos.color);
            seating.position.set(pos.x, 0, pos.z);
            GameScene.scene.add(seating);
        });
        
        // Park benches
        const benchPositions = [
            { x: -45, z: 35, rot: 0 },
            { x: -55, z: 35, rot: 0 },
            { x: -50, z: 55, rot: Math.PI },
            { x: 50, z: 35, rot: Math.PI / 2 },
            { x: 60, z: 35, rot: Math.PI / 2 },
        ];
        
        benchPositions.forEach(pos => {
            const bench = this.createBench();
            bench.position.set(pos.x, 0, pos.z);
            bench.rotation.y = pos.rot;
            GameScene.scene.add(bench);
        });
        
        // Dustbins - placed along roads at strategic locations
        const dustbinPositions = [
            [8, -25],    // Near market
            [-8, -25],   // Near market
            [45, -25],   // Near school
            [-45, -25],  // Near post office
            [60, -40],   // Near hospital
            [55, 30]     // Near residential
        ];
        dustbinPositions.forEach(([x, z]) => {
            const dustbin = this.createDustbin();
            dustbin.position.set(x, 0, z);
            GameScene.scene.add(dustbin);
        });
        
        // Fences around park - matches park position (-50, 45)
        const parkCenter = [-50, 45];
        const woodMat = typeof Textures !== 'undefined'
            ? Textures.createWoodMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x8D6E63 });
            
        for (let angle = 0; angle < Math.PI * 2; angle += 0.4) {
            // Gaps for entrance (south side toward road)
            if (angle > 4.4 && angle < 5.0) continue;  // South entrance
            
            const post = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.08, 1, 6),
                woodMat
            );
            post.position.set(
                parkCenter[0] + Math.cos(angle) * 26,
                0.5,
                parkCenter[1] + Math.sin(angle) * 26
            );
            GameScene.scene.add(post);
        }
        
        // === DYNAMIC ELEMENTS ===
        
        // Birds flying in the sky
        this.createBirds();
        
        // Clouds drifting
        this.createClouds();
        
        // Flags waving
        this.createFlags();
        
        // Butterflies near park
        this.createButterflies();
        
        // Start environment animations
        this.startEnvironmentAnimations();
    },
    
    // Flying birds
    createBirds() {
        this.birds = [];
        const birdMat = new THREE.MeshLambertMaterial({ color: 0x37474F });
        
        for (let i = 0; i < 8; i++) {
            const bird = new THREE.Group();
            
            // Body
            const body = new THREE.Mesh(
                new THREE.SphereGeometry(0.15, 8, 6),
                birdMat
            );
            body.scale.set(1.5, 0.8, 0.8);
            bird.add(body);
            
            // Wings
            const wingMat = new THREE.MeshLambertMaterial({ color: 0x455A64 });
            [-1, 1].forEach(side => {
                const wing = new THREE.Mesh(
                    new THREE.BoxGeometry(0.4, 0.02, 0.2),
                    wingMat
                );
                wing.position.set(side * 0.25, 0, 0);
                wing.name = 'wing';
                bird.add(wing);
            });
            
            // Beak
            const beak = new THREE.Mesh(
                new THREE.ConeGeometry(0.04, 0.1, 6),
                new THREE.MeshLambertMaterial({ color: 0xFFB74D })
            );
            beak.rotation.z = -Math.PI / 2;
            beak.position.set(0.2, 0, 0);
            bird.add(beak);
            
            // Position bird in sky
            bird.position.set(
                Math.random() * 100 - 50,
                20 + Math.random() * 15,
                Math.random() * 100 - 50
            );
            bird.rotation.y = Math.random() * Math.PI * 2;
            
            GameScene.scene.add(bird);
            this.birds.push({
                mesh: bird,
                speed: 0.3 + Math.random() * 0.3,
                wingPhase: Math.random() * Math.PI * 2,
                circleRadius: 30 + Math.random() * 20,
                circleSpeed: 0.2 + Math.random() * 0.2,
                baseHeight: bird.position.y
            });
        }
    },
    
    // Drifting clouds
    createClouds() {
        this.clouds = [];
        
        for (let i = 0; i < 6; i++) {
            const cloud = new THREE.Group();
            const cloudMat = new THREE.MeshLambertMaterial({ 
                color: 0xE8E4E0,
                transparent: true,
                opacity: 0.85
            });
            
            // Cloud puffs
            const puffCount = 4 + Math.floor(Math.random() * 3);
            for (let p = 0; p < puffCount; p++) {
                const puff = new THREE.Mesh(
                    new THREE.SphereGeometry(2 + Math.random() * 2, 10, 8),
                    cloudMat
                );
                puff.position.set(
                    (Math.random() - 0.5) * 6,
                    (Math.random() - 0.5) * 1.5,
                    (Math.random() - 0.5) * 3
                );
                puff.scale.y = 0.6;
                cloud.add(puff);
            }
            
            cloud.position.set(
                Math.random() * 150 - 75,
                35 + Math.random() * 15,
                Math.random() * 150 - 75
            );
            
            GameScene.scene.add(cloud);
            this.clouds.push({
                mesh: cloud,
                speed: 0.15 + Math.random() * 0.1
            });
        }
    },
    
    // Waving flags
    createFlags() {
        this.flags = [];
        
        // Flag at school
        const schoolFlag = this.createFlag(0xFF9933, 0xFFFFFF, 0x138808); // Indian tricolor
        schoolFlag.position.set(40, 12, 5);
        GameScene.scene.add(schoolFlag);
        this.flags.push(schoolFlag);
        
        // Flag at community center
        const communityFlag = this.createFlag(0x9C27B0, 0xFFFFFF, 0x9C27B0);
        communityFlag.position.set(0, 10, 30);
        GameScene.scene.add(communityFlag);
        this.flags.push(communityFlag);
    },
    
    createFlag(color1, color2, color3) {
        const flag = new THREE.Group();
        
        // Pole
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.1, 8, 10),
            new THREE.MeshLambertMaterial({ color: 0x9E9E9E })
        );
        pole.position.y = 4;
        flag.add(pole);
        
        // Flag cloth (3 horizontal stripes)
        const flagCloth = new THREE.Group();
        
        [color1, color2, color3].forEach((color, i) => {
            const stripe = new THREE.Mesh(
                new THREE.PlaneGeometry(2.5, 0.5),
                new THREE.MeshLambertMaterial({ 
                    color, 
                    side: THREE.DoubleSide 
                })
            );
            stripe.position.set(1.25, 7.5 - i * 0.5, 0);
            flagCloth.add(stripe);
        });
        
        flag.add(flagCloth);
        flag.userData.cloth = flagCloth;
        
        return flag;
    },
    
    // Butterflies near park
    createButterflies() {
        this.butterflies = [];
        const butterflyColors = [0xE91E63, 0xFFEB3B, 0x2196F3, 0xFF9800, 0x9C27B0];
        
        for (let i = 0; i < 5; i++) {
            const butterfly = new THREE.Group();
            const color = butterflyColors[i % butterflyColors.length];
            
            // Wings
            [-1, 1].forEach(side => {
                const wing = new THREE.Mesh(
                    new THREE.CircleGeometry(0.15, 8),
                    new THREE.MeshLambertMaterial({ 
                        color, 
                        side: THREE.DoubleSide,
                        transparent: true,
                        opacity: 0.9
                    })
                );
                wing.position.set(side * 0.1, 0, 0);
                wing.rotation.y = side * 0.3;
                wing.name = 'wing';
                butterfly.add(wing);
            });
            
            // Body
            const body = new THREE.Mesh(
                new THREE.CylinderGeometry(0.02, 0.02, 0.2, 6),
                new THREE.MeshLambertMaterial({ color: 0x212121 })
            );
            body.rotation.x = Math.PI / 2;
            butterfly.add(body);
            
            // Position near park
            butterfly.position.set(
                -30 + Math.random() * 20 - 10,
                1 + Math.random() * 2,
                15 + Math.random() * 10 - 5
            );
            
            GameScene.scene.add(butterfly);
            this.butterflies.push({
                mesh: butterfly,
                baseX: butterfly.position.x,
                baseY: butterfly.position.y,
                baseZ: butterfly.position.z,
                phase: Math.random() * Math.PI * 2
            });
        }
    },
    
    // Environment animation loop
    startEnvironmentAnimations() {
        const animate = () => {
            requestAnimationFrame(animate);
            const time = Date.now() * 0.001;
            
            // Animate birds
            if (this.birds) {
                this.birds.forEach((bird, i) => {
                    const b = bird.mesh;
                    const t = time * bird.circleSpeed + i;
                    
                    // Circular flying path
                    b.position.x = Math.cos(t) * bird.circleRadius;
                    b.position.z = Math.sin(t) * bird.circleRadius;
                    b.position.y = bird.baseHeight + Math.sin(time * 2 + i) * 2;
                    
                    // Face direction of movement
                    b.rotation.y = -t + Math.PI / 2;
                    
                    // Wing flapping
                    b.children.forEach(child => {
                        if (child.name === 'wing') {
                            child.rotation.x = Math.sin(time * 15 + bird.wingPhase) * 0.5;
                        }
                    });
                });
            }
            
            // Animate clouds
            if (this.clouds) {
                this.clouds.forEach(cloud => {
                    cloud.mesh.position.x += cloud.speed * 0.016;
                    if (cloud.mesh.position.x > 100) {
                        cloud.mesh.position.x = -100;
                    }
                });
            }
            
            // Animate flags
            if (this.flags) {
                this.flags.forEach((flag, i) => {
                    if (flag.userData.cloth) {
                        // Waving motion
                        flag.userData.cloth.rotation.y = Math.sin(time * 3 + i) * 0.15;
                        flag.userData.cloth.children.forEach((stripe, j) => {
                            stripe.position.z = Math.sin(time * 4 + j * 0.5) * 0.1;
                        });
                    }
                });
            }
            
            // Animate butterflies
            if (this.butterflies) {
                this.butterflies.forEach((bf, i) => {
                    const b = bf.mesh;
                    const t = time + bf.phase;
                    
                    // Flutter around base position
                    b.position.x = bf.baseX + Math.sin(t * 0.8) * 3;
                    b.position.y = bf.baseY + Math.sin(t * 1.5) * 0.5 + Math.sin(t * 3) * 0.2;
                    b.position.z = bf.baseZ + Math.cos(t * 0.6) * 3;
                    
                    // Face movement direction
                    b.rotation.y = Math.sin(t * 0.8) * 0.5;
                    
                    // Wing flapping
                    b.children.forEach(child => {
                        if (child.name === 'wing') {
                            child.rotation.y = child.position.x > 0 
                                ? 0.3 + Math.sin(time * 20) * 0.8
                                : -0.3 - Math.sin(time * 20) * 0.8;
                        }
                    });
                });
            }
        };
        animate();
    },
    
    // Dustbin
    createDustbin() {
        const dustbin = new THREE.Group();
        
        const bin = new THREE.Mesh(
            new THREE.CylinderGeometry(0.35, 0.3, 0.9, 10),
            new THREE.MeshLambertMaterial({ color: 0x388E3C })
        );
        bin.position.y = 0.45;
        dustbin.add(bin);
        
        const lid = new THREE.Mesh(
            new THREE.CylinderGeometry(0.4, 0.4, 0.1, 10),
            new THREE.MeshLambertMaterial({ color: 0x2E7D32 })
        );
        lid.position.y = 0.95;
        dustbin.add(lid);
        
        return dustbin;
    },
    
    // === ADDITIONAL VILLAGE ASSETS ===
    
    // Village wells
    createWells() {
        const wellPositions = [
            { x: 40, z: 50 },   // Near houses in NE
            { x: -70, z: 50 }   // Near park in NW
        ];
        
        wellPositions.forEach(pos => {
            const well = this.createWell();
            well.position.set(pos.x, 0, pos.z);
            GameScene.scene.add(well);
        });
    },
    
    createWell() {
        const well = new THREE.Group();
        
        const stoneMat = typeof Textures !== 'undefined'
            ? Textures.createStoneMaterial('brown')
            : new THREE.MeshLambertMaterial({ color: 0x8D6E63 });
        
        const woodMat = typeof Textures !== 'undefined'
            ? Textures.createWoodMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x5D4037 });
        
        // Circular well base
        const base = new THREE.Mesh(
            new THREE.CylinderGeometry(1.5, 1.5, 0.8, 16),
            stoneMat
        );
        base.position.y = 0.4;
        well.add(base);
        
        // Inner hole (dark)
        const hole = new THREE.Mesh(
            new THREE.CylinderGeometry(1.2, 1.2, 0.5, 16),
            new THREE.MeshLambertMaterial({ color: 0x1A1A1A })
        );
        hole.position.y = 0.55;
        well.add(hole);
        
        // Roof supports
        [-1, 1].forEach(x => {
            const post = new THREE.Mesh(
                new THREE.BoxGeometry(0.15, 2.5, 0.15),
                woodMat
            );
            post.position.set(x * 1.2, 1.65, 0);
            well.add(post);
        });
        
        // Roof beam
        const beam = new THREE.Mesh(
            new THREE.BoxGeometry(3, 0.15, 0.3),
            woodMat
        );
        beam.position.y = 2.9;
        well.add(beam);
        
        // Small roof
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(3.2, 0.1, 1.5),
            new THREE.MeshLambertMaterial({ color: 0xD84315 })
        );
        roof.position.y = 3.1;
        roof.rotation.x = 0.15;
        well.add(roof);
        
        // Pulley
        const pulley = new THREE.Mesh(
            new THREE.TorusGeometry(0.2, 0.05, 8, 16),
            new THREE.MeshLambertMaterial({ color: 0x424242 })
        );
        pulley.position.set(0, 2.7, 0);
        pulley.rotation.x = Math.PI / 2;
        well.add(pulley);
        
        // Bucket
        const bucket = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.12, 0.25, 8),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        bucket.position.set(0, 1.5, 0);
        well.add(bucket);
        
        return well;
    },
    
    // Vendor carts around the village
    createVendorCarts() {
        const cartConfigs = [
            { x: 10, z: -25, type: 'fruit', rotation: Math.PI / 4 },      // Near market
            { x: -12, z: -28, type: 'vegetable', rotation: -Math.PI / 6 }, // Near market
            { x: 55, z: 30, type: 'snacks', rotation: 0 }                  // Residential area
        ];
        
        cartConfigs.forEach(config => {
            const cart = this.createVendorCart(config.type);
            cart.position.set(config.x, 0, config.z);
            cart.rotation.y = config.rotation;
            GameScene.scene.add(cart);
        });
    },
    
    createVendorCart(type) {
        const cart = new THREE.Group();
        
        const woodMat = typeof Textures !== 'undefined'
            ? Textures.createWoodMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x8D6E63 });
        
        // Cart base
        const base = new THREE.Mesh(
            new THREE.BoxGeometry(2, 0.1, 1.2),
            woodMat
        );
        base.position.y = 0.8;
        cart.add(base);
        
        // Cart sides
        const frontBack = new THREE.BoxGeometry(2, 0.4, 0.08);
        const sides = new THREE.BoxGeometry(0.08, 0.4, 1.2);
        
        const front = new THREE.Mesh(frontBack, woodMat);
        front.position.set(0, 1, 0.56);
        cart.add(front);
        
        const back = new THREE.Mesh(frontBack, woodMat);
        back.position.set(0, 1, -0.56);
        cart.add(back);
        
        const left = new THREE.Mesh(sides, woodMat);
        left.position.set(-0.96, 1, 0);
        cart.add(left);
        
        const right = new THREE.Mesh(sides, woodMat);
        right.position.set(0.96, 1, 0);
        cart.add(right);
        
        // Wheels
        const wheelMat = new THREE.MeshLambertMaterial({ color: 0x424242 });
        [-0.7, 0.7].forEach(x => {
            const wheel = new THREE.Mesh(
                new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16),
                wheelMat
            );
            wheel.position.set(x, 0.3, 0);
            wheel.rotation.z = Math.PI / 2;
            cart.add(wheel);
        });
        
        // Handle
        const handle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8),
            woodMat
        );
        handle.position.set(0, 0.7, -1);
        handle.rotation.x = Math.PI / 4;
        cart.add(handle);
        
        // Items based on type
        const itemColors = {
            fruit: [0xF44336, 0xFFEB3B, 0xFF9800, 0x8BC34A],
            vegetable: [0x4CAF50, 0x8BC34A, 0xFFEB3B, 0xFF5722],
            snacks: [0xFFE082, 0xD7CCC8, 0xFF8A65, 0xFFF9C4]
        };
        
        const colors = itemColors[type] || itemColors.fruit;
        for (let i = 0; i < 12; i++) {
            const item = new THREE.Mesh(
                new THREE.SphereGeometry(0.1 + Math.random() * 0.05, 8, 8),
                new THREE.MeshLambertMaterial({ color: colors[i % colors.length] })
            );
            item.position.set(
                -0.6 + Math.random() * 1.2,
                0.95 + Math.random() * 0.15,
                -0.3 + Math.random() * 0.6
            );
            cart.add(item);
        }
        
        // Umbrella for shade
        const umbrellaMat = new THREE.MeshLambertMaterial({ 
            color: type === 'fruit' ? 0xE91E63 : type === 'vegetable' ? 0x4CAF50 : 0xFFEB3B 
        });
        const umbrella = new THREE.Mesh(
            new THREE.ConeGeometry(1.2, 0.5, 8),
            umbrellaMat
        );
        umbrella.position.y = 2.3;
        cart.add(umbrella);
        
        const umbrellaPole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6),
            new THREE.MeshLambertMaterial({ color: 0x5D4037 })
        );
        umbrellaPole.position.set(0, 1.5, 0);
        cart.add(umbrellaPole);
        
        return cart;
    },
    
    // Village animals
    createAnimals() {
        // Cows - in far areas away from buildings
        const cowPositions = [
            { x: 80, z: 50 },
            { x: -80, z: 55 }
        ];
        
        cowPositions.forEach(pos => {
            const cow = this.createCow();
            cow.position.set(pos.x, 0, pos.z);
            cow.rotation.y = Math.random() * Math.PI * 2;
            GameScene.scene.add(cow);
        });
        
        // Goats - scattered in open areas
        const goatPositions = [
            { x: 75, z: 45 },
            { x: -75, z: 50 },
            { x: 60, z: 60 }
        ];
        
        goatPositions.forEach(pos => {
            const goat = this.createGoat();
            goat.position.set(pos.x, 0, pos.z);
            goat.rotation.y = Math.random() * Math.PI * 2;
            GameScene.scene.add(goat);
        });
        
        // Dogs - near houses
        const dogPositions = [
            { x: 35, z: 25 },
            { x: 55, z: 45 }
        ];
        
        dogPositions.forEach(pos => {
            const dog = this.createDog();
            dog.position.set(pos.x, 0, pos.z);
            dog.rotation.y = Math.random() * Math.PI * 2;
            GameScene.scene.add(dog);
        });
    },
    
    createCow() {
        const cow = new THREE.Group();
        const bodyColor = 0xF5F5F5;
        const spotColor = 0x5D4037;
        
        // Body
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(2, 1.2, 1),
            new THREE.MeshLambertMaterial({ color: bodyColor })
        );
        body.position.y = 1;
        cow.add(body);
        
        // Spots
        for (let i = 0; i < 3; i++) {
            const spot = new THREE.Mesh(
                new THREE.CircleGeometry(0.2, 8),
                new THREE.MeshLambertMaterial({ color: spotColor })
            );
            spot.position.set(
                -0.5 + Math.random(),
                0.8 + Math.random() * 0.6,
                0.51
            );
            cow.add(spot);
        }
        
        // Head
        const head = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.6, 0.5),
            new THREE.MeshLambertMaterial({ color: bodyColor })
        );
        head.position.set(1.2, 1.2, 0);
        cow.add(head);
        
        // Horns
        [-0.15, 0.15].forEach(z => {
            const horn = new THREE.Mesh(
                new THREE.ConeGeometry(0.05, 0.3, 6),
                new THREE.MeshLambertMaterial({ color: 0xD7CCC8 })
            );
            horn.position.set(1.3, 1.6, z);
            horn.rotation.z = z > 0 ? -0.3 : 0.3;
            cow.add(horn);
        });
        
        // Legs
        [[-0.6, 0.3], [-0.6, -0.3], [0.6, 0.3], [0.6, -0.3]].forEach(([x, z]) => {
            const leg = new THREE.Mesh(
                new THREE.BoxGeometry(0.2, 0.8, 0.2),
                new THREE.MeshLambertMaterial({ color: bodyColor })
            );
            leg.position.set(x, 0.4, z);
            cow.add(leg);
        });
        
        // Tail
        const tail = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.02, 0.8, 6),
            new THREE.MeshLambertMaterial({ color: spotColor })
        );
        tail.position.set(-1.1, 1, 0);
        tail.rotation.z = 0.5;
        cow.add(tail);
        
        return cow;
    },
    
    createGoat() {
        const goat = new THREE.Group();
        const bodyColor = 0xD7CCC8;
        
        // Body
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(1, 0.6, 0.5),
            new THREE.MeshLambertMaterial({ color: bodyColor })
        );
        body.position.y = 0.6;
        goat.add(body);
        
        // Head
        const head = new THREE.Mesh(
            new THREE.BoxGeometry(0.3, 0.35, 0.3),
            new THREE.MeshLambertMaterial({ color: bodyColor })
        );
        head.position.set(0.6, 0.8, 0);
        goat.add(head);
        
        // Horns
        [-0.1, 0.1].forEach(z => {
            const horn = new THREE.Mesh(
                new THREE.ConeGeometry(0.03, 0.2, 6),
                new THREE.MeshLambertMaterial({ color: 0x5D4037 })
            );
            horn.position.set(0.65, 1.05, z);
            horn.rotation.z = z > 0 ? -0.4 : 0.4;
            goat.add(horn);
        });
        
        // Legs
        [[-0.3, 0.15], [-0.3, -0.15], [0.3, 0.15], [0.3, -0.15]].forEach(([x, z]) => {
            const leg = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, 0.5, 0.1),
                new THREE.MeshLambertMaterial({ color: bodyColor })
            );
            leg.position.set(x, 0.25, z);
            goat.add(leg);
        });
        
        return goat;
    },
    
    createDog() {
        const dog = new THREE.Group();
        const bodyColor = 0x8D6E63;
        
        // Body
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.4, 0.35),
            new THREE.MeshLambertMaterial({ color: bodyColor })
        );
        body.position.y = 0.4;
        dog.add(body);
        
        // Head
        const head = new THREE.Mesh(
            new THREE.BoxGeometry(0.3, 0.3, 0.25),
            new THREE.MeshLambertMaterial({ color: bodyColor })
        );
        head.position.set(0.5, 0.5, 0);
        dog.add(head);
        
        // Ears
        [-0.12, 0.12].forEach(z => {
            const ear = new THREE.Mesh(
                new THREE.BoxGeometry(0.08, 0.15, 0.05),
                new THREE.MeshLambertMaterial({ color: 0x5D4037 })
            );
            ear.position.set(0.5, 0.7, z);
            dog.add(ear);
        });
        
        // Legs
        [[-0.25, 0.12], [-0.25, -0.12], [0.25, 0.12], [0.25, -0.12]].forEach(([x, z]) => {
            const leg = new THREE.Mesh(
                new THREE.BoxGeometry(0.08, 0.35, 0.08),
                new THREE.MeshLambertMaterial({ color: bodyColor })
            );
            leg.position.set(x, 0.175, z);
            dog.add(leg);
        });
        
        // Tail
        const tail = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.02, 0.3, 6),
            new THREE.MeshLambertMaterial({ color: bodyColor })
        );
        tail.position.set(-0.45, 0.5, 0);
        tail.rotation.z = -0.8;
        dog.add(tail);
        
        return dog;
    },
    
    // Farm plots with crops - far edges of village
    createFarmPlots() {
        const plotPositions = [
            { x: 85, z: 35, crops: 'wheat' },
            { x: -85, z: 45, crops: 'vegetables' }
        ];
        
        plotPositions.forEach(config => {
            const plot = this.createFarmPlot(config.crops);
            plot.position.set(config.x, 0, config.z);
            GameScene.scene.add(plot);
        });
    },
    
    createFarmPlot(cropType) {
        const plot = new THREE.Group();
        
        // Brown soil base
        const dirtMat = typeof Textures !== 'undefined'
            ? Textures.createDirtMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x5D4037 });
        
        const soil = new THREE.Mesh(
            new THREE.BoxGeometry(12, 0.2, 8),
            dirtMat
        );
        soil.position.y = 0.1;
        plot.add(soil);
        
        // Crop rows
        const cropColor = cropType === 'wheat' ? 0xFFE082 : 0x4CAF50;
        
        for (let row = 0; row < 5; row++) {
            for (let col = 0; col < 8; col++) {
                const crop = new THREE.Mesh(
                    cropType === 'wheat'
                        ? new THREE.CylinderGeometry(0.02, 0.02, 0.5 + Math.random() * 0.2, 4)
                        : new THREE.SphereGeometry(0.15 + Math.random() * 0.1, 6, 6),
                    new THREE.MeshLambertMaterial({ color: cropColor })
                );
                crop.position.set(
                    -5 + col * 1.4 + Math.random() * 0.3,
                    cropType === 'wheat' ? 0.45 : 0.35,
                    -3 + row * 1.5 + Math.random() * 0.2
                );
                if (cropType === 'wheat') crop.rotation.x = Math.random() * 0.1;
                plot.add(crop);
            }
        }
        
        // Wooden fence around
        const fenceMat = typeof Textures !== 'undefined'
            ? Textures.createWoodMaterial()
            : new THREE.MeshLambertMaterial({ color: 0x8D6E63 });
        
        // Fence posts
        const postPositions = [
            [-6.5, 4.5], [-6.5, 0], [-6.5, -4.5],
            [6.5, 4.5], [6.5, 0], [6.5, -4.5]
        ];
        
        postPositions.forEach(([x, z]) => {
            const post = new THREE.Mesh(
                new THREE.BoxGeometry(0.15, 1, 0.15),
                fenceMat
            );
            post.position.set(x, 0.5, z);
            plot.add(post);
        });
        
        return plot;
    },
    
    // Small ponds - near park and residential
    createPonds() {
        const pondPositions = [
            { x: -75, z: 60, size: 5 },   // Near park area
            { x: 80, z: 45, size: 4 }     // Near residential
        ];
        
        pondPositions.forEach(config => {
            const pond = this.createPond(config.size);
            pond.position.set(config.x, 0, config.z);
            GameScene.scene.add(pond);
        });
    },
    
    createPond(size) {
        const pond = new THREE.Group();
        
        // Water
        const water = new THREE.Mesh(
            new THREE.CircleGeometry(size, 24),
            new THREE.MeshLambertMaterial({ 
                color: 0x4FC3F7, 
                transparent: true, 
                opacity: 0.8 
            })
        );
        water.rotation.x = -Math.PI / 2;
        water.position.y = 0.05;
        pond.add(water);
        
        // Stone edge
        const stoneMat = typeof Textures !== 'undefined'
            ? Textures.createStoneMaterial('grey')
            : new THREE.MeshLambertMaterial({ color: 0x9E9E9E });
        
        const edge = new THREE.Mesh(
            new THREE.TorusGeometry(size + 0.3, 0.25, 8, 24),
            stoneMat
        );
        edge.rotation.x = Math.PI / 2;
        edge.position.y = 0.1;
        pond.add(edge);
        
        // Lily pads
        for (let i = 0; i < 4; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.random() * (size - 1);
            
            const lily = new THREE.Mesh(
                new THREE.CircleGeometry(0.3, 8),
                new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
            );
            lily.rotation.x = -Math.PI / 2;
            lily.position.set(
                Math.cos(angle) * dist,
                0.08,
                Math.sin(angle) * dist
            );
            pond.add(lily);
        }
        
        // Reeds
        for (let i = 0; i < 6; i++) {
            const angle = Math.random() * Math.PI * 2;
            const reed = new THREE.Mesh(
                new THREE.CylinderGeometry(0.02, 0.03, 1 + Math.random() * 0.5, 6),
                new THREE.MeshLambertMaterial({ color: 0x6D4C41 })
            );
            reed.position.set(
                Math.cos(angle) * (size + 0.5),
                0.5,
                Math.sin(angle) * (size + 0.5)
            );
            pond.add(reed);
        }
        
        return pond;
    },
    
    // Village furniture (benches, pots, etc.)
    createVillageFurniture() {
        // Extra benches - along roads and near buildings
        const benchPositions = [
            { x: 12, z: 8, rotation: 0 },
            { x: -12, z: 8, rotation: Math.PI },
            { x: 55, z: 25, rotation: Math.PI / 2 },
            { x: 30, z: -25, rotation: 0 }  // Near school
        ];
        
        benchPositions.forEach(config => {
            const bench = this.createBench();
            bench.position.set(config.x, 0, config.z);
            bench.rotation.y = config.rotation;
            GameScene.scene.add(bench);
        });
        
        // Decorative pots - near buildings
        const potPositions = [
            { x: 35, z: -25 },   // Near school
            { x: -35, z: -25 },  // Near post office
            { x: 60, z: -40 },   // Near hospital
            { x: -50, z: -40 },  // Near temple
            { x: 5, z: -25 },    // Near market
            { x: -5, z: -25 }    // Near market
        ];
        
        potPositions.forEach(pos => {
            const pot = this.createDecorativePot();
            pot.position.set(pos.x, 0, pos.z);
            GameScene.scene.add(pot);
        });
        
        // Hay bales - near farms
        const hayPositions = [
            { x: 80, z: 40 },
            { x: -80, z: 50 }
        ];
        
        hayPositions.forEach(pos => {
            const hay = this.createHayBale();
            hay.position.set(pos.x, 0, pos.z);
            hay.rotation.y = Math.random() * Math.PI;
            GameScene.scene.add(hay);
        });
    },
    
    createDecorativePot() {
        const pot = new THREE.Group();
        
        // Terracotta pot
        const potMesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.3, 0.2, 0.5, 10),
            new THREE.MeshLambertMaterial({ color: 0xBF360C })
        );
        potMesh.position.y = 0.25;
        pot.add(potMesh);
        
        // Rim
        const rim = new THREE.Mesh(
            new THREE.TorusGeometry(0.32, 0.05, 6, 12),
            new THREE.MeshLambertMaterial({ color: 0xA1887F })
        );
        rim.position.y = 0.5;
        rim.rotation.x = Math.PI / 2;
        pot.add(rim);
        
        // Plant in pot
        const plant = new THREE.Mesh(
            new THREE.SphereGeometry(0.25, 8, 8),
            new THREE.MeshLambertMaterial({ color: 0x4CAF50 })
        );
        plant.position.y = 0.65;
        pot.add(plant);
        
        // Flowers
        const flowerColors = [0xE91E63, 0xFFEB3B, 0xFF9800];
        for (let i = 0; i < 3; i++) {
            const flower = new THREE.Mesh(
                new THREE.SphereGeometry(0.08, 6, 6),
                new THREE.MeshLambertMaterial({ color: flowerColors[i] })
            );
            const angle = (i / 3) * Math.PI * 2;
            flower.position.set(
                Math.cos(angle) * 0.15,
                0.85,
                Math.sin(angle) * 0.15
            );
            pot.add(flower);
        }
        
        return pot;
    },
    
    createHayBale() {
        const hay = new THREE.Group();
        
        // Cylindrical hay bale
        const bale = new THREE.Mesh(
            new THREE.CylinderGeometry(0.8, 0.8, 1.2, 12),
            new THREE.MeshLambertMaterial({ color: 0xFFE082 })
        );
        bale.rotation.z = Math.PI / 2;
        bale.position.y = 0.8;
        hay.add(bale);
        
        // Straw texture lines
        for (let i = 0; i < 8; i++) {
            const straw = new THREE.Mesh(
                new THREE.BoxGeometry(1.22, 0.02, 0.02),
                new THREE.MeshLambertMaterial({ color: 0xD4A017 })
            );
            const angle = (i / 8) * Math.PI * 2;
            straw.position.set(
                0,
                0.8 + Math.cos(angle) * 0.75,
                Math.sin(angle) * 0.75
            );
            hay.add(straw);
        }
        
        return hay;
    }
};
