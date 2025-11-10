// Optimized Footer Animation
document.addEventListener('DOMContentLoaded', function() {
  const footer = document.querySelector('.footer');
  if (!footer) return;

  let footerAnimated = false;
  
  const animateFooter = () => {
    if (footerAnimated) return;
    footerAnimated = true;
    
    // Trigger CSS animations
    const elements = [
      footer.querySelector('.footer-newsletter-section'),
      footer.querySelector('.footer-content'),
      footer.querySelector('.footer-logo img'),
      footer.querySelector('.footer-links'),
      footer.querySelector('.footer-services'),
      footer.querySelector('.footer-contact')
    ];
    
    elements.forEach(el => {
      if (el) el.style.animation = '';
    });
  };

  // Use single IntersectionObserver for performance
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateFooter();
        observer.disconnect();
      }
    });
  }, { threshold: 0.1 });
  
  observer.observe(footer);
});
// Optimized Mobile Menu and Navigation
document.addEventListener('DOMContentLoaded', function() {
    // Preloader
    const preloader = document.querySelector('.preloader');
    if (preloader) {
        window.addEventListener('load', () => {
            preloader.style.opacity = '0';
            setTimeout(() => preloader.style.display = 'none', 500);
        });
    }

    // Mobile Menu Toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    const authButtons = document.querySelector('.auth-buttons');
    
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            const isActive = navLinks.classList.contains('active');
            
            // Toggle all elements
            navLinks.classList.toggle('active');
            authButtons.classList.toggle('active');
            
            // Update icon
            const icon = this.querySelector('i');
            icon.className = isActive ? 'fas fa-bars' : 'fas fa-times';
        });
    }

    // Mobile Product Dropdown
    const productDropdown = document.querySelector('.nav-links .dropdown > a');
    if (productDropdown) {
        productDropdown.addEventListener('click', function(e) {
            if (window.innerWidth <= 992) {
                e.preventDefault();
                const dropdown = this.parentElement;
                const dropdownContent = this.nextElementSibling;
                const arrow = this.querySelector('.dropdown-arrow');
                
                dropdown.classList.toggle('active');
                dropdownContent.style.display = dropdown.classList.contains('active') ? 'block' : 'none';
                
                if (arrow) {
                    arrow.classList.toggle('fa-chevron-down');
                    arrow.classList.toggle('fa-chevron-up');
                }
            }
        });
    }

    // Sticky Header
    const header = document.querySelector('.header');
    if (header) {
        let lastScrollY = window.scrollY;
        
        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            header.classList.toggle('scrolled', scrollY > 100);
            lastScrollY = scrollY;
        });
    }
});

    // Stat Animation
    const statNumbers = document.querySelectorAll('.stat-number');

    const animateStat = (targetElement, targetValue, duration = 2000) => {
        let startValue = 0;
        const isFloat = targetValue % 1 !== 0;
        let currentValue = isFloat ? 0.00 : 0;
        const increment = targetValue / (duration / 10); // Calculate increment based on duration and ~10ms interval

        const updateCounter = () => {
            if (isFloat) {
                currentValue += increment;
                if (currentValue < targetValue) {
                    targetElement.textContent = currentValue.toFixed(2);
                    requestAnimationFrame(updateCounter);
                } else {
                    targetElement.textContent = targetValue.toFixed(2);
                }
            } else {
                currentValue += increment;
                if (currentValue < targetValue) {
                    targetElement.textContent = Math.ceil(currentValue);
                    requestAnimationFrame(updateCounter);
                } else {
                    targetElement.textContent = targetValue;
                }
            }
        };
        requestAnimationFrame(updateCounter);
    };

    // Intersection Observer to trigger stat animations when elements are in view
    const statObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                if (entry.target.classList.contains('stat-number')) {
                    const targetValue = parseFloat(entry.target.getAttribute('data-target'));
                    animateStat(entry.target, targetValue);
                    statObserver.unobserve(entry.target); // Stop observing once animated
                }
            }
        });
    }, { threshold: 0.5 }); // Trigger when 50% of the element is visible

    statNumbers.forEach(stat => statObserver.observe(stat));

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            // Exclude product dropdown links from smooth scroll
            // This now applies to the new header dropdown as well
            if (this.closest('.dropdown-content')) {
                return; // Let the default link behavior happen (navigate)
            }

            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80, // Adjust for fixed header
                    behavior: 'smooth'
                });
                
                // Close mobile menu if open
                if (navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                    authButtons.classList.remove('active');
                    mobileMenuBtn.querySelector('i').classList.remove('fa-times');
                }
            }
        });
    });

    // Intersection Observer for general fade-in animations
    const generalObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
                generalObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 }); // Trigger when 10% of the element is visible

    document.querySelectorAll('.fade-in-up, .fade-in-left, .fade-in-right').forEach(element => {
        generalObserver.observe(element);
    });

    // Tab content animation
    function showTabContent(tabId) {
        const productItem = document.querySelector(`.product-item[data-tab="${tabId}"]`);
        const productImage = productItem ? productItem.querySelector('.product-image') : null;
        const productText = productItem ? productItem.querySelector('.product-text') : null;

        if (productItem) {
            productItem.classList.remove('animate');
            void productItem.offsetWidth; // Force reflow
            productItem.classList.add('animate');
        }
        if (productImage) {
            productImage.classList.remove('animate');
            void productImage.offsetWidth;
            productImage.classList.add('animate');
        }
        if (productText) {
            productText.classList.remove('animate');
            void productText.offsetWidth;
            productText.classList.add('animate');
        }
    }


// Custom Cursor JS - Optimized
document.addEventListener('DOMContentLoaded', function() {
  // Clean up any existing cursors
  document.querySelectorAll('.custom-cursor').forEach(cursor => cursor.remove());

  // Create cursor element
  const cursor = document.createElement('div');
  cursor.className = 'custom-cursor';
  document.body.appendChild(cursor);

  // Cursor position variables
  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;
  const speed = 0.3;

  // Optimized animation loop
  function updateCursor() {
    const distX = mouseX - cursorX;
    const distY = mouseY - cursorY;
    
    cursorX += distX * speed;
    cursorY += distY * speed;
    
    cursor.style.transform = `translate(${cursorX}px, ${cursorY}px)`;
    requestAnimationFrame(updateCursor);
  }

  // Event listeners
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.opacity = '1';
  });

  document.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
  });

  // Start animation
  updateCursor();
});

// Optimized Logo and Top Bar Management
const logoImgs = document.querySelectorAll('.logoImg');
const topBar = document.getElementById('topBar');
const staticTopBar = document.getElementById('staticTopBar');
let lastLogoState = 'white';

function updateUIOnScroll() {
    const scrollY = window.scrollY;
    const shouldShowTopBar = scrollY > 60;
    const shouldUseColorLogo = scrollY > 60;
    
    // Update top bars
    if (topBar) topBar.classList.toggle('visible', shouldShowTopBar);
    if (staticTopBar) staticTopBar.classList.toggle('hide', shouldShowTopBar);
    
    // Update logo
    const newLogoState = shouldUseColorLogo ? 'color' : 'white';
    if (lastLogoState !== newLogoState) {
        const newSrc = shouldUseColorLogo ? '/logo.png' : '/logo-white.png';
        
        logoImgs.forEach(logoImg => {
            logoImg.classList.add('logo-fade');
            setTimeout(() => {
                logoImg.src = newSrc;
                logoImg.classList.remove('logo-fade');
            }, 150);
        });
        
        lastLogoState = newLogoState;
    }
}

// Throttled scroll listener for better performance
let scrollTimeout;
window.addEventListener('scroll', function() {
    if (scrollTimeout) return;
    scrollTimeout = setTimeout(() => {
        updateUIOnScroll();
        scrollTimeout = null;
    }, 10);
});