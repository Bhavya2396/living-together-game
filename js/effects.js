// ==================== KODE-INSPIRED VISUAL EFFECTS ====================
// Advanced rendering techniques from award-winning 3D web experiences
// Reference: https://www.awwwards.com/kode-sports-club-by-merci-michel-wins-site-of-the-month-november-2020.html

const Effects = {
    // Shader chunks for custom materials
    shaderChunks: {},
    matcapTexture: null,
    
    init() {
        console.log('✨ Initializing Visual Effects...');
        this.createMatcapTexture();
        this.setupShaderChunks();
        console.log('✅ Visual Effects Ready');
    },
    
    // ==================== RIM LIGHTING ====================
    // Creates a bright outline effect to make objects pop
    createRimLightMaterial(baseColor, rimColor = 0xFFFFFF, rimStrength = 0.4) {
        const material = new THREE.ShaderMaterial({
            uniforms: {
                baseColor: { value: new THREE.Color(baseColor) },
                rimColor: { value: new THREE.Color(rimColor) },
                rimStrength: { value: rimStrength },
                rimPower: { value: 2.0 }
            },
            vertexShader: `
                varying vec3 vNormal;
                varying vec3 vViewPosition;
                
                void main() {
                    vNormal = normalize(normalMatrix * normal);
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    vViewPosition = -mvPosition.xyz;
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                uniform vec3 baseColor;
                uniform vec3 rimColor;
                uniform float rimStrength;
                uniform float rimPower;
                
                varying vec3 vNormal;
                varying vec3 vViewPosition;
                
                void main() {
                    vec3 normal = normalize(vNormal);
                    vec3 viewDir = normalize(vViewPosition);
                    
                    // Rim effect - brighter at edges
                    float rimFactor = 1.0 - max(dot(viewDir, normal), 0.0);
                    rimFactor = pow(rimFactor, rimPower) * rimStrength;
                    
                    // Simple diffuse lighting
                    vec3 lightDir = normalize(vec3(0.5, 1.0, 0.3));
                    float diffuse = max(dot(normal, lightDir), 0.0) * 0.6 + 0.4;
                    
                    vec3 finalColor = baseColor * diffuse + rimColor * rimFactor;
                    gl_FragColor = vec4(finalColor, 1.0);
                }
            `
        });
        return material;
    },
    
    // ==================== MATCAP MATERIAL ====================
    // Pre-computed lighting for stylized characters
    createMatcapTexture() {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        // Create gradient for matcap effect
        const gradient = ctx.createRadialGradient(
            size * 0.4, size * 0.35, 0,
            size * 0.5, size * 0.5, size * 0.5
        );
        
        // Stylized matcap colors (warm highlight, cool shadow)
        gradient.addColorStop(0, '#FFFFFF');
        gradient.addColorStop(0.3, '#FFF5E6');
        gradient.addColorStop(0.6, '#E8D5C4');
        gradient.addColorStop(0.85, '#B8A090');
        gradient.addColorStop(1, '#786860');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
        
        // Add subtle highlight
        const highlight = ctx.createRadialGradient(
            size * 0.35, size * 0.3, 0,
            size * 0.35, size * 0.3, size * 0.15
        );
        highlight.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
        highlight.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = highlight;
        ctx.fillRect(0, 0, size, size);
        
        this.matcapTexture = new THREE.CanvasTexture(canvas);
        this.matcapTexture.needsUpdate = true;
    },
    
    // Create matcap material for characters
    createMatcapMaterial(tintColor = 0xFFFFFF) {
        if (!this.matcapTexture) this.createMatcapTexture();
        
        return new THREE.ShaderMaterial({
            uniforms: {
                matcap: { value: this.matcapTexture },
                tint: { value: new THREE.Color(tintColor) }
            },
            vertexShader: `
                varying vec2 vN;
                
                void main() {
                    vec4 p = modelViewMatrix * vec4(position, 1.0);
                    vec3 n = normalize(normalMatrix * normal);
                    vN = n.xy * 0.5 + 0.5;
                    gl_Position = projectionMatrix * p;
                }
            `,
            fragmentShader: `
                uniform sampler2D matcap;
                uniform vec3 tint;
                varying vec2 vN;
                
                void main() {
                    vec3 base = texture2D(matcap, vN).rgb;
                    gl_FragColor = vec4(base * tint, 1.0);
                }
            `
        });
    },
    
    // ==================== TOON/CEL SHADING ====================
    // Stylized cartoon-like shading with sharp transitions
    createToonMaterial(baseColor, steps = 3) {
        return new THREE.ShaderMaterial({
            uniforms: {
                baseColor: { value: new THREE.Color(baseColor) },
                steps: { value: steps }
            },
            vertexShader: `
                varying vec3 vNormal;
                varying vec3 vPosition;
                
                void main() {
                    vNormal = normalize(normalMatrix * normal);
                    vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 baseColor;
                uniform float steps;
                
                varying vec3 vNormal;
                varying vec3 vPosition;
                
                void main() {
                    vec3 lightDir = normalize(vec3(-50.0, 80.0, -30.0) - vPosition);
                    float intensity = max(dot(vNormal, lightDir), 0.0);
                    
                    // Quantize lighting into steps
                    intensity = floor(intensity * steps) / steps;
                    intensity = intensity * 0.5 + 0.5; // Brighten shadows
                    
                    vec3 finalColor = baseColor * intensity;
                    gl_FragColor = vec4(finalColor, 1.0);
                }
            `
        });
    },
    
    // ==================== ENHANCED LAMBERT WITH RIM ====================
    // Standard material with rim lighting (for better performance)
    // Note: MeshStandardMaterial already has vViewPosition, so we don't redeclare it
    createEnhancedMaterial(color, options = {}) {
        const {
            rimColor = 0xFFFFFF,
            rimStrength = 0.3,
            metalness = 0.0,
            roughness = 0.8
        } = options;
        
        // Use MeshStandardMaterial with custom onBeforeCompile
        const material = new THREE.MeshStandardMaterial({
            color: color,
            metalness: metalness,
            roughness: roughness
        });
        
        // Inject rim lighting into shader
        // IMPORTANT: Don't redeclare vViewPosition - it's already in MeshStandardMaterial
        material.onBeforeCompile = (shader) => {
            shader.uniforms.rimColor = { value: new THREE.Color(rimColor) };
            shader.uniforms.rimStrength = { value: rimStrength };
            
            // Only add uniforms to fragment shader (vViewPosition already exists)
            shader.fragmentShader = shader.fragmentShader.replace(
                '#include <common>',
                `
                #include <common>
                uniform vec3 rimColor;
                uniform float rimStrength;
                `
            );
            
            // Add rim lighting effect after normal calculations
            shader.fragmentShader = shader.fragmentShader.replace(
                '#include <dithering_fragment>',
                `
                #include <dithering_fragment>
                // Rim lighting using existing vViewPosition
                vec3 rimViewDir = normalize(vViewPosition);
                float rimDot = 1.0 - max(dot(rimViewDir, normal), 0.0);
                float rimFactor = pow(rimDot, 3.0) * rimStrength;
                gl_FragColor.rgb += rimColor * rimFactor;
                `
            );
        };
        
        return material;
    },
    
    // ==================== SHADOW FADE EFFECT ====================
    // Soft shadow edges that fade smoothly (like KODE)
    setupShadowFade(renderer, sunLight) {
        // Configure shadow map for softer edges
        sunLight.shadow.radius = 4; // Blur radius
        sunLight.shadow.blurSamples = 8;
        
        // Use VSM shadows for softer look
        renderer.shadowMap.type = THREE.VSMShadowMap;
        
        console.log('🌓 Shadow fade enabled');
    },
    
    // ==================== OUTLINE EFFECT ====================
    // Post-process outline for selected objects
    createOutlineMesh(mesh, color = 0xFFFFFF, thickness = 0.03) {
        const outlineGeometry = mesh.geometry.clone();
        const outlineMaterial = new THREE.ShaderMaterial({
            uniforms: {
                outlineColor: { value: new THREE.Color(color) },
                thickness: { value: thickness }
            },
            vertexShader: `
                uniform float thickness;
                
                void main() {
                    vec3 pos = position + normal * thickness;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 outlineColor;
                
                void main() {
                    gl_FragColor = vec4(outlineColor, 1.0);
                }
            `,
            side: THREE.BackSide
        });
        
        const outline = new THREE.Mesh(outlineGeometry, outlineMaterial);
        outline.position.copy(mesh.position);
        outline.rotation.copy(mesh.rotation);
        outline.scale.copy(mesh.scale);
        
        return outline;
    },
    
    // ==================== COLOR VARIATION SYSTEM ====================
    // Like KODE: use masks to create color variations from same geometry
    createColorVariantMaterial(baseColor, variantColors = []) {
        // Creates material that can vary colors based on UV regions
        const material = new THREE.ShaderMaterial({
            uniforms: {
                baseColor: { value: new THREE.Color(baseColor) },
                variant1: { value: new THREE.Color(variantColors[0] || baseColor) },
                variant2: { value: new THREE.Color(variantColors[1] || baseColor) },
                variant3: { value: new THREE.Color(variantColors[2] || baseColor) }
            },
            vertexShader: `
                varying vec2 vUv;
                varying vec3 vNormal;
                
                void main() {
                    vUv = uv;
                    vNormal = normalize(normalMatrix * normal);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 baseColor;
                uniform vec3 variant1;
                uniform vec3 variant2;
                uniform vec3 variant3;
                
                varying vec2 vUv;
                varying vec3 vNormal;
                
                void main() {
                    // Use UV to determine color region
                    vec3 color = baseColor;
                    if (vUv.y > 0.66) {
                        color = variant1;
                    } else if (vUv.y > 0.33) {
                        color = variant2;
                    } else {
                        color = variant3;
                    }
                    
                    // Basic lighting
                    vec3 lightDir = normalize(vec3(0.5, 1.0, 0.3));
                    float diffuse = max(dot(vNormal, lightDir), 0.0) * 0.6 + 0.4;
                    
                    gl_FragColor = vec4(color * diffuse, 1.0);
                }
            `
        });
        return material;
    },
    
    // ==================== AMBIENT OCCLUSION EFFECT ====================
    // Simple vertex-based AO approximation
    applyVertexAO(geometry) {
        const positions = geometry.attributes.position;
        const colors = new Float32Array(positions.count * 3);
        
        for (let i = 0; i < positions.count; i++) {
            const y = positions.getY(i);
            // Darker at bottom, lighter at top
            const ao = Math.min(1, 0.7 + y * 0.1);
            colors[i * 3] = ao;
            colors[i * 3 + 1] = ao;
            colors[i * 3 + 2] = ao;
        }
        
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        return geometry;
    },
    
    // ==================== MESH MERGING FOR PERFORMANCE ====================
    // Like KODE: merge static objects to reduce draw calls
    mergeStaticMeshes(meshes) {
        if (meshes.length === 0) return null;
        
        const geometries = [];
        const material = meshes[0].material;
        
        meshes.forEach(mesh => {
            const geometry = mesh.geometry.clone();
            mesh.updateMatrixWorld();
            geometry.applyMatrix4(mesh.matrixWorld);
            geometries.push(geometry);
        });
        
        const mergedGeometry = THREE.BufferGeometryUtils.mergeBufferGeometries(geometries);
        return new THREE.Mesh(mergedGeometry, material);
    },
    
    // ==================== ANIMATED GRADIENT SKY ====================
    createGradientSky() {
        const skyGeometry = new THREE.SphereGeometry(400, 32, 32);
        const skyMaterial = new THREE.ShaderMaterial({
            uniforms: {
                topColor: { value: new THREE.Color(0x87CEEB) },
                bottomColor: { value: new THREE.Color(0xB8D4E8) },
                offset: { value: 0 },
                exponent: { value: 0.6 }
            },
            vertexShader: `
                varying vec3 vWorldPosition;
                
                void main() {
                    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                    vWorldPosition = worldPosition.xyz;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 topColor;
                uniform vec3 bottomColor;
                uniform float offset;
                uniform float exponent;
                
                varying vec3 vWorldPosition;
                
                void main() {
                    float h = normalize(vWorldPosition + offset).y;
                    gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(h, exponent), 0.0)), 1.0);
                }
            `,
            side: THREE.BackSide
        });
        
        return new THREE.Mesh(skyGeometry, skyMaterial);
    },
    
    setupShaderChunks() {
        // Store common shader code for reuse
        this.shaderChunks.rimLight = `
            float rimFactor = 1.0 - max(dot(viewDir, normal), 0.0);
            rimFactor = pow(rimFactor, 3.0);
        `;
    }
};

console.log('✨ Effects Module Loaded');

