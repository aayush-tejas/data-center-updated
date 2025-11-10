// Enhanced 3D Data Center Animations with Anime.js - Racks and Cooling Systems
document.addEventListener('DOMContentLoaded', () => {
  
  // Configuration for different data center types
  const DATA_CENTER_CONFIGS = {
    modular: {
      rackSpacing: 35,
      coolingRatio: 0.125, // 1 cooling unit per 8 racks
      layout: 'grid',
      rackHeight: 42, // Standard server rack height in U
      powerDensity: 10 // kW per rack average
    },
    traditional: {
      rackSpacing: 45,
      coolingRatio: 0.1, // 1 cooling unit per 10 racks
      layout: 'rows',
      rackHeight: 42,
      powerDensity: 12
    }
  };

  // Animation configuration for different elements
  const ANIMATION_CONFIG = {
    racks: {
      entrance: {
        duration: 1200,
        easing: 'easeOutBack',
        staggerDelay: 150
      },
      operational: {
        duration: 3000,
        easing: 'easeInOutSine'
      }
    },
    cooling: {
      entrance: {
        duration: 1500,
        easing: 'easeOutElastic(1, .8)',
        staggerDelay: 200
      },
      operational: {
        duration: 4000,
        easing: 'easeInOutQuad'
      }
    },
    infrastructure: {
      duration: 800,
      easing: 'easeOutCubic'
    }
  };

  // Enhanced rack generation with Anime.js animations
  function generateEnhanced3DRacks(rackCount, container, type = 'modular') {
    const config = DATA_CENTER_CONFIGS[type];
    container.innerHTML = '';
    
    const rackRows = type === 'traditional' ? Math.ceil(rackCount / 8) : Math.ceil(Math.sqrt(rackCount));
    const rackCols = type === 'traditional' ? Math.min(8, rackCount) : Math.ceil(rackCount / rackRows);
    
    const racks = [];
    
    for (let i = 0; i < rackCount; i++) {
      const rack = createAdvancedRack(i, rackRows, rackCols, config, type);
      container.appendChild(rack);
      racks.push(rack);
    }
    
    // Animate racks entrance with Anime.js
    animateRackEntrance(racks, type);
    
    return racks;
  }

  // Create advanced rack with realistic components
  function createAdvancedRack(index, rows, cols, config, type) {
    const rack = document.createElement('div');
    rack.className = `server-rack enhanced-rack ${type}`;
    rack.dataset.rackId = index + 1;
    
    // Position calculation
    const row = Math.floor(index / cols);
    const col = index % cols;
    
    let x, y, z;
    if (type === 'traditional') {
      // Traditional: organized in long rows
      x = (col - cols / 2) * config.rackSpacing + 200;
      y = (row - rows / 2) * config.rackSpacing + 200;
      z = 0;
    } else {
      // Modular: clustered layout
      x = (col - cols / 2) * config.rackSpacing + 200;
      y = (row - rows / 2) * config.rackSpacing + 200;
      z = 0;
    }
    
    // Create rack structure
    rack.innerHTML = `
      <div class="rack-frame">
        <div class="rack-front">
          <div class="rack-door">
            <div class="door-handle"></div>
            <div class="rack-label">R${index + 1}</div>
          </div>
          <div class="server-units">
            ${createServerUnits(config.rackHeight)}
          </div>
        </div>
        <div class="rack-side"></div>
        <div class="rack-top"></div>
        <div class="power-indicator">
          <div class="power-led"></div>
        </div>
        <div class="network-indicator">
          <div class="network-led"></div>
        </div>
        <div class="temperature-display">
          <span class="temp-value">${Math.floor(Math.random() * 10) + 20}°C</span>
        </div>
      </div>
    `;
    
    // Set initial position
    rack.style.cssText = `
      position: absolute;
      left: ${x}px;
      top: ${y}px;
      transform: translate3d(0, 0, ${z}px) scale(0) rotateY(180deg);
      opacity: 0;
      transform-style: preserve-3d;
      perspective: 1000px;
      width: 25px;
      height: 40px;
      z-index: ${100 - row * 10 - col};
    `;
    
    return rack;
  }

  // Create server units within a rack
  function createServerUnits(rackHeight) {
    const units = [];
    const serverCount = Math.floor(rackHeight / 2); // 2U servers
    
    for (let i = 0; i < serverCount; i++) {
      const unit = `
        <div class="server-unit" style="top: ${i * 2}px;">
          <div class="server-face">
            <div class="server-led power-led-${i}"></div>
            <div class="server-led activity-led-${i}"></div>
            <div class="server-ports">
              <div class="port"></div>
              <div class="port"></div>
            </div>
          </div>
        </div>
      `;
      units.push(unit);
    }
    
    return units.join('');
  }

  // Enhanced cooling system generation
  function generateEnhanced3DCooling(rackCount, coolingType, container, type = 'modular') {
    const config = DATA_CENTER_CONFIGS[type];
    container.innerHTML = '';
    
    const coolingUnits = Math.max(1, Math.ceil(rackCount * config.coolingRatio));
    const units = [];
    
    for (let i = 0; i < coolingUnits; i++) {
      const coolingUnit = createAdvancedCoolingUnit(i, coolingUnits, coolingType, config, type);
      container.appendChild(coolingUnit);
      units.push(coolingUnit);
    }
    
    // Animate cooling units entrance
    animateCoolingEntrance(units, coolingType);
    
    return units;
  }

  // Create advanced cooling unit with realistic components
  function createAdvancedCoolingUnit(index, totalUnits, coolingType, config, type) {
    const unit = document.createElement('div');
    unit.className = `cooling-unit enhanced-cooling ${coolingType} ${type}`;
    unit.dataset.unitId = index + 1;
    
    // Position cooling units strategically
    let x, y, z;
    if (type === 'traditional') {
      // Position along the sides
      x = index % 2 === 0 ? 50 : 350;
      y = 100 + (Math.floor(index / 2) * 80);
      z = 10;
    } else {
      // Position in corners and center
      const angle = (index / totalUnits) * Math.PI * 2;
      x = 200 + Math.cos(angle) * 120;
      y = 200 + Math.sin(angle) * 120;
      z = 15;
    }
    
    // Get cooling unit configuration
    const coolingConfig = getCoolingConfig(coolingType);
    
    unit.innerHTML = `
      <div class="cooling-frame">
        <div class="cooling-body">
          <div class="intake-grille">
            ${createGrillePattern()}
          </div>
          <div class="fan-assembly">
            <div class="fan-container">
              <div class="fan-blade fan-1"></div>
              <div class="fan-blade fan-2"></div>
              <div class="fan-blade fan-3"></div>
              <div class="fan-blade fan-4"></div>
              <div class="fan-center"></div>
            </div>
          </div>
          <div class="cooling-status">
            <div class="status-led ${coolingConfig.statusColor}"></div>
            <div class="temp-reading">${coolingConfig.tempRange}</div>
          </div>
          <div class="cooling-label">${coolingConfig.label}</div>
        </div>
        <div class="airflow-indicator">
          ${createAirflowParticles()}
        </div>
      </div>
    `;
    
    unit.style.cssText = `
      position: absolute;
      left: ${x}px;
      top: ${y}px;
      transform: translate3d(0, 0, ${z}px) scale(0) rotateX(-90deg);
      opacity: 0;
      transform-style: preserve-3d;
      width: 35px;
      height: 35px;
      z-index: ${200 + index};
    `;
    
    return unit;
  }

  // Get cooling configuration based on type
  function getCoolingConfig(coolingType) {
    const configs = {
      standard: {
        label: 'Air Cool',
        statusColor: 'blue',
        tempRange: '18-24°C',
        fanSpeed: 1
      },
      liquid: {
        label: 'Liquid Cool',
        statusColor: 'cyan',
        tempRange: '15-20°C',
        fanSpeed: 0.7
      },
      hybrid: {
        label: 'Hybrid Cool',
        statusColor: 'purple',
        tempRange: '16-22°C',
        fanSpeed: 0.8
      }
    };
    
    return configs[coolingType] || configs.standard;
  }

  // Create grille pattern for cooling units
  function createGrillePattern() {
    let pattern = '';
    for (let i = 0; i < 6; i++) {
      pattern += `<div class="grille-line" style="top: ${i * 4}px;"></div>`;
    }
    return pattern;
  }

  // Create airflow particles
  function createAirflowParticles() {
    let particles = '';
    for (let i = 0; i < 8; i++) {
      particles += `<div class="airflow-particle" style="left: ${Math.random() * 30}px; animation-delay: ${Math.random() * 2}s;"></div>`;
    }
    return particles;
  }

  // Animate rack entrance with Anime.js
  function animateRackEntrance(racks, type) {
    // Set initial state
    anime.set(racks, {
      scale: 0,
      rotateY: 180,
      opacity: 0
    });
    
    // Entrance animation
    anime({
      targets: racks,
      scale: [0, 1.1, 1],
      rotateY: [180, -10, 0],
      opacity: [0, 1],
      duration: 1200,
      delay: anime.stagger(150, {start: 300}),
      easing: 'easeOutElastic(1, .8)',
      complete: function() {
        // Start operational animations
        racks.forEach((rack, index) => {
          setTimeout(() => startRackOperations(rack), index * 100);
        });
      }
    });
    
    // Add subtle floating animation
    anime({
      targets: racks,
      translateY: [0, -2, 0],
      duration: 4000,
      loop: true,
      easing: 'easeInOutSine',
      delay: anime.stagger(200)
    });
  }

  // Animate cooling units entrance
  function animateCoolingEntrance(units, coolingType) {
    // Set initial state
    anime.set(units, {
      scale: 0,
      rotateX: -90,
      opacity: 0
    });
    
    // Entrance animation
    anime({
      targets: units,
      scale: [0, 1.2, 1],
      rotateX: [-90, 10, 0],
      opacity: [0, 1],
      duration: 1000,
      delay: anime.stagger(200, {start: 600}),
      easing: 'easeOutBack',
      complete: function() {
        // Start cooling operations
        units.forEach((unit, index) => {
          setTimeout(() => startCoolingOperations(unit, coolingType), index * 150);
        });
      }
    });
  }

  // Start rack operational animations
  function startRackOperations(rack) {
    // Power LED pulsing
    const powerLed = rack.querySelector('.power-led');
    if (powerLed) {
      anime({
        targets: powerLed,
        backgroundColor: [
          { value: '#00ff00', duration: 1000 },
          { value: '#66ff66', duration: 1000 }
        ],
        loop: true,
        easing: 'easeInOutSine'
      });
    }
    
    // Network activity LED
    const networkLed = rack.querySelector('.network-led');
    if (networkLed) {
      anime({
        targets: networkLed,
        opacity: [0.3, 1, 0.3],
        backgroundColor: [
          { value: '#0066ff', duration: 300 },
          { value: '#66ccff', duration: 300 }
        ],
        duration: 600,
        loop: true,
        easing: 'easeInOutQuad'
      });
    }
    
    // Server unit LED activity
    const serverLeds = rack.querySelectorAll('[class*="server-led"]');
    serverLeds.forEach((led, index) => {
      anime({
        targets: led,
        opacity: [0.2, 1, 0.2],
        duration: 800 + Math.random() * 400,
        delay: index * 100,
        loop: true,
        easing: 'easeInOutSine'
      });
    });
    
    // Temperature display update
    const tempDisplay = rack.querySelector('.temp-value');
    if (tempDisplay) {
      setInterval(() => {
        const newTemp = Math.floor(Math.random() * 8) + 20;
        tempDisplay.textContent = `${newTemp}°C`;
        
        // Color based on temperature
        if (newTemp > 25) {
          tempDisplay.style.color = '#ff6b6b';
        } else if (newTemp < 22) {
          tempDisplay.style.color = '#4ecdc4';
        } else {
          tempDisplay.style.color = '#95e1d3';
        }
      }, 3000 + Math.random() * 2000);
    }
  }

  // Start cooling operations
  function startCoolingOperations(unit, coolingType) {
    const config = getCoolingConfig(coolingType);
    
    // Fan rotation
    const fanBlades = unit.querySelectorAll('.fan-blade');
    fanBlades.forEach((blade, index) => {
      anime({
        targets: blade,
        rotate: 360,
        duration: 1000 / config.fanSpeed,
        loop: true,
        easing: 'linear',
        delay: index * 50
      });
    });
    
    // Status LED pulsing
    const statusLed = unit.querySelector('.status-led');
    if (statusLed) {
      anime({
        targets: statusLed,
        scale: [1, 1.3, 1],
        opacity: [0.7, 1, 0.7],
        duration: 2000,
        loop: true,
        easing: 'easeInOutSine'
      });
    }
    
    // Airflow particles animation
    const particles = unit.querySelectorAll('.airflow-particle');
    particles.forEach((particle, index) => {
      anime({
        targets: particle,
        translateY: [30, -10],
        translateX: [0, Math.random() * 10 - 5],
        opacity: [0, 1, 0],
        scale: [0.5, 1, 0.5],
        duration: 2000,
        delay: index * 250,
        loop: true,
        easing: 'easeOutQuart'
      });
    });
    
    // Cooling unit vibration (subtle)
    anime({
      targets: unit,
      translateX: [0, 0.5, 0, -0.5, 0],
      duration: 3000,
      loop: true,
      easing: 'easeInOutSine'
    });
  }

  // Enhanced configuration change animations
  function animateConfigurationChange(newRacks, newCooling, type = 'modular') {
    const racksContainer = document.getElementById('server-racks-container');
    const coolingContainer = document.getElementById('cooling-units-container');
    
    if (!racksContainer || !coolingContainer) return;
    
    // Animate out existing elements
    const existingRacks = racksContainer.querySelectorAll('.server-rack');
    const existingCooling = coolingContainer.querySelectorAll('.cooling-unit');
    
    if (existingRacks.length > 0 || existingCooling.length > 0) {
      // Animate exit
      anime({
        targets: [...existingRacks, ...existingCooling],
        scale: 0,
        rotateY: 180,
        opacity: 0,
        duration: 600,
        delay: anime.stagger(50),
        easing: 'easeInBack',
        complete: function() {
          // Clear containers
          racksContainer.innerHTML = '';
          coolingContainer.innerHTML = '';
          
          // Generate new configuration
          setTimeout(() => {
            generateEnhanced3DRacks(newRacks, racksContainer, type);
            generateEnhanced3DCooling(newRacks, newCooling, coolingContainer, type);
          }, 200);
        }
      });
    } else {
      // First time generation
      generateEnhanced3DRacks(newRacks, racksContainer, type);
      generateEnhanced3DCooling(newRacks, newCooling, coolingContainer, type);
    }
  }

  // Animated container clearing with Anime.js
  function animatedClearContainers(containers, callback) {
    const allElements = [];
    
    containers.forEach(container => {
      const elements = container.querySelectorAll('*');
      allElements.push(...elements);
    });

    if (allElements.length === 0) {
      callback();
      return;
    }

    // Animate out existing elements
    anime({
      targets: allElements,
      opacity: 0,
      scale: 0.8,
      rotateY: -90,
      translateY: -20,
      duration: 400,
      delay: anime.stagger(50, { direction: 'reverse' }),
      easing: 'easeInCubic',
      complete: () => {
        containers.forEach(container => container.innerHTML = '');
        callback();
      }
    });
  }

  // Enhanced server rack generation with 3D animations
  function generateEnhancedServerRacks(rackCount, container) {
    const rackRows = Math.ceil(Math.sqrt(rackCount));
    const rackCols = Math.ceil(rackCount / rackRows);
    const racks = [];
    
    for (let i = 0; i < rackCount; i++) {
      const rack = createEnhancedRack(i, rackRows, rackCols);
      container.appendChild(rack);
      racks.push(rack);
    }
    
    // Animate racks entrance with advanced 3D effects
    animateRacksEntrance(racks);
  }

  // Create enhanced rack with 3D structure
  function createEnhancedRack(index, rackRows, rackCols) {
    const rack = document.createElement('div');
    rack.className = 'server-rack enhanced-3d';
    rack.id = `rack-${index}`;
    
    // Calculate 3D position
    const row = Math.floor(index / rackCols);
    const col = index % rackCols;
    const x = (col - rackCols / 2) * 60 + 200;
    const y = (row - rackRows / 2) * 70 + 200;
    const z = 0;
    
    // Create rack components
    const rackStructure = createRackComponents();
    rack.appendChild(rackStructure);
    
    // Set initial position and styling
    rack.style.cssText = `
      position: absolute;
      left: ${x}px;
      top: ${y}px;
      width: 40px;
      height: 60px;
      transform-style: preserve-3d;
      perspective: 1000px;
      transform: translate3d(0, -100px, -200px) rotateX(-90deg) rotateY(180deg) scale(0);
      opacity: 0;
      z-index: ${10 + index};
    `;
    
    return rack;
  }

  // Create detailed rack components
  function createRackComponents() {
    const structure = document.createElement('div');
    structure.className = 'rack-structure';
    structure.style.cssText = `
      width: 100%;
      height: 100%;
      position: relative;
      transform-style: preserve-3d;
    `;
    
    // Front panel
    const front = document.createElement('div');
    front.className = 'rack-front';
    front.style.cssText = `
      position: absolute;
      width: 100%;
      height: 100%;
      background: linear-gradient(145deg, #2a2a2a, #1a1a1a);
      border: 2px solid #d83f1e;
      border-radius: 3px;
      transform: translateZ(15px);
    `;
    
    // Add server slots
    for (let i = 0; i < 6; i++) {
      const slot = document.createElement('div');
      slot.className = 'server-slot';
      slot.style.cssText = `
        position: absolute;
        width: 80%;
        height: 8px;
        left: 10%;
        top: ${10 + i * 12}%;
        background: linear-gradient(90deg, #333, #d83f1e, #333);
        border-radius: 1px;
        box-shadow: 0 0 3px rgba(216, 63, 30, 0.5);
      `;
      front.appendChild(slot);
    }
    
    // Side panels
    const leftSide = document.createElement('div');
    leftSide.style.cssText = `
      position: absolute;
      width: 30px;
      height: 100%;
      background: linear-gradient(90deg, #222, #333);
      transform: rotateY(-90deg) translateZ(15px);
      transform-origin: left;
    `;
    
    const rightSide = document.createElement('div');
    rightSide.style.cssText = `
      position: absolute;
      width: 30px;
      height: 100%;
      background: linear-gradient(90deg, #333, #222);
      transform: rotateY(90deg) translateZ(25px);
      transform-origin: right;
      right: 0;
    `;
    
    // Top panel
    const top = document.createElement('div');
    top.style.cssText = `
      position: absolute;
      width: 100%;
      height: 30px;
      background: linear-gradient(180deg, #444, #222);
      transform: rotateX(90deg) translateZ(60px);
      transform-origin: top;
    `;
    
    structure.appendChild(front);
    structure.appendChild(leftSide);
    structure.appendChild(rightSide);
    structure.appendChild(top);
    
    return structure;
  }

  // Animate racks entrance with sophisticated 3D effects
  function animateRacksEntrance(racks) {
    // Set initial state
    anime.set(racks, {
      opacity: 0,
      scale: 0,
      rotateX: -90,
      rotateY: 180,
      translateY: -100,
      translateZ: -200
    });
    
    // Main entrance animation
    anime({
      targets: racks,
      opacity: 1,
      scale: 1,
      rotateX: 0,
      rotateY: 0,
      translateY: 0,
      translateZ: 0,
      duration: ANIMATION_CONFIG.racks.entrance.duration,
      delay: anime.stagger(ANIMATION_CONFIG.racks.entrance.staggerDelay, {
        grid: [Math.ceil(Math.sqrt(racks.length)), Math.ceil(Math.sqrt(racks.length))],
        from: 'center'
      }),
      easing: ANIMATION_CONFIG.racks.entrance.easing,
      complete: () => {
        // Start operational animations
        startEnhancedOperationalAnimations(racks);
      }
    });
    
    // Add subtle floating animation during entrance
    anime({
      targets: racks,
      translateY: [0, -5, 0],
      duration: 2000,
      delay: anime.stagger(100),
      easing: 'easeInOutSine',
      loop: true
    });
  }

  // Enhanced cooling units generation
  function generateEnhancedCoolingUnits(rackCount, coolingType, container) {
    const coolingCount = Math.ceil(rackCount / 8); // 1 cooling unit per 8 racks
    const coolingUnits = [];
    
    for (let i = 0; i < coolingCount; i++) {
      const coolingUnit = createEnhancedCoolingUnit(i, coolingCount, coolingType);
      container.appendChild(coolingUnit);
      coolingUnits.push(coolingUnit);
    }
    
    // Animate cooling units with delayed entrance
    setTimeout(() => {
      animateCoolingUnitsEntrance(coolingUnits, coolingType);
    }, 800);
  }

  // Create enhanced cooling unit
  function createEnhancedCoolingUnit(index, totalUnits, coolingType) {
    const unit = document.createElement('div');
    unit.className = `cooling-unit enhanced-3d ${coolingType}`;
    unit.id = `cooling-${index}`;
    
    // Position around the perimeter
    const angle = (index / totalUnits) * 2 * Math.PI;
    const radius = 150;
    const x = 200 + radius * Math.cos(angle);
    const y = 200 + radius * Math.sin(angle);
    
    // Create cooling unit structure based on type
    const structure = createCoolingStructure(coolingType);
    unit.appendChild(structure);
    
    unit.style.cssText = `
      position: absolute;
      left: ${x}px;
      top: ${y}px;
      width: ${coolingType === 'liquid' ? '50px' : '45px'};
      height: ${coolingType === 'liquid' ? '70px' : '65px'};
      transform-style: preserve-3d;
      perspective: 1000px;
      transform: translate3d(0, 100px, -100px) rotateX(90deg) scale(0);
      opacity: 0;
      z-index: 5;
    `;
    
    return unit;
  }

  // Create cooling structure based on type
  function createCoolingStructure(coolingType) {
    const structure = document.createElement('div');
    structure.className = 'cooling-structure';
    structure.style.cssText = `
      width: 100%;
      height: 100%;
      position: relative;
      transform-style: preserve-3d;
    `;
    
    const colors = {
      standard: { primary: '#4a90e2', secondary: '#357abd' },
      liquid: { primary: '#00bcd4', secondary: '#0097a7' },
      hybrid: { primary: '#9c27b0', secondary: '#7b1fa2' }
    };
    
    const color = colors[coolingType] || colors.standard;
    
    // Main body
    const body = document.createElement('div');
    body.style.cssText = `
      position: absolute;
      width: 100%;
      height: 100%;
      background: linear-gradient(145deg, ${color.primary}, ${color.secondary});
      border: 2px solid rgba(255, 255, 255, 0.2);
      border-radius: 5px;
      transform: translateZ(10px);
    `;
    
    // Add cooling elements based on type
    if (coolingType === 'liquid') {
      // Liquid cooling pipes
      for (let i = 0; i < 3; i++) {
        const pipe = document.createElement('div');
        pipe.style.cssText = `
          position: absolute;
          width: 3px;
          height: 80%;
          left: ${20 + i * 15}%;
          top: 10%;
          background: linear-gradient(180deg, #00e5ff, #00bcd4);
          border-radius: 2px;
          box-shadow: 0 0 5px rgba(0, 229, 255, 0.5);
        `;
        body.appendChild(pipe);
      }
    } else if (coolingType === 'hybrid') {
      // Hybrid elements
      const fan = document.createElement('div');
      fan.style.cssText = `
        position: absolute;
        width: 60%;
        height: 60%;
        left: 20%;
        top: 20%;
        border: 2px solid rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        background: radial-gradient(circle, rgba(255,255,255,0.1), transparent);
      `;
      body.appendChild(fan);
    } else {
      // Standard air cooling fans
      for (let i = 0; i < 2; i++) {
        const fan = document.createElement('div');
        fan.style.cssText = `
          position: absolute;
          width: 30%;
          height: 30%;
          left: ${15 + i * 40}%;
          top: ${20 + i * 30}%;
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255,255,255,0.1), transparent);
        `;
        body.appendChild(fan);
      }
    }
    
    structure.appendChild(body);
    return structure;
  }

  // Animate cooling units entrance
  function animateCoolingUnitsEntrance(units, coolingType) {
    // Set initial state
    anime.set(units, {
      opacity: 0,
      scale: 0,
      rotateX: 90,
      translateY: 100,
      translateZ: -100
    });
    
    // Main entrance animation
    anime({
      targets: units,
      opacity: 1,
      scale: 1,
      rotateX: 0,
      translateY: 0,
      translateZ: 0,
      duration: ANIMATION_CONFIG.cooling.entrance.duration,
      delay: anime.stagger(ANIMATION_CONFIG.cooling.entrance.staggerDelay),
      easing: ANIMATION_CONFIG.cooling.entrance.easing,
      complete: () => {
        startCoolingOperationalAnimations(units, coolingType);
      }
    });
  }

  // Enhanced operational animations for racks
  function startEnhancedOperationalAnimations(racks) {
    racks.forEach((rack, index) => {
      // Server slot blinking animation
      const slots = rack.querySelectorAll('.server-slot');
      
      anime({
        targets: slots,
        boxShadow: [
          '0 0 3px rgba(216, 63, 30, 0.5)',
          '0 0 8px rgba(216, 63, 30, 1)',
          '0 0 3px rgba(216, 63, 30, 0.5)'
        ],
        background: [
          'linear-gradient(90deg, #333, #d83f1e, #333)',
          'linear-gradient(90deg, #d83f1e, #ff5722, #d83f1e)',
          'linear-gradient(90deg, #333, #d83f1e, #333)'
        ],
        duration: 2000 + Math.random() * 1000,
        delay: anime.stagger(300),
        easing: 'easeInOutSine',
        loop: true
      });
      
      // Subtle rack vibration for "operational" feel
      anime({
        targets: rack,
        translateX: [0, 0.5, 0, -0.5, 0],
        duration: 4000 + Math.random() * 2000,
        easing: 'easeInOutSine',
        loop: true,
        delay: Math.random() * 1000
      });
    });
  }

  // Cooling operational animations
  function startCoolingOperationalAnimations(units, coolingType) {
    units.forEach((unit, index) => {
      if (coolingType === 'liquid') {
        // Liquid flow animation
        const pipes = unit.querySelectorAll('div[style*="linear-gradient(180deg, #00e5ff"]');
        anime({
          targets: pipes,
          background: [
            'linear-gradient(180deg, #00e5ff, #00bcd4)',
            'linear-gradient(180deg, #00bcd4, #0097a7)',
            'linear-gradient(180deg, #00e5ff, #00bcd4)'
          ],
          duration: 1500,
          easing: 'easeInOutSine',
          loop: true,
          delay: anime.stagger(200)
        });
      } else {
        // Fan rotation animation
        const fans = unit.querySelectorAll('div[style*="border-radius: 50%"]');
        anime({
          targets: fans,
          rotate: '360deg',
          duration: 2000 + Math.random() * 1000,
          easing: 'linear',
          loop: true,
          delay: Math.random() * 500
        });
      }
      
      // Cooling unit glow effect
      anime({
        targets: unit,
        filter: [
          `drop-shadow(0 0 10px rgba(74, 144, 226, 0.3))`,
          `drop-shadow(0 0 20px rgba(74, 144, 226, 0.7))`,
          `drop-shadow(0 0 10px rgba(74, 144, 226, 0.3))`
        ],
        duration: 3000,
        easing: 'easeInOutSine',
        loop: true,
        delay: index * 500
      });
    });
  }

  // Add environmental effects based on configuration
  function addEnvironmentalEffects(rackCount, coolingType) {
    const datacenter3d = document.querySelector('.datacenter-3d');
    if (!datacenter3d) return;
    
    // Dynamic lighting based on rack count
    const lightIntensity = Math.min(rackCount / 50, 1);
    
    anime({
      targets: datacenter3d,
      filter: `brightness(${0.9 + lightIntensity * 0.3}) contrast(${1 + lightIntensity * 0.2})`,
      duration: 2000,
      easing: 'easeOutCubic'
    });
    
    // Add heat distortion effect for high rack counts
    if (rackCount > 20) {
      addHeatDistortionEffect();
    }
    
    // Add cooling mist effect for liquid cooling
    if (coolingType === 'liquid') {
      addCoolingMistEffect();
    }
  }

  // Heat distortion effect
  function addHeatDistortionEffect() {
    const preview3d = document.querySelector('.preview-3d');
    if (!preview3d) return;
    
    // Create heat particles
    for (let i = 0; i < 15; i++) {
      const heatParticle = document.createElement('div');
      heatParticle.className = 'heat-particle';
      heatParticle.style.cssText = `
        position: absolute;
        width: 3px;
        height: 3px;
        background: rgba(255, 87, 34, 0.4);
        border-radius: 50%;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        pointer-events: none;
        z-index: 2;
      `;
      
      preview3d.appendChild(heatParticle);
      
      // Animate heat rising
      anime({
        targets: heatParticle,
        translateY: -50,
        opacity: [0.4, 0],
        scale: [1, 0.5],
        duration: 3000 + Math.random() * 2000,
        easing: 'easeOutQuart',
        loop: true,
        delay: Math.random() * 1000
      });
    }
  }

  // Cooling mist effect
  function addCoolingMistEffect() {
    const preview3d = document.querySelector('.preview-3d');
    if (!preview3d) return;
    
    // Create mist particles
    for (let i = 0; i < 10; i++) {
      const mistParticle = document.createElement('div');
      mistParticle.className = 'mist-particle';
      mistParticle.style.cssText = `
        position: absolute;
        width: ${4 + Math.random() * 3}px;
        height: ${4 + Math.random() * 3}px;
        background: rgba(0, 188, 212, 0.3);
        border-radius: 50%;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        pointer-events: none;
        z-index: 2;
        filter: blur(1px);
      `;
      
      preview3d.appendChild(mistParticle);
      
      // Animate mist floating
      anime({
        targets: mistParticle,
        translateX: [0, Math.random() * 40 - 20],
        translateY: [0, Math.random() * 30 - 15],
        opacity: [0.3, 0.7, 0.3],
        scale: [1, 1.5, 1],
        duration: 4000 + Math.random() * 2000,
        easing: 'easeInOutSine',
        loop: true,
        delay: Math.random() * 1500
      });
    }
  }

  // Enhanced tab switching animations for configuration changes
  function enhanceConfigurationTransitions() {
    const originalTabClick = document.querySelectorAll('.tab-btn');
    
    originalTabClick.forEach(btn => {
      btn.addEventListener('click', function() {
        // Add configuration change animation
        const datacenter3d = document.querySelector('.datacenter-3d');
        if (datacenter3d) {
          anime({
            targets: datacenter3d,
            scale: [1, 1.05, 1],
            rotateY: [0, 2, 0],
            duration: 800,
            easing: 'easeOutBack'
          });
        }
      });
    });
  }

  // Export for external use
  window.Enhanced3DAnimations = {
    generateEnhanced3DRacks,
    generateEnhanced3DCooling,
    animateConfigurationChange,
    startRackOperations,
    startCoolingOperations
  };

  // Integration with existing system
  if (window.updateVisualization) {
    const originalUpdate = window.updateVisualization;
    window.updateVisualization = function() {
      originalUpdate();
      
      // Add enhanced animations
      const racks = parseInt(document.getElementById('rack-count')?.value || 10);
      const cooling = document.getElementById('cooling')?.value || 'standard';
      const selectedType = document.querySelector('.type-card.active')?.dataset.type || 'modular';
      
      if (document.querySelector('.preview-3d.active')) {
        setTimeout(() => {
          animateConfigurationChange(racks, cooling, selectedType);
        }, 100);
      }
    };
  }

  // Add enhanced CSS for 3D animations
  const enhancedStyle = document.createElement('style');
  enhancedStyle.textContent = `
    .server-rack.enhanced-3d {
      will-change: transform, opacity;
    }
    
    .cooling-unit.enhanced-3d {
      will-change: transform, opacity, filter;
    }
    
    .heat-particle,
    .mist-particle {
      will-change: transform, opacity;
    }
    
    .rack-structure {
      transition: transform 0.3s ease;
    }
    
    .cooling-structure {
      transition: transform 0.3s ease;
    }
    
    .server-slot {
      will-change: background, box-shadow;
    }
  `;
  document.head.appendChild(enhancedStyle);

  // Make functions globally available
  window.generateEnhanced3DRacks = generateEnhanced3DRacks;
  window.generateAdvancedCooling = generateAdvancedCooling;
  window.generateEnhancedFloorplan = generateEnhancedFloorplan;
  window.startCoolingOperations = startCoolingOperations;

  console.log('Enhanced 3D Data Center Animations with Anime.js loaded successfully!');
});
