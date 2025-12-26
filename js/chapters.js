// ==================== CHAPTER DATA ====================
// All content from the textbook organized by chapter

const ChapterData = {
    // Chapter metadata
    chapters: {
        1: {
            id: 1,
            title: 'What is a Community',
            icon: '🏘️',
            color: '#00BCD4'
        },
        2: {
            id: 2,
            title: 'Community Helpers',
            icon: '👷',
            color: '#FF9800'
        },
        3: {
            id: 3,
            title: 'Celebrations',
            icon: '🎉',
            color: '#E91E63'
        },
        4: {
            id: 4,
            title: 'Van Mahotsav',
            icon: '🌳',
            color: '#4CAF50'
        },
        5: {
            id: 5,
            title: 'Cleanliness',
            icon: '🧹',
            color: '#2196F3'
        },
        6: {
            id: 6,
            title: 'Respect Others',
            icon: '🤝',
            color: '#9C27B0'
        }
    },
    
    // Community Helpers data - POSITIONED AT THEIR WORK LOCATIONS
    helpers: {
        // Each helper is at their logical work location with work props
        
        teacher: {
            id: 'teacher',
            emoji: '👩‍🏫',
            name: 'Teacher',
            description: 'A teacher helps children learn new things at school and grow smarter every day!',
            tools: ['📚 Books', '🖍️ Chalk', '🌍 Globe'],
            location: { x: 48, z: -18 },  // In front of school, open area
            workAnimation: 'teaching',
            workProps: ['blackboard', 'desk', 'books']
        },
        doctor: {
            id: 'doctor',
            emoji: '👨‍⚕️',
            name: 'Doctor',
            description: 'A doctor takes care of sick people. He helps them feel better by giving medicine and advice.',
            tools: ['🩺 Stethoscope', '💊 Medicine'],
            location: { x: 68, z: -35 },  // In front of hospital, open area
            workAnimation: 'examining',
            workProps: ['stethoscope', 'medicalChart', 'medicineCabinet']
        },
        postman: {
            id: 'postman',
            emoji: '📮',
            name: 'Postman',
            description: 'A postman delivers letters, parcels, and important messages to people\'s homes.',
            tools: ['✉️ Letters', '📦 Parcels', '🚲 Bicycle'],
            location: { x: -38, z: -18 },  // In front of post office, open area
            workAnimation: 'delivering',
            workProps: ['mailBag', 'letters', 'bicycle']
        },
        milkman: {
            id: 'milkman',
            emoji: '🥛',
            name: 'Milkman',
            description: 'A milkman delivers fresh milk to people\'s homes every day to provide healthy food.',
            tools: ['🍼 Milk Bottles', '🚲 Cycle'],
            location: { x: 32, z: 18 },  // Near dairy booth
            workAnimation: 'carrying',
            workProps: ['milkCrate', 'bottles', 'cycle']
        },
        sweeper: {
            id: 'sweeper',
            emoji: '🧹',
            name: 'Sweeper',
            description: 'A sweeper cleans streets and parks. He uses a broom to keep the community clean and tidy.',
            tools: ['🧹 Broom', '🗑️ Dustpan'],
            location: { x: -8, z: 5 },  // On main street near center
            workAnimation: 'sweeping',
            workProps: ['broom', 'dustpan', 'trashPile']
        },
        gardener: {
            id: 'gardener',
            emoji: '👨‍🌾',
            name: 'Gardener',
            description: 'A gardener takes care of plants and flowers. She waters them and helps keep parks and gardens beautiful!',
            tools: ['🚿 Watering Can', '🪴 Plants'],
            location: { x: -48, z: 38 },  // In the park near flowers
            workAnimation: 'watering',
            workProps: ['wateringCan', 'flowerBed', 'plantPots']
        },
        electrician: {
            id: 'electrician',
            emoji: '⚡',
            name: 'Electrician',
            description: 'An electrician fixes lights and electrical wires. He uses tools like pliers to make sure everything works safely.',
            tools: ['🔧 Pliers', '🪛 Screwdriver'],
            location: { x: -25, z: 8 },  // Near a light pole
            workAnimation: 'fixing',
            workProps: ['ladder', 'toolbox', 'lightPole']
        },
        carpenter: {
            id: 'carpenter',
            emoji: '🪚',
            name: 'Carpenter',
            description: 'A carpenter works with wood. He makes and fixes doors, windows, and furniture using a saw and other tools.',
            tools: ['🪚 Saw', '🔨 Hammer'],
            location: { x: -15, z: -8 },  // Open area on main road, clearly visible
            workAnimation: 'sawing',
            workProps: ['workbench', 'woodPlanks', 'sawhorses']
        },
        mason: {
            id: 'mason',
            emoji: '🧱',
            name: 'Mason',
            description: 'A mason builds and repairs walls. He uses bricks and cement and works with a tool called a trowel to make strong walls.',
            tools: ['🧱 Bricks', '🔪 Trowel'],
            location: { x: 75, z: 35 },  // Near houses (construction)
            workAnimation: 'building',
            workProps: ['brickPile', 'cementMixer', 'partialWall']
        },
        shopkeeper: {
            id: 'shopkeeper',
            emoji: '🏪',
            name: 'Shopkeeper',
            description: 'A shopkeeper sells food, clothes, and daily essentials to people in the community.',
            tools: ['🧮 Calculator', '⚖️ Scale'],
            location: { x: 5, z: -18 },  // In front of market, open area
            workAnimation: 'serving',
            workProps: ['counter', 'scale', 'goods']
        },
        garbageCollector: {
            id: 'garbageCollector',
            emoji: '🚛',
            name: 'Garbage Collector',
            description: 'A garbage collector picks up waste from homes and community and disposes of it far away in dumping sites.',
            tools: ['🧤 Gloves', '🚛 Truck'],
            location: { x: -70, z: 15 },  // Near garbage truck on road
            workAnimation: 'collecting',
            workProps: ['garbageTruck', 'trashBins', 'gloves']
        },
        deliveryPerson: {
            id: 'deliveryPerson',
            emoji: '📦',
            name: 'Delivery Person',
            description: 'A home delivery person brings packages, food, and other items right to people\'s doors quickly and safely.',
            tools: ['📦 Packages', '🛵 Bike'],
            location: { x: 55, z: 28 },  // Near houses (delivering)
            workAnimation: 'delivering',
            workProps: ['deliveryBike', 'packages', 'clipboard']
        }
    },
    
    // Quiz questions
    quizQuestions: [
        {
            question: 'A community is a group of people living together in one ________.',
            options: ['forest', 'place', 'tree', 'river'],
            correct: 1,
            answer: 'place'
        },
        {
            question: 'Van Mahotsav is celebrated from 1st July to 7th July during the rainy season.',
            options: ['True', 'False'],
            correct: 0,
            answer: 'True'
        },
        {
            question: 'What should you do with waste?',
            options: ['Throw on ground', 'Put in dustbin', 'Leave anywhere', 'Burn it'],
            correct: 1,
            answer: 'Put in dustbin'
        },
        {
            question: 'Respecting others helps create a happy and peaceful community.',
            options: ['True', 'False'],
            correct: 0,
            answer: 'True'
        },
        {
            question: 'Who repairs walls in the community?',
            options: ['Carpenter', 'Mason', 'Postman', 'Sweeper'],
            correct: 1,
            answer: 'Mason'
        }
    ],
    
    // Trash items for cleaning game
    trashItems: [
        { emoji: '🍂', type: 'organic', name: 'Leaves' },
        { emoji: '🍌', type: 'organic', name: 'Banana peel' },
        { emoji: '🥤', type: 'dry', name: 'Plastic cup' },
        { emoji: '📰', type: 'dry', name: 'Newspaper' },
        { emoji: '🍎', type: 'organic', name: 'Apple core' },
        { emoji: '🛍️', type: 'dry', name: 'Plastic bag' }
    ],
    
    // Tree types for planting
    treeTypes: ['🌳', '🌲', '🌴', '🌿'],
    
    // Festival data
    festivals: [
        { emoji: '🪔', name: 'Diwali' },
        { emoji: '🎨', name: 'Holi' },
        { emoji: '🌙', name: 'Eid' },
        { emoji: '🌳', name: 'Van Mahotsav' }
    ],
    
    // Building types for the village
    buildingTypes: {
        school: {
            name: 'Village School',
            emoji: '🏫',
            color: 0xFFEB3B,
            description: 'This is where children come to learn! Teachers help students grow smarter every day.',
            position: { x: 30, y: 0, z: 0 }
        },
        hospital: {
            name: 'Hospital',
            emoji: '🏥',
            color: 0xFFFFFF,
            description: 'The hospital helps sick people get better. Doctors and nurses work here.',
            position: { x: 45, y: 0, z: -25 }
        },
        market: {
            name: 'Village Market',
            emoji: '🏪',
            color: 0xFF9800,
            description: 'Shopkeepers sell food, clothes, and daily essentials here.',
            position: { x: 0, y: 0, z: -35 }
        },
        park: {
            name: 'Community Park',
            emoji: '🌳',
            color: 0x4CAF50,
            description: 'The lovely park has a tall peepal tree where people sit to rest and chat.',
            position: { x: -30, y: 0, z: 0 }
        },
        temple: {
            name: 'Temple',
            emoji: '🛕',
            color: 0xFFD700,
            description: 'A place of worship where people come to pray and celebrate festivals.',
            position: { x: -45, y: 0, z: -25 }
        },
        house1: {
            name: "Riya's House",
            emoji: '🏠',
            color: 0xE57373,
            description: "This is where Riya lives with her family!",
            position: { x: -18, y: 0, z: -15 }
        },
        house2: {
            name: "Neighbor's House",
            emoji: '🏡',
            color: 0x81C784,
            description: 'Neighbors live close to each other and help when needed.',
            position: { x: -25, y: 0, z: -20 }
        },
        house3: {
            name: 'Village House',
            emoji: '🏠',
            color: 0x64B5F6,
            description: 'Families in a community take care of their homes and help their neighbors.',
            position: { x: 18, y: 0, z: 20 }
        },
        community_center: {
            name: 'Community Center',
            emoji: '🏛️',
            color: 0xBA68C8,
            description: 'People gather here for meetings, celebrations, and special events.',
            position: { x: 0, y: 0, z: 40 }
        }
    }
};

// Log chapters data loaded
console.log('📚 Chapter Data Loaded');
