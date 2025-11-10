document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const submitBtn = document.getElementById('submit-btn');
  const typeCards = document.querySelectorAll('.type-card');
  const rackCountSlider = document.getElementById('rack-count');
  const rackValue = document.getElementById('rack-value');
  const powerUsageSlider = document.getElementById('power-usage');
  const powerValue = document.getElementById('power-value');
  const coolingSelect = document.getElementById('cooling');
  const redundancySelect = document.getElementById('redundancy');
  const securitySelect = document.getElementById('security');
  const remoteMonitoring = document.getElementById('remote-monitoring');
  const onSiteSupport = document.getElementById('on-site-support');
  const projectName = document.getElementById('project-name');
  const notes = document.getElementById('notes');
  const estimatedCost = document.getElementById('estimated-cost');
  const estimatedFootprint = document.getElementById('estimated-footprint');
  const estimatedPue = document.getElementById('estimated-pue');
  const viewBtns = document.querySelectorAll('.view-btn');
  const preview3d = document.querySelector('.preview-3d');
  const previewFloorplan = document.querySelector('.preview-floorplan');

  // Summary fields
  const summaryFields = {
    type: document.getElementById('summary-type'),
    racks: document.getElementById('summary-racks'),
    power: document.getElementById('summary-power'),
    cooling: document.getElementById('summary-cooling'),
    redundancy: document.getElementById('summary-redundancy'),
    security: document.getElementById('summary-security')
  };

  let currentStep = 0;
  let visualizationMode = '3d';

  // Initialize
  function init() {
    setupTabs();
    setupNavigation();
    setupTypeSelection();
    setupSliders();
    setupFormListeners();
    setupFormSubmission();
    setupViewToggle();
    updateStep();
    updateSummary();
    updateEstimates();
    updateVisualization();
    addInteractiveFeatures();
  }

  // Tab navigation
  function setupTabs() {
    tabBtns.forEach((btn, index) => {
      btn.addEventListener('click', () => {
        currentStep = index;
        updateStep();
        updateSummary();
        updateEstimates();
        updateVisualization();
      });
    });
  }

  // Previous/Next buttons
  function setupNavigation() {
    prevBtn.addEventListener('click', () => {
      if (currentStep > 0) {
        currentStep--;
        updateStep();
        updateSummary();
        updateEstimates();
        updateVisualization();
      }
    });

    nextBtn.addEventListener('click', () => {
      if (currentStep < tabContents.length - 1) {
        currentStep++;
        updateStep();
        updateSummary();
        updateEstimates();
        updateVisualization();
      }
    });
  }

  // View toggle between 3D and floorplan
  function setupViewToggle() {
    viewBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        visualizationMode = view;
        
        console.log('Switching to view:', view); // Debug log
        
        viewBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        if (view === '3d') {
          preview3d.classList.add('active');
          previewFloorplan.classList.remove('active');
          console.log('3D view activated'); // Debug log
        } else {
          preview3d.classList.remove('active');
          previewFloorplan.classList.add('active');
          console.log('Floorplan view activated'); // Debug log
        }
        
        // Small delay to ensure DOM updates
        setTimeout(() => {
          updateVisualization();
        }, 50);
      });
    });
  }

  // Update step visibility
  function updateStep() {
    tabContents.forEach((content, index) => {
      content.classList.toggle('active', index === currentStep);
    });
    
    tabBtns.forEach((btn, index) => {
      btn.classList.toggle('active', index === currentStep);
    });

    prevBtn.disabled = currentStep === 0;
    nextBtn.style.display = currentStep === tabContents.length - 1 ? 'none' : 'inline-block';
    submitBtn.style.display = currentStep === tabContents.length - 1 ? 'inline-block' : 'none';
  }

  // Type selection
  function setupTypeSelection() {
    typeCards.forEach(card => {
      card.addEventListener('click', () => {
        typeCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        updateSummary();
        updateEstimates();
        updateVisualization();
      });
    });
  }

  // Slider updates
  function setupSliders() {
    rackCountSlider.addEventListener('input', () => {
      rackValue.textContent = rackCountSlider.value;
      updateSummary();
      updateEstimates();
      updateVisualization();
    });

    powerUsageSlider.addEventListener('input', () => {
      powerValue.textContent = powerUsageSlider.value;
      updateSummary();
      updateEstimates();
      updateVisualization();
    });
  }

  // Form element listeners
  function setupFormListeners() {
    coolingSelect.addEventListener('change', () => {
      updateSummary();
      updateEstimates();
      updateVisualization();
    });
    redundancySelect.addEventListener('change', () => {
      updateSummary();
      updateEstimates();
    });
    securitySelect.addEventListener('change', () => {
      updateSummary();
      updateEstimates();
    });
    remoteMonitoring.addEventListener('change', () => {
      updateSummary();
      updateEstimates();
    });
    onSiteSupport.addEventListener('change', () => {
      updateSummary();
      updateEstimates();
    });
  }

  // Update summary section
  function updateSummary() {
    // Type
    const selectedTypeCard = document.querySelector('.type-card.active');
    summaryFields.type.textContent = selectedTypeCard ? 
      selectedTypeCard.dataset.type.charAt(0).toUpperCase() + selectedTypeCard.dataset.type.slice(1) : 
      'Not selected';

    // Racks
    summaryFields.racks.textContent = rackCountSlider.value;

    // Power
    summaryFields.power.textContent = `${powerUsageSlider.value} kW`;

    // Cooling
    summaryFields.cooling.textContent = coolingSelect.options[coolingSelect.selectedIndex].text;

    // Redundancy
    summaryFields.redundancy.textContent = redundancySelect.options[redundancySelect.selectedIndex].text;

    // Security
    summaryFields.security.textContent = securitySelect.options[securitySelect.selectedIndex].text;
  }

  // Update estimates
  function updateEstimates() {
    const racks = parseInt(rackCountSlider.value);
    const power = parseInt(powerUsageSlider.value);
    const selectedTypeCard = document.querySelector('.type-card.active');
    const type = selectedTypeCard ? selectedTypeCard.dataset.type : 'modular';
    
    // Calculate estimated cost
    let cost = calculateEstimatedCost();
    estimatedCost.textContent = `$${cost.toLocaleString()}`;
    
    // Calculate footprint (rough estimate)
    let footprint = racks * 12; // 12 sq ft per rack base
    if (type === 'traditional') {
      footprint *= 1.5; // Traditional requires more space
    }
    estimatedFootprint.textContent = `${footprint.toLocaleString()} sq.ft`;
    
    // Calculate PUE estimate
    let pue = 1.4; // Base PUE
    if (coolingSelect.value === 'liquid') {
      pue = 1.2;
    } else if (coolingSelect.value === 'hybrid') {
      pue = 1.3;
    }
    estimatedPue.textContent = pue.toFixed(1);
  }

  // Calculate estimated cost
  function calculateEstimatedCost() {
    const racks = parseInt(rackCountSlider.value);
    const power = parseInt(powerUsageSlider.value);
    const selectedTypeCard = document.querySelector('.type-card.active');
    const type = selectedTypeCard ? selectedTypeCard.dataset.type : 'modular';
    
    // Base cost calculation
    let cost = racks * 1500 + power * 15; // Higher base costs for enterprise solutions
    
    // Adjust for data center type
    if (type === 'traditional') {
      cost *= 1.3; // Traditional is 30% more expensive
    }
    
    // Adjust for cooling type
    if (coolingSelect.value === 'liquid') {
      cost += power * 8; // Additional $8 per kW for liquid cooling
    } else if (coolingSelect.value === 'hybrid') {
      cost += power * 5; // Additional $5 per kW for hybrid cooling
    }
    
    // Adjust for redundancy
    if (redundancySelect.value === 'n+1') {
      cost *= 1.15; // 15% more for N+1
    } else if (redundancySelect.value === '2n') {
      cost *= 1.4; // 40% more for 2N
    } else if (redundancySelect.value === '2n+1') {
      cost *= 1.6; // 60% more for 2N+1
    }
    
    // Adjust for security
    if (securitySelect.value === 'standard') {
      cost += racks * 300; // $300 per rack for standard security
    } else if (securitySelect.value === 'high') {
      cost += racks * 750; // $750 per rack for high security
    }
    
    // Add services costs
    if (remoteMonitoring.checked) {
      cost += racks * 75; // $75 per rack for remote monitoring
    }
    
    if (onSiteSupport.checked) {
      cost += racks * 150; // $150 per rack for on-site support
    }
    
    return Math.round(cost);
  }

  // Update 3D and floorplan visualization
  function updateVisualization() {
    const racks = parseInt(rackCountSlider.value);
    const cooling = coolingSelect.value;
    
    console.log('Updating visualization:', visualizationMode, 'Racks:', racks, 'Cooling:', cooling);
    
    if (visualizationMode === '3d') {
      console.log('Calling 3D visualization');
      update3DVisualization(racks, cooling);
    } else {
      console.log('Calling floorplan visualization');
      updateFloorplanVisualization(racks, cooling);
    }
  }

  // Generate 3D visualization
  function update3DVisualization(rackCount, coolingType) {
    const racksContainer = document.getElementById('server-racks-container');
    const coolingContainer = document.getElementById('cooling-units-container');
    
    if (!racksContainer || !coolingContainer) return;
    
    // Clear existing elements with fade-out animation
    fadeOutAndClear(racksContainer);
    fadeOutAndClear(coolingContainer);
    
    // Generate server racks in 3D space with staggered animation
    setTimeout(() => {
      generateServerRacks(rackCount, racksContainer);
      generateCoolingUnits(rackCount, coolingType, coolingContainer);
    }, 300);
  }

  // Generate floorplan visualization with enhanced animations
  function updateFloorplanVisualization(rackCount, coolingType) {
    const racksContainer = document.getElementById('floorplan-racks-container');
    const coolingContainer = document.getElementById('floorplan-cooling-container');
    
    console.log('updateFloorplanVisualization called with:', rackCount, coolingType);
    
    if (!racksContainer || !coolingContainer) {
      console.error('Floorplan containers not found:', { racksContainer, coolingContainer });
      return;
    }
    
    try {
      // Clear existing elements with animation
      fadeOutAndClear(racksContainer);
      fadeOutAndClear(coolingContainer);
      
      // Generate enhanced floorplan
      setTimeout(() => {
        generateFloorplanRacks(rackCount, racksContainer);
        generateFloorplanCooling(rackCount, coolingType, coolingContainer);
      }, 300);
    } catch (error) {
      console.error('Error in enhanced floorplan, falling back to simple version:', error);
      generateSimpleFloorplan(rackCount, coolingType);
    }
  }

  // Simple fallback floorplan function
  function generateSimpleFloorplan(rackCount, coolingType) {
    const racksContainer = document.getElementById('floorplan-racks-container');
    const coolingContainer = document.getElementById('floorplan-cooling-container');
    
    if (!racksContainer || !coolingContainer) {
      console.error('Floorplan containers not found');
      return;
    }
    
    console.log('Generating simple floorplan with', rackCount, 'racks');
    
    // Clear containers
    racksContainer.innerHTML = '';
    coolingContainer.innerHTML = '';
    
    // Generate racks in a simple grid
    const rackRows = Math.ceil(Math.sqrt(rackCount));
    const rackCols = Math.ceil(rackCount / rackRows);
    
    for (let i = 0; i < rackCount; i++) {
      const rack = document.createElement('div');
      rack.className = 'floorplan-rack';
      rack.textContent = `R${i + 1}`;
      
      const row = Math.floor(i / rackCols);
      const col = i % rackCols;
      
      const x = 50 + col * 60;
      const y = 50 + row * 70;
      
      rack.style.left = `${x}px`;
      rack.style.top = `${y}px`;
      rack.style.width = '40px';
      rack.style.height = '50px';
      
      racksContainer.appendChild(rack);
    }
    
    // Generate cooling units
    const coolingUnits = Math.ceil(rackCount / 8);
    for (let i = 0; i < coolingUnits; i++) {
      const unit = document.createElement('div');
      unit.className = 'floorplan-cooling';
      unit.innerHTML = '<i class="fas fa-snowflake"></i>';
      
      const x = 20 + i * 80;
      const y = 20;
      
      unit.style.left = `${x}px`;
      unit.style.top = `${y}px`;
      unit.style.width = '30px';
      unit.style.height = '30px';
      
      // Color based on cooling type
      if (coolingType === 'liquid') {
        unit.style.background = '#00bcd4';
      } else if (coolingType === 'hybrid') {
        unit.style.background = '#9c27b0';
      } else {
        unit.style.background = '#4a90e2';
      }
      
      coolingContainer.appendChild(unit);
    }
    
    console.log('Simple floorplan generated successfully');
  }

  // Fade out and clear container
  function fadeOutAndClear(container) {
    const children = Array.from(container.children);
    children.forEach((child, index) => {
      setTimeout(() => {
        child.style.transition = 'all 0.3s ease';
        child.style.opacity = '0';
        child.style.transform += ' scale(0.8)';
        setTimeout(() => child.remove(), 300);
      }, index * 20);
    });
  }

  // Generate server racks with professional animations
  function generateServerRacks(rackCount, container) {
    const rackRows = Math.ceil(Math.sqrt(rackCount));
    const rackCols = Math.ceil(rackCount / rackRows);
    
    for (let i = 0; i < rackCount; i++) {
      const rack = document.createElement('div');
      rack.className = 'server-rack';
      
      const row = Math.floor(i / rackCols);
      const col = i % rackCols;
      
      // Position racks in 3D space - all racks on the same ground plane (z=0)
      const x = (col - rackCols / 2) * 40 + 200;
      const y = (row - rackRows / 2) * 50 + 200;
      const z = 0; // Ground plane for all racks
      
      // Create rack structure
      createRackStructure(rack, i);
      
      // Set initial position and animation with proper 3D positioning
      rack.style.left = `${x}px`;
      rack.style.top = `${y}px`;
      rack.style.transform = `translate3d(0, 0, ${z}px) scale(0) rotateY(180deg)`;
      rack.style.opacity = '0';
      
      // Add 3D perspective and depth
      rack.style.transformStyle = 'preserve-3d';
      rack.style.perspective = '1000px';
      
      container.appendChild(rack);
      
      // Animate rack appearance with 3D entrance
      setTimeout(() => {
        rack.style.transition = 'all 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        rack.style.transform = `translate3d(0, 0, ${z}px) scale(1) rotateY(0deg)`;
        rack.style.opacity = '1';
        
        // Start operational animations after appearance
        setTimeout(() => startRackOperationalAnimations(rack), 800);
      }, i * 100);
    }
  }

  // Generate enhanced floorplan racks
  function generateFloorplanRacks(rackCount, container) {
    const rackRows = Math.ceil(Math.sqrt(rackCount));
    const rackCols = Math.ceil(rackCount / rackRows);
    const rackWidth = 25;
    const rackHeight = 45;
    const spacing = 15;
    
    const totalWidth = rackCols * (rackWidth + spacing) - spacing;
    const totalHeight = rackRows * (rackHeight + spacing) - spacing;
    const startX = (400 - totalWidth) / 2;
    const startY = (400 - totalHeight) / 2;
    
    for (let i = 0; i < rackCount; i++) {
      const rack = document.createElement('div');
      rack.className = 'floorplan-rack enhanced';
      
      const row = Math.floor(i / rackCols);
      const col = i % rackCols;
      
      rack.style.left = `${startX + col * (rackWidth + spacing)}px`;
      rack.style.top = `${startY + row * (rackHeight + spacing)}px`;
      rack.style.width = `${rackWidth}px`;
      rack.style.height = `${rackHeight}px`;
      rack.style.opacity = '0';
      rack.style.transform = 'scale(0.5) rotate(45deg)';
      
      // Add rack details
      rack.innerHTML = `
        <div class="rack-id">R${i + 1}</div>
        <div class="rack-status-bar"></div>
        <div class="rack-utilization" style="height: ${60 + Math.random() * 40}%"></div>
      `;
      
      container.appendChild(rack);
      
      // Animate rack appearance
      setTimeout(() => {
        rack.style.transition = 'all 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
        rack.style.opacity = '1';
        rack.style.transform = 'scale(1) rotate(0deg)';
      }, i * 80);
    }
  }

  // Generate cooling units based on cooling type and rack count
  function generateCoolingUnits(rackCount, coolingType, container) {
    const coolingUnits = Math.ceil(rackCount / 8); // One cooling unit per 8 racks
    
    for (let i = 0; i < coolingUnits; i++) {
      const coolingUnit = document.createElement('div');
      coolingUnit.className = 'cooling-unit';
      
      // Position cooling units on an elevated plane and around the perimeter
      const angle = (i / coolingUnits) * Math.PI * 2;
      const radius = 180;
      const x = Math.cos(angle) * radius + 200;
      const y = Math.sin(angle) * radius + 200;
      const z = -80; // Elevated plane above the racks
      
      // Create cooling unit structure
      createCoolingUnitStructure(coolingUnit, coolingType, i);
      
      // Set initial position with proper 3D positioning
      coolingUnit.style.left = `${x}px`;
      coolingUnit.style.top = `${y}px`;
      coolingUnit.style.transform = `translate3d(0, 0, ${z}px) scale(0) rotateY(90deg)`;
      coolingUnit.style.opacity = '0';
      
      // Add 3D perspective and enable hardware acceleration
      coolingUnit.style.transformStyle = 'preserve-3d';
      coolingUnit.style.perspective = '1000px';
      coolingUnit.style.willChange = 'transform';
      
      container.appendChild(coolingUnit);
      
      // Animate cooling unit appearance with 3D entrance
      setTimeout(() => {
        coolingUnit.style.transition = 'all 1s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
        coolingUnit.style.transform = `translate3d(0, 0, ${z}px) scale(1) rotateY(0deg)`;
        coolingUnit.style.opacity = '1';
        
        // Start operational animations including slow rotation
        setTimeout(() => {
          startCoolingOperationalAnimations(coolingUnit, coolingType);
          startSlowRotation(coolingUnit, i);
        }, 1000);
      }, 500 + i * 150);
    }
  }

  // Create detailed rack structure
  function createRackStructure(rack, index) {
    // Main rack body with gradient and depth
    rack.style.background = `
      linear-gradient(135deg, 
        var(--primary-color) 0%, 
        var(--secondary-color) 50%, 
        var(--accent-color) 100%)
    `;
    rack.style.boxShadow = `
      0 0 20px rgba(216, 63, 30, 0.4),
      inset 0 2px 6px rgba(255, 255, 255, 0.2),
      inset 0 -2px 6px rgba(0, 0, 0, 0.3)
    `;
    rack.style.borderRadius = '4px';
    rack.style.position = 'absolute';
    rack.style.width = '24px';
    rack.style.height = '70px';
    
    // Add server units
    for (let unit = 0; unit < 4; unit++) {
      const serverUnit = document.createElement('div');
      serverUnit.className = 'server-unit';
      serverUnit.style.cssText = `
        position: absolute;
        width: 18px;
        height: 12px;
        background: linear-gradient(90deg, #333, #555, #333);
        border: 1px solid #222;
        border-radius: 2px;
        left: 3px;
        top: ${8 + unit * 15}px;
        box-shadow: inset 0 1px 2px rgba(255, 255, 255, 0.1);
      `;
      
      // Add LED indicators
      const led = document.createElement('div');
      led.className = 'server-led';
      led.style.cssText = `
        position: absolute;
        width: 3px;
        height: 3px;
        background: ${Math.random() > 0.3 ? '#00ff00' : '#ff4444'};
        border-radius: 50%;
        right: 2px;
        top: 2px;
        animation: serverLedBlink ${1 + Math.random() * 2}s infinite;
        animation-delay: ${Math.random() * 2}s;
      `;
      
      serverUnit.appendChild(led);
      rack.appendChild(serverUnit);
    }
    
    // Add main power LED
    const powerLed = document.createElement('div');
    powerLed.className = 'power-led';
    powerLed.style.cssText = `
      position: absolute;
      width: 4px;
      height: 4px;
      background: #00ff88;
      border-radius: 50%;
      right: 2px;
      top: 2px;
      box-shadow: 0 0 8px #00ff88;
      animation: powerPulse 2s infinite;
    `;
    rack.appendChild(powerLed);
    
    // Add data flow visualization
    const dataFlow = document.createElement('div');
    dataFlow.className = 'data-flow';
    dataFlow.style.cssText = `
      position: absolute;
      width: 2px;
      height: 100%;
      background: linear-gradient(to bottom, transparent, #00aaff, transparent);
      left: 50%;
      top: 0;
      transform: translateX(-50%);
      opacity: 0.6;
      animation: dataFlowAnimation 1.5s infinite;
      animation-delay: ${index * 0.1}s;
    `;
    rack.appendChild(dataFlow);
  }

  // Start operational animations for racks
  function startRackOperationalAnimations(rack) {
    // Add subtle breathing effect
    rack.style.animation = `rackBreathing 4s infinite ease-in-out`;
    
    // Add random activity flashes
    setInterval(() => {
      if (Math.random() > 0.7) {
        rack.style.filter = 'brightness(1.2)';
        setTimeout(() => {
          rack.style.filter = 'brightness(1)';
        }, 150);
      }
    }, 2000 + Math.random() * 3000);
  }
    
  // Create detailed cooling unit structure
  function createCoolingUnitStructure(unit, coolingType, index) {
    unit.style.position = 'absolute';
    unit.style.width = '50px';
    unit.style.height = '50px';
    unit.style.borderRadius = '50%';
    
    // Set color and effects based on cooling type
    let baseColor, glowColor, particleColor;
    
    switch (coolingType) {
      case 'liquid':
        baseColor = 'linear-gradient(135deg, #00bcd4 0%, #0097a7 50%, #006064 100%)';
        glowColor = 'rgba(0, 188, 212, 0.8)';
        particleColor = '#00e5ff';
        break;
      case 'hybrid':
        baseColor = 'linear-gradient(135deg, #9c27b0 0%, #673ab7 50%, #3f51b5 100%)';
        glowColor = 'rgba(156, 39, 176, 0.8)';
        particleColor = '#e91e63';
        break;
      default:
        baseColor = 'linear-gradient(135deg, #4a90e2 0%, #357abd 50%, #1e5799 100%)';
        glowColor = 'rgba(74, 144, 226, 0.8)';
        particleColor = '#64b5f6';
    }
    
    unit.style.background = baseColor;
    unit.style.boxShadow = `
      0 0 25px ${glowColor},
      inset 0 4px 8px rgba(255, 255, 255, 0.3),
      inset 0 -4px 8px rgba(0, 0, 0, 0.3)
    `;
    
    // Add fan blades
    const fan = document.createElement('div');
    fan.className = 'cooling-fan';
    fan.style.cssText = `
      position: absolute;
      width: 70%;
      height: 70%;
      top: 15%;
      left: 15%;
      border-radius: 50%;
      background: conic-gradient(
        transparent 0deg,
        rgba(255, 255, 255, 0.3) 60deg,
        transparent 120deg,
        rgba(255, 255, 255, 0.3) 180deg,
        transparent 240deg,
        rgba(255, 255, 255, 0.3) 300deg,
        transparent 360deg
      );
      animation: fanRotation 1s linear infinite;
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
      background: linear-gradient(135deg, #666, #333);
      box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.5);
    `;
    
    // Add airflow particles
    for (let p = 0; p < 6; p++) {
      const particle = document.createElement('div');
      particle.className = 'airflow-particle';
      particle.style.cssText = `
        position: absolute;
        width: 3px;
        height: 3px;
        background: ${particleColor};
        border-radius: 50%;
        opacity: 0;
        animation: airflowParticle ${2 + Math.random()}s infinite;
        animation-delay: ${p * 0.3}s;
      `;
      unit.appendChild(particle);
    }
    
    // Add temperature indicator
    const tempIndicator = document.createElement('div');
    tempIndicator.className = 'temp-indicator';
    tempIndicator.style.cssText = `
      position: absolute;
      width: 8px;
      height: 8px;
      background: #00ff00;
      border-radius: 50%;
      top: -4px;
      right: -4px;
      box-shadow: 0 0 10px #00ff00;
      animation: tempPulse 3s infinite;
    `;
    
    fan.appendChild(hub);
    unit.appendChild(fan);
    unit.appendChild(tempIndicator);
  }

  // Start operational animations for cooling units
  function startCoolingOperationalAnimations(unit, coolingType) {
    // Add subtle hover effect
    unit.style.animation = `coolingHover 6s infinite ease-in-out`;
    
    // Adjust fan speed based on cooling type
    const fan = unit.querySelector('.cooling-fan');
    if (fan) {
      if (coolingType === 'liquid') {
        fan.style.animationDuration = '0.3s'; // Fast for liquid cooling
      } else if (coolingType === 'hybrid') {
        fan.style.animationDuration = '0.5s'; // Medium for hybrid
      } else {
        fan.style.animationDuration = '0.8s'; // Slower for standard air
      }
    }
    
    // Add occasional temperature fluctuations
    const tempIndicator = unit.querySelector('.temp-indicator');
    if (tempIndicator) {
      setInterval(() => {
        const colors = ['#00ff00', '#ffff00', '#ff8800'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        tempIndicator.style.background = randomColor;
        tempIndicator.style.boxShadow = `0 0 10px ${randomColor}`;
        
        setTimeout(() => {
          tempIndicator.style.background = '#00ff00';
          tempIndicator.style.boxShadow = '0 0 10px #00ff00';
        }, 500);
      }, 3000 + Math.random() * 4000);
    }
  }

  // Form submission
  function setupFormSubmission() {
    submitBtn.addEventListener('click', async () => {
      // Validate required fields
      if (!projectName.value.trim()) {
        alert('Please enter a project name.');
        return;
      }

      const selectedTypeCard = document.querySelector('.type-card.active');
      if (!selectedTypeCard) {
        alert('Please select a data center type.');
        return;
      }

      // Prepare payload
      const payload = {
        projectName: projectName.value.trim(),
        type: selectedTypeCard.dataset.type,
        racks: parseInt(rackCountSlider.value),
        power: parseInt(powerUsageSlider.value),
        cooling: coolingSelect.value,
        redundancy: redundancySelect.value,
        security: securitySelect.value,
        remoteMonitoring: remoteMonitoring.checked,
        onSiteSupport: onSiteSupport.checked,
        notes: notes.value.trim(),
        estimatedCost: calculateEstimatedCost(),
        timestamp: new Date().toISOString()
      };

      try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';

        // Simulate API call (replace with actual endpoint)
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Save to localStorage for demo purposes
        const savedConfigs = JSON.parse(localStorage.getItem('datacenterConfigs') || '[]');
        savedConfigs.push({
          ...payload,
          id: Date.now().toString()
        });
        localStorage.setItem('datacenterConfigs', JSON.stringify(savedConfigs));

        alert('Data center configuration submitted successfully! Our team will contact you within 24 hours.');
        resetForm();

      } catch (error) {
        console.error('Submit error:', error);
        alert('Error submitting configuration. Please try again or contact support.');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit to Vertiv';
      }
    });
  }

  // Reset form
  function resetForm() {
    projectName.value = '';
    notes.value = '';
    typeCards.forEach(c => c.classList.remove('active'));
    rackCountSlider.value = 10;
    powerUsageSlider.value = 100;
    rackValue.textContent = '10';
    powerValue.textContent = '100';
    coolingSelect.selectedIndex = 0;
    redundancySelect.selectedIndex = 0;
    securitySelect.selectedIndex = 0;
    remoteMonitoring.checked = false;
    onSiteSupport.checked = false;
    currentStep = 0;
    updateStep();
    updateSummary();
    updateEstimates();
    updateVisualization();
  }

  // Add interactive features and status monitoring
  function addInteractiveFeatures() {
    // Add click handlers for racks
    document.addEventListener('click', (e) => {
      if (e.target.closest('.server-rack')) {
        handleRackClick(e.target.closest('.server-rack'));
      } else if (e.target.closest('.cooling-unit')) {
        handleCoolingUnitClick(e.target.closest('.cooling-unit'));
      }
    });

    // Add real-time status simulation
    startStatusSimulation();
    
    // Add network connection visualization
    addNetworkConnections();
  }

  // Handle rack click interactions
  function handleRackClick(rack) {
    // Create info popup
    const popup = document.createElement('div');
    popup.className = 'rack-info-popup';
    popup.style.cssText = `
      position: absolute;
      background: rgba(0, 0, 0, 0.9);
      color: white;
      padding: 15px;
      border-radius: 8px;
      font-size: 12px;
      z-index: 1000;
      border: 2px solid var(--primary-color);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
      max-width: 200px;
      animation: popupFadeIn 0.3s ease;
    `;
    
    const rackIndex = Array.from(rack.parentNode.children).indexOf(rack) + 1;
    const utilization = Math.floor(Math.random() * 40) + 60; // 60-100%
    const temperature = Math.floor(Math.random() * 15) + 18; // 18-33°C
    const status = utilization > 90 ? 'Critical' : utilization > 75 ? 'Warning' : 'Optimal';
    
    popup.innerHTML = `
      <div style="font-weight: bold; color: var(--primary-color); margin-bottom: 8px;">
        Rack ${rackIndex}
      </div>
      <div>CPU: ${utilization}%</div>
      <div>Temp: ${temperature}°C</div>
      <div>Status: <span style="color: ${status === 'Critical' ? '#dc3545' : status === 'Warning' ? '#ffc107' : '#28a745'}">${status}</span></div>
      <div style="margin-top: 8px; font-size: 10px; opacity: 0.8;">Click elsewhere to close</div>
    `;
    
    // Position popup
    const rect = rack.getBoundingClientRect();
    popup.style.left = rect.left + 'px';
    popup.style.top = (rect.top - 120) + 'px';
    
    document.body.appendChild(popup);
    
    // Apply status color to rack
    rack.classList.add(`rack-status-${status.toLowerCase()}`);
    
    // Remove popup on outside click
    setTimeout(() => {
      const removePopup = (e) => {
        if (!popup.contains(e.target)) {
          popup.remove();
          rack.classList.remove(`rack-status-${status.toLowerCase()}`);
          document.removeEventListener('click', removePopup);
        }
      };
      document.addEventListener('click', removePopup);
    }, 100);
  }

  // Handle cooling unit click interactions
  function handleCoolingUnitClick(unit) {
    const popup = document.createElement('div');
    popup.className = 'cooling-info-popup';
    popup.style.cssText = `
      position: absolute;
      background: rgba(0, 0, 0, 0.9);
      color: white;
      padding: 15px;
      border-radius: 8px;
      font-size: 12px;
      z-index: 1000;
      border: 2px solid #4a90e2;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
      max-width: 200px;
      animation: popupFadeIn 0.3s ease;
    `;
    
    const unitIndex = Array.from(unit.parentNode.children).indexOf(unit) + 1;
    const airflow = Math.floor(Math.random() * 200) + 800; // 800-1000 CFM
    const efficiency = Math.floor(Math.random() * 10) + 90; // 90-100%
    const power = Math.floor(Math.random() * 50) + 150; // 150-200W
    
    popup.innerHTML = `
      <div style="font-weight: bold; color: #4a90e2; margin-bottom: 8px;">
        Cooling Unit ${unitIndex}
      </div>
      <div>Airflow: ${airflow} CFM</div>
      <div>Efficiency: ${efficiency}%</div>
      <div>Power: ${power}W</div>
      <div style="margin-top: 8px; font-size: 10px; opacity: 0.8;">Click elsewhere to close</div>
    `;
    
    const rect = unit.getBoundingClientRect();
    popup.style.left = rect.left + 'px';
    popup.style.top = (rect.top - 120) + 'px';
    
    document.body.appendChild(popup);
    
    // Highlight unit
    unit.style.filter = 'brightness(1.4) drop-shadow(0 0 20px #4a90e2)';
    
    setTimeout(() => {
      const removePopup = (e) => {
        if (!popup.contains(e.target)) {
          popup.remove();
          unit.style.filter = '';
          document.removeEventListener('click', removePopup);
        }
      };
      document.addEventListener('click', removePopup);
    }, 100);
  }

  // Start real-time status simulation
  function startStatusSimulation() {
    setInterval(() => {
      const racks = document.querySelectorAll('.server-rack');
      racks.forEach(rack => {
        // Random activity indicators
        if (Math.random() > 0.8) {
          const dataFlow = rack.querySelector('.data-flow');
          if (dataFlow) {
            dataFlow.style.animationDuration = (0.5 + Math.random() * 1) + 's';
          }
        }
        
        // Occasional load spikes
        if (Math.random() > 0.95) {
          rack.style.filter = 'brightness(1.3)';
          setTimeout(() => {
            rack.style.filter = '';
          }, 300);
        }
      });
    }, 2000);
  }

  // Add network connection visualization
  function addNetworkConnections() {
    const container = document.querySelector('.datacenter-3d');
    if (!container) return;
    
    // Create network connections between racks
    setTimeout(() => {
      const racks = document.querySelectorAll('.server-rack');
      if (racks.length < 2) return;
      
      for (let i = 0; i < Math.min(3, racks.length - 1); i++) {
        const connection = document.createElement('div');
        connection.className = 'network-connection';
        
        const rack1 = racks[i];
        const rack2 = racks[i + 1];
        
        const rect1 = rack1.getBoundingClientRect();
        const rect2 = rack2.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
        
        const x1 = rect1.left - containerRect.left + rect1.width / 2;
        const y1 = rect1.top - containerRect.top + rect1.height / 2;
        const x2 = rect2.left - containerRect.left + rect2.width / 2;
        const y2 = rect2.top - containerRect.top + rect2.height / 2;
        
        const length = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
        const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
        
        connection.style.cssText += `
          width: ${length}px;
          left: ${x1}px;
          top: ${y1}px;
          transform-origin: 0 50%;
          transform: rotate(${angle}deg);
          animation-delay: ${i * 0.5}s;
        `;
        
        container.appendChild(connection);
      }
    }, 2000);
  }

  // Add popup animation CSS
  const popupStyle = document.createElement('style');
  popupStyle.textContent = `
    @keyframes popupFadeIn {
      0% {
        opacity: 0;
        transform: scale(0.8) translateY(10px);
      }
      100% {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }
  `;
  document.head.appendChild(popupStyle);

  // Initialize everything
  function init() {
    console.log('Initializing datacenter designer...');
    
    setupTabs();
    setupNavigation();
    setupTypeSelection();
    setupSliders();
    setupFormListeners();
    setupFormSubmission();
    setupViewToggle();
    addInteractiveFeatures();
    updateStep();
    updateSummary();
    updateEstimates();
    
    // Wait a bit for DOM to be fully ready, then update visualization
    setTimeout(() => {
      console.log('Running initial visualization...');
      updateVisualization();
    }, 100);
  }

  // Start slow rotation for cooling units in 3D mode
  function startSlowRotation(unit, index) {
    let rotationAngle = 0;
    const rotationSpeed = 0.3 + (index * 0.05); // Slightly different speeds for variety
    let animationFrame;
    
    function rotate() {
      rotationAngle += rotationSpeed;
      
      // Extract the current transform values
      const currentTransform = unit.style.transform;
      const translate3dMatch = currentTransform.match(/translate3d\([^)]+\)/);
      const scaleMatch = currentTransform.match(/scale\([^)]+\)/);
      const rotateYMatch = currentTransform.match(/rotateY\([^)]+\)/);
      
      let newTransform = '';
      
      // Preserve existing transforms
      if (translate3dMatch) {
        newTransform += translate3dMatch[0] + ' ';
      }
      if (scaleMatch) {
        newTransform += scaleMatch[0] + ' ';
      }
      if (rotateYMatch) {
        newTransform += rotateYMatch[0] + ' ';
      }
      
      // Add the slow continuous rotation with gentle floating motion
      newTransform += `rotateX(${Math.sin(rotationAngle * 0.02) * 3}deg) `;
      newTransform += `rotateZ(${rotationAngle}deg) `;
      newTransform += `translateY(${Math.sin(rotationAngle * 0.015) * 2}px)`;
      
      unit.style.transform = newTransform.trim();
      
      animationFrame = requestAnimationFrame(rotate);
    }
    
    // Start the rotation animation
    rotate();
    
    // Store the animation frame ID so it can be cancelled if needed
    unit.rotationFrame = animationFrame;
  }

  // Initialize everything
  init();
});