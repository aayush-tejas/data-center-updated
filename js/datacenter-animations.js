// Advanced animations for data center visualization
document.addEventListener('DOMContentLoaded', () => {
  // Particle system for 3D background
  function createParticleSystem() {
    const preview3d = document.querySelector('.preview-3d');
    if (!preview3d) return;

    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      particle.style.cssText = `
        position: absolute;
        width: 2px;
        height: 2px;
        background: rgba(216, 63, 30, 0.3);
        border-radius: 50%;
        animation: float ${3 + Math.random() * 4}s infinite ease-in-out;
        animation-delay: ${Math.random() * 2}s;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
      `;
      
      preview3d.appendChild(particle);
    }
  }

  // Advanced hover effects for cards
  function setupAdvancedHovers() {
    document.querySelectorAll('.type-card, .spec-card').forEach(card => {
      card.addEventListener('mouseenter', function(e) {
        this.style.transform = 'translateY(-5px) scale(1.02)';
        this.style.boxShadow = '0 10px 25px rgba(216, 63, 30, 0.2)';
      });

      card.addEventListener('mouseleave', function(e) {
        this.style.transform = 'translateY(0) scale(1)';
        this.style.boxShadow = '';
      });

      // Add ripple effect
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
          background: radial-gradient(circle, rgba(216, 63, 30, 0.3) 0%, transparent 70%);
          border-radius: 50%;
          transform: scale(0);
          animation: ripple 0.6s ease-out;
          pointer-events: none;
          z-index: 1;
        `;
        
        this.appendChild(ripple);
        
        setTimeout(() => {
          ripple.remove();
        }, 600);
      });
    });
  }

  // Animated counters for statistics
  function animateCounters() {
    const counters = document.querySelectorAll('.spec-value');
    
    counters.forEach(counter => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      });
      
      observer.observe(counter);
    });
  }

  function animateCounter(element) {
    const text = element.textContent;
    const number = parseFloat(text.replace(/[^0-9.]/g, ''));
    
    if (!isNaN(number)) {
      let current = 0;
      const increment = number / 30;
      const timer = setInterval(() => {
        current += increment;
        if (current >= number) {
          current = number;
          clearInterval(timer);
        }
        
        if (text.includes('$')) {
          element.textContent = '$' + Math.floor(current).toLocaleString();
        } else if (text.includes('sq.ft')) {
          element.textContent = Math.floor(current).toLocaleString() + ' sq.ft';
        } else {
          element.textContent = current.toFixed(1);
        }
      }, 50);
    }
  }

  // Progressive loading animation
  function setupProgressiveLoading() {
    const elements = document.querySelectorAll('.designer-sidebar > *, .designer-preview > *');
    
    elements.forEach((element, index) => {
      element.style.opacity = '0';
      element.style.transform = 'translateY(20px)';
      
      setTimeout(() => {
        element.style.transition = 'all 0.6s ease';
        element.style.opacity = '1';
        element.style.transform = 'translateY(0)';
      }, index * 100);
    });
  }

  // Dynamic glow effects
  function setupDynamicGlows() {
    const glowElements = document.querySelectorAll('.server-rack, .cooling-unit');
    
    setInterval(() => {
      glowElements.forEach(element => {
        const intensity = 0.3 + Math.random() * 0.7;
        element.style.filter = `drop-shadow(0 0 ${5 + intensity * 10}px rgba(216, 63, 30, ${intensity}))`;
      });
    }, 1000 + Math.random() * 2000);
  }

  // 3D rotation controls
  function setup3DControls() {
    const datacenter3d = document.querySelector('.datacenter-3d');
    if (!datacenter3d) return;

    let isRotating = true;
    let mouseX = 0;
    let mouseY = 0;

    datacenter3d.addEventListener('mouseenter', () => {
      isRotating = false;
      datacenter3d.style.animationPlayState = 'paused';
    });

    datacenter3d.addEventListener('mouseleave', () => {
      isRotating = true;
      datacenter3d.style.animationPlayState = 'running';
    });

    datacenter3d.addEventListener('mousemove', (e) => {
      if (!isRotating) {
        const rect = datacenter3d.getBoundingClientRect();
        mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 60;
        mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * -30;
        
        datacenter3d.style.transform = `rotateY(${mouseX}deg) rotateX(${mouseY + 10}deg)`;
      }
    });
  }

  // Initialize all animations
  createParticleSystem();
  setupAdvancedHovers();
  animateCounters();
  setupProgressiveLoading();
  setupDynamicGlows();
  setup3DControls();

  // Add CSS animations
  const style = document.createElement('style');
  style.textContent = `
    @keyframes ripple {
      to {
        transform: scale(2);
        opacity: 0;
      }
    }

    @keyframes float {
      0%, 100% {
        transform: translateY(0px) rotate(0deg);
        opacity: 0.3;
      }
      50% {
        transform: translateY(-20px) rotate(180deg);
        opacity: 1;
      }
    }

    .animate {
      animation: slideInUp 0.8s ease forwards;
    }

    @keyframes slideInUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .type-card, .spec-card {
      position: relative;
      overflow: hidden;
    }

    .loading::after {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
      animation: loading-sweep 1s ease-in-out;
    }

    @keyframes loading-sweep {
      0% { left: -100%; }
      100% { left: 100%; }
    }

    .particle {
      pointer-events: none;
      z-index: 1;
    }

    .datacenter-3d {
      cursor: grab;
    }

    .datacenter-3d:active {
      cursor: grabbing;
    }
  `;
  document.head.appendChild(style);
});
