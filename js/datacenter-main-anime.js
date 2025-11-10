// Main Data Center Designer with Anime.js Integration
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
    console.log('Initializing datacenter designer with Anime.js...');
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
    
    // Wait a bit for Anime.js to load, then update visualization
    setTimeout(() => {
      updateVisualization();
    }, 500);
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
        
        console.log('Switching to view:', view);
        
        viewBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        if (view === '3d') {
          preview3d.classList.add('active');
          previewFloorplan.classList.remove('active');
        } else {
          preview3d.classList.remove('active');
          previewFloorplan.classList.add('active');
        }
        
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
    const selectedTypeCard = document.querySelector('.type-card.active');
    summaryFields.type.textContent = selectedTypeCard ? 
      selectedTypeCard.dataset.type.charAt(0).toUpperCase() + selectedTypeCard.dataset.type.slice(1) : 
      'Not selected';

    summaryFields.racks.textContent = rackCountSlider.value;
    summaryFields.power.textContent = `${powerUsageSlider.value} kW`;
    summaryFields.cooling.textContent = coolingSelect.options[coolingSelect.selectedIndex].text;
    summaryFields.redundancy.textContent = redundancySelect.options[redundancySelect.selectedIndex].text;
    summaryFields.security.textContent = securitySelect.options[securitySelect.selectedIndex].text;
  }

  // Update estimates
  function updateEstimates() {
    const racks = parseInt(rackCountSlider.value);
    const power = parseInt(powerUsageSlider.value);
    const selectedTypeCard = document.querySelector('.type-card.active');
    const type = selectedTypeCard ? selectedTypeCard.dataset.type : 'modular';
    
    let cost = calculateEstimatedCost();
    estimatedCost.textContent = `$${cost.toLocaleString()}`;
    
    let footprint = racks * 12;
    if (type === 'traditional') {
      footprint *= 1.5;
    }
    estimatedFootprint.textContent = `${footprint.toLocaleString()} sq.ft`;
    
    let pue = 1.4;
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
    
    let cost = racks * 1500 + power * 15;
    
    if (type === 'traditional') {
      cost *= 1.3;
    }
    
    if (coolingSelect.value === 'liquid') {
      cost += power * 8;
    } else if (coolingSelect.value === 'hybrid') {
      cost += power * 5;
    }
    
    if (redundancySelect.value === 'n+1') {
      cost *= 1.15;
    } else if (redundancySelect.value === '2n') {
      cost *= 1.4;
    } else if (redundancySelect.value === '2n+1') {
      cost *= 1.6;
    }
    
    if (securitySelect.value === 'standard') {
      cost += racks * 300;
    } else if (securitySelect.value === 'high') {
      cost += racks * 750;
    }
    
    if (remoteMonitoring.checked) {
      cost += racks * 75;
    }
    
    if (onSiteSupport.checked) {
      cost += racks * 150;
    }
    
    return Math.round(cost);
  }

  // Main visualization update function
  function updateVisualization() {
    const racks = parseInt(rackCountSlider.value);
    const cooling = coolingSelect.value;
    const selectedTypeCard = document.querySelector('.type-card.active');
    const type = selectedTypeCard ? selectedTypeCard.dataset.type : 'modular';
    
    console.log('Updating visualization:', visualizationMode, 'Racks:', racks, 'Cooling:', cooling, 'Type:', type);
    
    if (visualizationMode === '3d') {
      update3DVisualization(racks, cooling, type);
    } else {
      updateFloorplanVisualization(racks, cooling, type);
    }
  }

  // Generate 3D visualization with Anime.js enhanced functions
  function update3DVisualization(rackCount, coolingType, dcType = 'modular') {
    const racksContainer = document.getElementById('server-racks-container');
    const coolingContainer = document.getElementById('cooling-units-container');
    
    if (!racksContainer || !coolingContainer) {
      console.error('3D containers not found');
      return;
    }
    
    console.log('Generating 3D visualization with', rackCount, 'racks');
    
    // Clear existing elements
    racksContainer.innerHTML = '';
    coolingContainer.innerHTML = '';
    
    // Use the enhanced 3D functions if available
    if (window.generateEnhanced3DRacks) {
      console.log('Using enhanced 3D rack generation');
      window.generateEnhanced3DRacks(rackCount, racksContainer, dcType);
    } else {
      console.log('Enhanced functions not found, using fallback');
      generateBasic3DRacks(rackCount, racksContainer);
    }
    
    if (window.generateAdvancedCooling) {
      console.log('Using enhanced cooling generation');
      window.generateAdvancedCooling(rackCount, coolingType, coolingContainer, dcType);
    } else {
      console.log('Enhanced cooling not found, using fallback');
      generateBasicCooling(rackCount, coolingType, coolingContainer);
    }
  }

  // Fallback basic 3D rack generation
  function generateBasic3DRacks(rackCount, container) {
    const rackRows = Math.ceil(Math.sqrt(rackCount));
    const rackCols = Math.ceil(rackCount / rackRows);
    
    for (let i = 0; i < rackCount; i++) {
      const rack = document.createElement('div');
      rack.className = 'server-rack';
      
      const row = Math.floor(i / rackCols);
      const col = i % rackCols;
      
      const x = (col - rackCols / 2) * 40 + 200;
      const y = (row - rackRows / 2) * 50 + 200;
      
      rack.style.left = `${x}px`;
      rack.style.top = `${y}px`;
      rack.style.opacity = '0';
      rack.style.transform = 'scale(0)';
      
      container.appendChild(rack);
      
      // Basic animation with Anime.js if available
      if (window.anime) {
        anime({
          targets: rack,
          opacity: 1,
          scale: 1,
          duration: 800,
          delay: i * 100,
          easing: 'easeOutBack'
        });
      } else {
        // Fallback CSS animation
        setTimeout(() => {
          rack.style.transition = 'all 0.8s ease';
          rack.style.opacity = '1';
          rack.style.transform = 'scale(1)';
        }, i * 100);
      }
    }
  }

  // Fallback basic cooling generation
  function generateBasicCooling(rackCount, coolingType, container) {
    const coolingUnits = Math.ceil(rackCount / 8);
    
    for (let i = 0; i < coolingUnits; i++) {
      const unit = document.createElement('div');
      unit.className = 'cooling-unit';
      
      const angle = (i / coolingUnits) * Math.PI * 2;
      const radius = 180;
      const x = Math.cos(angle) * radius + 200;
      const y = Math.sin(angle) * radius + 200;
      
      unit.style.left = `${x}px`;
      unit.style.top = `${y}px`;
      unit.style.opacity = '0';
      unit.style.transform = 'scale(0)';
      
      // Color based on cooling type
      if (coolingType === 'liquid') {
        unit.style.background = 'linear-gradient(135deg, #00bcd4 0%, #0097a7 100%)';
      } else if (coolingType === 'hybrid') {
        unit.style.background = 'linear-gradient(135deg, #9c27b0 0%, #673ab7 100%)';
      }
      
      container.appendChild(unit);
      
      // Basic animation
      if (window.anime) {
        anime({
          targets: unit,
          opacity: 1,
          scale: 1,
          duration: 1000,
          delay: 500 + i * 150,
          easing: 'easeOutElastic(1, .8)'
        });
      } else {
        setTimeout(() => {
          unit.style.transition = 'all 1s ease';
          unit.style.opacity = '1';
          unit.style.transform = 'scale(1)';
        }, 500 + i * 150);
      }
    }
  }

  // Floorplan visualization
  function updateFloorplanVisualization(rackCount, coolingType, dcType) {
    const racksContainer = document.getElementById('floorplan-racks-container');
    const coolingContainer = document.getElementById('floorplan-cooling-container');
    
    if (!racksContainer || !coolingContainer) {
      console.error('Floorplan containers not found');
      return;
    }
    
    console.log('Generating floorplan with', rackCount, 'racks');
    
    racksContainer.innerHTML = '';
    coolingContainer.innerHTML = '';
    
    // Generate floorplan racks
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
      rack.className = 'floorplan-rack';
      
      const row = Math.floor(i / rackCols);
      const col = i % rackCols;
      
      rack.style.left = `${startX + col * (rackWidth + spacing)}px`;
      rack.style.top = `${startY + row * (rackHeight + spacing)}px`;
      rack.style.width = `${rackWidth}px`;
      rack.style.height = `${rackHeight}px`;
      rack.textContent = `R${i + 1}`;
      rack.style.opacity = '0';
      rack.style.transform = 'scale(0.5)';
      
      racksContainer.appendChild(rack);
      
      if (window.anime) {
        anime({
          targets: rack,
          opacity: 1,
          scale: 1,
          duration: 600,
          delay: i * 80,
          easing: 'easeOutBack'
        });
      }
    }
    
    // Generate cooling units for floorplan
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
      unit.style.opacity = '0';
      
      if (coolingType === 'liquid') {
        unit.style.background = '#00bcd4';
      } else if (coolingType === 'hybrid') {
        unit.style.background = '#9c27b0';
      } else {
        unit.style.background = '#4a90e2';
      }
      
      coolingContainer.appendChild(unit);
      
      if (window.anime) {
        anime({
          targets: unit,
          opacity: 1,
          scale: [0, 1],
          duration: 800,
          delay: 300 + i * 100,
          easing: 'easeOutElastic(1, .8)'
        });
      }
    }
  }

  // Form submission
  function setupFormSubmission() {
    submitBtn.addEventListener('click', async () => {
      if (!projectName.value.trim()) {
        alert('Please enter a project name.');
        return;
      }

      const selectedTypeCard = document.querySelector('.type-card.active');
      if (!selectedTypeCard) {
        alert('Please select a data center type.');
        return;
      }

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

        await new Promise(resolve => setTimeout(resolve, 2000));

        const savedConfigs = JSON.parse(localStorage.getItem('datacenterConfigs') || '[]');
        savedConfigs.push({
          ...payload,
          id: Date.now().toString()
        });
        localStorage.setItem('datacenterConfigs', JSON.stringify(savedConfigs));

        alert('Data center configuration submitted successfully!');
        
      } catch (error) {
        console.error('Submit error:', error);
        alert('Error submitting configuration. Please try again.');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit to Vertiv';
      }
    });
  }

  // Initialize everything
  init();
});
