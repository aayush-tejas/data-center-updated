// Enhanced animations using Anime.js for data center visualization
document.addEventListener('DOMContentLoaded', () => {
  
  // Initialize animation system
  function initAnimeAnimations() {
    // Create enhanced particle system with Anime.js
    createEnhancedParticleSystem();
    
    // Setup card hover animations
    setupAnimeCardHovers();
    
    // Animated counters with better easing
    setupAnimeCounters();
    
    // Progressive loading with staggered animations
    setupAnimeProgressiveLoading();
    
    // Enhanced 3D rotation controls
    setupAnime3DControls();
    
    // Dynamic glow effects with better timing
    setupAnimeDynamicGlows();
    
    // Tab switching animations
    setupAnimeTabSwitching();
    
    // Slider animations
    setupAnimeSliderEffects();
  }

  // Enhanced particle system with Anime.js
  function createEnhancedParticleSystem() {
    const preview3d = document.querySelector('.preview-3d');
    if (!preview3d) return;

    const particleCount = 60;
    const particles = [];
    
    // Create particles
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'anime-particle';
      particle.style.cssText = `
        position: absolute;
        width: ${Math.random() * 4 + 1}px;
        height: ${Math.random() * 4 + 1}px;
        background: rgba(216, 63, 30, ${Math.random() * 0.6 + 0.2});
        border-radius: 50%;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        pointer-events: none;
        z-index: 1;
      `;
      
      preview3d.appendChild(particle);
      particles.push(particle);
    }

    // Animate particles with Anime.js
    anime({
      targets: particles,
      translateY: [
        { value: -20, duration: 2000 },
        { value: 0, duration: 2000 }
      ],
      translateX: [
        { value: function() { return anime.random(-10, 10); }, duration: 3000 }
      ],
      rotate: [
        { value: 360, duration: 4000 }
      ],
      scale: [
        { value: 1.2, duration: 1500 },
        { value: 1, duration: 1500 }
      ],
      opacity: [
        { value: 1, duration: 1000 },
        { value: 0.3, duration: 1000 },
        { value: 1, duration: 1000 }
      ],
      easing: 'easeInOutSine',
      loop: true,
      delay: function() { return anime.random(0, 2000); }
    });
  }

  // Enhanced card hover effects with Anime.js
  function setupAnimeCardHovers() {
    document.querySelectorAll('.type-card, .spec-card').forEach(card => {
      let hoverAnimation = null;
      let leaveAnimation = null;

      card.addEventListener('mouseenter', function(e) {
        if (leaveAnimation) leaveAnimation.pause();
        
        hoverAnimation = anime({
          targets: this,
          translateY: -8,
          scale: 1.03,
          boxShadow: '0 15px 35px rgba(216, 63, 30, 0.25)',
          duration: 300,
          easing: 'easeOutCubic'
        });
      });

      card.addEventListener('mouseleave', function(e) {
        if (hoverAnimation) hoverAnimation.pause();
        
        leaveAnimation = anime({
          targets: this,
          translateY: 0,
          scale: 1,
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
          duration: 300,
          easing: 'easeOutCubic'
        });
      });

      // Enhanced ripple effect with Anime.js
      card.addEventListener('click', function(e) {
        const ripple = document.createElement('div');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
          position: absolute;
          width: ${size}px;
          height: ${size}px;
          left: ${x}px;
          top: ${y}px;
          background: radial-gradient(circle, rgba(216, 63, 30, 0.4) 0%, transparent 70%);
          border-radius: 50%;
          pointer-events: none;
          z-index: 2;
        `;
        
        this.appendChild(ripple);
        
        // Animate ripple with Anime.js
        anime({
          targets: ripple,
          scale: [0, 2.5],
          opacity: [0.7, 0],
          duration: 800,
          easing: 'easeOutCubic',
          complete: () => ripple.remove()
        });
      });
    });
  }

  // Enhanced animated counters with Anime.js
  function setupAnimeCounters() {
    const counters = document.querySelectorAll('.spec-value');
    
    counters.forEach(counter => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateAnimeCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      });
      
      observer.observe(counter);
    });
  }

  function animateAnimeCounter(element) {
    const text = element.textContent;
    const number = parseFloat(text.replace(/[^0-9.]/g, ''));
    
    if (!isNaN(number)) {
      const countObj = { count: 0 };
      
      anime({
        targets: countObj,
        count: number,
        duration: 2000,
        easing: 'easeOutExpo',
        update: function() {
          const current = countObj.count;
          
          if (text.includes('$')) {
            element.textContent = '$' + Math.floor(current).toLocaleString();
          } else if (text.includes('sq.ft')) {
            element.textContent = Math.floor(current).toLocaleString() + ' sq.ft';
          } else {
            element.textContent = current.toFixed(1);
          }
        }
      });

      // Add a subtle scale animation during counting
      anime({
        targets: element,
        scale: [1, 1.1, 1],
        duration: 600,
        easing: 'easeInOutBack'
      });
    }
  }

  // Enhanced progressive loading with Anime.js
  function setupAnimeProgressiveLoading() {
    const elements = document.querySelectorAll('.designer-sidebar > *, .designer-preview > *');
    
    // Initial state
    anime.set(elements, {
      opacity: 0,
      translateY: 40,
      scale: 0.9
    });
    
    // Staggered entrance animation
    anime({
      targets: elements,
      opacity: 1,
      translateY: 0,
      scale: 1,
      duration: 800,
      delay: anime.stagger(150, {start: 200}),
      easing: 'easeOutBack'
    });
  }

  // Enhanced 3D rotation controls with Anime.js
  function setupAnime3DControls() {
    const datacenter3d = document.querySelector('.datacenter-3d');
    if (!datacenter3d) return;

    let currentRotation = { x: 10, y: 0 };
    let autoRotateAnimation = null;

    // Auto rotation
    function startAutoRotation() {
      autoRotateAnimation = anime({
        targets: currentRotation,
        y: 360,
        duration: 15000,
        easing: 'linear',
        loop: true,
        update: function() {
          datacenter3d.style.transform = `rotateY(${currentRotation.y}deg) rotateX(${currentRotation.x}deg)`;
        }
      });
    }

    // Mouse interaction
    datacenter3d.addEventListener('mouseenter', () => {
      if (autoRotateAnimation) autoRotateAnimation.pause();
    });

    datacenter3d.addEventListener('mouseleave', () => {
      anime({
        targets: currentRotation,
        x: 10,
        y: Math.round(currentRotation.y / 90) * 90,
        duration: 1000,
        easing: 'easeOutCubic',
        update: function() {
          datacenter3d.style.transform = `rotateY(${currentRotation.y}deg) rotateX(${currentRotation.x}deg)`;
        },
        complete: startAutoRotation
      });
    });

    datacenter3d.addEventListener('mousemove', (e) => {
      if (autoRotateAnimation && autoRotateAnimation.paused) {
        const rect = datacenter3d.getBoundingClientRect();
        const mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 60;
        const mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * -30;
        
        anime({
          targets: currentRotation,
          x: mouseY + 10,
          y: currentRotation.y + mouseX * 0.1,
          duration: 100,
          easing: 'easeOutQuart',
          update: function() {
            datacenter3d.style.transform = `rotateY(${currentRotation.y}deg) rotateX(${currentRotation.x}deg)`;
          }
        });
      }
    });

    startAutoRotation();
  }

  // Enhanced dynamic glow effects with Anime.js
  function setupAnimeDynamicGlows() {
    const glowElements = document.querySelectorAll('.server-rack, .cooling-unit');
    
    glowElements.forEach((element, index) => {
      anime({
        targets: element,
        filter: [
          { value: 'drop-shadow(0 0 5px rgba(216, 63, 30, 0.3))', duration: 1000 },
          { value: 'drop-shadow(0 0 15px rgba(216, 63, 30, 0.8))', duration: 1000 },
          { value: 'drop-shadow(0 0 5px rgba(216, 63, 30, 0.3))', duration: 1000 }
        ],
        easing: 'easeInOutSine',
        loop: true,
        delay: index * 500
      });
    });
  }

  // Tab switching animations with Anime.js
  function setupAnimeTabSwitching() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
      button.addEventListener('click', function() {
        const targetTab = this.dataset.tab;
        const targetContent = document.getElementById(targetTab);
        
        if (!targetContent || this.classList.contains('active')) return;

        // Animate out current tab
        const currentContent = document.querySelector('.tab-content.active');
        if (currentContent) {
          anime({
            targets: currentContent,
            opacity: 0,
            translateX: -30,
            duration: 300,
            easing: 'easeInCubic',
            complete: () => {
              currentContent.classList.remove('active');
              
              // Animate in new tab
              targetContent.classList.add('active');
              anime.set(targetContent, { opacity: 0, translateX: 30 });
              
              anime({
                targets: targetContent,
                opacity: 1,
                translateX: 0,
                duration: 400,
                easing: 'easeOutCubic'
              });
            }
          });
        }
      });
    });
  }

  // Slider animations with Anime.js
  function setupAnimeSliderEffects() {
    const sliders = document.querySelectorAll('input[type="range"]');
    
    sliders.forEach(slider => {
      slider.addEventListener('input', function() {
        const valueDisplay = this.nextElementSibling?.querySelector('span');
        if (valueDisplay) {
          anime({
            targets: valueDisplay.parentElement,
            scale: [1, 1.1, 1],
            duration: 300,
            easing: 'easeOutBack'
          });
        }
      });
    });
  }

  // Function to animate form validation
  function animateValidation(element, isValid) {
    if (isValid) {
      anime({
        targets: element,
        borderColor: '#4ade80',
        scale: [1, 1.02, 1],
        duration: 400,
        easing: 'easeOutBack'
      });
    } else {
      anime({
        targets: element,
        borderColor: '#ef4444',
        translateX: [0, -10, 10, -5, 5, 0],
        duration: 500,
        easing: 'easeOutElastic(1, .6)'
      });
    }
  }

  // Function to animate page transitions
  function animatePageTransition(direction = 'next') {
    const currentElements = document.querySelectorAll('.tab-content.active > *');
    
    anime({
      targets: currentElements,
      opacity: 0,
      translateY: direction === 'next' ? -20 : 20,
      duration: 300,
      delay: anime.stagger(50),
      easing: 'easeInCubic'
    });
  }

  // Export functions for use in other scripts
  window.animeAnimations = {
    animateValidation,
    animatePageTransition,
    initAnimeAnimations
  };

  // Initialize all animations
  initAnimeAnimations();

  // Add minimal CSS for enhanced animations
  const style = document.createElement('style');
  style.textContent = `
    .anime-particle {
      will-change: transform, opacity;
    }
    
    .type-card, .spec-card {
      position: relative;
      overflow: hidden;
      will-change: transform, box-shadow;
    }
    
    .datacenter-3d {
      cursor: grab;
      will-change: transform;
    }
    
    .datacenter-3d:active {
      cursor: grabbing;
    }
    
    .tab-content {
      will-change: transform, opacity;
    }
    
    .spec-value {
      will-change: transform;
    }
    
    input[type="range"] + .range-value {
      will-change: transform;
    }
  `;
  document.head.appendChild(style);
});
