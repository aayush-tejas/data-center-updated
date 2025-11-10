// Advanced 3D Data Center Visualization with Three.js and WebGL
class DataCenter3D {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.racks = [];
        this.fans = [];
        this.powerUnits = [];
    this.ground = null; // legacy; replaced by roomGroup
    this.roomGroup = null;
        // Animated cable materials registry
        this.animatedCableMaterials = [];
        // Power upstream visuals
        this.generatorGroup = null;
        this.feederGroup = null;
        // Generator ambience
        this.generatorAudioCtx = null;
        this.generatorHum = null;
        this.generatorGain = null;
        this.generatorAudioEnabled = false;
        this.currentGeneratorLoadRatio = 0;
        this.isRotating = true;
        this.lightingLevel = 75;
        
        // Configuration
        this.config = {
            racks: 24,
            rackRows: 6,
            rackCols: 4,
            groundSize: 50,
            rackHeight: 4,
            fanSpeed: 0.05,
            groundRotationSpeed: 0.001, // legacy
            coolingType: 'air', // Default cooling type
            room: { width: 60, depth: 40, height: 16 },
            powerCapacity: 2400, // kW
            generatorCapacity: 3200 // kW
        };
        this.config.redundancyLevel = 'n';
        this.baseRackCount = this.config.racks;
        // Visual tuning knobs (defaults)
        this.tuning = {
            aisleSpacing: 6,
            containmentOpacity: 0.15,
            buswayA: 0xd83f1e,
            buswayB: 0x10b981,
            cableThickness: 0.03,
            cableSag: 1.0,
            cfdEnabled: true,
            feederThickness: 0.08,
            cableFlowSpeed: 1.0
        };
        this.autoOrbitAngle = 0;
    this.cameraOrbitRadius = 45;
        
        this.init();
    }

    init() {
        this.setupScene();
        this.setupLights();
    this.createRoom();
        this.createDataCenterEnvironment();
        this.setupControls();
        // Add mouse interaction
        this.setupMouseInteraction();
        
        // Add particle effects
        this.createAmbientParticles();
        
        this.animate();
        this.setupEventListeners();
    }

    setupScene() {
        const canvas = document.getElementById('webgl-canvas');
        const container = document.getElementById('scene-3d');
        
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0a);
        this.scene.fog = new THREE.Fog(0x0a0a0a, 50, 200);

        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            container.clientWidth / container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(30, 25, 30);
        this.camera.lookAt(0, 0, 0);

        // Create renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;

        // Handle resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    setupLights() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
        this.scene.add(ambientLight);

        // Main directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(20, 30, 20);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 100;
        directionalLight.shadow.camera.left = -25;
        directionalLight.shadow.camera.right = 25;
        directionalLight.shadow.camera.top = 25;
        directionalLight.shadow.camera.bottom = -25;
        this.scene.add(directionalLight);
        this.directionalLight = directionalLight;

        // Point lights for dramatic effect
        const pointLight1 = new THREE.PointLight(0x00ff88, 0.5, 30);
        pointLight1.position.set(10, 15, 10);
        this.scene.add(pointLight1);

        const pointLight2 = new THREE.PointLight(0xff4444, 0.3, 25);
        pointLight2.position.set(-10, 12, -10);
        this.scene.add(pointLight2);

        // Spot lights for racks
        const spotLight = new THREE.SpotLight(0xffffff, 0.8);
        spotLight.position.set(0, 25, 0);
        spotLight.angle = Math.PI / 4;
        spotLight.penumbra = 0.1;
        spotLight.decay = 2;
        spotLight.distance = 40;
        spotLight.castShadow = true;
        this.scene.add(spotLight);
        this.spotLight = spotLight;
    }

    createRoom() {
        // Group to hold room elements
        this.roomGroup = new THREE.Group();
        this.scene.add(this.roomGroup);

        const { width, depth, height } = this.config.room;

        // Floor
        const floorGeo = new THREE.PlaneGeometry(width, depth);
        const floorMat = new THREE.MeshPhongMaterial({ color: 0x1a1a1a, shininess: 10 });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.roomGroup.add(floor);

        // Floor grid helper (tiles)
        const grid = new THREE.GridHelper(width, Math.floor(width/2), 0x333333, 0x2a2a2a);
        grid.position.y = 0.01;
        this.roomGroup.add(grid);

        // Walls
        const wallMat = new THREE.MeshPhongMaterial({ color: 0x202225, side: THREE.BackSide, shininess: 5 });
        const wallsGeo = new THREE.BoxGeometry(width, height, depth);
        const walls = new THREE.Mesh(wallsGeo, wallMat);
        walls.position.y = height/2;
        walls.receiveShadow = true;
        walls.castShadow = false;
        this.roomGroup.add(walls);

        // Cable tray (simple beam along ceiling)
        const trayGeo = new THREE.BoxGeometry(width - 6, 0.2, 0.6);
        const trayMat = new THREE.MeshPhongMaterial({ color: 0x3a3d41, shininess: 50 });
        const tray = new THREE.Mesh(trayGeo, trayMat);
        tray.position.set(0, height - 1.2, -depth/4);
        tray.castShadow = true;
        this.roomGroup.add(tray);

        // Door (cutout effect via simple visual plane)
        const doorGeo = new THREE.PlaneGeometry(3, 6);
        const doorMat = new THREE.MeshPhongMaterial({ color: 0x303337, shininess: 20 });
        const door = new THREE.Mesh(doorGeo, doorMat);
        door.position.set(-width/2 + 0.01, 3, depth/4);
        door.rotation.y = Math.PI / 2;
        this.roomGroup.add(door);

        // Add ceiling panel lights via existing createCeiling
        this.createCeiling();
    }

    createDataCenterEnvironment() {
        this.createServerRacks();
        this.createCoolingFans();
        this.createPowerUnits();
        this.createCeiling();
        // New room infrastructure
        this.updateRoomSizeFromLayout();
        this.createRaisedFloor();
        this.createAisleZones();
        this.createContainmentPanels();
        this.createCRACRows();
        this.createBusways();
        // Upstream power - generator visuals and feeders to busways
        this.createGenerator();
        this.createFeederCables();
        this.createLadderRackAndSwitches();
        this.createEnvironmentEffects();
        // CFD streams per aisle
        if (this.tuning.cfdEnabled) this.createCFDStreams();
        
        // Add airflow visualization after all components are created
        setTimeout(() => {
            this.createAirflowVisualization();
        }, 1000); // Delay to ensure all animations are set up
    }

    createServerRacks() {
        // Use unified grid params so all subsystems align
        const grid = this.getRackGridParams();
        const total = Math.max(0, this.config.racks | 0);

        // Create all racks first without animation
        const racksToAnimate = [];
        for (let i = 0; i < total; i++) {
            const row = Math.floor(i / grid.cols);
            const col = i % grid.cols;
            const x = grid.startX + col * grid.spacing;
            const z = grid.startZ + row * grid.spacing;

            const rack = this.createServerRack(x, z);
            rack.userData.originalPos = { x, y: 0, z };
            rack.scale.set(0, 0, 0);
            rack.position.y = -10;

            this.racks.push(rack);
            this.scene.add(rack);
            racksToAnimate.push({ rack, delay: i * 50 });
        }

        // Batch animate using single timeline
        this.batchAnimateRacks(racksToAnimate);
    }

    batchAnimateRacks(items) {
        // Use RAF for smooth entrance instead of individual anime instances
        let startTime = performance.now();

        const animateFrame = (currentTime) => {
            const elapsed = currentTime - startTime;

            items.forEach(({ rack, delay }) => {
                const t = Math.max(0, Math.min(1, (elapsed - delay) / 800));
                if (t > 0 && t < 1) {
                    // Ease-out cubic
                    const eased = 1 - Math.pow(1 - t, 3);
                    rack.scale.setScalar(eased);
                    rack.position.y = -10 + 10 * eased;
                    rack.rotation.y = Math.PI * 2 * (1 - eased);
                } else if (t >= 1) {
                    rack.scale.set(1, 1, 1);
                    rack.position.y = 0;
                    rack.rotation.y = 0;
                }
            });

            if (items.length && elapsed < items[items.length - 1].delay + 800) {
                requestAnimationFrame(animateFrame);
            }
        };

        if (items.length) {
            requestAnimationFrame(animateFrame);
        }
    }

    addRackBreathingAnimation(rack) {
        anime({
            targets: rack.position,
            y: [0, 0.1, 0],
            duration: 3000 + Math.random() * 2000,
            loop: true,
            easing: 'easeInOutSine',
            delay: Math.random() * 1000
        });

        anime({
            targets: rack.rotation,
            y: [0, 0.02, 0, -0.02, 0],
            duration: 8000 + Math.random() * 4000,
            loop: true,
            easing: 'easeInOutSine'
        });
    }

    createServerRack(x, z) {
        const rackGroup = new THREE.Group();
        rackGroup.position.set(x, 0, z);

        // Main rack structure with professional texture
        const rackGeometry = new THREE.BoxGeometry(2, this.config.rackHeight, 1);
        const rackMaterial = new THREE.MeshPhongMaterial({
            color: 0x2a2a2a,
            shininess: 80,
            specular: 0x444444
        });

        // Add subtle texture using UV mapping simulation
        rackMaterial.transparent = false;
        rackMaterial.opacity = 1.0;

        const rackMesh = new THREE.Mesh(rackGeometry, rackMaterial);
        rackMesh.position.y = this.config.rackHeight / 2;
        rackMesh.castShadow = true;
        rackMesh.receiveShadow = true;
        rackMesh.userData.isRack = true; // Mark for interaction
        rackGroup.add(rackMesh);

        // Add front panel with ventilation pattern
        const frontPanelGeometry = new THREE.PlaneGeometry(1.9, this.config.rackHeight - 0.2);
        const frontPanelMaterial = new THREE.MeshPhongMaterial({
            color: 0x1a1a1a,
            shininess: 100,
            specular: 0x333333,
            transparent: true,
            opacity: 0.95
        });

        const frontPanel = new THREE.Mesh(frontPanelGeometry, frontPanelMaterial);
        frontPanel.position.set(0, this.config.rackHeight / 2, 0.51);
        frontPanel.userData.isRack = true;
        rackGroup.add(frontPanel);

        // Add side ventilation grilles
        const ventGeometry = new THREE.PlaneGeometry(0.9, this.config.rackHeight - 0.5);
        const ventMaterial = new THREE.MeshPhongMaterial({
            color: 0x0a0a0a,
            shininess: 60,
            transparent: true,
            opacity: 0.8
        });

        const leftVent = new THREE.Mesh(ventGeometry, ventMaterial);
        leftVent.position.set(-0.95, this.config.rackHeight / 2, 0);
        leftVent.rotation.y = Math.PI / 2;
        rackGroup.add(leftVent);

        const rightVent = new THREE.Mesh(ventGeometry, ventMaterial);
        rightVent.position.set(0.95, this.config.rackHeight / 2, 0);
        rightVent.rotation.y = -Math.PI / 2;
        rackGroup.add(rightVent);

        // Server units (LED indicators)
        this.createServerUnits(rackGroup);

        // Power cables
        this.createPowerCables(rackGroup);

        return rackGroup;
    }

    createServerUnits(rackGroup) {
        const units = 8;
        const unitHeight = this.config.rackHeight / units;

        for (let i = 0; i < units; i++) {
            // LED indicators
            const ledGeometry = new THREE.BoxGeometry(0.1, 0.05, 0.05);
            const isActive = Math.random() > 0.3;
            const ledColor = isActive ? (Math.random() > 0.5 ? 0x00ff00 : 0xff4444) : 0x444444;
            const ledMaterial = new THREE.MeshPhongMaterial({
                color: ledColor,
                emissive: isActive ? (Math.random() > 0.5 ? 0x004400 : 0x440000) : 0x000000,
                shininess: 100
            });

            const led = new THREE.Mesh(ledGeometry, ledMaterial);
            led.position.set(1.05, 0.5 + i * unitHeight, 0);
            rackGroup.add(led);

            // Animate LED blinking
            if (isActive) {
                this.animateLED(led);
            }
        }
    }

    animateLED(led) {
        const originalEmissive = new THREE.Color().copy(led.material.emissive);
        const originalColor = new THREE.Color().copy(led.material.color);

        // Store original values
        led.userData.originalEmissive = originalEmissive;
        led.userData.originalColor = originalColor;

        // Multi-phase LED animation
        anime({
            targets: { intensity: 1, colorShift: 0 },
            intensity: [1, 0.1, 1, 0.8, 1],
            colorShift: [0, 0.2, 0, 0.1, 0],
            duration: 1500 + Math.random() * 2000,
            loop: true,
            easing: 'easeInOutSine',
            update: (anim) => {
                const intensity = anim.animations[0].currentValue;
                const colorShift = anim.animations[1].currentValue;

                // Animate emissive intensity
                led.material.emissive.copy(originalEmissive).multiplyScalar(intensity);

                // Subtle color shifting for more realistic LED effect
                const shiftedColor = originalColor.clone();
                shiftedColor.r += colorShift * 0.2;
                shiftedColor.g += colorShift * 0.1;
                led.material.color.copy(shiftedColor);

                // Scale effect for visual impact
                const scale = 1 + intensity * 0.1;
                led.scale.setScalar(scale);
            }
        });
    }

    createPowerCables(rackGroup) {
        // Find nearest power unit for this rack
        const rackPosition = rackGroup.position;
        let nearestPowerUnit = null;
        let minDistance = Infinity;

        this.powerUnits.forEach(powerUnit => {
            const distance = rackPosition.distanceTo(powerUnit.position);
            if (distance < minDistance) {
                minDistance = distance;
                nearestPowerUnit = powerUnit;
            }
        });

        if (nearestPowerUnit) {
            // Create power cable using curve from rack to power unit
            const startPoint = new THREE.Vector3(0, 0, -0.6);
            const endPoint = new THREE.Vector3()
                .copy(nearestPowerUnit.position)
                .sub(rackPosition)
                .add(new THREE.Vector3(0, 0.5, 0));

            // Create curved path
            const midPoint1 = new THREE.Vector3()
                .lerpVectors(startPoint, endPoint, 0.3)
                .add(new THREE.Vector3(0, -1, 0));

            const midPoint2 = new THREE.Vector3()
                .lerpVectors(startPoint, endPoint, 0.7)
                .add(new THREE.Vector3(0, -0.5, 0));

            const curve = new THREE.CatmullRomCurve3([
                startPoint,
                midPoint1,
                midPoint2,
                endPoint
            ]);

            const tubeGeometry = new THREE.TubeGeometry(curve, 24, 0.045, 10, false);
            const cableMaterial = this.createAnimatedCableMaterial(0x2d3748);

            const cable = new THREE.Mesh(tubeGeometry, cableMaterial);
            rackGroup.add(cable);

            // Store reference for cleanup
            rackGroup.userData.powerCable = cable;
        }
    }

    calculateOptimalFanCount() {
        // Dynamic fan count: 1 fan per 4-6 racks, minimum 4
        return Math.max(4, Math.ceil(this.config.racks / 5));
    }

    createCoolingFans(fanCount = null) {
        this.fans.forEach(fan => this.scene.remove(fan));
        this.fans = [];

        const count = fanCount || this.calculateOptimalFanCount();
        const fanPositions = this.calculateFanPositions(
            count,
            Math.max(this.config.rackRows, this.config.rackCols)
        );

        fanPositions.forEach((pos, index) => {
            const fan = this.createCoolingFan(pos[0], pos[1], pos[2]);
            this.fans.push(fan);
            this.scene.add(fan);

            // Enhanced fan appearance animation
            fan.scale.set(0, 0, 0);
            fan.rotation.x = Math.PI;
            fan.position.y += 20;

            const delay = index * 200 + Math.random() * 300;

            // Drop and bounce animation
            anime({
                targets: fan.position,
                y: pos[1],
                duration: 1200,
                delay: delay,
                easing: 'easeOutBounce'
            });

            // Spin and scale animation
            anime({
                targets: fan.rotation,
                x: [Math.PI, 0],
                duration: 1000,
                delay: delay + 200,
                easing: 'easeOutCubic'
            });

            anime({
                targets: fan.scale,
                x: [0, 1.3, 1],
                y: [0, 1.3, 1],
                z: [0, 1.3, 1],
                duration: 1000,
                delay: delay + 400,
                easing: 'easeOutElastic(1, 0.5)'
            });

            // Add orbital motion
            setTimeout(() => {
                this.addFanOrbitalAnimation(fan, pos, index);
            }, delay + 1500);
        });
    }

    createCoolingFansWithCount(count) {
        const numeric = Number(count);
        const normalized = Number.isFinite(numeric) ? Math.max(1, Math.round(numeric)) : undefined;
        this.createCoolingFans(normalized);
    }

    calculateCoolingPositions(count, radius) {
        const positions = [];

        if (count <= 4) {
            // Place at corners for small counts
            const corners = [
                [-radius, 2, -radius],
                [radius, 2, -radius],
                [-radius, 2, radius],
                [radius, 2, radius]
            ];
            return corners.slice(0, count);
        }

        // For larger counts, distribute around perimeter
        for (let i = 0; i < count; i++) {
            const angle = (i * 2 * Math.PI) / count;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            positions.push([x, 2, z]);
        }

        return positions;
    }

    calculateFanPositions(fanCount, maxDimension) {
        const positions = [];
        const radius = Math.max(20, maxDimension * 3); // Dynamic radius based on layout
        
        // Place fans in a circle around the data center
        for (let i = 0; i < fanCount; i++) {
            const angle = (i * 2 * Math.PI) / fanCount;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            const y = 8; // Consistent height for all fans
            
            positions.push([x, y, z]);
        }
        
        return positions;
    }

    addFanOrbitalAnimation(fan, originalPos, index) {
        const radius = 1.5;
        const speed = 0.001 + Math.random() * 0.001;
        const offset = index * 0.5;
        
        // Store original position
        fan.userData.originalPos = new THREE.Vector3(originalPos[0], originalPos[1], originalPos[2]);
        fan.userData.orbitRadius = radius;
        fan.userData.orbitSpeed = speed;
        fan.userData.orbitOffset = offset;
        
        // Subtle vertical bobbing
        anime({
            targets: fan.position,
            y: [originalPos[1], originalPos[1] + 0.5, originalPos[1]],
            duration: 4000 + Math.random() * 2000,
            loop: true,
            easing: 'easeInOutSine',
            delay: Math.random() * 2000
        });
    }

    setupMouseInteraction() {
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.hoveredObject = null;
        
        this.renderer.domElement.addEventListener('mousemove', (event) => {
            const rect = this.renderer.domElement.getBoundingClientRect();
            this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
            
            this.raycaster.setFromCamera(this.mouse, this.camera);
            const intersects = this.raycaster.intersectObjects(this.scene.children, true);
            
            // Reset previous hover
            if (this.hoveredObject) {
                this.resetHoverEffect(this.hoveredObject);
                this.hoveredObject = null;
            }
            
            // Apply hover effect to new object
            if (intersects.length > 0) {
                const object = intersects[0].object;
                if (object.userData.isRack || object.userData.isFan || object.userData.isPower) {
                    this.hoveredObject = object;
                    this.applyHoverEffect(object);
                }
            }
        });
    }
    
    applyHoverEffect(object) {
        if (!object.userData.originalEmissive) {
            object.userData.originalEmissive = object.material.emissive.clone();
        }
        
        // Enhance emissive glow on hover
        object.material.emissive.setHex(0x0088ff);
        
        // Scale animation
        anime({
            targets: object.scale,
            x: object.scale.x * 1.05,
            y: object.scale.y * 1.05,
            z: object.scale.z * 1.05,
            duration: 200,
            easing: 'easeOutCubic'
        });
    }
    
    resetHoverEffect(object) {
        if (object.userData.originalEmissive) {
            object.material.emissive.copy(object.userData.originalEmissive);
        }
        
        // Reset scale
        anime({
            targets: object.scale,
            x: object.scale.x / 1.05,
            y: object.scale.y / 1.05,
            z: object.scale.z / 1.05,
            duration: 200,
            easing: 'easeOutCubic'
        });
    }

    createAmbientParticles() {
        const particleCount = 200;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const velocities = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // Random positions within the data center
            positions[i3] = (Math.random() - 0.5) * 100;
            positions[i3 + 1] = Math.random() * 30;
            positions[i3 + 2] = (Math.random() - 0.5) * 100;
            
            // Subtle blue/white colors
            colors[i3] = 0.5 + Math.random() * 0.5;     // R
            colors[i3 + 1] = 0.7 + Math.random() * 0.3; // G
            colors[i3 + 2] = 1.0;                       // B
            
            // Random velocities
            velocities[i3] = (Math.random() - 0.5) * 0.02;
            velocities[i3 + 1] = Math.random() * 0.01;
            velocities[i3 + 2] = (Math.random() - 0.5) * 0.02;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 0.5,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });
        
        this.particles = new THREE.Points(geometry, material);
        this.particles.userData.velocities = velocities;
        this.scene.add(this.particles);
    }

    addPowerPulseAnimation(powerUnit) {
        // Subtle scale pulsing to simulate power flow
        anime({
            targets: powerUnit.scale,
            x: [1, 1.02, 1],
            y: [1, 1.02, 1],
            z: [1, 1.02, 1],
            duration: 2000 + Math.random() * 1000,
            loop: true,
            easing: 'easeInOutSine',
            delay: Math.random() * 1000
        });
        
        // Subtle rotation oscillation
        anime({
            targets: powerUnit.rotation,
            y: [0, 0.05, 0, -0.05, 0],
            duration: 6000 + Math.random() * 2000,
            loop: true,
            easing: 'easeInOutSine'
        });
    }

    createCoolingFan(x, y, z) {
        const fanGroup = new THREE.Group();
        fanGroup.position.set(x, y, z);

        // Fan housing with industrial texture
        const housingGeometry = new THREE.CylinderGeometry(1.5, 1.5, 0.5, 16);
        const housingMaterial = new THREE.MeshPhongMaterial({
            color: 0x4a4a4a,
            shininess: 120,
            specular: 0x666666
        });
        
        const housing = new THREE.Mesh(housingGeometry, housingMaterial);
        housing.castShadow = true;
        housing.userData.isFan = true; // Mark for interaction
        fanGroup.add(housing);

        // Add fan housing rim for detail
        const rimGeometry = new THREE.CylinderGeometry(1.55, 1.55, 0.1, 16);
        const rimMaterial = new THREE.MeshPhongMaterial({
            color: 0x2a2a2a,
            shininess: 150,
            specular: 0x555555
        });
        
        const rim = new THREE.Mesh(rimGeometry, rimMaterial);
        rim.position.y = 0.25;
        housing.add(rim);

        // Add intake grille
        const grilleGeometry = new THREE.CylinderGeometry(1.4, 1.4, 0.02, 32);
        const grilleMaterial = new THREE.MeshPhongMaterial({
            color: 0x1a1a1a,
            shininess: 80,
            transparent: true,
            opacity: 0.9
        });
        
        const grille = new THREE.Mesh(grilleGeometry, grilleMaterial);
        grille.position.y = 0.26;
        housing.add(grille);

        // Fan blades with professional finish
        const bladesGroup = new THREE.Group();
        for (let i = 0; i < 4; i++) {
            const bladeGeometry = new THREE.BoxGeometry(0.1, 1.2, 0.05);
            const bladeMaterial = new THREE.MeshPhongMaterial({
                color: 0x6a6a6a,
                shininess: 140,
                specular: 0x888888
            });
            
            const blade = new THREE.Mesh(bladeGeometry, bladeMaterial);
            blade.position.set(0.5, 0, 0);
            blade.rotation.y = (i * Math.PI) / 2;
            blade.castShadow = true;
            bladesGroup.add(blade);
        }
        
        // Add center hub
        const hubGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.1, 8);
        const hubMaterial = new THREE.MeshPhongMaterial({
            color: 0x2a2a2a,
            shininess: 160,
            specular: 0x666666
        });
        
        const hub = new THREE.Mesh(hubGeometry, hubMaterial);
        hub.rotation.x = Math.PI / 2;
        bladesGroup.add(hub);
        
        fanGroup.add(bladesGroup);
        fanGroup.userData.blades = bladesGroup;

        // Add fan glow
        this.createFanGlow(fanGroup);

        return fanGroup;
    }

    createFanGlow(fanGroup) {
        const glowGeometry = new THREE.CylinderGeometry(2, 2, 0.1, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.1
        });
        
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.position.y = -0.3;
        fanGroup.add(glow);
        fanGroup.userData.glow = glow;
    }

    createPowerUnits() {
        // Clear existing power units
        this.powerUnits.forEach(unit => this.scene.remove(unit));
        this.powerUnits = [];
        
        // Calculate power unit placement based on rack configuration
        const rackRows = this.config.rackRows;
        const rackCols = this.config.rackCols;
        
        // Dynamic power unit count (1 unit per 6-8 racks, minimum 2)
        const powerCount = Math.max(2, Math.ceil(this.config.racks / 6));
        
        // Calculate power unit positions at strategic locations
        const powerPositions = this.calculatePowerPositions(powerCount, rackRows, rackCols);

        powerPositions.forEach((pos, index) => {
            const powerUnit = this.createPowerUnit(pos[0], pos[1], pos[2]);
            this.powerUnits.push(powerUnit);
            this.scene.add(powerUnit);

            // Enhanced power unit appearance animation
            powerUnit.scale.set(0, 0, 0);
            powerUnit.rotation.y = Math.PI * 1.5;
            powerUnit.position.y = -5;
            
            const delay = index * 300 + Math.random() * 200;
            
            // Rise from ground animation
            anime({
                targets: powerUnit.position,
                y: [pos[1] - 5, pos[1]],
                duration: 1000,
                delay: delay,
                easing: 'easeOutQuint'
            });
            
            // Rotation unfold animation
            anime({
                targets: powerUnit.rotation,
                y: [Math.PI * 1.5, 0],
                duration: 1200,
                delay: delay + 200,
                easing: 'easeOutCubic'
            });
            
            // Scale with power surge effect
            anime({
                targets: powerUnit.scale,
                x: [0, 1.5, 1],
                y: [0, 1.5, 1],
                z: [0, 1.5, 1],
                duration: 800,
                delay: delay + 400,
                easing: 'easeOutElastic(1, .4)'
            });
            
            // Add power pulse animation
            setTimeout(() => {
                this.addPowerPulseAnimation(powerUnit);
            }, delay + 1500);
        });
    }

    calculatePowerPositions(powerCount, rackRows, rackCols) {
        const positions = [];
        const rackSpacing = this.getRackGridParams().spacing;
        const powerOffset = this.getRackGridParams().spacing; // Distance from rack perimeter
        
        // Calculate rack area bounds
        const rackAreaWidth = (rackCols - 1) * rackSpacing;
        const rackAreaDepth = (rackRows - 1) * rackSpacing;
        
        if (powerCount <= 4) {
            // Place at corners for small configurations
            const corners = [
                [-rackAreaWidth/2 - powerOffset, 0, -rackAreaDepth/2 - powerOffset],
                [rackAreaWidth/2 + powerOffset, 0, -rackAreaDepth/2 - powerOffset],
                [-rackAreaWidth/2 - powerOffset, 0, rackAreaDepth/2 + powerOffset],
                [rackAreaWidth/2 + powerOffset, 0, rackAreaDepth/2 + powerOffset]
            ];
            
            for (let i = 0; i < Math.min(powerCount, 4); i++) {
                positions.push(corners[i]);
            }
        } else {
            // Distribute around perimeter for larger configurations
            const perimeter = 2 * (rackAreaWidth + rackAreaDepth) + 4 * powerOffset;
            const spacing = perimeter / powerCount;
            
            for (let i = 0; i < powerCount; i++) {
                const progress = (i * spacing) / perimeter;
                let x, z;
                
                if (progress < 0.25) {
                    // Top edge
                    const edgeProgress = progress * 4;
                    x = -rackAreaWidth/2 + edgeProgress * rackAreaWidth;
                    z = -rackAreaDepth/2 - powerOffset;
                } else if (progress < 0.5) {
                    // Right edge
                    const edgeProgress = (progress - 0.25) * 4;
                    x = rackAreaWidth/2 + powerOffset;
                    z = -rackAreaDepth/2 + edgeProgress * rackAreaDepth;
                } else if (progress < 0.75) {
                    // Bottom edge
                    const edgeProgress = (progress - 0.5) * 4;
                    x = rackAreaWidth/2 - edgeProgress * rackAreaWidth;
                    z = rackAreaDepth/2 + powerOffset;
                } else {
                    // Left edge
                    const edgeProgress = (progress - 0.75) * 4;
                    x = -rackAreaWidth/2 - powerOffset;
                    z = rackAreaDepth/2 - edgeProgress * rackAreaDepth;
                }
                
                positions.push([x, 0, z]);
            }
        }
        
        return positions;
    }

    createPowerUnit(x, y, z) {
        const powerGroup = new THREE.Group();
        powerGroup.position.set(x, y, z);

        // Main power unit with industrial texture
        const unitGeometry = new THREE.BoxGeometry(3, 2, 1.5);
        const unitMaterial = new THREE.MeshPhongMaterial({
            color: 0x3a3a3a,
            shininess: 90,
            specular: 0x555555
        });
        
        const unit = new THREE.Mesh(unitGeometry, unitMaterial);
        unit.position.y = 1;
        unit.castShadow = true;
        unit.receiveShadow = true;
        unit.userData.isPower = true; // Mark for interaction
        powerGroup.add(unit);

        // Add control panel
        const panelGeometry = new THREE.PlaneGeometry(1.5, 0.8);
        const panelMaterial = new THREE.MeshPhongMaterial({
            color: 0x1a1a1a,
            shininess: 150,
            specular: 0x333333,
            emissive: 0x002200,
            emissiveIntensity: 0.1
        });
        
        const controlPanel = new THREE.Mesh(panelGeometry, panelMaterial);
        controlPanel.position.set(0, 1.2, 0.76);
        powerGroup.add(controlPanel);

        // Add ventilation grilles
        const ventGrillGeometry = new THREE.PlaneGeometry(2.8, 0.4);
        const ventGrillMaterial = new THREE.MeshPhongMaterial({
            color: 0x0a0a0a,
            shininess: 60,
            transparent: true,
            opacity: 0.85
        });
        
        const topVent = new THREE.Mesh(ventGrillGeometry, ventGrillMaterial);
        topVent.position.set(0, 1.8, 0);
        topVent.rotation.x = -Math.PI / 2;
        powerGroup.add(topVent);

        const sideVent = new THREE.Mesh(ventGrillGeometry, ventGrillMaterial);
        sideVent.position.set(1.51, 1, 0);
        sideVent.rotation.y = Math.PI / 2;
        sideVent.rotation.z = Math.PI / 2;
        powerGroup.add(sideVent);

        // Power outlets with professional finish
        for (let i = 0; i < 6; i++) {
            const outletGeometry = new THREE.CylinderGeometry(0.12, 0.08, 0.15, 8);
            const outletMaterial = new THREE.MeshPhongMaterial({
                color: 0x2a2a2a,
                shininess: 130,
                specular: 0x444444
            });
            
            const outlet = new THREE.Mesh(outletGeometry, outletMaterial);
            outlet.position.set(
                -1.2 + (i * 0.4), 
                0.3, 
                0.76
            );
            outlet.rotation.x = Math.PI / 2;
            outlet.castShadow = true;
            powerGroup.add(outlet);

            // Add outlet cover
            const coverGeometry = new THREE.CylinderGeometry(0.15, 0.15, 0.02, 8);
            const coverMaterial = new THREE.MeshPhongMaterial({
                color: 0x1a1a1a,
                shininess: 100,
                specular: 0x333333
            });
            
            const cover = new THREE.Mesh(coverGeometry, coverMaterial);
            cover.position.set(
                -1.2 + (i * 0.4), 
                0.35, 
                0.77
            );
            cover.rotation.x = Math.PI / 2;
            powerGroup.add(cover);
        }

        // Add status LED indicators
        for (let i = 0; i < 3; i++) {
            const ledGeometry = new THREE.SphereGeometry(0.03, 8, 8);
            const ledMaterial = new THREE.MeshPhongMaterial({
                color: i === 0 ? 0x00ff00 : i === 1 ? 0xffaa00 : 0x0088ff,
                emissive: i === 0 ? 0x002200 : i === 1 ? 0x221100 : 0x001122,
                emissiveIntensity: 0.3,
                shininess: 200
            });
            
            const led = new THREE.Mesh(ledGeometry, ledMaterial);
            led.position.set(-0.5 + (i * 0.3), 1.5, 0.76);
            powerGroup.add(led);
            
            // Animate the LEDs
            this.animatePowerLED(led, i);
        }

        return powerGroup;
    }

    animatePowerLED(led, index) {
        const originalEmissive = new THREE.Color().copy(led.material.emissive);
        
        anime({
            targets: { intensity: 1 },
            intensity: [1, 0.3, 1, 0.8, 1],
            duration: 1500 + index * 300,
            loop: true,
            easing: 'easeInOutSine',
            update: (anim) => {
                const intensity = anim.animations[0].currentValue;
                led.material.emissive.copy(originalEmissive).multiplyScalar(intensity);
            }
        });
    }

    createCeiling() {
        // Create ceiling structure
        const ceilingGeometry = new THREE.BoxGeometry(60, 0.5, 60);
        const ceilingMaterial = new THREE.MeshPhongMaterial({
            color: 0x222222,
            transparent: true,
            opacity: 0.3
        });
        
        const ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial);
        ceiling.position.y = 15;
        ceiling.receiveShadow = true;
        this.scene.add(ceiling);

        // Add ceiling lights
        this.createCeilingLights();
    }

    createCeilingLights() {
        const lightPositions = [
            [-10, 14.5, -10], [10, 14.5, -10], [-10, 14.5, 10], [10, 14.5, 10], [0, 14.5, 0]
        ];

        lightPositions.forEach(pos => {
            const lightGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.2, 16);
            const lightMaterial = new THREE.MeshPhongMaterial({
                color: 0xffffaa,
                emissive: 0x444422,
                shininess: 100
            });
            
            const light = new THREE.Mesh(lightGeometry, lightMaterial);
            light.position.set(pos[0], pos[1], pos[2]);
            this.scene.add(light);

            // Animate light glow
            const originalEmissive = new THREE.Color().copy(light.material.emissive);
            anime({
                targets: { intensity: 1 },
                intensity: [0.5, 1, 0.5],
                duration: 4000 + Math.random() * 2000,
                loop: true,
                easing: 'easeInOutSine',
                update: (anim) => {
                    const intensity = anim.animations[0].currentValue;
                    light.material.emissive.copy(originalEmissive).multiplyScalar(intensity);
                }
            });
        });
    }

    createEnvironmentEffects() {
        // Create particle system for ambient effects
        this.createParticleSystem();
    }

    createParticleSystem() {
        const particleCount = 100;
        const particles = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 100;
            positions[i * 3 + 1] = Math.random() * 30;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 100;

            colors[i * 3] = Math.random();
            colors[i * 3 + 1] = Math.random() * 0.5 + 0.5;
            colors[i * 3 + 2] = 1;
        }

        particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particles.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const particleMaterial = new THREE.PointsMaterial({
            size: 0.1,
            vertexColors: true,
            transparent: true,
            opacity: 0.6
        });

        this.particles = new THREE.Points(particles, particleMaterial);
        this.scene.add(this.particles);
    }

    setupControls() {
        // Mouse controls for camera
        this.setupMouseControls();
    }

    setupMouseControls() {
        const canvas = this.renderer.domElement;
        let isMouseDown = false;
        let mouseX = 0;
        let mouseY = 0;

        canvas.addEventListener('mousedown', (event) => {
            isMouseDown = true;
            mouseX = event.clientX;
            mouseY = event.clientY;
        });

        canvas.addEventListener('mouseup', () => {
            isMouseDown = false;
        });

        canvas.addEventListener('mousemove', (event) => {
            if (!isMouseDown) return;

            const deltaX = event.clientX - mouseX;
            const deltaY = event.clientY - mouseY;

            // Rotate camera around the scene
            const spherical = new THREE.Spherical();
            spherical.setFromVector3(this.camera.position);
            spherical.theta -= deltaX * 0.01;
            spherical.phi += deltaY * 0.01;
            spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.phi));

            this.camera.position.setFromSpherical(spherical);
            this.camera.lookAt(0, 5, 0);

            mouseX = event.clientX;
            mouseY = event.clientY;
        });

        // Zoom controls
        canvas.addEventListener('wheel', (event) => {
            const distance = this.camera.position.length();
            const newDistance = Math.max(10, Math.min(100, distance + event.deltaY * 0.01));
            this.camera.position.normalize().multiplyScalar(newDistance);
        });
    }

    animate() {
        // Schedule next frame first to ensure loop continues
        requestAnimationFrame(() => this.animate());

        if (!this.renderer || !this.scene || !this.camera) {
            console.warn('Animation skipped: renderer, scene, or camera not initialized');
            return;
        }

        try {
            const time = Date.now() * 0.001;

        // Auto-orbit camera instead of rotating ground
        if (this.isRotating) {
            this.autoOrbitAngle += 0.002;
            const radius = this.cameraOrbitRadius || 45;
            const y = 18 + Math.sin(time * 0.3) * 2;
            this.camera.position.set(Math.cos(this.autoOrbitAngle) * radius, y, Math.sin(this.autoOrbitAngle) * radius);
            this.camera.lookAt(0, 5, 0);
        }

        // Enhanced fan animations
        this.fans.forEach((fan, index) => {
            if (fan.userData.blades) {
                // Variable fan speed based on time and index
                const speedMultiplier = 1 + Math.sin(time + index) * 0.3;
                fan.userData.blades.rotation.y += this.config.fanSpeed * speedMultiplier;
            }
            
            if (fan.userData.glow) {
                fan.userData.glow.material.opacity = 0.1 + Math.sin(time * 2 + index) * 0.05;
            }
            
            // Orbital motion around original position
            if (fan.userData.originalPos && fan.userData.orbitRadius) {
                const orbitTime = time * fan.userData.orbitSpeed + fan.userData.orbitOffset;
                const orbitX = Math.cos(orbitTime) * fan.userData.orbitRadius;
                const orbitZ = Math.sin(orbitTime) * fan.userData.orbitRadius;
                
                fan.position.x = fan.userData.originalPos.x + orbitX;
                fan.position.z = fan.userData.originalPos.z + orbitZ;
            }
        });

        // Enhanced rack animations
        this.racks.forEach((rack, index) => {
            // Subtle electromagnetic field effect
            const fieldIntensity = Math.sin(time * 2 + index * 0.5) * 0.01;
            rack.position.x += fieldIntensity;
            rack.position.z += Math.cos(time * 1.5 + index * 0.7) * 0.01;
        });

        // Animate particles with more dynamics
        if (this.particles) {
            this.particles.rotation.y += 0.001;
            this.particles.rotation.x += Math.sin(time * 0.5) * 0.0005;
            
            // Update particle positions for swirling effect
            const positions = this.particles.geometry.attributes.position;
            if (positions) {
                for (let i = 0; i < positions.count; i++) {
                    const swirl = Math.sin(time + i * 0.1) * 0.1;
                    positions.setY(i, positions.getY(i) + swirl * 0.01);
                }
                positions.needsUpdate = true;
            }
        }

        // Power unit electromagnetic effects
        this.powerUnits.forEach((powerUnit, index) => {
            const pulseIntensity = Math.sin(time * 3 + index * 0.8) * 0.005;
            powerUnit.children.forEach(child => {
                if (child.material && child.material.emissive) {
                    const baseEmissive = child.userData.baseEmissive || child.material.emissive.clone();
                    if (!child.userData.baseEmissive) {
                        child.userData.baseEmissive = baseEmissive.clone();
                    }
                    child.material.emissive.copy(baseEmissive).multiplyScalar(1 + pulseIntensity);
                }
            });
        });

        // Animate particles
        if (this.particles) {
            const positions = this.particles.geometry.attributes.position.array;
            const velocities = this.particles.userData.velocities;
            
            for (let i = 0; i < positions.length; i += 3) {
                positions[i] += velocities[i];
                positions[i + 1] += velocities[i + 1];
                positions[i + 2] += velocities[i + 2];
                
                // Boundary checking with wrap-around
                if (positions[i] > 50) positions[i] = -50;
                if (positions[i] < -50) positions[i] = 50;
                if (positions[i + 1] > 30) positions[i + 1] = 0;
                if (positions[i + 2] > 50) positions[i + 2] = -50;
                if (positions[i + 2] < -50) positions[i + 2] = 50;
            }
            
            this.particles.geometry.attributes.position.needsUpdate = true;
        }

        // Animated cable emissive pulsing to simulate flow
        if (this.animatedCableMaterials && this.animatedCableMaterials.length) {
            const speed = (this.tuning && this.tuning.cableFlowSpeed) ? this.tuning.cableFlowSpeed : 1.0;
            for (const m of this.animatedCableMaterials) {
                const phase = (m.userData && m.userData.flowOffset) || 0;
                const t = time * 2.0 * speed + phase;
                // Oscillate emissive intensity subtly
                const base = 0.4;
                const amp = 0.6;
                m.emissiveIntensity = base + Math.abs(Math.sin(t)) * amp;
            }
        }

        // Animate CFD aisle streams
        if (this.cfdStreams && this.cfdStreams.length) {
            const palette = this.getCFDPalette();
            this.cfdStreams.forEach(points => {
                const posAttr = points.geometry.getAttribute('position');
                const colAttr = points.geometry.getAttribute('color');
                const pos = posAttr.array;
                const col = colAttr.array;
                const vel = points.userData.velocities;
                const coldZ = points.userData.bounds.coldZ;
                const hotZ = points.userData.bounds.hotZ;
                const dz = hotZ - coldZ;
                const dir = Math.sign(dz) || 1;
                const zMin = Math.min(coldZ, hotZ) - 0.5;
                const zMax = Math.max(coldZ, hotZ) + 0.5;

                for (let i = 0; i < pos.length; i += 3) {
                    // Integrate velocity
                    pos[i] += vel[i];       // x
                    pos[i + 1] += vel[i+1]; // y
                    pos[i + 2] += vel[i+2]; // z

                    // Wrap/reset when passing hot boundary
                    if (dir > 0 && pos[i+2] > zMax) {
                        pos[i+2] = coldZ - 0.3;
                        pos[i] = -this.config.room.width/2 + 3 + Math.random() * (this.config.room.width - 6);
                        pos[i+1] = 0.5 + Math.random() * 2.0;
                    } else if (dir < 0 && pos[i+2] < zMin) {
                        pos[i+2] = coldZ + 0.3;
                        pos[i] = -this.config.room.width/2 + 3 + Math.random() * (this.config.room.width - 6);
                        pos[i+1] = 0.5 + Math.random() * 2.0;
                    }

                    // Ensure finite positions
                    if (!isFinite(pos[i]) || !isFinite(pos[i+1]) || !isFinite(pos[i+2])) {
                        pos[i] = -this.config.room.width/2 + 3 + Math.random() * (this.config.room.width - 6);
                        pos[i+1] = 0.5 + Math.random() * 2.0;
                        pos[i+2] = coldZ + (Math.random()-0.5) * 0.5;
                    }

                    // Recompute color based on relative temp position
                    const denom = (dz === 0) ? 1e-6 : dz;
                    const t = THREE.MathUtils.clamp((pos[i+2] - coldZ) / denom, 0, 1);
                    const c = this.samplePalette(palette, t);
                    col[i] = c.r; col[i+1] = c.g; col[i+2] = c.b;
                }

                posAttr.needsUpdate = true;
                colAttr.needsUpdate = true;
            });
        }

            this.renderer.render(this.scene, this.camera);
        } catch (error) {
            console.error('Error in animate loop:', error);
        }
    }

    // Compute and apply room size based on current layout
    updateRoomSizeFromLayout() {
        const grid = this.getRackGridParams();
        const rackW = 2, rackD = 1; // approximate footprint of a single rack
    const coreWidth = ((grid.cols - 1) * grid.spacing + rackW) || rackW;
    const coreDepth = ((grid.rows - 1) * grid.spacing + rackD) || rackD;

        // Allowances based on infrastructure counts
        const powerAllowance = 4 + Math.ceil((this.powerUnits?.length || 0) / 4) * 1.5;
        const coolingAllowance = 4 + Math.ceil((this.fans?.length || 0) / 4) * 1.0;
        const ladderAllowance = 1.0;

        const marginX = Math.max(8, 6 + powerAllowance / 2 + ladderAllowance);
        const marginZ = Math.max(8, 6 + coolingAllowance / 2);

    const targetWidth = Math.max(40, coreWidth + marginX * 2);
    const targetDepth = Math.max(28, coreDepth + marginZ * 2);

        // Update config and scale room group to fit
        const currentWidth = this.config.room.width;
        const currentDepth = this.config.room.depth;
    this.config.room.width = isFinite(targetWidth) ? targetWidth : this.config.room.width;
    this.config.room.depth = isFinite(targetDepth) ? targetDepth : this.config.room.depth;

        if (this.roomGroup && isFinite(currentWidth) && isFinite(currentDepth) && currentWidth > 0 && currentDepth > 0) {
            const sx = this.config.room.width / currentWidth;
            const sz = this.config.room.depth / currentDepth;
            if (isFinite(sx) && isFinite(sz) && sx > 0 && sz > 0) {
                this.roomGroup.scale.set(sx, 1, sz);
            }
        }

        // Adjust camera orbit radius to frame the scene
    this.cameraOrbitRadius = Math.max(45, Math.max(this.config.room.width, this.config.room.depth) * 0.8);
    }

    // Helper to rebuild room-dependent groups using current room size
    rebuildRoomDependentGroups() {
        this.clearAnimatedCableMaterials();
        this.disposeGroup(this.raisedFloorGroup);
        this.disposeGroup(this.zoneGroup);
        this.disposeGroup(this.containmentGroup);
        this.disposeGroup(this.cracGroup);
        this.disposeGroup(this.buswayGroup);
    this.disposeGroup(this.feederGroup);
    this.disposeGroup(this.generatorGroup);
        this.disposeGroup(this.ladderGroup);
        this.disposeGroup(this.cableGroup);
        this.createRaisedFloor();
        this.createAisleZones();
        this.createContainmentPanels();
        this.createCRACRows();
        this.createBusways();
    this.createGenerator();
    this.createFeederCables();
        this.createLadderRackAndSwitches();
        this.createCableDrops();
        // CFD depends on aisle width and room width for distribution
        this.disposeGroup(this.cfdGroup);
        if (this.tuning.cfdEnabled) this.createCFDStreams();
    }

    setupEventListeners() {
        const controlsPanel = document.getElementById('controls-panel');
        if (controlsPanel) {
            controlsPanel.addEventListener('change', (e) => {
                const handlers = {
                    'auto-rotate': () => this.toggleRotation(),
                    'lighting': () => this.updateLighting(e.target.value),
                    'rack-count': () => this.updateRackCount(e.target.value),
                };
                handlers[e.target.id]?.();
            });
        }

        const rackInputs = Array.from(document.querySelectorAll('input#rack-count'));
        if (rackInputs.length) {
            const handleRackChange = (event) => {
                const value = parseInt(event.target.value, 10);
                if (!Number.isFinite(value)) {
                    this.syncRackInputs(this.config.racks);
                    return;
                }
                this.updateRackCount(value);
            };
            rackInputs.forEach((inputEl) => {
                const eventType = inputEl.type === 'range' ? 'input' : 'change';
                inputEl.addEventListener(eventType, handleRackChange);
                if (eventType !== 'input') {
                    inputEl.addEventListener('blur', handleRackChange);
                }
            });
        }

        const powerInputs = Array.from(document.querySelectorAll('input#power-capacity'));
        if (powerInputs.length) {
            const handlePowerChange = (event) => {
                const value = parseFloat(event.target.value);
                if (!Number.isFinite(value)) {
                    this.syncPowerInputs(this.config.powerCapacity ?? 0);
                    return;
                }
                this.updatePowerCapacity(value);
            };
            powerInputs.forEach((inputEl) => {
                inputEl.addEventListener('change', handlePowerChange);
                inputEl.addEventListener('blur', handlePowerChange);
            });
        }

        const lightingInputs = Array.from(document.querySelectorAll('input#lighting'));
        if (lightingInputs.length) {
            const handleLighting = (event) => {
                const value = parseFloat(event.target.value);
                if (!Number.isFinite(value)) return;
                this.setLighting(value);
            };
            lightingInputs.forEach((inputEl) => inputEl.addEventListener('input', handleLighting));
        }

        const bindNumericInputs = (selector, handler) => {
            const inputs = Array.from(document.querySelectorAll(selector));
            if (!inputs.length) return;
            const wrappedHandler = (event) => handler(event.target.value);
            inputs.forEach((inputEl) => {
                const eventType = inputEl.type === 'range' ? 'input' : 'change';
                inputEl.addEventListener(eventType, wrappedHandler);
                if (eventType !== 'input') {
                    inputEl.addEventListener('blur', wrappedHandler);
                }
            });
        };

        bindNumericInputs('input#aisle-spacing', (value) => this.applyAisleSpacing(value));
        bindNumericInputs('input#panel-opacity', (value) => this.applyContainmentOpacity(value));
        bindNumericInputs('input#cable-thickness', (value) => this.applyCableThickness(value));
        bindNumericInputs('input#cable-sag', (value) => this.applyCableSag(value));
        bindNumericInputs('input#cable-flow-speed', (value) => this.applyCableFlowSpeed(value));

        this.syncAisleSpacingInputs(this.tuning.aisleSpacing);
        this.syncContainmentOpacityInputs(this.tuning.containmentOpacity);
        this.syncCableThicknessInputs(this.tuning.cableThickness);
        this.syncCableSagInputs(this.tuning.cableSag);
        this.syncCableFlowSpeedInputs(this.tuning.cableFlowSpeed);

        const coolingSelect = document.getElementById('cooling-type');
        if (coolingSelect) {
            const handleCoolingChange = (event) => {
                const value = String(event.target.value || '').toLowerCase();
                if (!value) return;
                if (!['air', 'liquid', 'immersion', 'hybrid'].includes(value)) return;
                if (this.config.coolingType === value) return;
                this.updateCoolingSystem(value);
            };
            coolingSelect.addEventListener('change', handleCoolingChange);
            this.syncCoolingSelect(this.config.coolingType);
        }
    }

    updateLighting() {
        const intensity = this.lightingLevel / 100;
        if (this.directionalLight) {
            this.directionalLight.intensity = intensity;
        }
        if (this.spotLight) {
            this.spotLight.intensity = intensity * 0.8;
        }
    }

    onWindowResize() {
        const container = document.getElementById('scene-3d');
        this.camera.aspect = container.clientWidth / container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(container.clientWidth, container.clientHeight);
    }

    // Public methods for external control
    updateRackCount(count) {
        const parsed = parseInt(count, 10);
        if (!Number.isFinite(parsed)) {
            this.syncRackInputs(this.config.racks);
            return;
        }

        const sanitized = Math.max(1, parsed);
        if (this.config.racks === sanitized) {
            this.syncRackInputs(sanitized);
            return;
        }

        const rows = Math.max(1, Math.ceil(Math.sqrt(sanitized)));
        const cols = Math.max(1, Math.ceil(sanitized / rows));

        this.config.racks = sanitized;
        this.config.rackRows = rows;
        this.config.rackCols = cols;

        this.rebuildLayoutInfrastructure();
        this.syncRackInputs(sanitized);
    }

    syncRackInputs(actualValue, baseValue) {
        const base = Number.isFinite(baseValue) ? baseValue : (this.baseRackCount ?? actualValue);
        const actual = Number.isFinite(actualValue) ? actualValue : (this.config?.racks ?? base);

        const display = document.getElementById('rack-value');
        if (display) {
            if (Math.abs(actual - base) > 1e-3) {
                display.textContent = `${base} → ${actual}`;
            } else {
                display.textContent = String(actual);
            }
        }

        document.querySelectorAll('input#rack-count').forEach((inputEl) => {
            const targetValue = String(base);
            if (inputEl.value !== targetValue) {
                inputEl.value = targetValue;
            }
            if (inputEl.type === 'range') {
                const sibling = inputEl.nextElementSibling;
                if (sibling && sibling.tagName === 'SPAN') {
                    sibling.textContent = Math.abs(actual - base) > 1e-3 ? String(actual) : targetValue;
                }
            }
        });
    }

    rebuildLayoutInfrastructure() {
        this.racks.forEach((rack) => this.disposeGroup(rack));
        this.racks = [];

        this.createServerRacks();
        this.createCoolingFans();
        this.createPowerUnits();
        this.updateRoomSizeFromLayout();
        this.createAirflowVisualization();
        this.rebuildRoomDependentGroups();
        this.updateInfoDisplays();
    }

    applyAisleSpacing(value) {
        const numeric = parseFloat(value);
        if (!Number.isFinite(numeric)) {
            this.syncAisleSpacingInputs(this.tuning.aisleSpacing);
            return;
        }

        const sanitized = Math.min(10, Math.max(4, numeric));
        if (Math.abs(sanitized - this.tuning.aisleSpacing) < 1e-3) {
            this.syncAisleSpacingInputs(sanitized);
            return;
        }

        this.tuning.aisleSpacing = sanitized;
        this.rebuildLayoutInfrastructure();
        this.syncAisleSpacingInputs(sanitized);
    }

    syncAisleSpacingInputs(value) {
        const numeric = Number.isFinite(value) ? value : this.tuning.aisleSpacing;
        const formatted = numeric.toFixed(1);

        document.querySelectorAll('input#aisle-spacing').forEach((inputEl) => {
            const current = parseFloat(inputEl.value);
            if (!Number.isFinite(current) || Math.abs(current - numeric) > 1e-3) {
                inputEl.value = formatted;
            }
            if (inputEl.type === 'range') {
                const sibling = inputEl.nextElementSibling;
                if (sibling && sibling.tagName === 'SPAN') {
                    sibling.textContent = formatted;
                }
            }
        });

        document.querySelectorAll('#aisle-spacing-value').forEach((displayEl) => {
            displayEl.textContent = formatted;
        });
    }

    applyContainmentOpacity(value) {
        const numeric = parseFloat(value);
        if (!Number.isFinite(numeric)) {
            this.syncContainmentOpacityInputs(this.tuning.containmentOpacity);
            return;
        }

        const sanitized = Math.min(0.5, Math.max(0, numeric));
        if (Math.abs(sanitized - this.tuning.containmentOpacity) < 1e-3) {
            this.syncContainmentOpacityInputs(sanitized);
            return;
        }

        this.tuning.containmentOpacity = sanitized;
        this.rebuildRoomDependentGroups();
        this.syncContainmentOpacityInputs(sanitized);
    }

    syncContainmentOpacityInputs(value) {
        const numeric = Number.isFinite(value) ? value : this.tuning.containmentOpacity;
        const formatted = numeric.toFixed(2);

        document.querySelectorAll('input#panel-opacity').forEach((inputEl) => {
            const current = parseFloat(inputEl.value);
            if (!Number.isFinite(current) || Math.abs(current - numeric) > 1e-3) {
                inputEl.value = formatted;
            }
            if (inputEl.type === 'range') {
                const sibling = inputEl.nextElementSibling;
                if (sibling && sibling.tagName === 'SPAN') {
                    sibling.textContent = formatted;
                }
            }
        });

        document.querySelectorAll('#panel-opacity-value').forEach((displayEl) => {
            displayEl.textContent = formatted;
        });
    }

    applyCableThickness(value) {
        const numeric = parseFloat(value);
        if (!Number.isFinite(numeric)) {
            this.syncCableThicknessInputs(this.tuning.cableThickness);
            return;
        }

        const sanitized = Math.min(0.08, Math.max(0.01, numeric));
        if (Math.abs(sanitized - this.tuning.cableThickness) < 1e-4) {
            this.syncCableThicknessInputs(sanitized);
            return;
        }

        this.tuning.cableThickness = sanitized;
        this.rebuildRoomDependentGroups();
        this.syncCableThicknessInputs(sanitized);
    }

    syncCableThicknessInputs(value) {
        const numeric = Number.isFinite(value) ? value : this.tuning.cableThickness;
        const formatted = numeric.toFixed(3);

        document.querySelectorAll('input#cable-thickness').forEach((inputEl) => {
            const current = parseFloat(inputEl.value);
            if (!Number.isFinite(current) || Math.abs(current - numeric) > 1e-4) {
                inputEl.value = formatted;
            }
            if (inputEl.type === 'range') {
                const sibling = inputEl.nextElementSibling;
                if (sibling && sibling.tagName === 'SPAN') {
                    sibling.textContent = formatted;
                }
            }
        });

        document.querySelectorAll('#cable-thickness-value').forEach((displayEl) => {
            displayEl.textContent = formatted;
        });
    }

    applyCableSag(value) {
        const numeric = parseFloat(value);
        if (!Number.isFinite(numeric)) {
            this.syncCableSagInputs(this.tuning.cableSag);
            return;
        }

        const sanitized = Math.min(2, Math.max(0, numeric));
        if (Math.abs(sanitized - this.tuning.cableSag) < 1e-3) {
            this.syncCableSagInputs(sanitized);
            return;
        }

        this.tuning.cableSag = sanitized;
        this.rebuildRoomDependentGroups();
        this.syncCableSagInputs(sanitized);
    }

    syncCableSagInputs(value) {
        const numeric = Number.isFinite(value) ? value : this.tuning.cableSag;
        const formatted = numeric.toFixed(1);

        document.querySelectorAll('input#cable-sag').forEach((inputEl) => {
            const current = parseFloat(inputEl.value);
            if (!Number.isFinite(current) || Math.abs(current - numeric) > 1e-3) {
                inputEl.value = formatted;
            }
            if (inputEl.type === 'range') {
                const sibling = inputEl.nextElementSibling;
                if (sibling && sibling.tagName === 'SPAN') {
                    sibling.textContent = formatted;
                }
            }
        });

        document.querySelectorAll('#cable-sag-value').forEach((displayEl) => {
            displayEl.textContent = formatted;
        });
    }

    applyCableFlowSpeed(value) {
        const numeric = parseFloat(value);
        if (!Number.isFinite(numeric)) {
            this.syncCableFlowSpeedInputs(this.tuning.cableFlowSpeed);
            return;
        }

        const sanitized = Math.min(3, Math.max(0, numeric));
        if (Math.abs(sanitized - this.tuning.cableFlowSpeed) < 1e-3) {
            this.syncCableFlowSpeedInputs(sanitized);
            return;
        }

        this.tuning.cableFlowSpeed = sanitized;
        this.syncCableFlowSpeedInputs(sanitized);
    }

    syncCableFlowSpeedInputs(value) {
        const numeric = Number.isFinite(value) ? value : this.tuning.cableFlowSpeed;
        const formatted = numeric.toFixed(1);

        document.querySelectorAll('input#cable-flow-speed').forEach((inputEl) => {
            const current = parseFloat(inputEl.value);
            if (!Number.isFinite(current) || Math.abs(current - numeric) > 1e-3) {
                inputEl.value = formatted;
            }
            if (inputEl.type === 'range') {
                const sibling = inputEl.nextElementSibling;
                if (sibling && sibling.tagName === 'SPAN') {
                    sibling.textContent = `${formatted}\u00D7`;
                }
            }
        });

        document.querySelectorAll('#cable-flow-speed-value').forEach((displayEl) => {
            displayEl.textContent = `${formatted}\u00D7`;
        });
    }

    syncCoolingSelect(value) {
        const normalized = (value || '').toLowerCase();
        const fallback = ['air', 'liquid', 'immersion', 'hybrid'].includes(normalized) ? normalized : 'air';
        const select = document.getElementById('cooling-type');
        if (select && select.value !== fallback) {
            select.value = fallback;
        }
    }

    applyRackCount(desiredCount, baseValue) {
        const sanitized = Math.max(1, Math.round(desiredCount));

        if (this.config.racks === sanitized) {
            this.syncRackInputs(sanitized, baseValue);
            return sanitized;
        }

        const rows = Math.max(1, Math.ceil(Math.sqrt(sanitized)));
        const cols = Math.max(1, Math.ceil(sanitized / rows));

        this.config.racks = sanitized;
        this.config.rackRows = rows;
        this.config.rackCols = cols;

        this.racks.forEach(rack => this.disposeGroup(rack));
        this.racks = [];

        this.createServerRacks();
        this.createCoolingFans();
        this.createPowerUnits();
        this.updateRoomSizeFromLayout();
        this.createAirflowVisualization();
        this.rebuildRoomDependentGroups();

        this.updateInfoDisplays();
        this.syncRackInputs(sanitized, baseValue);
        return sanitized;
    }

    setBaseRackCount(count) {
        const parsed = parseInt(count, 10);
        if (!Number.isFinite(parsed)) {
            this.syncRackInputs(this.config.racks, this.baseRackCount);
            return { base: this.baseRackCount ?? this.config.racks, actual: this.config.racks };
        }

        const base = Math.max(1, parsed);
        this.baseRackCount = base;

        const adjusted = this.calculateRedundancyAdjustedCount(base, this.config.redundancyLevel);
        const actual = this.applyRackCount(adjusted, base);
        return { base, actual };
    }

    calculateRedundancyAdjustedCount(base, level) {
        const sanitizedBase = Math.max(1, Math.round(base));
        const normalized = (level || 'n').toLowerCase();

        const extraBlock = Math.max(1, Math.ceil(sanitizedBase * 0.2));
        let total = sanitizedBase;
        switch (normalized) {
            case 'n+1':
                total = sanitizedBase + extraBlock;
                break;
            case '2n':
                total = sanitizedBase * 2;
                break;
            case '2n+1':
                total = sanitizedBase * 2 + extraBlock;
                break;
            case 'n':
            default:
                total = sanitizedBase;
                break;
        }
        return Math.max(1, Math.min(400, total));
    }

    applyRedundancyLevel(level, options = {}) {
        const normalized = typeof level === 'string' ? level.toLowerCase() : 'n';
        const allowed = new Set(['n', 'n+1', '2n', '2n+1']);
        const chosen = allowed.has(normalized) ? normalized : 'n';

        const baseOverride = Number.isFinite(options.base) ? Math.max(1, Math.round(options.base)) : null;
        const base = baseOverride ?? this.baseRackCount ?? this.config.racks;

        this.config.redundancyLevel = chosen;
        this.baseRackCount = base;

        const adjusted = this.calculateRedundancyAdjustedCount(base, chosen);
        const actual = this.applyRackCount(adjusted, base);
        return { base, actual, level: chosen };
    }

    updateRackCount(count) {
        return this.setBaseRackCount(count);
    }

    getRackCounts() {
        return {
            base: this.baseRackCount ?? this.config.racks,
            actual: this.config.racks,
            level: this.config.redundancyLevel
        };
    }

    // Utility: dispose and remove a group
    disposeGroup(group) {
        if (!group) return;
    
    group.traverse((child) => {
        if (child.isMesh) {
            // Dispose geometry
            if (child.geometry) {
                child.geometry.dispose();
            }
            
            // Dispose materials (can be array or single)
            if (child.material) {
                if (Array.isArray(child.material)) {
                    child.material.forEach(mat => mat.dispose());
                } else {
                    child.material.dispose();
                }
            }
            
            // Dispose textures if present
            if (child.material?.map) child.material.map.dispose();
            if (child.material?.envMap) child.material.envMap.dispose();
        }
    });
    
    // Remove from scene
    if (group.parent) {
        group.parent.remove(group);
    }
    
    // Clear children
    while (group.children.length > 0) {
        group.remove(group.children[0]);
    }
    }
    
    // Animated cable material helpers
    createAnimatedCableMaterial(colorInt) {
        // Use MeshStandardMaterial to leverage emissive for glow
        const mat = new THREE.MeshStandardMaterial({
            color: colorInt,
            metalness: 0.2,
            roughness: 0.4,
            emissive: new THREE.Color(colorInt).multiplyScalar(0.06),
            emissiveIntensity: 0.9
        });
        mat.userData = mat.userData || {};
        mat.userData.flowOffset = Math.random() * Math.PI * 2;
        // Attach pseudo-uniforms we update in animate()
        mat.userData._flowUniforms = { time: { value: 0 }, speed: { value: 1.0 } };
        if (!this.animatedCableMaterials) this.animatedCableMaterials = [];
        this.animatedCableMaterials.push(mat);
        return mat;
    }

    clearAnimatedCableMaterials() {
        (this.animatedCableMaterials || []).forEach(m => m.dispose?.());
        this.animatedCableMaterials = [];
    }

    getGeneratorLoadKW() {
        if (typeof this.config.powerCapacity === 'number' && !isNaN(this.config.powerCapacity)) {
            return this.config.powerCapacity;
        }
        // Fallback estimate based on rack count (assume 75kW per rack)
        return (this.config.racks || 0) * 75;
    }

    updateGeneratorStatus() {
        const statusEl = document.getElementById('generator-status');
        const capacityKW = Math.max(1, this.config.generatorCapacity || 3200);
        const loadKW = this.getGeneratorLoadKW();
        const ratio = Math.min(1, Math.max(0, loadKW / capacityKW));
        this.currentGeneratorLoadRatio = ratio;

        if (statusEl) {
            const loadMW = loadKW / 1000;
            statusEl.textContent = `${loadMW.toFixed(2)} MW (${Math.round(ratio * 100)}%)`;
        }

        this.updateGeneratorAudio(ratio);
    }

    initGeneratorAudio() {
        if (this.generatorAudioCtx || !(window.AudioContext || window.webkitAudioContext)) return;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.value = 55;
        gain.gain.value = 0;

        osc.connect(gain).connect(ctx.destination);
        osc.start();

        this.generatorAudioCtx = ctx;
        this.generatorHum = osc;
        this.generatorGain = gain;
    }

    setGeneratorAudioEnabled(enabled) {
        this.generatorAudioEnabled = enabled;
        if (!enabled) {
            if (this.generatorGain && this.generatorAudioCtx) {
                this.generatorGain.gain.setTargetAtTime(0, this.generatorAudioCtx.currentTime, 0.1);
                this.generatorAudioCtx.suspend?.().catch(() => {});
            }
            return;
        }

        this.initGeneratorAudio();
        if (!this.generatorAudioCtx) return;

        if (this.generatorAudioCtx.state === 'suspended') {
            this.generatorAudioCtx.resume().catch(() => {});
        }
        this.updateGeneratorAudio(this.currentGeneratorLoadRatio || 0);
    }

    updateGeneratorAudio(ratio) {
        if (!this.generatorAudioEnabled || !this.generatorGain || !this.generatorAudioCtx || !this.generatorHum) return;
        const clamped = Math.min(1, Math.max(0, ratio));
        const targetGain = 0.001 + clamped * 0.03;
        const targetFreq = 40 + clamped * 20;
        this.generatorGain.gain.setTargetAtTime(targetGain, this.generatorAudioCtx.currentTime, 0.2);
        this.generatorHum.frequency.setTargetAtTime(targetFreq, this.generatorAudioCtx.currentTime, 0.2);
    }

    // Calculate grid params used by multiple builders
    getRackGridParams() {
    const spacing = Math.max(0.1, this.tuning?.aisleSpacing || 6);
        const rows = Math.max(1, this.config.rackRows || 1);
        const cols = Math.max(1, this.config.rackCols || 1);
        const startX = -((cols - 1) * spacing) / 2;
        const startZ = -((rows - 1) * spacing) / 2;
        return { spacing, rows, cols, startX, startZ };
    }

    // Raised floor: pedestals grid + grate strips in cold aisles
    createRaisedFloor() {
        this.disposeGroup(this.raisedFloorGroup);
        this.raisedFloorGroup = new THREE.Group();
        this.scene.add(this.raisedFloorGroup);

        // Pedestals via InstancedMesh (performance friendly)
        const { width, depth } = this.config.room;
        const pedGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.6, 8);
        const pedMat = new THREE.MeshPhongMaterial({ color: 0x6b6b6b, shininess: 30 });
        const nx = 12, nz = 8;
        const inst = new THREE.InstancedMesh(pedGeo, pedMat, nx * nz);
        inst.castShadow = false; inst.receiveShadow = true;
        let i = 0;
        for (let ix = 0; ix < nx; ix++) {
            for (let iz = 0; iz < nz; iz++) {
                const mx = -width/2 + 3 + (ix * (width - 6)) / (nx - 1);
                const mz = -depth/2 + 3 + (iz * (depth - 6)) / (nz - 1);
                const mat = new THREE.Matrix4().makeTranslation(mx, 0.3, mz);
                inst.setMatrixAt(i++, mat);
            }
        }
        this.raisedFloorGroup.add(inst);

        // Tiled raised-floor panels (textured/quads)
        const tileGroup = new THREE.Group();
        this.raisedFloorGroup.add(tileGroup);
        const tileW = 2.0, tileD = 2.0;
        const tilesX = Math.floor((width - 4) / tileW);
        const tilesZ = Math.floor((depth - 4) / tileD);
        const baseMat = new THREE.MeshPhongMaterial({ color: 0x2a2a2a, shininess: 12 });
        const coldMat = new THREE.MeshPhongMaterial({ color: 0x2f3c44, shininess: 16 }); // perforated visual
        const geo = new THREE.PlaneGeometry(tileW * 0.95, tileD * 0.95);
        const grid = this.getRackGridParams();
        for (let ix = 0; ix < tilesX; ix++) {
            for (let iz = 0; iz < tilesZ; iz++) {
                const x = -width/2 + 2 + ix * tileW + tileW/2;
                const z = -depth/2 + 2 + iz * tileD + tileD/2;
                // Determine if this tile is in a cold aisle band
                let inCold = false;
                for (let r = 0; r < grid.rows - 1; r++) {
                    if ((r % 2) !== 0) continue;
                    const zMid = (grid.startZ + r * grid.spacing + grid.startZ + (r + 1) * grid.spacing) / 2;
                    if (Math.abs(z - zMid) < tileD * 0.75) { inCold = true; break; }
                }
                const tile = new THREE.Mesh(geo, inCold ? coldMat : baseMat);
                tile.rotation.x = -Math.PI / 2;
                tile.position.set(x, 0.015, z);
                tile.receiveShadow = true;
                tileGroup.add(tile);
            }
        }
    }

    // Hot/Cold zone overlays on floor
    createAisleZones() {
        this.disposeGroup(this.zoneGroup);
        this.zoneGroup = new THREE.Group();
        this.scene.add(this.zoneGroup);

        const grid = this.getRackGridParams();
        for (let r = 0; r < grid.rows; r++) {
            const zRow = grid.startZ + r * grid.spacing;
            // Cold aisle in front between this and next row (even r)
            if (r < grid.rows - 1 && (r % 2) === 0) {
                const zMid = (zRow + (zRow + grid.spacing)) / 2;
                const coldGeo = new THREE.PlaneGeometry(this.config.room.width - 4, 2.0);
                const coldMat = new THREE.MeshBasicMaterial({ color: 0x2aa6ff, transparent: true, opacity: 0.12 });
                const cold = new THREE.Mesh(coldGeo, coldMat);
                cold.rotation.x = -Math.PI / 2;
                cold.position.set(0, 0.015, zMid);
                this.zoneGroup.add(cold);
                // Cold arrows
                this.addAisleArrows(zMid, 0x2aa6ff, 'cold');
            }
            // Hot aisle behind row (odd r)
            if ((r % 2) === 1) {
                const zHot = zRow - grid.spacing / 2;
                const hotGeo = new THREE.PlaneGeometry(this.config.room.width - 4, 2.0);
                const hotMat = new THREE.MeshBasicMaterial({ color: 0xff7043, transparent: true, opacity: 0.12 });
                const hot = new THREE.Mesh(hotGeo, hotMat);
                hot.rotation.x = -Math.PI / 2;
                hot.position.set(0, 0.015, zHot);
                this.zoneGroup.add(hot);
                // Hot arrows
                this.addAisleArrows(zHot, 0xff7043, 'hot');
            }
        }
    }

    addAisleArrows(z, color, kind) {
        // Place 8 small cones along x across the aisle
        const count = 8;
        for (let i = 0; i < count; i++) {
            const x = -this.config.room.width/2 + 4 + (i * (this.config.room.width - 8)) / (count - 1);
            const coneGeo = new THREE.ConeGeometry(0.15, 0.6, 8);
            const mat = new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: 0.2, shininess: 80 });
            const cone = new THREE.Mesh(coneGeo, mat);
            cone.position.set(x, kind === 'hot' ? 0.4 : 0.2, z);
            if (kind === 'cold') cone.rotation.x = Math.PI; // point downwards
            this.zoneGroup.add(cone);
            // bobbing animation
            anime({
                targets: cone.position,
                y: kind === 'hot' ? [0.4, 1.2, 0.4] : [0.2, 0.1, 0.2],
                duration: 1800 + i * 60,
                loop: true,
                easing: 'easeInOutSine',
                delay: i * 80
            });
        }
    }

    // Transparent aisle containment panels along aisle edges
    createContainmentPanels() {
        this.disposeGroup(this.containmentGroup);
        this.containmentGroup = new THREE.Group();
        this.scene.add(this.containmentGroup);

        const grid = this.getRackGridParams();
        const panelHeight = 2.5;
        const offset = 1.0; // distance from aisle center to panel
    const mat = new THREE.MeshPhongMaterial({ color: 0x88c0ff, transparent: true, opacity: (this.tuning && typeof this.tuning.containmentOpacity==='number') ? this.tuning.containmentOpacity : 0.15 });
        for (let r = 0; r < grid.rows - 1; r++) {
            if ((r % 2) !== 0) continue; // only cold aisles between even and next row
            const zMid = (grid.startZ + r * grid.spacing + grid.startZ + (r + 1) * grid.spacing) / 2;
            const geo = new THREE.PlaneGeometry(this.config.room.width - 4, panelHeight);
            // Two panels, one each side of aisle
            const left = new THREE.Mesh(geo, mat);
            left.position.set(0, panelHeight/2, zMid - offset);
            this.containmentGroup.add(left);
            const right = new THREE.Mesh(geo, mat.clone());
            right.position.set(0, panelHeight/2, zMid + offset);
            this.containmentGroup.add(right);
        }
    }

    // CRAC/CRAH rows along long walls
    createCRACRows() {
        this.disposeGroup(this.cracGroup);
        this.cracGroup = new THREE.Group();
        this.scene.add(this.cracGroup);

        const { width, depth } = this.config.room;
        const positions = [-width/2 + 1.2, width/2 - 1.2];
        const count = 6;
        positions.forEach((xPos, side) => {
            for (let i = 0; i < count; i++) {
                const z = -depth/2 + 4 + (i * (depth - 8)) / (count - 1);
                const unit = this.createCRACUnit(xPos, 1.5, z, side === 0 ? 1 : -1);
                this.cracGroup.add(unit);
            }
        });
    }

    createCRACUnit(x, y, z, facing) {
        const g = new THREE.Group();
        g.position.set(x, y, z);
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(2.2, 3, 1.2),
            new THREE.MeshPhongMaterial({ color: 0x2b2f33, shininess: 60 })
        );
        body.castShadow = true; body.receiveShadow = true;
        g.add(body);
        // Intake grill
        const grill = new THREE.Mesh(
            new THREE.PlaneGeometry(2, 1.2),
            new THREE.MeshPhongMaterial({ color: 0x1f2327, wireframe: true })
        );
        grill.position.set(0, 1.8, 0.61 * facing);
        grill.rotation.y = facing > 0 ? 0 : Math.PI;
        g.add(grill);
        // Cool air glow
        const glow = new THREE.Mesh(
            new THREE.PlaneGeometry(2, 0.4),
            new THREE.MeshBasicMaterial({ color: 0x2aa6ff, transparent: true, opacity: 0.4 })
        );
        glow.position.set(0, 0.6, 0.61 * facing);
        glow.rotation.y = facing > 0 ? 0 : Math.PI;
        g.add(glow);
        // Airflow animation (pulsing glow)
        anime({ targets: glow.material, opacity: [0.2, 0.6, 0.2], duration: 2000, loop: true, easing: 'easeInOutSine' });
        return g;
    }

    // Overhead A/B power busways along aisles
    createBusways() {
        this.disposeGroup(this.buswayGroup);
        this.buswayGroup = new THREE.Group();
        this.scene.add(this.buswayGroup);

        const grid = this.getRackGridParams();
        const y = this.config.room.height - 3.5;
        for (let r = 0; r < grid.rows - 1; r++) {
            if ((r % 2) !== 0) continue; // only over cold aisles
            const zMid = (grid.startZ + r * grid.spacing + grid.startZ + (r + 1) * grid.spacing) / 2;
            // A rail
            const railA = new THREE.Mesh(
                new THREE.BoxGeometry(this.config.room.width - 2, 0.15, 0.15),
                new THREE.MeshPhongMaterial({ color: this.tuning?.buswayA ?? 0xd83f1e, emissive: 0x7f1d1d, emissiveIntensity: 0.2 })
            );
            railA.position.set(0, y, zMid - 0.4);
            this.buswayGroup.add(railA);
            // B rail
            const railB = new THREE.Mesh(
                new THREE.BoxGeometry(this.config.room.width - 2, 0.15, 0.15),
                new THREE.MeshPhongMaterial({ color: this.tuning?.buswayB ?? 0x10b981, emissive: 0x064e3b, emissiveIntensity: 0.2 })
            );
            railB.position.set(0, y, zMid + 0.4);
            this.buswayGroup.add(railB);
        }
        // Cables drop to racks
        this.createCableDrops();
    }

    // Simple generator outside the room, with status light
    createGenerator() {
        this.disposeGroup(this.generatorGroup);
        this.generatorGroup = new THREE.Group();
        this.scene.add(this.generatorGroup);

        const { width, depth, height } = this.config.room;
        const gx = 0; // centered along x
        const gz = -depth/2 - 4; // just outside one short wall
        const gy = 1.2;

        const body = new THREE.Mesh(
            new THREE.BoxGeometry(6, 2.4, 2.4),
            new THREE.MeshPhongMaterial({ color: 0x44484d, shininess: 30 })
        );
        body.position.set(gx, gy, gz);
        body.castShadow = true; body.receiveShadow = true;
        this.generatorGroup.add(body);

        // Exhaust stack
        const stack = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.2, 2, 12),
            new THREE.MeshPhongMaterial({ color: 0x555555, shininess: 20 })
        );
        stack.position.set(gx - 2.2, gy + 2, gz - 0.6);
        this.generatorGroup.add(stack);

        // Status indicator light
        const light = new THREE.Mesh(
            new THREE.SphereGeometry(0.15, 12, 12),
            new THREE.MeshPhongMaterial({ color: 0x00ff66, emissive: 0x004422, emissiveIntensity: 1.0 })
        );
        light.position.set(gx + 2.6, gy + 0.8, gz + 0.6);
        this.generatorGroup.add(light);
        anime({ targets: light.material, emissiveIntensity: [0.6, 1.4, 0.6], duration: 2200, loop: true, easing: 'easeInOutSine' });

        this.updateGeneratorStatus();
    }

    // Heavy feeder cables from generator to the two busway rails near the same side
    createFeederCables() {
        this.disposeGroup(this.feederGroup);
        this.feederGroup = new THREE.Group();
        this.scene.add(this.feederGroup);

        if (!this.buswayGroup) return;

        // Find one pair of rails (A/B) closest to generator side
        const rails = [];
        this.buswayGroup.traverse(obj => {
            if (obj.isMesh && obj.geometry && obj.geometry.boundingBox == null) {
                obj.geometry.computeBoundingBox?.();
            }
            if (obj.isMesh && obj.geometry) rails.push(obj);
        });
        if (!rails.length) return;

        const { depth, height } = this.config.room;
        const genZ = -depth/2 - 4;
        // Choose rails with smallest |z - (near top)| i.e., closest to negative z side
        rails.sort((a, b) => (a.position.z) - (b.position.z));
        const railA = rails[0];
        const railB = rails[1] || rails[0];

        const startA = new THREE.Vector3(0, 1.2, genZ + 1.2);
        const startB = new THREE.Vector3(0, 1.2, genZ + 1.2);
        const endA = new THREE.Vector3(railA.position.x, railA.position.y, railA.position.z);
        const endB = new THREE.Vector3(railB.position.x, railB.position.y, railB.position.z);

        const matA = this.createAnimatedCableMaterial(this.tuning?.buswayA ?? 0xd83f1e);
        const matB = this.createAnimatedCableMaterial(this.tuning?.buswayB ?? 0x10b981);

        const makeFeeder = (p1, p2, mat) => {
            const c1 = new THREE.Vector3().lerpVectors(p1, p2, 0.3).add(new THREE.Vector3(0, 2.5, 0));
            const c2 = new THREE.Vector3().lerpVectors(p1, p2, 0.7).add(new THREE.Vector3(0, 1.0, 0));
            const curve = new THREE.CatmullRomCurve3([p1, c1, c2, p2]);
            const geom = new THREE.TubeGeometry(curve, 24, (this.tuning?.feederThickness ?? 0.08), 12, false);
            const mesh = new THREE.Mesh(geom, mat);
            mesh.castShadow = true;
            return mesh;
        };

        const feederA = makeFeeder(startA, endA, matA);
        const feederB = makeFeeder(startB, endB, matB);
        this.feederGroup.add(feederA);
        this.feederGroup.add(feederB);
    }

    // Cable drops from A/B busways to each rack top
    createCableDrops() {
        this.disposeGroup(this.cableGroup);
        this.cableGroup = new THREE.Group();
        this.scene.add(this.cableGroup);

        if (!this.racks.length) return;
        const grid = this.getRackGridParams();
        const yTop = this.config.rackHeight + 0.2;
        const busY = this.config.room.height - 3.5;

        // Helper to nearest cold aisle zMid for a row index
        const aisleZMid = (row) => {
            const r = Math.max(0, Math.min(grid.rows - 1, row|0));
            if (r % 2 === 0) return (grid.startZ + r*grid.spacing + grid.startZ + (r+1)*grid.spacing)/2; // between row and next
            return (grid.startZ + (r-1)*grid.spacing + grid.startZ + r*grid.spacing)/2; // between prev and row
        };

    const tubeMatA = this.createAnimatedCableMaterial(this.tuning?.buswayA ?? 0xd83f1e);
    const tubeMatB = this.createAnimatedCableMaterial(this.tuning?.buswayB ?? 0x10b981);

        this.racks.forEach((rack, idx) => {
            // Deduce row by nearest z grid slot
            const z = rack.position.z;
            let row = Math.round((z - grid.startZ) / (grid.spacing || 1));
            row = Math.max(0, Math.min(grid.rows - 1, row));
            const zBus = aisleZMid(row);
            if (!isFinite(zBus)) return;
            const x = rack.position.x;

            const fromA = new THREE.Vector3(x, busY, zBus - 0.4);
            const fromB = new THREE.Vector3(x, busY, zBus + 0.4);
            const to = new THREE.Vector3(x, yTop, z);

            const makeTube = (p1, p2, mat) => {
                const mid1 = new THREE.Vector3().lerpVectors(p1, p2, 0.3).add(new THREE.Vector3(0, -1.0, 0));
                const mid2 = new THREE.Vector3().lerpVectors(p1, p2, 0.7).add(new THREE.Vector3(0, -0.5, 0));
                const curve = new THREE.CatmullRomCurve3([p1, mid1, mid2, p2]);
                const geom = new THREE.TubeGeometry(curve, 16, this.tuning?.cableThickness ?? 0.03, 6, false);
                const mesh = new THREE.Mesh(geom, mat);
                mesh.castShadow = true;
                return mesh;
            };

            const tubeA = makeTube(fromA, to, tubeMatA);
            const tubeB = makeTube(fromB, to, tubeMatB);
            const sag = this.tuning?.cableSag ?? 1.0;
            tubeA.geometry.translate(0, -sag * 0.05, 0);
            tubeB.geometry.translate(0, -sag * 0.05, 0);
            this.cableGroup.add(tubeA);
            this.cableGroup.add(tubeB);
        });
    }

    // Wall ladder rack with switches
    createLadderRackAndSwitches() {
        this.disposeGroup(this.ladderGroup);
        this.ladderGroup = new THREE.Group();
        this.scene.add(this.ladderGroup);

        const { width, depth, height } = this.config.room;
        const y = height - 2.2;
        const x = -width/2 + 0.8; // mount on left long wall
        // Ladder beam
        const ladder = new THREE.Mesh(
            new THREE.BoxGeometry(0.3, 0.2, depth - 2),
            new THREE.MeshPhongMaterial({ color: 0x3a3d41, shininess: 40 })
        );
        ladder.position.set(x, y, 0);
        this.ladderGroup.add(ladder);

        // Switches along the beam
        const swCount = 8;
        for (let i = 0; i < swCount; i++) {
            const z = -depth/2 + 2 + (i * (depth - 4)) / (swCount - 1);
            const sw = this.createWallSwitch(x + 0.3, y, z, i % 2 === 0);
            this.ladderGroup.add(sw);
        }
    }

    createWallSwitch(x, y, z, isA) {
        const g = new THREE.Group();
        g.position.set(x, y, z);
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.6, 0.2, 1.2),
            new THREE.MeshPhongMaterial({ color: 0x1f2937, shininess: 80 })
        );
        g.add(body);
        // LEDs
        for (let i = 0; i < 6; i++) {
            const led = new THREE.Mesh(
                new THREE.SphereGeometry(0.03, 8, 8),
                new THREE.MeshPhongMaterial({ color: i%2?0x00ff88:0x2aa6ff, emissive: i%2?0x005533:0x003355, emissiveIntensity: 0.6 })
            );
            led.position.set(0.25, 0.05, -0.5 + i * 0.2);
            g.add(led);
            // blink
            anime({ targets: led.material, emissiveIntensity: [0.3, 0.9, 0.3], duration: 1800 + i*100, loop: true, easing: 'easeInOutSine' });
        }
        // Label color for A/B
        body.material.color.set(isA ? 0x374151 : 0x2b3542);
        return g;
    }

    createAirflowVisualization() {
        // Clear existing airflow
        if (this.airflowGroup) {
            this.scene.remove(this.airflowGroup);
        }
        
        this.airflowGroup = new THREE.Group();
        
        // Create airflow particles from fans to racks
        this.fans.forEach(fan => {
            // Find nearest racks to this fan
            const fanPosition = fan.position;
            const nearbyRacks = this.racks
                .map(rack => ({
                    rack: rack,
                    distance: fanPosition.distanceTo(rack.position)
                }))
                .sort((a, b) => a.distance - b.distance)
                .slice(0, 3); // Connect to 3 nearest racks
            
            nearbyRacks.forEach(({ rack }) => {
                this.createAirflowStream(fanPosition, rack.position);
            });
        });
        
        this.scene.add(this.airflowGroup);
    }

    createAirflowStream(fromPos, toPos) {
        // Create particle system for airflow
        const particleCount = 20;
        const particles = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        
        // Create path from fan to rack
        const direction = new THREE.Vector3().subVectors(toPos, fromPos);
        
        for (let i = 0; i < particleCount; i++) {
            const progress = i / particleCount;
            const currentPos = new THREE.Vector3().lerpVectors(fromPos, toPos, progress);
            
            // Add some randomness to particle positions
            currentPos.x += (Math.random() - 0.5) * 2;
            currentPos.y += (Math.random() - 0.5) * 1;
            currentPos.z += (Math.random() - 0.5) * 2;
            
            positions[i * 3] = currentPos.x;
            positions[i * 3 + 1] = currentPos.y;
            positions[i * 3 + 2] = currentPos.z;
            
            // Blue-white cooling particles
            colors[i * 3] = 0.3 + Math.random() * 0.4;     // R
            colors[i * 3 + 1] = 0.7 + Math.random() * 0.3; // G
            colors[i * 3 + 2] = 1.0;                       // B
            
            sizes[i] = 0.5 + Math.random() * 0.5;
        }
        
        particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particles.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        particles.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const airflowMaterial = new THREE.PointsMaterial({
            size: 0.3,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });
        
        const airflowStream = new THREE.Points(particles, airflowMaterial);
        this.airflowGroup.add(airflowStream);
        
        // Animate airflow particles
        this.animateAirflowStream(airflowStream, fromPos, toPos);
    }

    animateAirflowStream(stream, fromPos, toPos) {
        const positions = stream.geometry.attributes.position;
        const particleCount = positions.count;
        
        anime({
            targets: { progress: 0 },
            progress: 1,
            duration: 3000,
            loop: true,
            easing: 'linear',
            update: (anim) => {
                const progress = anim.animations[0].currentValue;
                
                for (let i = 0; i < particleCount; i++) {
                    const particleProgress = (progress + i / particleCount) % 1;
                    const currentPos = new THREE.Vector3().lerpVectors(fromPos, toPos, particleProgress);
                    
                    // Add turbulence
                    const turbulence = Math.sin(Date.now() * 0.001 + i) * 0.5;
                    currentPos.y += turbulence;
                    
                    positions.setXYZ(i, currentPos.x, currentPos.y, currentPos.z);
                }
                
                positions.needsUpdate = true;
            }
        });
    }

    toggleRotation() {
        this.isRotating = !this.isRotating;
    }

    setLighting(level) {
        this.lightingLevel = level;
        this.updateLighting();
    }

    updateInfoDisplays() {
        // Update fan count display
        const fanCount = this.fans.length;
        const fanInfo = document.getElementById('info-fans');
        if (fanInfo) {
            const coolingLabel = this.config.coolingType === 'liquid' ? 'Cooling Units' : 
                               this.config.coolingType === 'immersion' ? 'Immersion Tanks' :
                               this.config.coolingType === 'hybrid' ? 'Cooling Systems' : 'Fans';
            fanInfo.textContent = fanCount;
        }
        
        // Update power unit count display
        const powerCount = this.powerUnits.length;
        const powerInfo = document.getElementById('info-power');
        if (powerInfo) powerInfo.textContent = powerCount;
        
        // Update rack count display
        const rackInfo = document.getElementById('info-racks');
        if (rackInfo) rackInfo.textContent = this.config.racks;

        this.updateGeneratorStatus();
    }

    updateCoolingSystem(coolingType) {
        // Store current cooling type
        this.config.coolingType = coolingType;
        
        // Clear existing cooling infrastructure
        this.fans.forEach(fan => this.scene.remove(fan));
        this.fans = [];
        
        // Remove existing cooling pipes if any
        if (this.coolingPipes) {
            this.coolingPipes.forEach(pipe => this.scene.remove(pipe));
            this.coolingPipes = [];
        }
        
        // Create new cooling infrastructure based on type
        switch (coolingType) {
            case 'air':
                this.createAirCoolingSystem();
                break;
            case 'liquid':
                this.createLiquidCoolingSystem();
                break;
            case 'immersion':
                this.createImmersionCoolingSystem();
                break;
            case 'hybrid':
                this.createHybridCoolingSystem();
                break;
            default:
                this.createAirCoolingSystem();
        }
        
        // Update info displays
        this.updateInfoDisplays();
    // Room may need to expand/contract based on cooling unit count
    this.updateRoomSizeFromLayout();
    this.rebuildRoomDependentGroups();
    this.syncCoolingSelect(this.config.coolingType);
    }

    updatePowerCapacity(powerKW) {
        const parsed = parseFloat(powerKW);
        if (!Number.isFinite(parsed)) {
            this.syncPowerInputs(this.config.powerCapacity ?? 0);
            return;
        }

        const sanitized = Math.max(0, parsed);
        if (this.config.powerCapacity === sanitized) {
            this.syncPowerInputs(sanitized);
            return;
        }

        this.config.powerCapacity = sanitized;
        this.syncPowerInputs(sanitized);

        const coolingRequirement = this.calculateCoolingRequirement(sanitized);
        this.updateCoolingInfrastructure(coolingRequirement);
        setTimeout(() => {
            this.updateRoomSizeFromLayout();
            this.rebuildRoomDependentGroups();
        }, 0);

        this.updateCoolingStatus(coolingRequirement);
        this.updateGeneratorStatus();
    }

    syncPowerInputs(value) {
        const powerInput = document.getElementById('power-capacity');
        if (powerInput) powerInput.value = String(value);

        const display = document.getElementById('power-value');
        if (display) display.textContent = (value / 1000).toFixed(1);
    }

    // CFD-like per-aisle particle streams from cold to hot
    createCFDStreams() {
        this.disposeGroup(this.cfdGroup);
        this.cfdGroup = new THREE.Group();
        this.scene.add(this.cfdGroup);

        const grid = this.getRackGridParams();
        const streams = [];

        const palette = this.getCFDPalette();

        for (let r = 0; r < grid.rows - 1; r++) {
            // Only generate for cold aisles (even r)
            if ((r % 2) !== 0) continue;
            const coldZ = (grid.startZ + r*grid.spacing + grid.startZ + (r+1)*grid.spacing)/2;
            let hotZ = grid.startZ + r*grid.spacing - grid.spacing/2; // hot behind the next row
            if (!isFinite(coldZ)) continue;
            if (!isFinite(hotZ)) hotZ = coldZ + 0.001;

            const count = 200;
            const geom = new THREE.BufferGeometry();
            const pos = new Float32Array(count * 3);
            const col = new Float32Array(count * 3);
            const vel = new Float32Array(count * 3);
            for (let i = 0; i < count; i++) {
                const t = Math.random();
                const x = -this.config.room.width/2 + 3 + Math.random() * (this.config.room.width - 6);
                const y = 0.5 + Math.random() * 2.0;
                const z = coldZ + (hotZ - coldZ) * t + (Math.random()-0.5) * 0.5;
                pos[i*3] = x; pos[i*3+1] = y; pos[i*3+2] = z;

                const c = this.samplePalette(palette, t);
                col[i*3] = c.r; col[i*3+1] = c.g; col[i*3+2] = c.b;

                // velocity from cold to hot with some buoyancy up
                vel[i*3] = (Math.random()-0.5) * 0.02;
                vel[i*3+1] = 0.01 + Math.random() * 0.02;
                const dz = hotZ - coldZ;
                const dir = dz === 0 ? 1 : dz / Math.abs(dz);
                vel[i*3+2] = dir * (0.02 + Math.random()*0.02);
            }
            geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
            geom.setAttribute('color', new THREE.BufferAttribute(col, 3));
            const mat = new THREE.PointsMaterial({ size: 0.08, vertexColors: true, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending });
            const points = new THREE.Points(geom, mat);
            points.userData.velocities = vel;
            points.userData.bounds = { coldZ, hotZ };
            this.cfdGroup.add(points);
            streams.push(points);
        }

        this.cfdStreams = streams;
    }

    getCFDPalette() {
        // Cooler palette for liquid/immersion
        if (this.config.coolingType === 'liquid' || this.config.coolingType === 'immersion') {
            return [ {r:0.2,g:0.6,b:1.0}, {r:0.3,g:0.8,b:1.0}, {r:1.0,g:0.6,b:0.2} ];
        }
        if (this.config.coolingType === 'hybrid') {
            return [ {r:0.2,g:0.6,b:1.0}, {r:0.8,g:0.8,b:0.2}, {r:1.0,g:0.5,b:0.2} ];
        }
        // Air default: bluer near cold, redder at hot
        return [ {r:0.2,g:0.6,b:1.0}, {r:0.6,g:0.6,b:0.6}, {r:1.0,g:0.3,b:0.2} ];
    }

    samplePalette(palette, t) {
        const clamp = (v)=>Math.max(0,Math.min(1,v));
        const i = Math.floor(clamp(t) * (palette.length - 1));
        const j = Math.min(palette.length - 1, i + 1);
        const f = clamp(t * (palette.length - 1) - i);
        const lerp = (a,b)=>a+(b-a)*f;
        return { r: lerp(palette[i].r, palette[j].r), g: lerp(palette[i].g, palette[j].g), b: lerp(palette[i].b, palette[j].b) };
    }

    calculateCoolingRequirement(powerKW) {
        // Calculate required cooling capacity based on power and cooling type
        const baseCoolingRatio = {
            'air': 0.6,      // Air cooling less efficient - needs more capacity
            'liquid': 0.45,  // Liquid cooling more efficient
            'immersion': 0.35, // Immersion cooling most efficient
            'hybrid': 0.5    // Hybrid balances efficiency
        };
        
        const ratio = baseCoolingRatio[this.config.coolingType] || 0.6;
        const coolingCapacityKW = powerKW * ratio;
        
        // Calculate number of cooling units needed
        const unitCapacity = {
            'air': 150,      // Each air fan handles ~150kW
            'liquid': 800,   // Each liquid unit handles ~800kW  
            'immersion': 1500, // Each immersion tank handles ~1500kW
            'hybrid': 400    // Mixed capacity for hybrid
        };
        
        const capacity = unitCapacity[this.config.coolingType] || 150;
        const unitsNeeded = Math.max(2, Math.ceil(coolingCapacityKW / capacity));
        
        return {
            totalCoolingKW: coolingCapacityKW,
            unitsNeeded: unitsNeeded,
            efficiency: (1 - ratio) * 100 // Cooling efficiency percentage
        };
    }

    updateCoolingInfrastructure(coolingReq) {
        // Clear existing cooling infrastructure
        this.fans.forEach(fan => this.scene.remove(fan));
        this.fans = [];
        
        if (this.coolingPipes) {
            this.coolingPipes.forEach(pipe => this.scene.remove(pipe));
            this.coolingPipes = [];
        }
        
        // Store the requirement for use in cooling system creation
        this.coolingRequirement = coolingReq;
        
        // Recreate cooling system with new capacity
        this.updateCoolingSystem(this.config.coolingType);
    }

    updateCoolingStatus(coolingReq) {
        // Update cooling status in the status bar
        const coolingStatus = document.getElementById('status-cooling');
        if (coolingStatus) {
            let status = 'Optimal';
            if (coolingReq.efficiency < 60) {
                status = 'High Load';
            } else if (coolingReq.efficiency > 80) {
                status = 'Excellent';
            }
            coolingStatus.textContent = status;
        }
    }

    createAirCoolingSystem() {
        // Calculate fan count based on power requirements
        const baseCount = Math.max(4, Math.ceil(this.config.racks / 3));
        const powerBasedCount = this.coolingRequirement ? this.coolingRequirement.unitsNeeded : baseCount;
        const fanCount = Math.max(baseCount, powerBasedCount);
        
        // This is the default system we already have, but with dynamic count
        this.createCoolingFansWithCount(fanCount);
    }

    createLiquidCoolingSystem() {
        // Calculate cooling unit count based on power requirements
        const baseCount = 4;
        const powerBasedCount = this.coolingRequirement ? this.coolingRequirement.unitsNeeded : baseCount;
        const unitCount = Math.max(2, Math.min(powerBasedCount, 8)); // Cap at 8 units for space
        
        // Create cooling unit positions dynamically
        const coolingUnitPositions = this.calculateCoolingPositions(unitCount, 25);
        
        this.coolingPipes = [];
        
        coolingUnitPositions.forEach((pos, index) => {
            const coolingUnit = this.createLiquidCoolingUnit(pos[0], pos[1], pos[2]);
            this.fans.push(coolingUnit); // Use fans array for consistency
            this.scene.add(coolingUnit);
            
            // Add entrance animation
            coolingUnit.scale.set(0, 0, 0);
            coolingUnit.position.y += 10;
            
            const delay = index * 300;
            
            anime({
                targets: coolingUnit.position,
                y: pos[1],
                duration: 1000,
                delay: delay,
                easing: 'easeOutBounce'
            });
            
            anime({
                targets: coolingUnit.scale,
                x: [0, 1.2, 1],
                y: [0, 1.2, 1], 
                z: [0, 1.2, 1],
                duration: 800,
                delay: delay + 200,
                easing: 'easeOutElastic(1, .5)'
            });
        });
        
        // Create cooling pipes connecting units to racks
        setTimeout(() => {
            this.createCoolingPipes();
        }, 1500);
    }

    createLiquidCoolingUnit(x, y, z) {
        const unitGroup = new THREE.Group();
        unitGroup.position.set(x, y, z);
        
        // Main cooling unit - larger and more rectangular
        const unitGeometry = new THREE.BoxGeometry(4, 3, 2);
        const unitMaterial = new THREE.MeshPhongMaterial({
            color: 0x1a4a6b,
            shininess: 120,
            specular: 0x4466aa
        });
        
        const mainUnit = new THREE.Mesh(unitGeometry, unitMaterial);
        mainUnit.position.y = 1.5;
        mainUnit.castShadow = true;
        mainUnit.userData.isFan = true; // Mark for interaction
        unitGroup.add(mainUnit);
        
        // Add coolant reservoir
        const reservoirGeometry = new THREE.CylinderGeometry(0.8, 0.8, 2, 16);
        const reservoirMaterial = new THREE.MeshPhongMaterial({
            color: 0x2a5a8b,
            shininess: 150,
            transparent: true,
            opacity: 0.8
        });
        
        const reservoir = new THREE.Mesh(reservoirGeometry, reservoirMaterial);
        reservoir.position.set(-1.2, 1.5, 0);
        unitGroup.add(reservoir);
        
        // Add pumps
        for (let i = 0; i < 2; i++) {
            const pumpGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.6, 8);
            const pumpMaterial = new THREE.MeshPhongMaterial({
                color: 0x444444,
                shininess: 100
            });
            
            const pump = new THREE.Mesh(pumpGeometry, pumpMaterial);
            pump.position.set(1.2, 0.8 + i * 0.8, 0);
            unitGroup.add(pump);
            
            // Animate pump operation
            anime({
                targets: pump.rotation,
                z: Math.PI * 2,
                duration: 2000,
                loop: true,
                easing: 'linear'
            });
        }
        
        // Add status indicators
        const ledColors = [0x00ff00, 0x0088ff, 0xffaa00];
        ledColors.forEach((color, i) => {
            const ledGeometry = new THREE.SphereGeometry(0.03, 8, 8);
            const ledMaterial = new THREE.MeshPhongMaterial({
                color: color,
                emissive: color,
                emissiveIntensity: 0.3,
                shininess: 200
            });
            
            const led = new THREE.Mesh(ledGeometry, ledMaterial);
            led.position.set(-0.5 + i * 0.3, 2.8, 1.01);
            unitGroup.add(led);
            
            // Animate the LEDs
            this.animatePowerLED(led, i);
        });
        
        return unitGroup;
    }

    createCoolingPipes() {
        this.coolingPipes = [];
        
        // Connect each cooling unit to nearby racks
        this.fans.forEach(coolingUnit => {
            const unitPos = coolingUnit.position;
            
            // Find 3 nearest racks
            const nearbyRacks = this.racks
                .map(rack => ({
                    rack: rack,
                    distance: unitPos.distanceTo(rack.position)
                }))
                .sort((a, b) => a.distance - b.distance)
                .slice(0, 3);
            
            nearbyRacks.forEach(({ rack }) => {
                const pipe = this.createCoolingPipe(unitPos, rack.position);
                this.coolingPipes.push(pipe);
                this.scene.add(pipe);
            });
        });
    }

    createCoolingPipe(fromPos, toPos) {
        // Create curved pipe path
        const startPoint = new THREE.Vector3().copy(fromPos).add(new THREE.Vector3(0, -1, 0));
        const endPoint = new THREE.Vector3().copy(toPos).add(new THREE.Vector3(0, 0.5, 0.8));
        
        const midPoint1 = new THREE.Vector3().lerpVectors(startPoint, endPoint, 0.3);
        const midPoint2 = new THREE.Vector3().lerpVectors(startPoint, endPoint, 0.7);
        
        const curve = new THREE.CatmullRomCurve3([
            startPoint,
            midPoint1,
            midPoint2,
            endPoint
        ]);
        
        const tubeGeometry = new THREE.TubeGeometry(curve, 32, 0.08, 8, false);
        const pipeMaterial = new THREE.MeshPhongMaterial({
            color: 0x2a5a8b,
            shininess: 120,
            specular: 0x4466aa
        });
        
        const pipe = new THREE.Mesh(tubeGeometry, pipeMaterial);
        pipe.castShadow = true;
        
        // Add flowing coolant animation
        this.animateCoolantFlow(pipe);
        
        return pipe;
    }

    animateCoolantFlow(pipe) {
        // Create flowing effect by animating UV offset if texture was available
        // For now, we'll use material color pulsing to simulate flow
        const originalColor = pipe.material.color.clone();
        
        anime({
            targets: { flow: 0 },
            flow: Math.PI * 2,
            duration: 3000,
            loop: true,
            easing: 'linear',
            update: (anim) => {
                const flow = anim.animations[0].currentValue;
                const intensity = 0.8 + Math.sin(flow) * 0.2;
                pipe.material.color.copy(originalColor).multiplyScalar(intensity);
            }
        });
    }

    createImmersionCoolingSystem() {
        // Create immersion cooling tanks instead of traditional fans
        const tankPositions = [
            [-15, 1, -15], [15, 1, -15], [-15, 1, 15], [15, 1, 15], [0, 1, 0]
        ];
        
        tankPositions.forEach((pos, index) => {
            const tank = this.createImmersionTank(pos[0], pos[1], pos[2]);
            this.fans.push(tank); // Use fans array for consistency
            this.scene.add(tank);
            
            // Add entrance animation
            tank.scale.set(0, 0, 0);
            tank.position.y += 15;
            
            const delay = index * 400;
            
            anime({
                targets: tank.position,
                y: pos[1],
                duration: 1200,
                delay: delay,
                easing: 'easeOutBounce'
            });
            
            anime({
                targets: tank.scale,
                x: [0, 1.3, 1],
                y: [0, 1.3, 1],
                z: [0, 1.3, 1],
                duration: 1000,
                delay: delay + 300,
                easing: 'easeOutElastic(1, .4)'
            });
        });
    }

    createImmersionTank(x, y, z) {
        const tankGroup = new THREE.Group();
        tankGroup.position.set(x, y, z);
        
        // Main tank structure
        const tankGeometry = new THREE.BoxGeometry(6, 4, 3);
        const tankMaterial = new THREE.MeshPhongMaterial({
            color: 0x2a2a2a,
            shininess: 80,
            transparent: true,
            opacity: 0.9
        });
        
        const tank = new THREE.Mesh(tankGeometry, tankMaterial);
        tank.position.y = 2;
        tank.castShadow = true;
        tank.userData.isFan = true; // Mark for interaction
        tankGroup.add(tank);
        
        // Coolant liquid inside tank
        const coolantGeometry = new THREE.BoxGeometry(5.8, 3.5, 2.8);
        const coolantMaterial = new THREE.MeshPhongMaterial({
            color: 0x1a6b4a,
            shininess: 200,
            transparent: true,
            opacity: 0.6
        });
        
        const coolant = new THREE.Mesh(coolantGeometry, coolantMaterial);
        coolant.position.y = 2;
        tankGroup.add(coolant);
        
        // Animate coolant
        anime({
            targets: coolant.material,
            opacity: [0.6, 0.8, 0.6],
            duration: 2000,
            loop: true,
            easing: 'easeInOutSine'
        });
        
        // Add circulation pumps
        for (let i = 0; i < 4; i++) {
            const pumpGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.8, 8);
            const pumpMaterial = new THREE.MeshPhongMaterial({
                color: 0x444444,
                shininess: 100
            });
            
            const pump = new THREE.Mesh(pumpGeometry, pumpMaterial);
            const angle = (i * Math.PI) / 2;
            pump.position.set(Math.cos(angle) * 2.5, 0.5, Math.sin(angle) * 1);
            pump.rotation.z = angle;
            tankGroup.add(pump);
            
            // Animate pump operation
            anime({
                targets: pump.rotation,
                z: Math.PI * 2,
                duration: 2000,
                loop: true,
                easing: 'linear'
            });
        }
        
        return tankGroup;
    }
    createHybridCoolingSystem() {
        // Combine air and liquid cooling - fewer of each type
        const airFanPositions = [
            [-20, 8, -20], [20, 8, -20], [-20, 8, 20], [20, 8, 20]
        ];
        
        const liquidUnitPositions = [
            [-20, 2, 0], [20, 2, 0]
        ];
        
        // Add air cooling fans
        airFanPositions.forEach((pos, index) => {
            const fan = this.createCoolingFan(pos[0], pos[1], pos[2]);
            this.fans.push(fan);
            this.scene.add(fan);
            
            // Add entrance animation
            fan.scale.set(0, 0, 0);
            fan.position.y += 10;
            
            const delay = index * 200;
            
            anime({
                targets: fan.position,
                y: pos[1],
                duration: 1000,
                delay: delay,
                easing: 'easeOutBounce'
            });
            
            anime({
                targets: fan.scale,
                x: [0, 1.2, 1],
                y: [0, 1.2, 1],
                z: [0, 1.2, 1],
                duration: 800,
                delay: delay + 200,
                easing: 'easeOutElastic(1, .5)'
            });
        });
        
        // Add liquid cooling units
        liquidUnitPositions.forEach((pos, index) => {
            const liquidUnit = this.createLiquidCoolingUnit(pos[0], pos[1], pos[2]);
            this.fans.push(liquidUnit);
            this.scene.add(liquidUnit);
            
            // Add entrance animation
            liquidUnit.scale.set(0, 0, 0);
            liquidUnit.position.y += 8;
            
            const delay = 800 + index * 300; // Delay after air units
            
            anime({
                targets: liquidUnit.position,
                y: pos[1],
                duration: 1000,
                delay: delay,
                easing: 'easeOutBounce'
            });
            
            anime({
                targets: liquidUnit.scale,
                x: [0, 1.2, 1],
                y: [0, 1.2, 1],
                z: [0, 1.2, 1],
                duration: 800,
                delay: delay + 300,
                easing: 'easeOutElastic(1, .4)'
            });
        });
        
        // Use fans array for consistency
        // Add some cooling pipes for the liquid units
        setTimeout(() => {
            liquidUnitPositions.forEach((pos) => {
                const unitPos = new THREE.Vector3(pos[0], pos[1], pos[2]);
                
                // Connect to 2 nearest racks
                const nearbyRacks = this.racks
                    .map(rack => ({
                        rack: rack,
                        distance: unitPos.distanceTo(rack.position)
                    }))
                    .sort((a, b) => a.distance - b.distance)
                    .slice(0, 2);
                
                nearbyRacks.forEach(({ rack }) => {
                    if (!this.coolingPipes) this.coolingPipes = [];
                    const pipe = this.createCoolingPipe(unitPos, rack.position);
                    this.coolingPipes.push(pipe);
                    this.scene.add(pipe);
                });
            });
        }, 2000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait for the scene container to be available
    setTimeout(() => {
        if (document.getElementById('scene-3d')) {
            window.dataCenter3D = new DataCenter3D();
        }
    }, 1000);
});
