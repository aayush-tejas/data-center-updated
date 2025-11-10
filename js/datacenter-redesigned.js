// Advanced Data Center Designer - Redesigned with Anime.js
class DataCenterDesigner {
  constructor() {
    this.config = {
      type: 'hyperscale',
      racks: 24,
      power: 2400,
      density: 15,
      cooling: 'air',
      redundancy: 'n+1',
      tier: '3',
      features: {
        aiOptimization: false,
        predictiveMaintenance: false,
        carbonNeutral: false,
        edgeNodes: false
      },
      dr: {
        enabled: false,
        location: 'same-region',
        rpo: 0,
        rto: 0,
        capacity: 75,
        replicationType: 'synchronous',
        automatedFailover: false,
        geographicRedundancy: false,
        backupValidation: false,
        disasterSimulation: false
      }
    };
    
    this.currentView = '3d';
    this.autoRotate = true;
    this.lightingLevel = 75;
    this.zoomLevel = 100;
  this.redundancySyncHandle = null;
    
    // Currency settings
    this.currencySettings = {
      isINR: false,
      exchangeRate: 83.5 // USD to INR exchange rate
    };
    
    this.init();
  }

  async init() {
    console.log('Initializing Data Center Designer...');
    
    // Check if Anime.js is loaded
    if (typeof anime === 'undefined') {
      console.error('Anime.js is not loaded!');
      // Still show the app even without animations
      this.showApp();
      return;
    }
    
    // Check if required elements exist
    const requiredElements = [
      'app', 'loading-screen', 'rack-count', 'power-capacity', 
      'density', 'cooling-type', 'redundancy', 'tier-level'
    ];
    
    const missingElements = requiredElements.filter(id => !document.getElementById(id));
    if (missingElements.length > 0) {
      console.error('Missing required elements:', missingElements);
    }
    
    try {
      await this.showLoadingScreen();
      this.setupEventListeners();
      this.updateAllDisplays();
      this.generate3DVisualization();
      this.showApp();
      
      console.log('Data Center Designer initialized successfully');
    } catch (error) {
      console.error('Error during initialization:', error);
      // Fallback: just show the app
      this.showApp();
    }

    this.syncRedundancyTo3D(this.config.redundancy);
  }

  // Loading Screen Animation
  async showLoadingScreen() {
    return new Promise((resolve) => {
      const loadingScreen = document.getElementById('loading-screen');
      
      if (!loadingScreen) {
        console.warn('Loading screen element not found');
        resolve();
        return;
      }
      
      // Ensure loading screen is visible
      loadingScreen.style.display = 'flex';
      
      setTimeout(() => {
        loadingScreen.classList.add('fade-out');
        setTimeout(() => {
          loadingScreen.style.display = 'none';
          resolve();
        }, 500);
      }, 1500); // Reduced from 2000ms to 1500ms
    });
  }

  showApp() {
    // Prefer #app; gracefully fallback to .app or body
    const app = document.getElementById('app') || document.querySelector('.app') || document.body;
    if (app) {
      app.classList.add('loaded');
      console.log('App shown successfully');
    } else {
      console.warn('App root not found; cannot apply loaded state');
    }
  }

  // Event Listeners
  setupEventListeners() {
    // Type selection
    document.querySelectorAll('.type-option').forEach(option => {
      option.addEventListener('click', () => {
        document.querySelectorAll('.type-option').forEach(o => o.classList.remove('active'));
        option.classList.add('active');
        this.config.type = option.dataset.type;
        this.updateVisualization();
        this.animateTypeSelection(option);
      });
    });

    // Currency toggle
    const currencyToggle = document.getElementById('currency-toggle-input');
    if (currencyToggle) {
      currencyToggle.addEventListener('change', () => {
        this.currencySettings.isINR = currencyToggle.checked;
        this.updateStatusBar();
      });
    }

    // Text inputs for capacity & power
    this.setupTextField('rack-count', 'racks', 
                       (value) => `${value}`, 
                       (val) => parseInt(val));
    this.setupTextField('power-capacity', 'power', 
                       (value) => `${(value/1000).toFixed(1)}`, 
                       (val) => parseInt(val));
    this.setupTextField('density', 'density', 
                       (value) => `${value}`, 
                       (val) => parseInt(val));

    // Selects
    document.getElementById('cooling-type').addEventListener('change', (e) => {
      this.config.cooling = e.target.value;
      this.updateVisualization();
    });

    document.getElementById('redundancy').addEventListener('change', (e) => {
      this.config.redundancy = e.target.value;
      this.updateVisualization();
      this.syncRedundancyTo3D(e.target.value);
    });

    document.getElementById('tier-level').addEventListener('change', (e) => {
      this.config.tier = e.target.value;
      this.updateStatusBar();
    });

    // Checkboxes
    document.querySelectorAll('.checkbox-item input[type="checkbox"]').forEach(checkbox => {
      checkbox.addEventListener('change', (e) => {
        const feature = e.target.id.replace('-', '');
        this.config.features[feature] = e.target.checked;
        this.updateStatusBar();
      });
    });

    // View switcher
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.switchView(btn.dataset.view);
      });
    });

    // Environment controls
    document.getElementById('lighting').addEventListener('input', (e) => {
      this.lightingLevel = e.target.value;
      this.updateLighting();
    });

    document.getElementById('auto-rotate').addEventListener('click', () => {
      this.autoRotate = !this.autoRotate;
      this.toggleAutoRotation();
    });

    // Zoom controls
    document.getElementById('zoom-in').addEventListener('click', () => this.zoomIn());
    document.getElementById('zoom-out').addEventListener('click', () => this.zoomOut());

    // Project name
    document.getElementById('project-name').addEventListener('input', (e) => {
      this.updateProjectStatus(e.target.value);
    });

    // DR Configuration
    document.getElementById('dr-enabled').addEventListener('change', (e) => {
      this.config.dr.enabled = e.target.checked;
      this.toggleDROptions(e.target.checked);
      this.updateStatusBar();
      this.updateDRVisualization();
    });

    document.getElementById('dr-location').addEventListener('change', (e) => {
      this.config.dr.location = e.target.value;
      this.updateDRVisualization();
    });

    document.getElementById('rpo-target').addEventListener('change', (e) => {
      this.config.dr.rpo = parseInt(e.target.value);
      this.updateStatusBar();
      this.updateDRVisualization();
    });

    document.getElementById('rto-target').addEventListener('change', (e) => {
      this.config.dr.rto = parseInt(e.target.value);
      this.updateStatusBar();
      this.updateDRVisualization();
    });

    document.getElementById('dr-capacity').addEventListener('input', (e) => {
      this.config.dr.capacity = parseInt(e.target.value);
      document.getElementById('dr-capacity-value').textContent = e.target.value;
      this.updateDRVisualization();
    });

    document.getElementById('replication-type').addEventListener('change', (e) => {
      this.config.dr.replicationType = e.target.value;
      this.updateDRVisualization();
    });

    // DR Action Buttons
    document.getElementById('test-failover')?.addEventListener('click', () => {
      this.simulateFailoverTest();
    });

    document.getElementById('initiate-failover')?.addEventListener('click', () => {
      this.initiateFailover();
    });
  }

  setupSlider(id, configKey, formatter) {
    const slider = document.getElementById(id);
    const valueSpan = document.getElementById(id.replace('-', '-').split('-')[0] + '-value');
    
    slider.addEventListener('input', (e) => {
      const value = parseInt(e.target.value);
      this.config[configKey] = value;
      valueSpan.textContent = formatter(value);
      this.updateVisualization();
      this.updateStatusBar();
      this.animateSliderChange(slider);
    });
  }
  
  setupTextField(id, configKey, formatter, parser) {
    const input = document.getElementById(id);
    const valueSpan = document.getElementById(id.split('-')[0] + '-value');
    if (!input || !valueSpan) return;
    
    // Set initial display value
    valueSpan.textContent = formatter(this.config[configKey]);
    
    // Set initial input value
    input.value = this.config[configKey];
    
    input.addEventListener('input', (e) => {
      const rawValue = e.target.value.trim();
      const value = parser(rawValue);
      
      if (!isNaN(value)) {
        this.config[configKey] = value;
        valueSpan.textContent = formatter(value);
        this.updateVisualization();
        this.updateStatusBar();
      }
    });
    
    // Apply changes on blur to ensure valid values
    input.addEventListener('blur', (e) => {
      // Ensure value is within acceptable range
      const rawValue = e.target.value.trim();
      let value = parser(rawValue);
      
      // Apply min/max limits
      if (id === 'rack-count') {
        value = Math.max(4, Math.min(200, value || 4));
      } else if (id === 'power-capacity') {
        value = Math.max(100, Math.min(50000, value || 2400));
      } else if (id === 'density') {
        value = Math.max(5, Math.min(50, value || 15));
      }
      
      // Update display and input
      this.config[configKey] = value;
      valueSpan.textContent = formatter(value);
      input.value = value;
    });
  }

  // Animations
  animateTypeSelection(element) {
    anime({
      targets: element,
      scale: [1, 1.05, 1],
      duration: 300,
      easing: 'easeOutElastic(1, .8)'
    });
  }

  animateSliderChange(slider) {
    const thumb = slider;
    anime({
      targets: thumb,
      scale: [1, 1.2, 1],
      duration: 200,
      easing: 'easeOutQuad'
    });
  }

  syncRedundancyTo3D(level, attempt = 0) {
    if (this.redundancySyncHandle) {
      clearTimeout(this.redundancySyncHandle);
      this.redundancySyncHandle = null;
    }

    const targetLevel = level || this.config.redundancy;
    const trySync = (retries) => {
      const dc3d = window.dataCenter3D;
      if (!dc3d || typeof dc3d.applyRedundancyLevel !== 'function') {
        if (retries < 10) {
          this.redundancySyncHandle = setTimeout(() => trySync(retries + 1), 200);
        }
        return;
      }

      const counts = dc3d.applyRedundancyLevel(targetLevel);
      if (counts && typeof counts.actual === 'number') {
        this.updateStatusBar();
      }
    };

    this.redundancySyncHandle = setTimeout(() => trySync(attempt), 0);
  }

  // View Management
  switchView(view) {
    if (this.currentView === view) return;

    // Update buttons
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });

    // Check if target view container exists
    const newContainer = document.getElementById(`viz-${view}`);
    if (!newContainer) {
      console.log(`View container viz-${view} not found`);
      return;
    }

    // Hide current view
    const currentContainer = document.getElementById(`viz-${this.currentView}`);
    if (!currentContainer) {
      // If current container doesn't exist, just show the new one
      newContainer.classList.add('active');
      this.currentView = view;
      this.generateViewContent(view);
      return;
    }
    
    anime({
      targets: currentContainer,
      opacity: 0,
      scale: 0.95,
      duration: 300,
      easing: 'easeInCubic',
      complete: () => {
        currentContainer.classList.remove('active');
        
        // Show new view
        newContainer.classList.add('active');
        
        anime({
          targets: newContainer,
          opacity: [0, 1],
          scale: [0.95, 1],
          duration: 400,
          easing: 'easeOutCubic'
        });
        
        this.currentView = view;
        this.generateViewContent(view);
      }
    });
  }

  generateViewContent(view) {
    // Generate content for the view
    switch(view) {
      case '3d':
        this.generate3DVisualization();
        break;
      case 'floorplan':
        this.generateFloorplan();
        break;
      case 'dr-topology':
        this.generateDRTopology();
        break;
      case 'analytics':
        this.generateAnalytics();
        break;
    }
  }

  // 3D Visualization
  generate3DVisualization() {
    // Check if we're using the new WebGL renderer
    if (window.dataCenter3D) {
      // WebGL 3D is handled by the separate datacenter-3d-webgl.js
      console.log('Using WebGL 3D renderer - skipping legacy 3D generation');
      return;
    }
    
    const container = document.getElementById('racks-container');
    const coolingContainer = document.getElementById('cooling-container');
    const powerContainer = document.getElementById('power-container');
    
    // Only proceed if legacy containers exist
    if (!container || !coolingContainer || !powerContainer) {
      console.log('Legacy 3D containers not found - using WebGL renderer');
      return;
    }
    
    // Clear existing
    container.innerHTML = '';
    coolingContainer.innerHTML = '';
    powerContainer.innerHTML = '';
    
    this.generateRacks3D(container);
    this.generateCooling3D(coolingContainer);
    this.generatePower3D(powerContainer);
    this.generateNetworkConnections();
    this.startEnvironmentalEffects();
  }

  generateRacks3D(container) {
    if (!container) {
      console.log('Racks container not found - using WebGL renderer');
      return;
    }
    
    const rackCount = this.config.racks;
    const rackRows = Math.ceil(Math.sqrt(rackCount / 1.5));
    const rackCols = Math.ceil(rackCount / rackRows);
    
    for (let i = 0; i < rackCount; i++) {
      const rack = this.createAdvancedRack(i, rackRows, rackCols);
      container.appendChild(rack);
      
      // Animate rack entrance
      anime({
        targets: rack,
        opacity: [0, 1],
        scale: [0, 1],
        rotateY: [180, 0],
        translateY: [50, 0],
        duration: 1200,
        delay: i * 80,
        easing: 'easeOutElastic(1, .8)',
        complete: () => {
          this.startRackOperations(rack);
        }
      });
    }
  }

  createAdvancedRack(index, rows, cols) {
    const rack = document.createElement('div');
    rack.className = 'server-rack-advanced';
    
    const row = Math.floor(index / cols);
    const col = index % cols;
    
    const x = (col - cols/2) * 60 + 400;
    const y = (row - rows/2) * 80 + 300;
    const z = 0;
    
    rack.style.cssText = `
      position: absolute;
      width: 40px;
      height: 120px;
      left: ${x}px;
      top: ${y}px;
      transform: translate3d(0, 0, ${z}px);
      transform-style: preserve-3d;
      opacity: 0;
    `;
    
    // Create rack structure
    const structure = document.createElement('div');
    structure.className = 'rack-structure';
    structure.style.cssText = `
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #1e293b 0%, #475569 50%, #334155 100%);
      border-radius: 4px;
      box-shadow: 
        0 0 20px rgba(14, 165, 233, 0.3),
        inset 0 2px 4px rgba(255, 255, 255, 0.1),
        0 8px 32px rgba(0, 0, 0, 0.5);
      position: relative;
      border: 1px solid rgba(14, 165, 233, 0.2);
    `;
    
    // Add server units
    for (let unit = 0; unit < 6; unit++) {
      const serverUnit = document.createElement('div');
      serverUnit.style.cssText = `
        position: absolute;
        width: 32px;
        height: 16px;
        background: linear-gradient(90deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
        border: 1px solid #334155;
        border-radius: 2px;
        left: 4px;
        top: ${8 + unit * 18}px;
        box-shadow: inset 0 1px 2px rgba(255, 255, 255, 0.05);
      `;
      
      // Add LED indicators
      for (let led = 0; led < 3; led++) {
        const ledElement = document.createElement('div');
        ledElement.style.cssText = `
          position: absolute;
          width: 3px;
          height: 3px;
          background: ${this.getRandomLEDColor()};
          border-radius: 50%;
          right: ${4 + led * 5}px;
          top: 3px;
          box-shadow: 0 0 6px currentColor;
        `;
        serverUnit.appendChild(ledElement);
        
        // Animate LED
        this.animateLED(ledElement);
      }
      
      structure.appendChild(serverUnit);
    }
    
    // Add power indicator
    const powerLED = document.createElement('div');
    powerLED.style.cssText = `
      position: absolute;
      width: 6px;
      height: 6px;
      background: #10b981;
      border-radius: 50%;
      right: 4px;
      top: 4px;
      box-shadow: 0 0 12px #10b981;
    `;
    structure.appendChild(powerLED);
    
    // Add data flow visualization
    const dataFlow = document.createElement('div');
    dataFlow.style.cssText = `
      position: absolute;
      width: 2px;
      height: 100%;
      background: linear-gradient(to bottom, 
        transparent 0%, 
        rgba(14, 165, 233, 0.8) 50%, 
        transparent 100%);
      left: 50%;
      top: 0;
      transform: translateX(-50%);
      opacity: 0.6;
    `;
    structure.appendChild(dataFlow);
    
    this.animateDataFlow(dataFlow);
    
    rack.appendChild(structure);
    return rack;
  }

  generateCooling3D(container) {
    if (!container) {
      console.log('Cooling container not found - using WebGL renderer');
      return;
    }
    
    const coolingUnits = Math.ceil(this.config.racks / 8);
    
    for (let i = 0; i < coolingUnits; i++) {
      const unit = this.createAdvancedCoolingUnit(i, coolingUnits);
      container.appendChild(unit);
      
      // Animate cooling unit entrance
      anime({
        targets: unit,
        opacity: [0, 1],
        scale: [0, 1],
        rotateY: [90, 0],
        duration: 1500,
        delay: 800 + i * 200,
        easing: 'easeOutElastic(1, .8)',
        complete: () => {
          this.startCoolingOperations(unit);
        }
      });
    }
  }

  createAdvancedCoolingUnit(index, total) {
    const unit = document.createElement('div');
    unit.className = 'cooling-unit-advanced';
    
    const angle = (index / total) * Math.PI * 2;
    const radius = 250;
    const x = Math.cos(angle) * radius + 400;
    const y = Math.sin(angle) * radius + 300;
    const z = -100;
    
    unit.style.cssText = `
      position: absolute;
      width: 80px;
      height: 80px;
      left: ${x}px;
      top: ${y}px;
      transform: translate3d(0, 0, ${z}px);
      transform-style: preserve-3d;
      opacity: 0;
    `;
    
    // Create cooling unit structure
    const structure = document.createElement('div');
    structure.style.cssText = `
      width: 100%;
      height: 100%;
      background: ${this.getCoolingGradient()};
      border-radius: 50%;
      box-shadow: 
        0 0 30px ${this.getCoolingGlow()},
        inset 0 4px 8px rgba(255, 255, 255, 0.2),
        0 12px 40px rgba(0, 0, 0, 0.4);
      position: relative;
      border: 2px solid ${this.getCoolingBorder()};
    `;
    
    // Add fan blades
    const fan = document.createElement('div');
    fan.style.cssText = `
      position: absolute;
      width: 70%;
      height: 70%;
      top: 15%;
      left: 15%;
      border-radius: 50%;
      background: conic-gradient(
        transparent 0deg,
        rgba(255, 255, 255, 0.4) 45deg,
        transparent 90deg,
        rgba(255, 255, 255, 0.4) 135deg,
        transparent 180deg,
        rgba(255, 255, 255, 0.4) 225deg,
        transparent 270deg,
        rgba(255, 255, 255, 0.4) 315deg,
        transparent 360deg
      );
    `;
    
    // Add center hub
    const hub = document.createElement('div');
    hub.style.cssText = `
      position: absolute;
      width: 30%;
      height: 30%;
      top: 35%;
      left: 35%;
      border-radius: 50%;
      background: linear-gradient(135deg, #64748b, #334155);
      box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.5);
    `;
    
    // Add airflow particles
    for (let p = 0; p < 8; p++) {
      const particle = document.createElement('div');
      particle.style.cssText = `
        position: absolute;
        width: 4px;
        height: 4px;
        background: ${this.getCoolingParticleColor()};
        border-radius: 50%;
        opacity: 0;
      `;
      unit.appendChild(particle);
      this.animateAirflowParticle(particle, p);
    }
    
    fan.appendChild(hub);
    structure.appendChild(fan);
    unit.appendChild(structure);
    
    // Store fan element for rotation
    unit.fanElement = fan;
    
    return unit;
  }

  getCoolingGradient() {
    switch(this.config.cooling) {
      case 'liquid':
        return 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 50%, #0369a1 100%)';
      case 'immersion':
        return 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 50%, #6d28d9 100%)';
      case 'hybrid':
        return 'linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%)';
      default:
        return 'linear-gradient(135deg, #64748b 0%, #475569 50%, #334155 100%)';
    }
  }

  getCoolingGlow() {
    switch(this.config.cooling) {
      case 'liquid': return 'rgba(14, 165, 233, 0.6)';
      case 'immersion': return 'rgba(139, 92, 246, 0.6)';
      case 'hybrid': return 'rgba(245, 158, 11, 0.6)';
      default: return 'rgba(100, 116, 139, 0.6)';
    }
  }

  getCoolingBorder() {
    switch(this.config.cooling) {
      case 'liquid': return 'rgba(14, 165, 233, 0.4)';
      case 'immersion': return 'rgba(139, 92, 246, 0.4)';
      case 'hybrid': return 'rgba(245, 158, 11, 0.4)';
      default: return 'rgba(100, 116, 139, 0.4)';
    }
  }

  getCoolingParticleColor() {
    switch(this.config.cooling) {
      case 'liquid': return '#06b6d4';
      case 'immersion': return '#a855f7';
      case 'hybrid': return '#fbbf24';
      default: return '#94a3b8';
    }
  }

  generatePower3D(container) {
    if (!container) {
      console.log('Power container not found - using WebGL renderer');
      return;
    }
    
    // Create power distribution units
    const pduCount = Math.ceil(this.config.racks / 12);
    
    for (let i = 0; i < pduCount; i++) {
      const pdu = this.createPowerDistributionUnit(i, pduCount);
      container.appendChild(pdu);
      
      anime({
        targets: pdu,
        opacity: [0, 1],
        scale: [0, 1],
        duration: 1000,
        delay: 1200 + i * 150,
        easing: 'easeOutBack'
      });
    }
  }

  createPowerDistributionUnit(index, total) {
    const pdu = document.createElement('div');
    pdu.className = 'power-distribution-unit';
    
    const x = 50 + (index * 150) % 700;
    const y = 50 + Math.floor(index / 5) * 100;
    
    pdu.style.cssText = `
      position: absolute;
      width: 20px;
      height: 60px;
      left: ${x}px;
      top: ${y}px;
      background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
      border-radius: 4px;
      box-shadow: 
        0 0 15px rgba(245, 158, 11, 0.4),
        0 4px 12px rgba(0, 0, 0, 0.3);
      opacity: 0;
    `;
    
    // Add power indicator
    const indicator = document.createElement('div');
    indicator.style.cssText = `
      position: absolute;
      width: 6px;
      height: 6px;
      background: #10b981;
      border-radius: 50%;
      top: 4px;
      left: 50%;
      transform: translateX(-50%);
      box-shadow: 0 0 8px #10b981;
    `;
    
    this.animateStatusIndicator(indicator);
    pdu.appendChild(indicator);
    
    return pdu;
  }

  // Operational Animations
  startRackOperations(rack) {
    // Breathing animation
    anime({
      targets: rack,
      scale: [1, 1.02, 1],
      duration: 4000,
      loop: true,
      easing: 'easeInOutSine'
    });
    
    // Random activity flashes
    setInterval(() => {
      if (Math.random() > 0.7) {
        anime({
          targets: rack,
          filter: ['brightness(1)', 'brightness(1.3)', 'brightness(1)'],
          duration: 200,
          easing: 'easeOutQuad'
        });
      }
    }, 3000 + Math.random() * 2000);
  }

  startCoolingOperations(unit) {
    const fan = unit.fanElement;
    
    // Continuous fan rotation
    anime({
      targets: fan,
      rotate: '360deg',
      duration: this.getFanSpeed(),
      loop: true,
      easing: 'linear'
    });
    
    // Gentle hover animation
    anime({
      targets: unit,
      translateY: [-3, 3, -3],
      duration: 6000,
      loop: true,
      easing: 'easeInOutSine'
    });
  }

  getFanSpeed() {
    switch(this.config.cooling) {
      case 'liquid': return 400;
      case 'immersion': return 600;
      case 'hybrid': return 500;
      default: return 800;
    }
  }

  animateLED(led) {
    anime({
      targets: led,
      opacity: [1, 0.3, 1],
      duration: 1000 + Math.random() * 2000,
      loop: true,
      easing: 'easeInOutSine',
      delay: Math.random() * 1000
    });
  }

  animateDataFlow(dataFlow) {
    anime({
      targets: dataFlow,
      translateY: [-20, 20, -20],
      opacity: [0.6, 1, 0.6],
      duration: 2000,
      loop: true,
      easing: 'easeInOutSine'
    });
  }

  animateAirflowParticle(particle, index) {
    const startX = 40 + Math.cos(index * Math.PI / 4) * 30;
    const startY = 40 + Math.sin(index * Math.PI / 4) * 30;
    
    particle.style.left = startX + 'px';
    particle.style.top = startY + 'px';
    
    anime({
      targets: particle,
      opacity: [0, 1, 0],
      scale: [0, 1, 0],
      translateX: [0, Math.cos(index * Math.PI / 4) * -60],
      translateY: [0, Math.sin(index * Math.PI / 4) * -60],
      duration: 2000,
      loop: true,
      delay: index * 250,
      easing: 'easeOutQuad'
    });
  }

  animateStatusIndicator(indicator) {
    anime({
      targets: indicator,
      scale: [1, 1.3, 1],
      opacity: [1, 0.6, 1],
      duration: 2000,
      loop: true,
      easing: 'easeInOutSine'
    });
  }

  getRandomLEDColor() {
    const colors = ['#10b981', '#ef4444', '#f59e0b', '#3b82f6'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  // Network Connections
  generateNetworkConnections() {
    const networkContainer = document.getElementById('network-container');
    if (!networkContainer) return;

    networkContainer.innerHTML = '';
    
    // Create network switches
    const switchCount = Math.ceil(this.config.racks / 48); // 48 ports per switch typically
    
    for (let i = 0; i < switchCount; i++) {
      const networkSwitch = this.createNetworkSwitch(i, switchCount);
      networkContainer.appendChild(networkSwitch);
    }

    // Create fiber optic connections
    this.createFiberConnections(networkContainer);
  }

  createNetworkSwitch(index, total) {
    const networkSwitch = document.createElement('div');
    networkSwitch.className = 'network-switch';
    
    // Position switches along the walls
    const angle = (index / total) * Math.PI * 2;
    const radius = 280;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    
    networkSwitch.style.cssText = `
      position: absolute;
      width: 40px;
      height: 12px;
      background: linear-gradient(135deg, #1f2937 0%, #374151 100%);
      border: 1px solid #4b5563;
      border-radius: 2px;
      transform: translate3d(${x}px, -20px, ${z}px);
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    `;

    // Add LED indicators
    for (let i = 0; i < 8; i++) {
      const led = document.createElement('div');
      led.className = 'switch-led';
      led.style.cssText = `
        position: absolute;
        width: 3px;
        height: 3px;
        background: ${this.getRandomLEDColor()};
        border-radius: 50%;
        top: 3px;
        left: ${3 + i * 4}px;
        box-shadow: 0 0 4px currentColor;
      `;
      networkSwitch.appendChild(led);

      // Animate LED blinking
      anime({
        targets: led,
        opacity: [1, 0.3, 1],
        duration: 1500 + Math.random() * 1000,
        loop: true,
        easing: 'easeInOutSine'
      });
    }

    // Animate switch appearance
    anime({
      targets: networkSwitch,
      opacity: [0, 1],
      scale: [0, 1],
      delay: index * 200,
      duration: 800,
      easing: 'easeOutBack'
    });

    return networkSwitch;
  }

  createFiberConnections(container) {
    // Create animated fiber optic lines connecting switches to racks
    const rackElements = document.querySelectorAll('.rack-3d');
    const switchElements = container.querySelectorAll('.network-switch');
    
    switchElements.forEach((switchEl, switchIndex) => {
      // Connect each switch to nearby racks
      rackElements.forEach((rack, rackIndex) => {
        if (rackIndex % switchElements.length === switchIndex) {
          const connection = this.createFiberLine(switchEl, rack);
          container.appendChild(connection);
        }
      });
    });
  }

  createFiberLine(switch1, switch2) {
    const line = document.createElement('div');
    line.className = 'fiber-connection';
    
    // Calculate line position and rotation
    const switch1Rect = switch1.getBoundingClientRect();
    const switch2Rect = switch2.getBoundingClientRect();
    
    line.style.cssText = `
      position: absolute;
      height: 1px;
      background: linear-gradient(90deg, 
        transparent 0%, 
        var(--primary-color) 20%, 
        #00ff88 50%, 
        var(--primary-color) 80%, 
        transparent 100%
      );
      transform-origin: left center;
      opacity: 0.6;
      pointer-events: none;
      width: 1px;
      box-shadow: 0 0 4px var(--primary-color);
    `;

    // Animate data transmission
    anime({
      targets: line,
      opacity: [0.2, 0.8, 0.2],
      duration: 2000 + Math.random() * 1000,
      loop: true,
      easing: 'easeInOutSine'
    });

    return line;
  }

  // Environment Effects
  startEnvironmentalEffects() {
    // Skip environmental effects if using WebGL renderer
    if (window.dataCenter3D) {
      console.log('Environmental effects handled by WebGL renderer');
      return;
    }
    
    this.createEnvironmentalParticles();
    if (this.autoRotate) {
      this.startAutoRotation();
    }
  }

  createEnvironmentalParticles() {
    const container = document.querySelector('.environment-effects');
    if (!container) {
      console.log('Environment effects container not found');
      return;
    }
    
    for (let i = 0; i < 20; i++) {
      const particle = document.createElement('div');
      particle.style.cssText = `
        position: absolute;
        width: 2px;
        height: 2px;
        background: rgba(14, 165, 233, 0.3);
        border-radius: 50%;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
      `;
      
      container.appendChild(particle);
      
      anime({
        targets: particle,
        translateY: [0, -50, 0],
        translateX: [0, Math.random() * 40 - 20, 0],
        opacity: [0.3, 0.8, 0.3],
        duration: 4000 + Math.random() * 2000,
        loop: true,
        delay: Math.random() * 2000,
        easing: 'easeInOutSine'
      });
    }
  }

  startAutoRotation() {
    const scene = document.getElementById('scene-3d');
    anime({
      targets: scene,
      rotateY: '360deg',
      duration: 60000,
      loop: true,
      easing: 'linear'
    });
  }

  toggleAutoRotation() {
    const btn = document.getElementById('auto-rotate');
    btn.classList.toggle('active');
    
    if (this.autoRotate) {
      this.startAutoRotation();
    } else {
      anime.remove(document.getElementById('scene-3d'));
    }
  }

  updateLighting() {
    const scene = document.querySelector('.datacenter-3d-advanced');
    const brightness = this.lightingLevel / 100;
    scene.style.filter = `brightness(${0.5 + brightness * 0.5})`;
  }

  // Zoom Controls
  zoomIn() {
    this.zoomLevel = Math.min(200, this.zoomLevel + 25);
    this.updateZoom();
  }

  zoomOut() {
    this.zoomLevel = Math.max(50, this.zoomLevel - 25);
    this.updateZoom();
  }

  updateZoom() {
    const scene = document.getElementById('scene-3d');
    const scale = this.zoomLevel / 100;
    scene.style.transform = `scale(${scale})`;
    
    document.querySelector('.zoom-level').textContent = `${this.zoomLevel}%`;
  }

  // Floor Plan Generation
  generateFloorplan() {
    const racksContainer = document.getElementById('floorplan-racks');
    const coolingContainer = document.getElementById('floorplan-cooling');
    const powerContainer = document.getElementById('floorplan-power');
  const networkContainer = document.getElementById('floorplan-network');
  const generatorsContainer = document.getElementById('floorplan-generators');
  const redundancyContainer = document.getElementById('floorplan-redundancy');
    
    racksContainer.innerHTML = '';
    coolingContainer.innerHTML = '';
    powerContainer.innerHTML = '';
  if (networkContainer) networkContainer.innerHTML = '';
  if (generatorsContainer) generatorsContainer.innerHTML = '';
  if (redundancyContainer) redundancyContainer.innerHTML = '';
    
    this.generateFloorplanRacks(racksContainer);
    this.generateFloorplanCooling(coolingContainer);
    this.generateFloorplanPower(powerContainer);
  this.generateFloorplanSwitches(networkContainer);
  this.generateFloorplanGenerators(generatorsContainer);
  this.renderRedundancyOverlay(redundancyContainer);
  this.setupFloorplanControls();
  }

  generateFloorplanRacks(container) {
    const rackCount = this.config.racks;
    const rackRows = Math.ceil(Math.sqrt(rackCount / 1.5));
    const rackCols = Math.ceil(rackCount / rackRows);
    
    const rackWidth = 30;
    const rackHeight = 50;
    const spacing = 20;
    
    for (let i = 0; i < rackCount; i++) {
      const rack = document.createElement('div');
      rack.className = 'floorplan-rack';
      
      const row = Math.floor(i / rackCols);
      const col = i % rackCols;
      
      const x = 100 + col * (rackWidth + spacing);
      const y = 100 + row * (rackHeight + spacing);
      
      rack.style.cssText = `
        position: absolute;
        width: ${rackWidth}px;
        height: ${rackHeight}px;
        left: ${x}px;
        top: ${y}px;
        background: var(--primary-600);
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 10px;
        font-weight: 600;
        opacity: 0;
        transform: scale(0.5);
      `;
      
      rack.textContent = `R${i + 1}`;
      container.appendChild(rack);
      
      anime({
        targets: rack,
        opacity: 1,
        scale: 1,
        duration: 600,
        delay: i * 50,
        easing: 'easeOutBack'
      });

      rack.addEventListener('click', () => {
        const feeds = this.config.redundancy === 'n' ? ['A'] : ['A', 'B'];
        this.openInspector({
          type: 'Rack',
          id: i + 1,
          densityKw: this.config.density,
          feeds,
          cooling: this.config.cooling
        });
      });
    }
  }

  generateFloorplanCooling(container) {
    const coolingUnits = Math.ceil(this.config.racks / 8);
    
    for (let i = 0; i < coolingUnits; i++) {
      const unit = document.createElement('div');
      unit.className = 'floorplan-cooling';
      unit.innerHTML = '<i class="fas fa-snowflake"></i>';
      
      const x = 50 + i * 100;
      const y = 50;
      
      unit.style.cssText = `
        position: absolute;
        width: 40px;
        height: 40px;
        left: ${x}px;
        top: ${y}px;
        background: var(--info-500);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 16px;
        opacity: 0;
        transform: scale(0);
      `;
      
      container.appendChild(unit);
      
      anime({
        targets: unit,
        opacity: 1,
        scale: 1,
        duration: 800,
        delay: 500 + i * 100,
        easing: 'easeOutElastic(1, .8)'
      });

      unit.addEventListener('click', () => {
        const method = this.config.cooling;
        const isLiquid = method === 'liquid' || method === 'immersion' || method === 'hybrid';
        this.openInspector({
          type: 'Cooling Unit',
          id: i + 1,
          method,
          medium: method === 'air' ? 'Air' : method === 'immersion' ? 'Dielectric Fluid' : 'Liquid',
          capacityKw: method === 'air' ? 80 : 150,
          redundancy: this.config.redundancy
        });
      });
    }
  }

  generateFloorplanPower(container) {
    const pduCount = Math.ceil(this.config.racks / 12);
    
    for (let i = 0; i < pduCount; i++) {
      const pdu = document.createElement('div');
      pdu.className = 'floorplan-power';
      pdu.innerHTML = '<i class="fas fa-bolt"></i>';
      
      const x = 80 + (i % 8) * 80;
      const y = 600 + Math.floor(i / 8) * 60;
      
      pdu.style.cssText = `
        position: absolute;
        width: 30px;
        height: 50px;
        left: ${x}px;
        top: ${y}px;
        background: var(--warning-500);
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 12px;
        opacity: 0;
      `;
      
      container.appendChild(pdu);
      
      anime({
        targets: pdu,
        opacity: 1,
        translateY: [20, 0],
        duration: 600,
        delay: 800 + i * 80,
        easing: 'easeOutQuad'
      });

      // click handler to open inspector
      pdu.addEventListener('click', () => {
        this.openInspector({
          type: 'PDU',
          id: i + 1,
          topology: this.config.redundancy,
          capacityKw: 200,
          feeds: this.config.redundancy === 'n' ? ['A'] : ['A', 'B']
        });
      });
    }
  }

  generateFloorplanSwitches(container) {
    if (!container) return;
    const switchPairs = Math.max(1, Math.ceil(this.config.racks / 24)); // pair per 24 racks
    const baseX = 100; const baseY = 80; const gap = 140;
    for (let i = 0; i < switchPairs; i++) {
      const swA = document.createElement('div');
      swA.className = 'floorplan-switch primary';
      swA.style.left = `${baseX + i * gap}px`;
      swA.style.top = `${baseY}px`;
      swA.textContent = `SW${i+1}A`;
      container.appendChild(swA);

      const swB = document.createElement('div');
      swB.className = 'floorplan-switch ' + (this.config.redundancy.includes('+') || this.config.redundancy.startsWith('2') ? 'redundant' : 'primary');
      swB.style.left = `${baseX + i * gap + 46}px`;
      swB.style.top = `${baseY}px`;
      swB.textContent = `SW${i+1}B`;
      container.appendChild(swB);

      [swA, swB].forEach((el, idx) => {
        el.addEventListener('click', () => {
          this.openInspector({
            type: 'Network Switch',
            id: `${i+1}${idx===0?'A':'B'}`,
            model: 'Leaf 48x25G + 6x100G',
            role: idx===0? 'Primary Fabric' : 'Redundant Fabric',
            ports: 48,
            uplinks100G: 6,
            redundancy: this.config.redundancy
          });
        });
      });
    }
  }

  generateFloorplanGenerators(container) {
    if (!container) return;
    const generatorPairs = Math.max(1, Math.ceil(this.config.power / 800)); // pair per 0.8MW
    const baseX = 80; const baseY = 560; const gap = 180;
    for (let i = 0; i < generatorPairs; i++) {
      const gA = document.createElement('div');
      gA.className = 'floorplan-generator primary';
      gA.style.left = `${baseX + i * gap}px`;
      gA.style.top = `${baseY}px`;
      gA.innerHTML = '<i class="fas fa-dharmachakra"></i><span>GEN'+(i+1)+'A</span>';
      container.appendChild(gA);

      const gB = document.createElement('div');
      gB.className = 'floorplan-generator ' + (this.config.redundancy.includes('+') || this.config.redundancy.startsWith('2') ? 'redundant' : 'primary');
      gB.style.left = `${baseX + i * gap + 60}px`;
      gB.style.top = `${baseY}px`;
      gB.innerHTML = '<i class="fas fa-dharmachakra"></i><span>GEN'+(i+1)+'B</span>';
      container.appendChild(gB);

      [gA, gB].forEach((el, idx) => {
        el.addEventListener('click', () => {
          this.openInspector({
            type: 'Generator',
            id: `${i+1}${idx===0?'A':'B'}`,
            ratingKw: 2000,
            fuel: 'Diesel',
            runtimeHours: 24,
            redundancy: this.config.redundancy
          });
        });
      });
    }
  }

  renderRedundancyOverlay(container) {
    if (!container) return;
    const isN = this.config.redundancy === 'n';
    const isNPlus1 = this.config.redundancy === 'n+1';
    const is2N = this.config.redundancy === '2n' || this.config.redundancy === '2n+1';

    // Simple lines from switches to rack rows to illustrate A/B feed
    const rackEls = Array.from(document.querySelectorAll('#floorplan-racks .floorplan-rack'));
    if (!rackEls.length) return;
    const rows = new Map();
    rackEls.forEach((el) => {
      const top = parseInt(el.style.top, 10);
      if (!rows.has(top)) rows.set(top, []);
      rows.get(top).push(el);
    });

    const switchEls = Array.from(document.querySelectorAll('#floorplan-network .floorplan-switch'));
    const pathParent = container;
    rows.forEach((rowEls) => {
      const targetY = parseInt(rowEls[0].style.top, 10) + 25; // middle of rack height
      if (switchEls[0]) {
        // Primary path (A)
        const sx = parseInt(switchEls[0].style.left, 10) + 18;
        const sy = parseInt(switchEls[0].style.top, 10) + 8;
        const minX = Math.min(sx, parseInt(rowEls[0].style.left, 10));
        const maxX = Math.max(sx, parseInt(rowEls[rowEls.length-1].style.left, 10)+30);
        const width = maxX - minX;
        const line = document.createElement('div');
        line.className = 'redundancy-path';
        line.style.left = `${minX}px`;
        line.style.top = `${targetY}px`;
        line.style.width = `${width}px`;
        pathParent.appendChild(line);
      }
      if (!isN && switchEls[1]) {
        // Redundant path (B)
        const sx = parseInt(switchEls[1].style.left, 10) + 18;
        const sy = parseInt(switchEls[1].style.top, 10) + 8;
        const minX = Math.min(sx, parseInt(rowEls[0].style.left, 10));
        const maxX = Math.max(sx, parseInt(rowEls[rowEls.length-1].style.left, 10)+30);
        const width = maxX - minX;
        const line = document.createElement('div');
        line.className = 'redundancy-path redundant';
        line.style.left = `${minX}px`;
        line.style.top = `${targetY + 6}px`;
        line.style.width = `${width}px`;
        pathParent.appendChild(line);
      }
    });

    // Highlight spare units for N+1 by tagging the last unit in each equipment group
    if (isNPlus1) {
      document.querySelectorAll('#floorplan-cooling .floorplan-cooling').forEach((el, idx, arr) => {
        if (idx === arr.length - 1) el.style.outline = '2px dashed var(--success-500)';
      });
      document.querySelectorAll('#floorplan-power .floorplan-power').forEach((el, idx, arr) => {
        if (idx === arr.length - 1) el.style.outline = '2px dashed var(--success-500)';
      });
      document.querySelectorAll('#floorplan-generators .floorplan-generator').forEach((el, idx, arr) => {
        if (idx % 2 === 1) el.classList.add('redundant');
      });
      document.querySelectorAll('#floorplan-network .floorplan-switch').forEach((el, idx, arr) => {
        if (idx % 2 === 1) el.classList.add('redundant');
      });
    }
  }

  setupFloorplanControls() {
    const redBtn = document.getElementById('toggle-redundancy-map');
    const cont = document.getElementById('floorplan-redundancy');
    const level = document.getElementById('floorplan-redundancy-level');
    if (level) level.textContent = this.config.redundancy.toUpperCase();

    redBtn?.addEventListener('click', () => {
      cont.classList.toggle('hidden');
    });

    const toggle = (id, selector) => {
      const cb = document.getElementById(id);
      if (!cb) return;
      cb.onchange = () => {
        document.querySelectorAll(selector).forEach(el => {
          el.style.display = cb.checked ? '' : 'none';
        });
      };
    };
    toggle('layer-switches', '#floorplan-network .floorplan-switch');
    toggle('layer-generators', '#floorplan-generators .floorplan-generator');
    toggle('layer-cooling', '#floorplan-cooling .floorplan-cooling');

    const closeBtn = document.getElementById('inspector-close');
    closeBtn?.addEventListener('click', () => {
      document.getElementById('floorplan-inspector')?.classList.add('hidden');
    });
  }

  openInspector(data) {
    const panel = document.getElementById('floorplan-inspector');
    const title = document.getElementById('inspector-title');
    const content = document.getElementById('inspector-content');
    if (!panel || !title || !content) return;

    title.textContent = `${data.type} ${data.id ?? ''}`.trim();
    const rows = [];
    Object.keys(data).forEach(k => {
      if (k === 'type' || k === 'id') return;
      const val = Array.isArray(data[k]) ? data[k].join(', ') : data[k];
      rows.push(`<div class="kv"><label>${k}</label><div>${val}</div></div>`);
    });
    const badges = [];
    if (this.config.cooling === 'liquid') badges.push('Liquid Cooling');
    if (this.config.cooling === 'immersion') badges.push('Immersion');
    if (this.config.redundancy) badges.push(`Redundancy: ${this.config.redundancy.toUpperCase()}`);
    content.innerHTML = `${rows.join('')}<div class="badges">${badges.map(b=>`<span class="badge">${b}</span>`).join('')}</div>`;
    panel.classList.remove('hidden');
  }

  // Analytics Generation
  generateAnalytics() {
    this.updateMetricCards();
    this.generateMetricCharts();
    this.updateOptimizationCard();
    this.renderRackHeatmap();
    this.updatePowerIndicator();
  }

  updateMetricCards() {
    // Use math engine if available
    const math = this.getMathEngine();
    const pue = math ? math.effectivePUE(this.config.features.aiOptimization) : this.calculatePUE();
    document.getElementById('pue-value').textContent = pue.toFixed(2);
    
    // Cooling efficiency (retain current heuristic)
    const coolingEff = this.calculateCoolingEfficiency();
    document.getElementById('cooling-efficiency').textContent = coolingEff.toFixed(1);
    
    // Capacity utilization
    const utilization = this.calculateUtilization();
    document.getElementById('utilization').textContent = utilization.toFixed(1);
    
    // Carbon footprint
    const carbon = math ? math.annualCarbonTons(this.config.features.carbonNeutral) : this.calculateCarbonFootprint();
    document.getElementById('carbon-footprint').textContent = carbon.toFixed(2);
  }

  generateMetricCharts() {
    // Simple animated bars for metrics
    const charts = document.querySelectorAll('.metric-chart');
    charts.forEach((chart, index) => {
      chart.innerHTML = '';
      
      for (let i = 0; i < 10; i++) {
        const bar = document.createElement('div');
        bar.style.cssText = `
          position: absolute;
          bottom: 0;
          left: ${i * 10}%;
          width: 8%;
          height: ${20 + Math.random() * 60}%;
          background: linear-gradient(to top, var(--primary-600), var(--primary-400));
          border-radius: 2px 2px 0 0;
          opacity: 0;
        `;
        
        chart.appendChild(bar);
        
        anime({
          targets: bar,
          opacity: 1,
          height: `${20 + Math.random() * 60}%`,
          duration: 1000,
          delay: i * 100,
          easing: 'easeOutQuad'
        });
      }
    });
  }

  // Calculations
  calculatePUE() {
    let basePUE = 1.4;
    
    switch(this.config.cooling) {
      case 'liquid': basePUE = 1.15; break;
      case 'immersion': basePUE = 1.05; break;
      case 'hybrid': basePUE = 1.25; break;
    }
    
    if (this.config.features.aiOptimization) basePUE *= 0.95;
    if (this.config.features.carbonNeutral) basePUE *= 0.98;
    
    return basePUE;
  }

  calculateCoolingEfficiency() {
    let efficiency = 85;
    
    switch(this.config.cooling) {
      case 'liquid': efficiency = 95; break;
      case 'immersion': efficiency = 98; break;
      case 'hybrid': efficiency = 92; break;
    }
    
    if (this.config.features.predictiveMaintenance) efficiency += 3;
    
    return Math.min(99, efficiency);
  }

  calculateUtilization() {
    const baseUtilization = 75;
    const typeMultiplier = this.config.type === 'hyperscale' ? 1.1 : 
                          this.config.type === 'edge' ? 0.9 : 1.0;
    
    return Math.min(95, baseUtilization * typeMultiplier);
  }

  calculateCarbonFootprint() {
    let footprint = (this.config.power / 1000) * 0.5; // tons CO2 per day
    
    if (this.config.features.carbonNeutral) footprint *= 0.1;
    if (this.config.cooling === 'immersion') footprint *= 0.8;
    
    return footprint;
  }

  // Display Updates
  updateVisualization() {
    switch(this.currentView) {
      case '3d':
        this.generate3DVisualization();
        break;
      case 'floorplan':
        this.generateFloorplan();
        break;
      case 'analytics':
        this.generateAnalytics();
        break;
    }
    this.updateStatusBar();
  }

  updateAllDisplays() {
    this.updateStatusBar();
    this.updateSliderValues();
  }

  updateSliderValues() {
    const rackDisplayEl = document.getElementById('rack-value');
    if (rackDisplayEl) {
      const rackCounts = window.dataCenter3D?.getRackCounts?.();
      const base = this.config.racks;
      const actual = rackCounts?.actual ?? base;
      rackDisplayEl.textContent = Math.abs(actual - base) > 1e-3 ? `${base} → ${actual}` : `${base}`;
    }
    document.getElementById('power-value').textContent = (this.config.power / 1000).toFixed(1);
    document.getElementById('density-value').textContent = this.config.density;
  }

  updateStatusBar() {
    const rackCounts = window.dataCenter3D?.getRackCounts?.();
    const rackDisplay = rackCounts?.actual ?? this.config.racks;
    document.getElementById('status-racks').textContent = `${rackDisplay} Racks`;
    // Prefer math engine facility power if available, else derive from config.power
    const math = this.getMathEngine();
    let mw = (this.config.power / 1000);
    if (math) {
      mw = math.facilityKW(this.config.features.aiOptimization) / 1000;
    }
    document.getElementById('status-power').textContent = `${mw.toFixed(1)} MW`;
    document.getElementById('status-cooling').textContent = this.getCoolingStatus();
    
    // DR Status
    const drStatus = document.getElementById('status-dr');
    const rpoRtoStatus = document.getElementById('status-rpo-rto');
    
    if (drStatus) {
      drStatus.textContent = this.config.dr.enabled ? 'DR Ready' : 'No DR';
    }
    
    if (rpoRtoStatus) {
      if (this.config.dr.enabled) {
        const rpo = this.config.dr.rpo === 0 ? '0min' : `${this.config.dr.rpo}min`;
        const rto = this.config.dr.rto === 0 ? '0min' : `${this.config.dr.rto}min`;
        rpoRtoStatus.textContent = `${rpo}/${rto}`;
      } else {
        rpoRtoStatus.textContent = 'N/A';
      }
    }
    
    // Update cost with appropriate currency symbol and unit (Capex + Opex proxy)
    const costElement = document.getElementById('status-cost');
    const totalUSD = math ? (math.capexUSD(this.config.features.aiOptimization) + math.annualEnergyCostUSD(this.config.features.aiOptimization)) / 1_000_000 : parseFloat(this.calculateCost());
    if (this.currencySettings.isINR) {
      const inrCr = (totalUSD * this.currencySettings.exchangeRate) / 10; // M USD -> Cr INR
      costElement.textContent = `₹${inrCr.toFixed(2)} Cr`;
    } else {
      costElement.textContent = `$${totalUSD.toFixed(1)}M`;
    }
    
    const footprint = math ? math.footprintSqFt() : this.calculateFootprint();
    document.getElementById('status-footprint').textContent = `${Math.round(footprint).toLocaleString()} sq ft`;
  }

  getCoolingStatus() {
    const efficiency = this.calculateCoolingEfficiency();
    if (efficiency > 95) return 'Optimal';
    if (efficiency > 90) return 'Good';
    if (efficiency > 85) return 'Fair';
    return 'Poor';
  }

  calculateCost() {
    // Fallback legacy estimate in Millions USD
    const baseCost = this.config.racks * 55000; // closer capex per rack
    const powerKW = Math.max(this.config.power, this.config.racks * this.config.density * 0.75); // ensure enough power for density
    const powerCapex = powerKW * 800;
    const coolingCapex = powerKW * 600;
    const totalUSD = (baseCost + powerCapex + coolingCapex) / 1_000_000; // Millions USD
    return totalUSD.toFixed(1);
  }

  calculateFootprint() {
    // Fallback when engine unavailable
    const aisleFactor = this.config.density >= 20 ? 80 : this.config.density >= 15 ? 95 : 110;
    return this.config.racks * aisleFactor;
  }

  // Bridge to math engine using current config
  getMathEngine(){
    if (typeof window.DataCenterMath === 'undefined') return null;
    const params = {
      racks: this.config.racks,
      densityKW: this.config.density,
      pue: this.calculatePUE(),
      coolingType: this.config.cooling,
      redundancy: this.config.redundancy,
      tier: this.config.tier,
      utilization: this.calculateUtilization()/100,
      gridEF: 0.4,
      energyCost: 0.12
    };
    return new window.DataCenterMath(params);
  }

  // --- Analytics helpers ---
  updateOptimizationCard(){
    const math = this.getMathEngine();
    const elKwh = document.getElementById('opt-delta-kwh');
    const elUsd = document.getElementById('opt-delta-usd');
    const elCo2 = document.getElementById('opt-delta-co2');
    const elPay = document.getElementById('opt-payback');
    if (!math || !elKwh || !elUsd || !elCo2 || !elPay) return;

    const baseKWh = math.annualKWh(false);
    const optKWh = math.annualKWh(true);
    const dKWh = baseKWh - optKWh;

    const baseUSD = math.annualEnergyCostUSD(false);
    const optUSD = math.annualEnergyCostUSD(true);
    const dUSD = baseUSD - optUSD;

    const baseCO2 = math.annualCarbonTons(false);
    const optCO2 = math.annualCarbonTons(true);
    const dCO2 = baseCO2 - optCO2;

    // Simple payback: assume AI optimization one-time cost at 2% of Capex
    const aiCost = math.capexUSD(false) * 0.02;
    const paybackYears = aiCost > 0 && dUSD > 0 ? (aiCost / dUSD) : Infinity;

    elKwh.textContent = Math.round(dKWh).toLocaleString();
    elUsd.textContent = `$${Math.round(dUSD).toLocaleString()}`;
    elCo2.textContent = dCO2.toFixed(2);
    elPay.textContent = isFinite(paybackYears) ? `${paybackYears.toFixed(1)} yrs` : 'N/A';
  }

  renderRackHeatmap(){
    const container = document.getElementById('rack-heatmap');
    if (!container) return;
    const math = this.getMathEngine();
    if (!math) { container.innerHTML = '<div class="muted">Engine unavailable</div>'; return; }

    // Choose rows x cols close to square for current rack count
    const racks = this.config.racks;
    const rows = Math.max(1, Math.round(Math.sqrt(racks))); // e.g., 25 racks -> 5 rows
    const cols = Math.max(1, Math.ceil(racks / rows));
    const { grid, rowVariance } = math.balanceRacks(rows, cols);

    // Build grid UI
    container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    container.innerHTML = '';
    const flat = grid.flat();
    const min = Math.min(...flat);
    const max = Math.max(...flat);
    const range = Math.max(1, max - min);
    grid.forEach(row => row.forEach(val => {
      const t = (val - min) / range; // 0..1
      const color = this.mix3("#10b981", "#f59e0b", "#ef4444", t);
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.style.background = color;
      cell.title = `${val} racks`;
      container.appendChild(cell);
    }));
  }

  updatePowerIndicator(){
    const math = this.getMathEngine();
    const barA = document.getElementById('bar-actual');
    const barP = document.getElementById('bar-provisioned');
    const labA = document.getElementById('bar-actual-label');
    const labP = document.getElementById('bar-provisioned-label');
    if (!math || !barA || !barP || !labA || !labP) return;

    const actual = math.facilityKW(this.config.features.aiOptimization);
    const prov = math.provisionedFacilityKW(this.config.features.aiOptimization);
    const maxKW = Math.max(1, prov);
    const pctA = Math.max(4, Math.min(100, (actual / maxKW) * 100));
    const pctP = 100;
    barA.style.width = pctA + '%';
    barP.style.width = pctP + '%';
    labA.textContent = `${actual.toFixed(0)} kW`;
    labP.textContent = `${prov.toFixed(0)} kW`;
  }

  // small 3-color gradient mix helper (0..1)
  mix3(a, b, c, t){
    const mix = (x, y, f) => Math.round(x + (y - x) * f);
    const hexToRgb = (h) => {
      const n = h.replace('#','');
      const bigint = parseInt(n, 16);
      return { r: (bigint>>16)&255, g: (bigint>>8)&255, b: bigint&255 };
    };
    const rgbA = hexToRgb(a), rgbB = hexToRgb(b), rgbC = hexToRgb(c);
    const f = t < 0.5 ? (t*2) : ((t-0.5)*2);
    const from = t < 0.5 ? rgbA : rgbB;
    const to   = t < 0.5 ? rgbB : rgbC;
    const r = mix(from.r, to.r, f);
    const g = mix(from.g, to.g, f);
    const b2 = mix(from.b, to.b, f);
    return `rgb(${r}, ${g}, ${b2})`;
  }

  updateProjectStatus(name) {
    const status = name.trim() ? 'Modified' : 'Draft';
    document.querySelector('.project-status').textContent = status;
  }

  // DR (Disaster Recovery) Methods
  toggleDROptions(enabled) {
    const drOptions = document.getElementById('dr-options');
    if (drOptions) {
      drOptions.style.display = enabled ? 'block' : 'none';
    }
  }

  generateDRTopology() {
    if (!this.config.dr.enabled) {
      this.showDRDisabledMessage();
      return;
    }

    this.updateDRSiteVisualizations();
    this.animateReplicationFlow();
    this.updateDRStatistics();
  }

  showDRDisabledMessage() {
    const container = document.querySelector('#viz-dr-topology .dr-topology-content');
    if (container) {
      container.innerHTML = `
        <div class="dr-disabled-message">
          <i class="fas fa-shield-alt"></i>
          <h3>Disaster Recovery Not Enabled</h3>
          <p>Enable DR in the configuration panel to design your disaster recovery architecture.</p>
          <button class="btn btn-primary" onclick="document.getElementById('dr-enabled').click()">
            Enable DR
          </button>
        </div>
      `;
    }
  }

  updateDRSiteVisualizations() {
    this.generatePrimarySiteVisualization();
    this.generateDRSiteVisualization();
    this.updateSiteLocations();
  }

  generatePrimarySiteVisualization() {
    const container = document.getElementById('primary-visualization');
    if (!container) return;

    container.innerHTML = '';
    
    // Create simplified rack visualization for primary site
    const rackCount = Math.min(12, this.config.racks); // Show max 12 racks in DR view
    for (let i = 0; i < rackCount; i++) {
      const rack = document.createElement('div');
      rack.className = 'dr-rack primary-rack';
      rack.style.cssText = `
        width: 20px;
        height: 30px;
        background: var(--primary-color);
        margin: 2px;
        border-radius: 2px;
        display: inline-block;
        position: relative;
        animation: rackPulse 2s infinite ${i * 0.1}s;
      `;
      container.appendChild(rack);
    }
  }

  generateDRSiteVisualization() {
    const container = document.getElementById('dr-visualization');
    if (!container) return;

    container.innerHTML = '';
    
    // Create DR site visualization based on capacity
    const drRackCount = Math.ceil(this.config.racks * (this.config.dr.capacity / 100));
    const maxDRRacks = Math.min(12, drRackCount);
    
    for (let i = 0; i < maxDRRacks; i++) {
      const rack = document.createElement('div');
      rack.className = 'dr-rack dr-standby-rack';
      rack.style.cssText = `
        width: 20px;
        height: 30px;
        background: ${i < maxDRRacks * 0.7 ? '#6b7280' : '#374151'};
        margin: 2px;
        border-radius: 2px;
        display: inline-block;
        position: relative;
        animation: standbyPulse 3s infinite ${i * 0.15}s;
      `;
      container.appendChild(rack);
    }
  }

  updateSiteLocations() {
    const drLocationDisplay = document.getElementById('dr-location-display');
    const distanceElement = document.getElementById('distance');
    
    const locations = {
      'same-region': { name: 'Chicago, IL', distance: '850 km' },
      'different-region': { name: 'Dallas, TX', distance: '1,650 km' },
      'international': { name: 'London, UK', distance: '5,550 km' },
      'multi-cloud': { name: 'AWS us-west-2', distance: '3,900 km' }
    };
    
    const location = locations[this.config.dr.location] || locations['same-region'];
    if (drLocationDisplay) drLocationDisplay.textContent = location.name;
    if (distanceElement) distanceElement.textContent = location.distance;
  }

  animateReplicationFlow() {
    const flowElement = document.querySelector('.flow-animation');
    if (!flowElement) return;

    // Update flow info
    const flowType = document.getElementById('flow-type');
    const currentRPO = document.getElementById('current-rpo');
    const currentRTO = document.getElementById('current-rto');
    
    const replicationTypes = {
      'synchronous': 'Synchronous Replication',
      'asynchronous': 'Asynchronous Replication', 
      'snapshot': 'Snapshot-based Backup',
      'continuous': 'Continuous Data Protection'
    };
    
    if (flowType) flowType.textContent = replicationTypes[this.config.dr.replicationType];
    if (currentRPO) currentRPO.textContent = this.config.dr.rpo === 0 ? '0 min' : `${this.config.dr.rpo} min`;
    if (currentRTO) currentRTO.textContent = this.config.dr.rto === 0 ? '< 1 min' : `${this.config.dr.rto} min`;

    // Animate data flow
    anime({
      targets: flowElement,
      translateX: ['0%', '100%'],
      duration: this.config.dr.replicationType === 'synchronous' ? 1000 : 2000,
      loop: true,
      easing: 'linear'
    });
  }

  updateDRStatistics() {
    // Update last backup time
    const lastBackup = document.getElementById('last-backup');
    if (lastBackup) {
      const backupInterval = this.config.dr.rpo || 1;
      lastBackup.textContent = `${Math.floor(Math.random() * backupInterval) + 1} min ago`;
    }

    // Update replication lag
    const replicationLag = document.getElementById('replication-lag');
    if (replicationLag) {
      const lag = this.config.dr.replicationType === 'synchronous' ? '< 1 sec' : 
                  this.config.dr.replicationType === 'asynchronous' ? '< 30 sec' : '5-15 min';
      replicationLag.textContent = lag;
    }

    // Update success rate
    const successRate = document.getElementById('success-rate');
    if (successRate) {
      const rate = 99.95 + (Math.random() * 0.04);
      successRate.textContent = `${rate.toFixed(2)}%`;
    }
  }

  updateDRVisualization() {
    if (this.currentView === 'dr-topology') {
      this.generateDRTopology();
    }
  }

  simulateFailoverTest() {
    // Animate failover test
    const primarySite = document.getElementById('primary-site');
    const drSite = document.getElementById('dr-site');
    
    // Show testing state
    const testButton = document.getElementById('test-failover');
    if (testButton) {
      testButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Testing...';
      testButton.disabled = true;
    }

    // Simulate test sequence
    setTimeout(() => {
      if (primarySite) primarySite.style.opacity = '0.5';
      setTimeout(() => {
        if (drSite) drSite.style.transform = 'scale(1.05)';
        setTimeout(() => {
          if (drSite) drSite.style.transform = 'scale(1)';
          if (primarySite) primarySite.style.opacity = '1';
          if (testButton) {
            testButton.innerHTML = '<i class="fas fa-check"></i> Test Completed';
            setTimeout(() => {
              testButton.innerHTML = '<i class="fas fa-play"></i> Test Failover';
              testButton.disabled = false;
            }, 2000);
          }
        }, 1000);
      }, 1000);
    }, 500);
  }

  initiateFailover() {
    if (confirm('Are you sure you want to initiate a failover to the DR site? This will redirect traffic to the disaster recovery location.')) {
      // Animate actual failover
      const primarySite = document.getElementById('primary-site');
      const drSite = document.getElementById('dr-site');
      
      // Update statuses
      const primaryStatus = primarySite?.querySelector('.site-status');
      const drStatus = drSite?.querySelector('.site-status');
      
      if (primaryStatus) {
        primaryStatus.textContent = 'Failed Over';
        primaryStatus.className = 'site-status failed';
      }
      
      if (drStatus) {
        drStatus.textContent = 'Active';
        drStatus.className = 'site-status active';
      }

      // Update workload distribution
      const primaryWorkload = document.getElementById('primary-workload');
      const drCapacityDisplay = document.getElementById('dr-capacity-display');
      
      if (primaryWorkload) primaryWorkload.textContent = '0%';
      if (drCapacityDisplay) drCapacityDisplay.textContent = '100%';

      // Show notification
      this.showNotification('Failover initiated successfully. DR site is now active.', 'success');
    }
  }

  showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
      <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
      <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    anime({
      targets: notification,
      translateY: [-50, 0],
      opacity: [0, 1],
      duration: 300,
      easing: 'easeOutCubic'
    });
    
    // Remove after delay
    setTimeout(() => {
      anime({
        targets: notification,
        translateY: [0, -50],
        opacity: [1, 0],
        duration: 300,
        easing: 'easeInCubic',
        complete: () => notification.remove()
      });
    }, 5000);
  }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM Content Loaded - Starting Data Center Designer');
  
  // Backup timer to ensure app shows even if initialization fails
  setTimeout(() => {
    const app = document.getElementById('app');
    const loadingScreen = document.getElementById('loading-screen');
    
    if (app && !app.classList.contains('loaded')) {
      console.warn('Fallback: Forcing app to show');
      app.classList.add('loaded');
    }
    
    if (loadingScreen && loadingScreen.style.display !== 'none') {
      console.warn('Fallback: Hiding loading screen');
      loadingScreen.style.display = 'none';
    }
  }, 3000); // 3 second fallback
  
  try {
    new DataCenterDesigner();
  } catch (error) {
    console.error('Error initializing Data Center Designer:', error);
    // Immediate fallback: show the app anyway if there's an error
    const app = document.getElementById('app');
    const loadingScreen = document.getElementById('loading-screen');
    
    if (app) {
      app.classList.add('loaded');
    }
    if (loadingScreen) {
      loadingScreen.style.display = 'none';
    }
  }
});
