// Integration layer for Anime.js animations with existing datacenter functionality
document.addEventListener('DOMContentLoaded', () => {
  
  // Wait for both animation systems to be ready
  function waitForAnimations() {
    return new Promise((resolve) => {
      const checkReady = () => {
        if (window.animeAnimations && window.anime) {
          resolve();
        } else {
          setTimeout(checkReady, 100);
        }
      };
      checkReady();
    });
  }

  // Enhanced tab switching with Anime.js
  function enhanceTabSwitching() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach((btn, index) => {
      btn.addEventListener('click', function() {
        if (this.classList.contains('active')) return;

        const targetTab = this.dataset.tab;
        const targetContent = document.getElementById(targetTab);
        const currentContent = document.querySelector('.tab-content.active');

        if (currentContent && targetContent) {
          // Remove active classes first
          tabBtns.forEach(b => b.classList.remove('active'));
          tabContents.forEach(c => c.classList.remove('active'));

          // Add active class to clicked button
          this.classList.add('active');

          // Animate transition with Anime.js
          if (window.animeAnimations) {
            window.animeAnimations.animatePageTransition();
          }

          // Animate out current content
          anime({
            targets: currentContent,
            opacity: 0,
            translateX: -30,
            duration: 300,
            easing: 'easeInCubic',
            complete: () => {
              // Show new content
              targetContent.classList.add('active');
              
              // Animate in new content
              anime.set(targetContent, { 
                opacity: 0, 
                translateX: 30 
              });
              
              anime({
                targets: targetContent,
                opacity: 1,
                translateX: 0,
                duration: 400,
                easing: 'easeOutCubic'
              });

              // Animate child elements
              const childElements = targetContent.querySelectorAll('> *');
              anime({
                targets: childElements,
                opacity: [0, 1],
                translateY: [20, 0],
                duration: 600,
                delay: anime.stagger(100, {start: 200}),
                easing: 'easeOutBack'
              });
            }
          });
        }
      });
    });
  }

  // Enhanced form validation with Anime.js
  function enhanceFormValidation() {
    const inputs = document.querySelectorAll('input, select, textarea');
    
    inputs.forEach(input => {
      input.addEventListener('blur', function() {
        const isValid = this.checkValidity && this.checkValidity();
        
        if (window.animeAnimations) {
          window.animeAnimations.animateValidation(this, isValid);
        }
      });

      // Enhanced focus animations
      input.addEventListener('focus', function() {
        anime({
          targets: this,
          scale: [1, 1.02, 1],
          borderColor: '#d83f1e',
          duration: 400,
          easing: 'easeOutBack'
        });
      });
    });
  }

  // Enhanced slider animations
  function enhanceSliders() {
    const sliders = document.querySelectorAll('input[type="range"]');
    
    sliders.forEach(slider => {
      slider.addEventListener('input', function() {
        const value = this.value;
        const max = this.max;
        const percentage = (value / max) * 100;
        
        // Animate the thumb position
        anime({
          targets: this,
          background: `linear-gradient(to right, #d83f1e 0%, #d83f1e ${percentage}%, #e5e5e5 ${percentage}%, #e5e5e5 100%)`,
          duration: 200,
          easing: 'easeOutQuart'
        });

        // Animate the value display
        const valueDisplay = this.nextElementSibling?.querySelector('span');
        if (valueDisplay) {
          anime({
            targets: valueDisplay.parentElement,
            scale: [1, 1.15, 1],
            color: ['#2d1b0f', '#d83f1e', '#2d1b0f'],
            duration: 500,
            easing: 'easeOutElastic(1, .8)'
          });
        }
      });
    });
  }

  // Enhanced type card selection
  function enhanceTypeCards() {
    const typeCards = document.querySelectorAll('.type-card');
    
    typeCards.forEach(card => {
      card.addEventListener('click', function() {
        // Remove selection from other cards
        typeCards.forEach(c => {
          if (c !== this) {
            anime({
              targets: c,
              scale: 1,
              borderColor: '#e5e5e5',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
              duration: 300,
              easing: 'easeOutCubic'
            });
          }
        });

        // Animate selected card
        anime({
          targets: this,
          scale: [1, 1.05, 1.02],
          borderColor: '#d83f1e',
          boxShadow: '0 8px 25px rgba(216, 63, 30, 0.3)',
          duration: 600,
          easing: 'easeOutBack'
        });

        // Add visual feedback
        const icon = this.querySelector('.type-icon');
        if (icon) {
          anime({
            targets: icon,
            rotateY: [0, 360],
            scale: [1, 1.2, 1],
            duration: 800,
            easing: 'easeOutBack'
          });
        }
      });
    });
  }

  // Enhanced preview updates
  function enhancePreviewUpdates() {
    // Override the original updateVisualization function if it exists
    const originalUpdateVisualization = window.updateVisualization;
    
    window.updateVisualization = function() {
      // Call original function first
      if (originalUpdateVisualization) {
        originalUpdateVisualization.apply(this, arguments);
      }

      // Add Anime.js enhancements
      const racks = document.querySelectorAll('.server-rack');
      const coolingUnits = document.querySelectorAll('.cooling-unit');
      
      // Animate rack appearance
      anime({
        targets: racks,
        opacity: [0, 1],
        scale: [0.8, 1],
        rotateY: [90, 0],
        duration: 800,
        delay: anime.stagger(100),
        easing: 'easeOutBack'
      });

      // Animate cooling units
      anime({
        targets: coolingUnits,
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 600,
        delay: anime.stagger(150, {start: 400}),
        easing: 'easeOutCubic'
      });
    };
  }

  // Enhanced estimation updates
  function enhanceEstimationUpdates() {
    const originalUpdateEstimates = window.updateEstimates;
    
    window.updateEstimates = function() {
      // Get current values before update
      const costEl = document.getElementById('estimated-cost');
      const footprintEl = document.getElementById('estimated-footprint');
      const pueEl = document.getElementById('estimated-pue');
      
      const oldCost = costEl?.textContent || '$0';
      const oldFootprint = footprintEl?.textContent || '0 sq.ft';
      const oldPue = pueEl?.textContent || '0.0';

      // Call original function
      if (originalUpdateEstimates) {
        originalUpdateEstimates.apply(this, arguments);
      }

      // Animate the changes
      [costEl, footprintEl, pueEl].forEach(el => {
        if (el && el.textContent !== (el === costEl ? oldCost : el === footprintEl ? oldFootprint : oldPue)) {
          anime({
            targets: el,
            scale: [1, 1.2, 1],
            color: ['#2d1b0f', '#d83f1e', '#2d1b0f'],
            duration: 800,
            easing: 'easeOutElastic(1, .6)'
          });
        }
      });
    };
  }

  // Enhanced navigation
  function enhanceNavigation() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    
    [prevBtn, nextBtn].forEach(btn => {
      if (btn) {
        btn.addEventListener('click', function() {
          anime({
            targets: this,
            scale: [1, 0.95, 1],
            duration: 200,
            easing: 'easeOutQuart'
          });
        });
      }
    });
  }

  // Initialize all enhancements
  async function initEnhancements() {
    await waitForAnimations();
    
    enhanceTabSwitching();
    enhanceFormValidation();
    enhanceSliders();
    enhanceTypeCards();
    enhancePreviewUpdates();
    enhanceEstimationUpdates();
    enhanceNavigation();
    
    console.log('Anime.js enhancements initialized successfully!');
  }

  // Start initialization
  initEnhancements();
});
