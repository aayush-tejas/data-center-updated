// ===================================
// Preview Controller
// Simplified auto-play 3D scene for preview page
// ===================================

class PreviewDataCenter3D {
    constructor(canvasId) {
        this.canvasId = canvasId;
        this.canvas = document.getElementById(canvasId);
        
        if (!this.canvas) {
            console.error(`Canvas with id "${canvasId}" not found`);
            return;
        }

        // Scene configuration
        this.config = {
            roomDepth: 12,
            roomWidth: 10,
            roomHeight: 4,
            rackRows: 3,
            rackCols: 4,
            rackSpacing: 2.2,
            aisleSpacing: 1.8,
            
            // Visual settings
            lightIntensity: 0.85,
            cableFlowSpeed: 1.2,
            showCFD: true,
            showCables: true,
            showBusways: true,
            showContainment: true,
            
            // Auto-rotation
            autoRotate: true,
            rotationSpeed: 0.0008,
            cameraOrbitRadius: 25,
            cameraHeight: 12,
            
            // Animation
            introAnimDuration: 3000,
            cameraTransitionDuration: 2000
        };

        // Three.js core
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.composer = null;

        // Scene objects
        this.roomGroup = new THREE.Group();
        this.racksGroup = new THREE.Group();
        this.cablesGroup = new THREE.Group();
        this.buswaysGroup = new THREE.Group();
        this.containmentGroup = new THREE.Group();
        this.cfdGroup = new THREE.Group();
        this.generatorGroup = new THREE.Group();
        
        this.animatedCableMaterials = [];
        
        // Animation state
        this.time = 0;
        this.rotationAngle = 0;
        this.isIntroPlaying = true;
        
        // Initialize
        this.init();
    }

    init() {
        this.setupScene();
        this.setupLighting();
        this.buildDataCenter();
        this.setupPostProcessing();
        this.startIntroAnimation();
        this.animate();
        this.handleResize();
    }

    setupScene() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0f);
        this.scene.fog = new THREE.Fog(0x0a0a0f, 20, 50);

        // Camera
        const aspect = this.canvas.parentElement.clientWidth / this.canvas.parentElement.clientHeight;
        this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 1000);
        this.camera.position.set(20, 15, 20);
        this.camera.lookAt(0, 0, 0);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(this.canvas.parentElement.clientWidth, this.canvas.parentElement.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;

        // Add groups to scene
        this.scene.add(this.roomGroup);
        this.scene.add(this.racksGroup);
        this.scene.add(this.cablesGroup);
        this.scene.add(this.buswaysGroup);
        this.scene.add(this.containmentGroup);
        this.scene.add(this.cfdGroup);
        this.scene.add(this.generatorGroup);
    }

    setupLighting() {
        // Ambient light
        const ambient = new THREE.AmbientLight(0xffffff, 0.3 * this.config.lightIntensity);
        this.scene.add(ambient);

        // Main directional light
        const mainLight = new THREE.DirectionalLight(0xffffff, 0.8 * this.config.lightIntensity);
        mainLight.position.set(10, 15, 10);
        mainLight.castShadow = true;
        mainLight.shadow.camera.left = -15;
        mainLight.shadow.camera.right = 15;
        mainLight.shadow.camera.top = 15;
        mainLight.shadow.camera.bottom = -15;
        mainLight.shadow.camera.near = 0.1;
        mainLight.shadow.camera.far = 50;
        mainLight.shadow.mapSize.width = 2048;
        mainLight.shadow.mapSize.height = 2048;
        this.scene.add(mainLight);

        // Fill light
        const fillLight = new THREE.DirectionalLight(0xff6347, 0.4 * this.config.lightIntensity);
        fillLight.position.set(-10, 8, -10);
        this.scene.add(fillLight);

        // Accent rim light
        const rimLight = new THREE.DirectionalLight(0xff8c42, 0.5 * this.config.lightIntensity);
        rimLight.position.set(0, 10, -15);
        this.scene.add(rimLight);

        // Hemisphere light for ambient variation
        const hemiLight = new THREE.HemisphereLight(0xff6b35, 0xff8c42, 0.3 * this.config.lightIntensity);
        this.scene.add(hemiLight);
    }

    buildDataCenter() {
        this.createRoom();
        this.createRacks();
        if (this.config.showCables) this.createCables();
        if (this.config.showBusways) this.createBusways();
        if (this.config.showContainment) this.createContainment();
        if (this.config.showCFD) this.createCFDStreams();
        this.createGenerator();
    }

    createRoom() {
        const { roomDepth, roomWidth, roomHeight } = this.config;
        
        // Floor
        const floorGeo = new THREE.PlaneGeometry(roomWidth, roomDepth);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x1a1a2e,
            roughness: 0.8,
            metalness: 0.2
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.roomGroup.add(floor);

        // Walls
        const wallMat = new THREE.MeshStandardMaterial({
            color: 0x0f0f1e,
            roughness: 0.9,
            metalness: 0.1,
            transparent: true,
            opacity: 0.6
        });

        // Back wall
        const backWall = new THREE.Mesh(
            new THREE.PlaneGeometry(roomWidth, roomHeight),
            wallMat
        );
        backWall.position.set(0, roomHeight / 2, -roomDepth / 2);
        this.roomGroup.add(backWall);

        // Side walls
        const leftWall = new THREE.Mesh(
            new THREE.PlaneGeometry(roomDepth, roomHeight),
            wallMat
        );
        leftWall.position.set(-roomWidth / 2, roomHeight / 2, 0);
        leftWall.rotation.y = Math.PI / 2;
        this.roomGroup.add(leftWall);

        const rightWall = new THREE.Mesh(
            new THREE.PlaneGeometry(roomDepth, roomHeight),
            wallMat
        );
        rightWall.position.set(roomWidth / 2, roomHeight / 2, 0);
        rightWall.rotation.y = -Math.PI / 2;
        this.roomGroup.add(rightWall);

        // Ceiling
        const ceiling = new THREE.Mesh(
            new THREE.PlaneGeometry(roomWidth, roomDepth),
            wallMat
        );
        ceiling.rotation.x = Math.PI / 2;
        ceiling.position.y = roomHeight;
        this.roomGroup.add(ceiling);
    }

    createRacks() {
        const { rackRows, rackCols, rackSpacing, aisleSpacing } = this.config;
        
        const rackWidth = 0.6;
        const rackDepth = 1.2;
        const rackHeight = 2.0;

        const totalWidth = rackCols * rackWidth + (rackCols - 1) * 0.3;
        const totalDepth = rackRows * rackDepth + (rackRows - 1) * aisleSpacing;

        for (let row = 0; row < rackRows; row++) {
            for (let col = 0; col < rackCols; col++) {
                const x = (col - (rackCols - 1) / 2) * (rackWidth + 0.3);
                const z = (row - (rackRows - 1) / 2) * (rackDepth + aisleSpacing);

                const rack = this.createRackMesh(rackWidth, rackHeight, rackDepth);
                rack.position.set(x, rackHeight / 2, z);
                this.racksGroup.add(rack);
            }
        }
    }

    createRackMesh(width, height, depth) {
        const group = new THREE.Group();

        // Frame
        const frameMat = new THREE.MeshStandardMaterial({
            color: 0x2a2a3e,
            roughness: 0.6,
            metalness: 0.8
        });
        const frame = new THREE.Mesh(
            new THREE.BoxGeometry(width, height, depth),
            frameMat
        );
        frame.castShadow = true;
        group.add(frame);

        // Status lights
        const lightGeo = new THREE.CircleGeometry(0.03, 16);
        const lightMat = new THREE.MeshStandardMaterial({
            color: 0x00ff00,
            emissive: 0x00ff00,
            emissiveIntensity: 2
        });

        for (let i = 0; i < 3; i++) {
            const light = new THREE.Mesh(lightGeo, lightMat.clone());
            light.position.set(-width / 2 + 0.05, height / 2 - 0.2 - i * 0.15, depth / 2 + 0.01);
            light.rotation.y = 0;
            group.add(light);
        }

        return group;
    }

    createCables() {
        const { rackRows, rackCols, rackSpacing, aisleSpacing } = this.config;
        const rackWidth = 0.6;
        const rackDepth = 1.2;

        // Overhead cable trays
        for (let col = 0; col < rackCols; col++) {
            const x = (col - (rackCols - 1) / 2) * (rackWidth + 0.3);
            
            const trayGeo = new THREE.BoxGeometry(0.4, 0.05, rackRows * (rackDepth + aisleSpacing));
            const trayMat = new THREE.MeshStandardMaterial({
                color: 0x444466,
                roughness: 0.7,
                metalness: 0.5
            });
            const tray = new THREE.Mesh(trayGeo, trayMat);
            tray.position.set(x, 2.5, 0);
            this.cablesGroup.add(tray);

            // Animated cables
            for (let i = 0; i < 8; i++) {
                const cable = this.createCableMesh(0.02, 0.5);
                cable.position.set(
                    x + (Math.random() - 0.5) * 0.3,
                    2.5,
                    (i - 3.5) * 0.5
                );
                this.cablesGroup.add(cable);
            }
        }
    }

    createCableMesh(radius, length) {
        const geo = new THREE.CylinderGeometry(radius, radius, length, 8);
        const mat = this.createAnimatedCableMaterial(0xff6347);
        const cable = new THREE.Mesh(geo, mat);
        return cable;
    }

    createAnimatedCableMaterial(colorInt) {
        const mat = new THREE.MeshStandardMaterial({
            color: colorInt,
            emissive: colorInt,
            emissiveIntensity: 0.3,
            roughness: 0.4,
            metalness: 0.6
        });
        mat.userData.flowOffset = Math.random() * Math.PI * 2;
        mat.userData.baseEmissive = 0.3;
        mat.userData.flowAmplitude = 0.7;
        this.animatedCableMaterials.push(mat);
        return mat;
    }

    createBusways() {
        const { rackRows, rackCols, aisleSpacing } = this.config;
        const rackWidth = 0.6;
        const rackDepth = 1.2;

        const buswayGeo = new THREE.BoxGeometry(0.15, 0.15, rackRows * (rackDepth + aisleSpacing));
        const buswayMat = new THREE.MeshStandardMaterial({
            color: 0x886644,
            roughness: 0.5,
            metalness: 0.8,
            emissive: 0xff6347,
            emissiveIntensity: 0.1
        });

        // Busway A (left side)
        const buswayA = new THREE.Mesh(buswayGeo, buswayMat);
        buswayA.position.set(-rackCols * (rackWidth + 0.3) / 2 - 0.5, 2.8, 0);
        this.buswaysGroup.add(buswayA);

        // Busway B (right side)
        const buswayB = new THREE.Mesh(buswayGeo, buswayMat.clone());
        buswayB.position.set(rackCols * (rackWidth + 0.3) / 2 + 0.5, 2.8, 0);
        this.buswaysGroup.add(buswayB);
    }

    createContainment() {
        const { rackRows, rackCols, aisleSpacing } = this.config;
        const rackWidth = 0.6;
        const rackDepth = 1.2;

        const panelMat = new THREE.MeshStandardMaterial({
            color: 0xff6b35,
            transparent: true,
            opacity: 0.15,
            roughness: 0.3,
            metalness: 0.1,
            side: THREE.DoubleSide
        });

        for (let row = 0; row < rackRows; row++) {
            const z = (row - (rackRows - 1) / 2) * (rackDepth + aisleSpacing);
            const width = rackCols * (rackWidth + 0.3);
            
            const panel = new THREE.Mesh(
                new THREE.PlaneGeometry(width, 2.5),
                panelMat
            );
            panel.position.set(0, 1.25, z + rackDepth / 2 + 0.2);
            this.containmentGroup.add(panel);
        }
    }

    createCFDStreams() {
        const { rackRows, rackCols, aisleSpacing } = this.config;
        const rackWidth = 0.6;
        const rackDepth = 1.2;

        const particleCount = 200;
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // Random position within room bounds
            positions[i3] = (Math.random() - 0.5) * (rackCols * (rackWidth + 0.3));
            positions[i3 + 1] = Math.random() * 2.5;
            positions[i3 + 2] = (Math.random() - 0.5) * (rackRows * (rackDepth + aisleSpacing));

            // Temperature-based color (cold=blue, hot=red)
            const temp = Math.random();
            colors[i3] = temp; // R
            colors[i3 + 1] = 0.5 * (1 - temp); // G
            colors[i3 + 2] = 1 - temp; // B
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const mat = new THREE.PointsMaterial({
            size: 0.05,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });

        const particles = new THREE.Points(geo, mat);
        this.cfdGroup.add(particles);
        
        // Store for animation
        this.cfdParticles = particles;
    }

    createGenerator() {
        const { roomWidth, roomDepth } = this.config;
        
        // Place generator outside room
        const genX = -roomWidth / 2 - 2;
        const genZ = 0;

        // Generator body
        const bodyGeo = new THREE.BoxGeometry(1.5, 2, 1.2);
        const bodyMat = new THREE.MeshStandardMaterial({
            color: 0x555577,
            roughness: 0.6,
            metalness: 0.7
        });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.set(genX, 1, genZ);
        body.castShadow = true;
        this.generatorGroup.add(body);

        // Status light
        const lightGeo = new THREE.SphereGeometry(0.08, 16, 16);
        const lightMat = new THREE.MeshStandardMaterial({
            color: 0x00ff00,
            emissive: 0x00ff00,
            emissiveIntensity: 3
        });
        const statusLight = new THREE.Mesh(lightGeo, lightMat);
        statusLight.position.set(genX, 2.2, genZ + 0.6);
        this.generatorGroup.add(statusLight);

        // Exhaust stack
        const stackGeo = new THREE.CylinderGeometry(0.15, 0.15, 1, 16);
        const stackMat = new THREE.MeshStandardMaterial({
            color: 0x333355,
            roughness: 0.7,
            metalness: 0.8
        });
        const stack = new THREE.Mesh(stackGeo, stackMat);
        stack.position.set(genX + 0.5, 2.5, genZ);
        this.generatorGroup.add(stack);

        // Feeder cables to busways
        this.createFeederCables(genX, genZ);
    }

    createFeederCables(genX, genZ) {
        const { rackCols } = this.config;
        const rackWidth = 0.6;
        
        const buswayAX = -rackCols * (rackWidth + 0.3) / 2 - 0.5;
        const buswayBX = rackCols * (rackWidth + 0.3) / 2 + 0.5;
        const buswayY = 2.8;

        // Feeder to Busway A
        const cableA = this.createFeederCable(
            new THREE.Vector3(genX + 0.5, 1.8, genZ),
            new THREE.Vector3(buswayAX, buswayY, 0)
        );
        this.generatorGroup.add(cableA);

        // Feeder to Busway B
        const cableB = this.createFeederCable(
            new THREE.Vector3(genX + 0.5, 1.8, genZ),
            new THREE.Vector3(buswayBX, buswayY, 0)
        );
        this.generatorGroup.add(cableB);
    }

    createFeederCable(start, end) {
        const points = [];
        const segments = 20;
        
        for (let i = 0; i <= segments; i++) {
            const t = i / segments;
            const x = start.x + (end.x - start.x) * t;
            const y = start.y + (end.y - start.y) * t + Math.sin(t * Math.PI) * 0.5;
            const z = start.z + (end.z - start.z) * t;
            points.push(new THREE.Vector3(x, y, z));
        }

        const curve = new THREE.CatmullRomCurve3(points);
        const geo = new THREE.TubeGeometry(curve, 40, 0.08, 8, false);
        const mat = this.createAnimatedCableMaterial(0xff6600);
        const cable = new THREE.Mesh(geo, mat);
        return cable;
    }

    setupPostProcessing() {
        // Simple bloom effect would go here if EffectComposer is available
        // For now, keeping it simple without post-processing
    }

    startIntroAnimation() {
        // Camera intro animation
        anime({
            targets: this.camera.position,
            x: this.config.cameraOrbitRadius * Math.cos(0),
            y: this.config.cameraHeight,
            z: this.config.cameraOrbitRadius * Math.sin(0),
            duration: this.config.introAnimDuration,
            easing: 'easeOutCubic',
            complete: () => {
                this.isIntroPlaying = false;
            }
        });

        // Fade in groups sequentially
        const groups = [
            this.roomGroup,
            this.racksGroup,
            this.cablesGroup,
            this.buswaysGroup,
            this.containmentGroup,
            this.cfdGroup,
            this.generatorGroup
        ];

        groups.forEach((group, index) => {
            group.traverse((child) => {
                if (child.material) {
                    const originalOpacity = child.material.opacity !== undefined ? child.material.opacity : 1;
                    child.material.transparent = true;
                    child.material.opacity = 0;
                    
                    anime({
                        targets: child.material,
                        opacity: originalOpacity,
                        duration: 1000,
                        delay: index * 200,
                        easing: 'easeOutQuad'
                    });
                }
            });
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        this.time += 0.016; // Approximate 60fps

        // Update cable flow animation
        this.updateCableFlow();

        // Update CFD particles
        this.updateCFDParticles();

        // Auto-rotate camera
        if (this.config.autoRotate && !this.isIntroPlaying) {
            this.rotationAngle += this.config.rotationSpeed;
            this.camera.position.x = this.config.cameraOrbitRadius * Math.cos(this.rotationAngle);
            this.camera.position.z = this.config.cameraOrbitRadius * Math.sin(this.rotationAngle);
            this.camera.lookAt(0, 1, 0);
        }

        // Render
        this.renderer.render(this.scene, this.camera);
    }

    updateCableFlow() {
        const speed = this.config.cableFlowSpeed;
        
        this.animatedCableMaterials.forEach(mat => {
            const offset = mat.userData.flowOffset;
            const base = mat.userData.baseEmissive;
            const amplitude = mat.userData.flowAmplitude;
            
            const intensity = base + Math.abs(Math.sin(this.time * speed + offset)) * amplitude;
            mat.emissiveIntensity = intensity;
        });
    }

    updateCFDParticles() {
        if (!this.cfdParticles) return;

        const positions = this.cfdParticles.geometry.attributes.position.array;
        const { rackRows, rackCols, aisleSpacing } = this.config;
        const rackWidth = 0.6;
        const rackDepth = 1.2;

        for (let i = 0; i < positions.length; i += 3) {
            // Drift upward with slight horizontal movement
            positions[i + 1] += 0.01; // Y (upward)
            positions[i] += Math.sin(this.time + i) * 0.002; // X (drift)
            positions[i + 2] += Math.cos(this.time + i) * 0.002; // Z (drift)

            // Reset particles that go too high
            if (positions[i + 1] > 3) {
                positions[i] = (Math.random() - 0.5) * (rackCols * (rackWidth + 0.3));
                positions[i + 1] = 0.1;
                positions[i + 2] = (Math.random() - 0.5) * (rackRows * (rackDepth + aisleSpacing));
            }
        }

        this.cfdParticles.geometry.attributes.position.needsUpdate = true;
    }

    handleResize() {
        window.addEventListener('resize', () => {
            const width = this.canvas.parentElement.clientWidth;
            const height = this.canvas.parentElement.clientHeight;
            
            this.camera.aspect = width / height;
            this.camera.updateProjectionMatrix();
            
            this.renderer.setSize(width, height);
        });
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    const previewScene = new PreviewDataCenter3D('preview-canvas');
    
    console.log('Preview Data Center 3D initialized');
});
