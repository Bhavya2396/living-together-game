// ==================== IMMERSIVE STORY MODE ====================
// Camera goes INSIDE buildings and shows synced activity animations

const StoryMode = {
    // Story state
    currentScene: 0,
    isPlaying: false,
    isPaused: false,
    autoAdvance: true,
    
    // Prevent rapid clicking issues
    isTransitioning: false,
    transitionLock: false,
    sceneTimeout: null,
    
    // Camera animation
    cameraAnimating: false,
    cameraAnimationId: null,
    
    // Visual effects
    activeHighlights: [],
    activeSpotlights: [],
    
    // Active interior/activity scene
    activeInterior: null,
    activeActivityScene: null,
    animationFrameId: null,
    
    // Scene timeline
    scenes: [],
    
    // Initialize story mode
    init() {
        this.buildSceneTimeline();
        
        // Initialize interiors after a small delay to ensure scene is ready
        setTimeout(() => {
            if (typeof Interiors !== 'undefined') {
                Interiors.init();
                this.startAnimationLoop();
            }
        }, 100);
        
        console.log('📖 Story Mode Initialized with', this.scenes.length, 'scenes');
    },
    
    // Start animation loop for synced animations
    startAnimationLoop() {
        const animate = () => {
            this.animationFrameId = requestAnimationFrame(animate);
            
            const time = Date.now() * 0.001;
            
            // Update interior/activity animations
            if (typeof Interiors !== 'undefined') {
                Interiors.update(time);
            }
        };
        animate();
    },
    
    // Build the complete story timeline
    buildSceneTimeline() {
        this.scenes = [
            // ==================== INTRODUCTION ====================
            {
                id: 'intro-1',
                chapter: 1,
                narration: "Hello friends! I am Riya. I live in a very beautiful town.",
                emotion: 'happy',
                camera: { position: { x: -18, y: 3, z: -5 }, lookAt: { x: -25, y: 1.5, z: -10 } },
                focusCharacter: 'riya',
                duration: 4500
            },
            {
                id: 'intro-2',
                chapter: 1,
                narration: "Near my house, there is a lovely park where I spend time with my friends.",
                emotion: 'happy',
                camera: { position: { x: -35, y: 10, z: 65 }, lookAt: { x: -50, y: 2, z: 45 } },
                highlight: 'park',
                duration: 5000
            },
            {
                id: 'intro-cricket',
                chapter: 1,
                narration: "After school, we go there to play cricket and other games together!",
                emotion: 'excited',
                showActivity: 'cricket',
                activityCamera: 'view1',
                duration: 6000
            },
            {
                id: 'intro-3',
                chapter: 1,
                narration: "There is a tall peepal tree in the park, and many people sit there to rest and chat.",
                showActivity: 'parkGathering',
                activityCamera: 'view1',
                duration: 5500
            },
            
            // ==================== WHAT IS A COMMUNITY ====================
            {
                id: 'community-1',
                chapter: 1,
                narration: "A community is a group of people living together in one place. They share places like schools, markets, playgrounds, and roads.",
                emotion: 'informative',
                camera: { position: { x: 0, y: 45, z: 70 }, lookAt: { x: 0, y: 0, z: 0 } },
                showLabel: '🏘️ WHAT IS A COMMUNITY?',
                duration: 7000
            },
            {
                id: 'community-2',
                chapter: 1,
                narration: "People in a community help each other and use these places to play, meet, and work together.",
                camera: { position: { x: 0, y: 30, z: 55 }, lookAt: { x: 0, y: 2, z: 0 } },
                highlightMultiple: ['school', 'market', 'park', 'houses'],
                duration: 5500
            },
            {
                id: 'community-school-outside',
                chapter: 1,
                narration: "This is our village school, where children come to learn new things every day.",
                emotion: 'excited',
                camera: { position: { x: 55, y: 10, z: -15 }, lookAt: { x: 40, y: 5, z: -30 } },
                highlight: 'school',
                duration: 4500
            },
            {
                id: 'community-school-inside',
                chapter: 1,
                narration: "Let's go inside! You can see classrooms with desks, blackboards, books, and a globe for learning geography.",
                emotion: 'excited',
                enterInterior: 'school',
                duration: 6000
            },
            {
                id: 'community-market-outside',
                chapter: 1,
                narration: "This is the market where shopkeepers sell food, clothes, and daily essentials.",
                camera: { position: { x: 15, y: 8, z: -15 }, lookAt: { x: 0, y: 4, z: -30 } },
                highlight: 'market',
                duration: 4500
            },
            {
                id: 'community-market-inside',
                chapter: 1,
                narration: "Come inside the market! You can see stalls with fresh fruits, vegetables, colorful clothes, and groceries.",
                enterInterior: 'market',
                duration: 6000
            },
            {
                id: 'community-hospital-outside',
                chapter: 1,
                narration: "This is the hospital where doctors help sick people get better.",
                camera: { position: { x: 80, y: 10, z: -30 }, lookAt: { x: 65, y: 5, z: -45 } },
                highlight: 'hospital',
                duration: 4500
            },
            {
                id: 'community-hospital-inside',
                chapter: 1,
                narration: "Inside the hospital, there are beds for patients, medicine cabinets, and caring doctors wearing white coats.",
                enterInterior: 'hospital',
                duration: 6000
            },
            {
                id: 'community-houses',
                chapter: 1,
                narration: "These are the houses where families live. Neighbors help each other and share happy moments together.",
                camera: { position: { x: 70, y: 15, z: 80 }, lookAt: { x: 55, y: 3, z: 45 } },
                highlight: 'houses',
                exitInterior: true,
                duration: 5500
            },
            
            // ==================== COMMUNITY HELPERS ====================
            {
                id: 'helpers-intro',
                chapter: 2,
                narration: "In a community, many people work together to keep everything running smoothly. They help us in many ways. Let us learn about these community helpers.",
                emotion: 'informative',
                camera: { position: { x: 0, y: 35, z: 60 }, lookAt: { x: 0, y: 2, z: 0 } },
                showLabel: '👷 COMMUNITY HELPERS',
                duration: 7500
            },
            {
                id: 'helper-teacher',
                chapter: 2,
                narration: "A teacher helps children learn new things at school and grow smarter every day!",
                emotion: 'happy',
                focusHelper: 'teacher',
                helperCloseUp: true,
                showHelperCard: true,
                exitInterior: true,
                duration: 5500
            },
            {
                id: 'helper-doctor',
                chapter: 2,
                narration: "A doctor takes care of sick people. He helps them feel better by giving medicine and advice.",
                focusHelper: 'doctor',
                helperCloseUp: true,
                showHelperCard: true,
                duration: 5500
            },
            {
                id: 'helper-postman',
                chapter: 2,
                narration: "A postman delivers letters, parcels, and important messages to people's homes.",
                focusHelper: 'postman',
                helperCloseUp: true,
                showHelperCard: true,
                duration: 5500
            },
            {
                id: 'helper-milkman',
                chapter: 2,
                narration: "A milkman delivers fresh milk to people's homes every day to provide healthy food.",
                focusHelper: 'milkman',
                helperCloseUp: true,
                showHelperCard: true,
                duration: 5500
            },
            {
                id: 'helper-sweeper',
                chapter: 2,
                narration: "A sweeper cleans streets and parks. He uses a broom to keep the community clean and tidy.",
                focusHelper: 'sweeper',
                helperCloseUp: true,
                showHelperCard: true,
                duration: 5500
            },
            {
                id: 'helper-gardener',
                chapter: 2,
                narration: "A gardener takes care of plants and flowers. She waters them and helps keep parks and gardens beautiful!",
                focusHelper: 'gardener',
                helperCloseUp: true,
                showHelperCard: true,
                duration: 5500
            },
            {
                id: 'helper-electrician',
                chapter: 2,
                narration: "An electrician fixes lights and electrical wires. He uses tools like pliers to make sure everything works safely.",
                focusHelper: 'electrician',
                helperCloseUp: true,
                showHelperCard: true,
                duration: 5500
            },
            {
                id: 'helper-carpenter',
                chapter: 2,
                narration: "A carpenter works with wood. He makes and fixes doors, windows, and furniture using a saw and other tools.",
                focusHelper: 'carpenter',
                helperCloseUp: true,
                showHelperCard: true,
                duration: 5500
            },
            {
                id: 'helper-mason',
                chapter: 2,
                narration: "A mason builds and repairs walls. He uses bricks and cement and works with a tool called a trowel.",
                focusHelper: 'mason',
                helperCloseUp: true,
                showHelperCard: true,
                duration: 5000
            },
            {
                id: 'helper-shopkeeper',
                chapter: 2,
                narration: "A shopkeeper sells food, clothes, and daily essentials to people in the community.",
                focusHelper: 'shopkeeper',
                helperCloseUp: true,
                showHelperCard: true,
                duration: 6500
            },
            {
                id: 'helper-garbage',
                chapter: 2,
                narration: "A garbage collector picks up waste from homes and disposes of it at dumping sites.",
                focusHelper: 'garbageCollector',
                helperCloseUp: true,
                showHelperCard: true,
                duration: 5000
            },
            {
                id: 'helper-delivery',
                chapter: 2,
                narration: "A home delivery person brings packages and food right to people's doors quickly and safely.",
                focusHelper: 'deliveryPerson',
                helperCloseUp: true,
                showHelperCard: true,
                duration: 5000
            },
            
            // ==================== DID YOU KNOW ====================
            {
                id: 'didyouknow-uruka',
                chapter: 2,
                narration: "Did you know? Uruka is a joyful festival in Assam celebrated on January 14th!",
                emotion: 'excited',
                showActivity: 'uruka',
                activityCamera: 'view1',
                showLabel: '💡 DID YOU KNOW?',
                duration: 5500
            },
            {
                id: 'didyouknow-uruka-2',
                chapter: 2,
                narration: "People come together to build a hut called Bhela Ghar using bamboo and hay. Look at the traditional hut!",
                emotion: 'excited',
                showActivity: 'uruka',
                activityCamera: 'view1',
                showInfoCard: {
                    title: 'Bhela Ghar Hut 🎋',
                    content: 'Built with bamboo and hay'
                },
                duration: 6000
            },
            {
                id: 'didyouknow-uruka-3',
                chapter: 2,
                narration: "The celebration ends with a big feast where everyone cooks, eats, and dances together around the bonfire!",
                emotion: 'happy',
                showActivity: 'uruka',
                activityCamera: 'view1',
                showInfoCard: {
                    title: 'Uruka Festival 🔥',
                    content: 'Magh Bihu • January 14th • Assam\nBonfire • Feast • Dance'
                },
                duration: 7000
            },
            
            // ==================== CELEBRATIONS ====================
            {
                id: 'celebrations-intro',
                chapter: 3,
                narration: "During celebrations, everyone in the community works together. People team up to plan and enjoy festivals.",
                emotion: 'happy',
                showActivity: 'festival',
                activityCamera: 'view1',
                showLabel: '🎉 CELEBRATIONS',
                duration: 6500
            },
            {
                id: 'celebrations-festivals',
                chapter: 3,
                narration: "People celebrate festivals like Holi, Eid, Diwali, and Van Mahotsav together. Working together makes the community happy and strong!",
                showActivity: 'festival',
                activityCamera: 'view1',
                showFestivalIcons: true,
                celebrationEffect: true,
                duration: 6500
            },
            {
                id: 'learning-together',
                chapter: 3,
                narration: "When celebrating together, we learn teamwork, sharing, respect for traditions, care for nature, and build friendships.",
                emotion: 'informative',
                camera: { position: { x: 0, y: 8, z: 52 }, lookAt: { x: 0, y: 2, z: 40 } },
                showLearningCards: ['🤝 Teamwork', '💝 Sharing', '🙏 Respect', '🌍 Nature', '👫 Friendship'],
                hideActivity: true,
                duration: 8000
            },
            
            // ==================== VAN MAHOTSAV ====================
            {
                id: 'vanmahotsav-intro',
                chapter: 4,
                narration: "Van Mahotsav is a tree planting festival celebrated every year in India from July 1st to 7th, during the rainy season.",
                emotion: 'informative',
                camera: { position: { x: -35, y: 12, z: 65 }, lookAt: { x: -50, y: 4, z: 45 } },
                showLabel: '🌳 VAN MAHOTSAV',
                highlight: 'park',
                duration: 6500
            },
            {
                id: 'vanmahotsav-trees',
                chapter: 4,
                narration: "Trees give us clean air, shade, and homes for birds. Planting trees keeps the earth green and healthy.",
                emotion: 'happy',
                camera: { position: { x: -40, y: 8, z: 60 }, lookAt: { x: -50, y: 5, z: 45 } },
                showBenefitCards: ['🌬️ Clean Air', '☀️ Shade', '🐦 Bird Homes', '🌍 Green Earth'],
                duration: 7500
            },
            {
                id: 'vanmahotsav-prep',
                chapter: 4,
                narration: "People clean the park, paint walls, and fix benches to prepare for planting new trees.",
                camera: { position: { x: -55, y: 8, z: 60 }, lookAt: { x: -50, y: 2, z: 45 } },
                showPreparationSteps: ['🧹 Clean Paths', '🎨 Paint Walls', '🪑 Fix Benches'],
                duration: 6500
            },
            {
                id: 'vanmahotsav-plant-intro',
                chapter: 4,
                narration: "Now it's time to plant trees! Look at the saplings ready to be planted.",
                showActivity: 'treePlanting',
                activityCamera: 'view1',
                duration: 4500
            },
            {
                id: 'vanmahotsav-plant',
                chapter: 4,
                narration: "People bring new plants from nurseries and carefully plant them in the soil. See the young saplings!",
                showActivity: 'treePlanting',
                activityCamera: 'view1',
                showInfoCard: {
                    title: 'Planting Saplings 🌱',
                    content: 'Young plants from nurseries'
                },
                duration: 5500
            },
            {
                id: 'vanmahotsav-water',
                chapter: 4,
                narration: "They water the plants with care to help them grow healthy and strong!",
                showActivity: 'treePlanting',
                activityCamera: 'view1',
                interactive: 'plant-tree',
                showInfoCard: {
                    title: 'Watering Plants 💧',
                    content: 'Water helps plants grow strong!'
                },
                duration: 5500
            },
            {
                id: 'vanmahotsav-food',
                chapter: 4,
                narration: "After planting trees, everyone shares a meal together. Look at the food being served!",
                emotion: 'happy',
                showActivity: 'pattal',
                activityCamera: 'view1',
                duration: 5500
            },
            {
                id: 'vanmahotsav-pattal',
                chapter: 4,
                narration: "Food is served in leaf plates called pattal. See how everyone sits together to eat!",
                emotion: 'happy',
                showActivity: 'pattal',
                activityCamera: 'view1',
                showInfoCard: {
                    title: 'Pattal 🍃',
                    content: 'Traditional leaf plates for serving food'
                },
                duration: 6000
            },
            {
                id: 'vanmahotsav-compost',
                chapter: 4,
                narration: "Used pattal plates are put in a pit. After a month, they become compost that helps plants grow!",
                emotion: 'informative',
                showActivity: 'pattal',
                activityCamera: 'view1',
                showInfoCard: {
                    title: 'Eco-Friendly 🌱',
                    content: 'Leaf plates → Compost → Plant food!'
                },
                duration: 6500
            },
            
            // ==================== CLEANLINESS ====================
            {
                id: 'cleanliness-intro',
                chapter: 5,
                narration: "All public places like schools, markets, and hospitals need to be kept clean. Here's how kids can help!",
                emotion: 'informative',
                camera: { position: { x: 20, y: 30, z: 30 }, lookAt: { x: 0, y: 2, z: -25 } },
                showLabel: '🧹 CLEANLINESS',
                highlightMultiple: ['school', 'market', 'hospital'],
                duration: 6000
            },
            {
                id: 'cleanliness-sweeper',
                chapter: 5,
                narration: "Look! The sweeper uses his broom to keep the streets clean. Let's help by always using dustbins!",
                focusHelper: 'sweeper',
                helperCloseUp: true,
                showTipCards: ['🗑️ Use Dustbins'],
                duration: 5500
            },
            {
                id: 'cleanliness-tips',
                chapter: 5,
                narration: "Pick up litter when you see it. Use cloth bags instead of plastic to reduce waste.",
                camera: { position: { x: -15, y: 8, z: 15 }, lookAt: { x: -20, y: 1, z: 5 } },
                showTipCards: ['🧹 Pick Up Litter', '👜 Use Cloth Bags'],
                interactive: 'clean-up',
                duration: 6000
            },
            {
                id: 'cleanliness-gardener',
                chapter: 5,
                narration: "The gardener takes care of our plants. We should water them and never break their branches.",
                focusHelper: 'gardener',
                helperCloseUp: true,
                showTipCards: ['🌱 Care for Plants', '💧 Water Them'],
                duration: 5500
            },
            {
                id: 'cleanliness-awareness',
                chapter: 5,
                narration: "Don't spit in public places. Tell your friends and family why cleanliness is important!",
                camera: { position: { x: -20, y: 8, z: 25 }, lookAt: { x: -8, y: 2, z: 5 } },
                showTipCards: ['🚫 No Spitting', '💬 Spread Awareness'],
                duration: 5500
            },
            {
                id: 'didyouknow-sikkim',
                chapter: 5,
                narration: "Did you know? In Sikkim, during harvest time, community members come together to help one another!",
                emotion: 'informative',
                showActivity: 'khetala',
                activityCamera: 'view1',
                showLabel: '💡 DID YOU KNOW?',
                duration: 5500
            },
            {
                id: 'didyouknow-khetala',
                chapter: 5,
                narration: "The expert farming helpers are called Khetala. Look how they work together to harvest the crops!",
                emotion: 'happy',
                showActivity: 'khetala',
                activityCamera: 'view1',
                showInfoCard: {
                    title: 'Khetala Farmers 🌾',
                    content: 'Expert harvest helpers in Sikkim'
                },
                duration: 6000
            },
            {
                id: 'didyouknow-khetala-2',
                chapter: 5,
                narration: "This teamwork makes harvesting easier and strengthens the bond between people in the community!",
                emotion: 'happy',
                showActivity: 'khetala',
                activityCamera: 'view1',
                showInfoCard: {
                    title: 'Community Teamwork 🤝',
                    content: 'Working together • Stronger bonds'
                },
                duration: 6000
            },
            
            // ==================== ROLE OF INDIVIDUAL ====================
            {
                id: 'individual-intro',
                chapter: 6,
                narration: "Every person plays an important part in making their community a happy and healthy place.",
                emotion: 'informative',
                camera: { position: { x: -15, y: 5, z: 0 }, lookAt: { x: -25, y: 1.5, z: -10 } },
                focusCharacter: 'riya',
                showLabel: '👤 YOUR ROLE',
                duration: 5500
            },
            {
                id: 'individual-habits',
                chapter: 6,
                narration: "Keep your surroundings clean and safe. Look how the sweeper keeps our streets tidy!",
                focusHelper: 'sweeper',
                helperCloseUp: true,
                showHabitCards: ['🧹 Keep Clean', '🏠 Safe Surroundings'],
                duration: 5500
            },
            {
                id: 'individual-helping',
                chapter: 6,
                narration: "Help neighbors when they need support. The delivery person brings things right to their doors!",
                focusHelper: 'deliveryPerson',
                helperCloseUp: true,
                showHabitCards: ['🤝 Help Others', '📋 Follow Rules'],
                duration: 5500
            },
            {
                id: 'individual-habits2',
                chapter: 6,
                narration: "Take care of parks and roads. See how the gardener makes our park beautiful!",
                focusHelper: 'gardener',
                helperCloseUp: true,
                showHabitCards: ['🌳 Care for Places', '🎉 Join Events'],
                duration: 5500
            },
            {
                id: 'individual-skills',
                chapter: 6,
                narration: "Share your skills to help others. The carpenter uses his skills to make useful things!",
                focusHelper: 'carpenter',
                helperCloseUp: true,
                showHabitCards: ['🎨 Share Skills', '🛠️ Be Helpful'],
                duration: 5500
            },
            {
                id: 'individual-habits3',
                chapter: 6,
                narration: "Be kind to everyone. Protect nature by saving water and caring for animals. Keep learning!",
                showActivity: 'parkGathering',
                activityCamera: 'view1',
                showHabitCards: ['😊 Be Kind', '🌍 Protect Nature', '📚 Keep Learning'],
                duration: 6000
            },
            
            // ==================== RESPECTING OTHERS ====================
            {
                id: 'respect-intro',
                chapter: 6,
                narration: "Respecting others means being kind and polite. It helps us live happily together.",
                emotion: 'calm',
                camera: { position: { x: -40, y: 6, z: 55 }, lookAt: { x: -50, y: 2, z: 45 } },
                showLabel: '🤝 RESPECT OTHERS',
                highlight: 'park',
                duration: 5500
            },
            {
                id: 'respect-teacher',
                chapter: 6,
                narration: "We respect our teacher who helps us learn. The teacher is kind and patient with all students.",
                focusHelper: 'teacher',
                helperCloseUp: true,
                showBenefitCards: ['📚 Learn Together', '🙏 Show Gratitude'],
                duration: 5500
            },
            {
                id: 'respect-doctor',
                chapter: 6,
                narration: "We respect the doctor who takes care of sick people. They work hard to keep us healthy!",
                focusHelper: 'doctor',
                helperCloseUp: true,
                showBenefitCards: ['🏥 Healthcare', '💊 Helping Others'],
                duration: 5500
            },
            {
                id: 'respect-benefits',
                chapter: 6,
                narration: "When we respect others, we make friends, work well as a team, and everyone feels welcome.",
                showActivity: 'parkGathering',
                activityCamera: 'view1',
                showBenefitCards: ['👫 Make Friends', '🤝 Good Teamwork', '🏠 Feel Welcome'],
                duration: 6000
            },
            {
                id: 'respect-final',
                chapter: 6,
                narration: "Respecting others creates a happy and peaceful community for everyone!",
                showActivity: 'festival',
                activityCamera: 'view1',
                celebrationEffect: true,
                duration: 5000
            },
            
            // ==================== CONCLUSION ====================
            {
                id: 'summary',
                chapter: 6,
                narration: "Remember: A community is people living together, helping each other, keeping things clean, celebrating together, and being kind and respectful!",
                emotion: 'informative',
                camera: { position: { x: 0, y: 50, z: 80 }, lookAt: { x: 0, y: 2, z: 0 } },
                showLabel: '📌 REMEMBER!',
                hideActivity: true,
                showSummaryPoints: [
                    '🏘️ Community = People together',
                    '🤝 Help each other',
                    '🧹 Keep it clean',
                    '🎉 Celebrate together',
                    '🙏 Be kind & respectful'
                ],
                duration: 12000
            },
            {
                id: 'ending',
                chapter: 6,
                narration: "Great job learning about communities! When we help each other, our community becomes a happy place for everyone!",
                emotion: 'excited',
                camera: { position: { x: -18, y: 4, z: -2 }, lookAt: { x: -25, y: 1.5, z: -10 } },
                focusCharacter: 'riya',
                showCelebration: true,
                interactive: 'quiz',
                duration: 8000
            }
        ];
    },
    
    // Start the story
    start() {
        this.currentScene = 0;
        this.isPlaying = true;
        this.isPaused = false;
        this.isTransitioning = false;
        this.transitionLock = false;
        
        UI.showStoryUI();
        this.playScene(0);
    },
    
    // Cancel any pending transitions
    cancelPendingTransitions() {
        // Clear any scheduled timeouts
        if (this.sceneTimeout) {
            clearTimeout(this.sceneTimeout);
            this.sceneTimeout = null;
        }
        
        // Cancel camera animation
        if (this.cameraAnimationId) {
            cancelAnimationFrame(this.cameraAnimationId);
            this.cameraAnimationId = null;
        }
        
        // Stop narration immediately
        Narration.stop();
        
        // Clear visuals
        this.clearSceneVisuals();
        
        this.cameraAnimating = false;
        this.isTransitioning = false;
    },
    
    // Play a specific scene with debouncing
    playScene(index) {
        // Prevent rapid scene changes
        if (this.transitionLock) {
            console.log('⏳ Scene transition locked, ignoring...');
            return;
        }
        
        if (index < 0 || index >= this.scenes.length) {
            if (index >= this.scenes.length) {
                this.onStoryComplete();
            }
            return;
        }
        
        // Lock transitions briefly
        this.transitionLock = true;
        setTimeout(() => { this.transitionLock = false; }, 300);
        
        // Cancel any pending stuff
        this.cancelPendingTransitions();
        
        this.currentScene = index;
        this.isTransitioning = true;
        const scene = this.scenes[index];
        
        console.log('📖 Playing:', scene.id, `(${index + 1}/${this.scenes.length})`);
        
        // Update chapter
        if (scene.chapter !== GameState.currentChapter) {
            GameState.currentChapter = scene.chapter;
            UI.updateChapterProgress();
        }
        
        // Update progress UI
        UI.updateStoryProgress(index, this.scenes.length);
        
        // Reset any currently focused helper to idle animation
        if (this.focusedHelper) {
            this.resetHelperAnimation(this.focusedHelper);
            this.focusedHelper = null;
        }
        
        // Handle exit interior first if needed
        if (scene.exitInterior || scene.hideActivity) {
            this.exitCurrentInterior();
            this.hideCurrentActivity();
        }
        
        // Determine camera target
        let cameraConfig = scene.camera;
        
        // If entering interior, use interior camera
        if (scene.enterInterior && typeof Interiors !== 'undefined') {
            const interiorCam = Interiors.showInterior(scene.enterInterior);
            if (interiorCam) {
                cameraConfig = interiorCam;
                this.activeInterior = scene.enterInterior;
            }
        }
        
        // If showing activity scene, use activity camera
        if (scene.showActivity && typeof Interiors !== 'undefined') {
            const activityCam = Interiors.showActivity(scene.showActivity);
            if (activityCam) {
                cameraConfig = activityCam;
                this.activeActivityScene = scene.showActivity;
            }
        }
        
        // If focusing on helper with close-up, calculate camera from helper position
        if (scene.helperCloseUp && scene.focusHelper) {
            const helperCam = this.getHelperCloseUpCamera(scene.focusHelper);
            if (helperCam) {
                cameraConfig = helperCam;
                // Activate job-specific animation when helper is focused
                this.activateHelperJobAnimation(scene.focusHelper);
            }
        }
        
        // Animate camera then show content
        this.animateCamera(cameraConfig, () => {
            this.isTransitioning = false;
            if (this.currentScene === index) { // Make sure we're still on this scene
                this.showSceneVisuals(scene);
                this.narrateScene(scene);
            }
        });
    },
    
    // Activate job-specific animation when a helper is focused
    activateHelperJobAnimation(helperId) {
        const helper = Characters.helpers[helperId];
        if (!helper) return;
        
        // Get the job animation type from the helper
        const jobAnimation = helper.jobAnimation || 'working';
        
        // If we have a reference to the animation entry, change its type
        if (helper.animEntry && typeof People !== 'undefined') {
            // Change animation type to job-specific
            helper.animEntry.type = jobAnimation;
            console.log(`🔧 ${helperId} now performing: ${jobAnimation}`);
            
            // Face the helper towards the camera
            if (helper.group) {
                const cameraPos = GameScene.camera.position;
                const helperPos = helper.group.position;
                const angle = Math.atan2(
                    cameraPos.x - helperPos.x,
                    cameraPos.z - helperPos.z
                );
                helper.group.rotation.y = angle;
                helper.animEntry.baseRotation = angle;
            }
        }
        
        // Store the currently focused helper
        this.focusedHelper = helperId;
    },
    
    // Reset helper to idle animation
    resetHelperAnimation(helperId) {
        const helper = Characters.helpers[helperId];
        if (!helper || !helper.animEntry) return;
        
        helper.animEntry.type = 'idle';
    },
    
    // Get close-up camera position for a helper - helper-specific angles to avoid buildings
    getHelperCloseUpCamera(helperId) {
        const helper = Characters.helpers[helperId];
        if (!helper || !helper.group) {
            console.warn(`Helper ${helperId} not found for camera`);
            return null;
        }
        
        const pos = helper.group.position;
        
        // Helper-specific camera configurations to ensure clear views without building obstruction
        // All helpers are now in OPEN areas in front of buildings
        const helperCameraConfigs = {
            teacher: { 
                // Teacher at (48, -18) - in front of school, approach from south
                offsetX: 2, offsetZ: 6, offsetY: 2.5, lookY: 1.5
            },
            doctor: { 
                // Doctor at (68, -35) - in front of hospital, approach from south
                offsetX: 0, offsetZ: 6, offsetY: 2.5, lookY: 1.5
            },
            postman: { 
                // Postman at (-38, -18) - in front of post office, approach from south-east
                offsetX: 4, offsetZ: 5, offsetY: 2.5, lookY: 1.5
            },
            milkman: { 
                // Milkman at (32, 18) - approach from south-west for open view
                offsetX: -3, offsetZ: 5, offsetY: 2.5, lookY: 1.5
            },
            sweeper: { 
                // Sweeper at (-8, 5) - approach from south (open road)
                offsetX: 2, offsetZ: 6, offsetY: 2.5, lookY: 1.2
            },
            gardener: { 
                // Gardener at (-48, 38) - approach from south to see flowers
                offsetX: 0, offsetZ: 7, offsetY: 3, lookY: 1.5
            },
            electrician: { 
                // Electrician at (-25, 8) - approach from east to see ladder and pole
                offsetX: 6, offsetZ: 3, offsetY: 3, lookY: 2.5
            },
            carpenter: { 
                // Carpenter at (-15, -8) - open area on main road, approach from south
                offsetX: 2, offsetZ: 6, offsetY: 2.5, lookY: 1.3
            },
            mason: { 
                // Mason at (75, 35) - approach from south-west to see wall being built
                offsetX: -4, offsetZ: 5, offsetY: 3, lookY: 1.5
            },
            shopkeeper: { 
                // Shopkeeper at (5, -18) - in front of market, approach from south
                offsetX: 2, offsetZ: 6, offsetY: 2.5, lookY: 1.3
            },
            garbageCollector: { 
                // Garbage collector at (-70, 15) - approach from east to see truck
                offsetX: 7, offsetZ: 3, offsetY: 3, lookY: 1.5
            },
            deliveryPerson: { 
                // Delivery person at (55, 28) - approach from south-west
                offsetX: -4, offsetZ: 6, offsetY: 2.5, lookY: 1.5
            }
        };
        
        const config = helperCameraConfigs[helperId] || { 
            offsetX: 3, offsetZ: 5, offsetY: 2.5, lookY: 1.4 
        };
        
        console.log(`📷 Focusing on ${helperId} at (${pos.x.toFixed(1)}, ${pos.z.toFixed(1)}) with custom camera`);
        
        return {
            position: { 
                x: pos.x + config.offsetX, 
                y: pos.y + config.offsetY, 
                z: pos.z + config.offsetZ 
            },
            lookAt: { 
                x: pos.x, 
                y: pos.y + config.lookY,
                z: pos.z 
            }
        };
    },
    
    // Exit current interior view
    exitCurrentInterior() {
        if (this.activeInterior && typeof Interiors !== 'undefined') {
            Interiors.hideInterior(this.activeInterior);
            this.activeInterior = null;
        }
    },
    
    // Hide current activity scene
    hideCurrentActivity() {
        if (this.activeActivityScene && typeof Interiors !== 'undefined') {
            Interiors.hideActivity(this.activeActivityScene);
            this.activeActivityScene = null;
        }
    },
    
    // Smooth camera animation
    animateCamera(cameraConfig, onComplete) {
        if (!cameraConfig) {
            onComplete && onComplete();
            return;
        }
        
        this.cameraAnimating = true;
        
        const startPos = GameScene.camera.position.clone();
        const targetPos = new THREE.Vector3(
            cameraConfig.position.x,
            cameraConfig.position.y,
            cameraConfig.position.z
        );
        
        const targetLookAt = new THREE.Vector3(
            cameraConfig.lookAt.x,
            cameraConfig.lookAt.y,
            cameraConfig.lookAt.z
        );
        
        const currentDir = new THREE.Vector3();
        GameScene.camera.getWorldDirection(currentDir);
        const startLookAt = startPos.clone().add(currentDir.multiplyScalar(10));
        
        const duration = 2200; // Smooth transition for immersion
        const startTime = Date.now();
        const currentSceneAtStart = this.currentScene;
        
        const animate = () => {
            // Stop if scene changed
            if (this.currentScene !== currentSceneAtStart || !this.isPlaying) {
                this.cameraAnimating = false;
                return;
            }
            
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Smooth ease
            const eased = 1 - Math.pow(1 - progress, 3);
            
            GameScene.camera.position.lerpVectors(startPos, targetPos, eased);
            
            const currentLookAt = new THREE.Vector3().lerpVectors(startLookAt, targetLookAt, eased);
            GameScene.camera.lookAt(currentLookAt);
            
            if (progress < 1) {
                this.cameraAnimationId = requestAnimationFrame(animate);
            } else {
                this.cameraAnimating = false;
                GameScene.camera.lookAt(targetLookAt);
                onComplete && onComplete();
            }
        };
        
        this.cameraAnimationId = requestAnimationFrame(animate);
    },
    
    // Show scene visuals
    showSceneVisuals(scene) {
        if (scene.showLabel) {
            UI.showFloatingLabel(scene.showLabel);
        }
        
        if (scene.highlight) {
            this.highlightBuilding(scene.highlight);
        }
        
        if (scene.highlightMultiple) {
            scene.highlightMultiple.forEach(b => this.highlightBuilding(b));
        }
        
        if (scene.focusHelper) {
            this.focusOnHelper(scene.focusHelper, scene.showHelperCard);
        }
        
        if (scene.focusCharacter === 'riya') {
            this.focusOnRiya();
        }
        
        // Show cards
        const cards = scene.showLearningCards || scene.showBenefitCards || 
                     scene.showHabitCards || scene.showTipCards || 
                     scene.showSummaryPoints || scene.showPreparationSteps;
        if (cards) {
            UI.showLearningPoints(cards);
        }
        
        if (scene.showFestivalIcons) {
            UI.showFestivalIcons();
        }
        
        if (scene.showInfoCard) {
            UI.showInfoCard(scene.showInfoCard.title, scene.showInfoCard.content);
        }
        
        if (scene.showCelebration || scene.celebrationEffect) {
            Activities.celebrate();
        }
        
        if (scene.interactive) {
            UI.showInteractivePrompt(scene.interactive);
        }
    },
    
    // Highlight building
    highlightBuilding(buildingType) {
        const building = Buildings.interactables.find(i => 
            i.type === buildingType || i.type.includes(buildingType) || 
            i.name.toLowerCase().includes(buildingType)
        );
        
        if (building) {
            const ring = new THREE.Mesh(
                new THREE.RingGeometry(8, 10, 32),
                new THREE.MeshBasicMaterial({
                    color: 0xFFD700,
                    transparent: true,
                    opacity: 0.6,
                    side: THREE.DoubleSide
                })
            );
            ring.rotation.x = -Math.PI / 2;
            ring.position.set(building.position.x, 0.1, building.position.z);
            
            GameScene.scene.add(ring);
            this.activeHighlights.push(ring);
            
            const animateRing = () => {
                if (!this.activeHighlights.includes(ring)) return;
                const scale = 1 + Math.sin(Date.now() * 0.003) * 0.15;
                ring.scale.set(scale, scale, 1);
                ring.material.opacity = 0.4 + Math.sin(Date.now() * 0.005) * 0.25;
                requestAnimationFrame(animateRing);
            };
            animateRing();
        }
    },
    
    // Focus on helper with proper visibility
    focusOnHelper(helperId, showCard) {
        const helper = Characters.helpers[helperId];
        if (!helper || !helper.group) {
            console.warn(`Helper '${helperId}' not found`);
            return;
        }
        
        const helperData = ChapterData.helpers[helperId];
        
        // Switch to job-specific animation when focused
        if (helper.jobAnimation && helper.animEntry && typeof People !== 'undefined') {
            // Change animation type to show them working
            helper.animEntry.type = helper.jobAnimation;
            helper.currentAnimation = helper.jobAnimation;
        }
        
        // Make helper face camera (but allow some rotation for work animation)
        if (helper.jobAnimation === 'sweeping' || helper.jobAnimation === 'building' || 
            helper.jobAnimation === 'sawing' || helper.jobAnimation === 'watering') {
            // For work that requires body rotation, don't force face camera
        } else {
            Characters.facePlayer(helper, GameScene.camera.position);
        }
        
        // Bring helper to front (increase render order)
        helper.group.traverse((child) => {
            if (child.isMesh) {
                child.renderOrder = 999;
            }
        });
        
        // Create spotlight under helper
        const spotlight = new THREE.Mesh(
            new THREE.CircleGeometry(2.5, 32),
            new THREE.MeshBasicMaterial({
                color: 0xFFFFAA,
                transparent: true,
                opacity: 0.5
            })
        );
        spotlight.rotation.x = -Math.PI / 2;
        spotlight.position.set(helper.group.position.x, 0.08, helper.group.position.z);
        spotlight.renderOrder = 998;
        GameScene.scene.add(spotlight);
        this.activeSpotlights.push(spotlight);
        
        // Create glowing outline effect behind helper
        const backlight = new THREE.Mesh(
            new THREE.CircleGeometry(1.5, 32),
            new THREE.MeshBasicMaterial({
                color: 0xFFFFFF,
                transparent: true,
                opacity: 0.3,
                side: THREE.DoubleSide
            })
        );
        backlight.position.set(
            helper.group.position.x,
            helper.group.position.y + 1.2,
            helper.group.position.z - 0.5
        );
        backlight.renderOrder = 997;
        GameScene.scene.add(backlight);
        this.activeSpotlights.push(backlight);
        
        if (showCard && helperData) {
            UI.showHelperCard(helperData, helperData.tools);
            GameState.visitHelper(helperId);
        }
    },
    
    // Focus on Riya
    focusOnRiya() {
        if (Characters.riya) {
            Characters.facePlayer(Characters.riya, GameScene.camera.position);
        }
    },
    
    // Clear visuals
    clearSceneVisuals() {
        // Reset all helpers back to idle animation
        Object.values(Characters.helpers).forEach(helper => {
            if (helper.animEntry && helper.currentAnimation !== 'idle') {
                helper.animEntry.type = 'idle';
                helper.currentAnimation = 'idle';
            }
        });
        
        this.activeHighlights.forEach(h => {
            GameScene.scene.remove(h);
            if (h.geometry) h.geometry.dispose();
            if (h.material) h.material.dispose();
        });
        this.activeHighlights = [];
        
        this.activeSpotlights.forEach(s => {
            GameScene.scene.remove(s);
            if (s.geometry) s.geometry.dispose();
            if (s.material) s.material.dispose();
        });
        this.activeSpotlights = [];
        
        UI.clearSceneVisuals();
    },
    
    // Narrate scene
    narrateScene(scene) {
        if (!scene.narration) {
            this.scheduleNextScene(scene.duration || 3000);
            return;
        }
        
        UI.showSubtitle(scene.narration);
        
        const currentSceneAtStart = this.currentScene;
        
        if (GameState.narrationEnabled) {
            const speakMethod = scene.emotion 
                ? Narration.speakWithEmotion(scene.narration, scene.emotion)
                : Narration.speak(scene.narration);
                
            speakMethod.then(() => {
                // Only advance if still on same scene
                if (this.currentScene === currentSceneAtStart && 
                    this.autoAdvance && this.isPlaying && !this.isPaused) {
                    this.sceneTimeout = setTimeout(() => {
                        if (this.currentScene === currentSceneAtStart) {
                            this.nextScene();
                        }
                    }, 1200);
                }
            });
        } else {
            this.scheduleNextScene(scene.duration || 5000);
        }
    },
    
    // Schedule next scene
    scheduleNextScene(delay) {
        const currentSceneAtStart = this.currentScene;
        if (this.autoAdvance && this.isPlaying && !this.isPaused) {
            this.sceneTimeout = setTimeout(() => {
                if (this.currentScene === currentSceneAtStart) {
                    this.nextScene();
                }
            }, delay);
        }
    },
    
    // Go to next scene (with debouncing)
    nextScene() {
        if (!this.isPlaying || this.isPaused) return;
        this.playScene(this.currentScene + 1);
    },
    
    // Go to previous scene (with debouncing)
    previousScene() {
        if (this.currentScene > 0) {
            this.playScene(this.currentScene - 1);
        }
    },
    
    // Pause
    pause() {
        this.isPaused = true;
        Narration.pause();
        UI.showPauseOverlay();
    },
    
    // Resume
    resume() {
        this.isPaused = false;
        Narration.resume();
        UI.hidePauseOverlay();
    },
    
    // Toggle pause
    togglePause() {
        if (this.isPaused) {
            this.resume();
        } else {
            this.pause();
        }
    },
    
    // Skip to chapter
    skipToChapter(chapterNum) {
        const sceneIndex = this.scenes.findIndex(s => s.chapter === chapterNum);
        if (sceneIndex >= 0) {
            this.playScene(sceneIndex);
        }
    },
    
    // Handle interactive
    handleInteractive(type) {
        this.pause();
        
        switch (type) {
            case 'plant-tree':
                Activities.treePlanting.start();
                break;
            case 'clean-up':
                Activities.cleaning.start();
                break;
            case 'quiz':
                Activities.quiz.start();
                break;
        }
    },
    
    // Story complete
    onStoryComplete() {
        this.isPlaying = false;
        
        // Hide all interiors
        if (typeof Interiors !== 'undefined') {
            Interiors.hideAll();
        }
        
        GameState.completeChapter(6);
        GameState.unlockAchievement('communityHero');
        UI.showStoryComplete();
        Activities.celebrate();
    },
    
    // Get current scene
    getCurrentScene() {
        return this.scenes[this.currentScene];
    }
};

console.log('📖 Story Mode Module Loaded');
