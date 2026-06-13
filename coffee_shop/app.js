/* ==========================================================================
   BREW HAVEN COFFEE SHOP - INTERACTIVITY & DYNAMIC COMPONENT LOGIC (VANILLA JS)
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  /* ==========================================
     1. PRELOADER DISMISSAL
     ========================================== */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    // Add a slight delay to ensure smooth rendering before revealing
    setTimeout(() => {
      preloader.classList.add('fade-out');
    }, 600);
  });
  // Fallback in case window load event doesn't fire immediately
  setTimeout(() => {
    if (!preloader.classList.contains('fade-out')) {
      preloader.classList.add('fade-out');
    }
  }, 3000);
  /* ==========================================
     2. THEME SWITCHING (DARK / LIGHT MODE)
     ========================================== */
  const themeToggle = document.getElementById('theme-toggle');
  
  // Check localStorage for saved theme preference
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  }
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    
    // Save selection in localStorage
    if (document.body.classList.contains('light-theme')) {
      localStorage.setItem('theme', 'light');
    } else {
      localStorage.setItem('theme', 'dark');
    }
  });
  /* ==========================================
     3. STICKY NAVBAR & SCROLL ACTIVE INDICATOR
     ========================================== */
  const header = document.getElementById('header');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const backToTop = document.getElementById('back-to-top');
  const handleScrollEffects = () => {
    const scrollPos = window.scrollY;
    // Sticky Header toggle
    if (scrollPos > 50) {
      header.classList.add('sticky');
    } else {
      header.classList.remove('sticky');
    }
    // Back to Top button visibility
    if (scrollPos > 500) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
    // Scroll Spy: Update active link
    sections.forEach(section => {
      const sectionHeight = section.offsetHeight;
      const sectionTop = section.offsetTop - 120; // Offset for header height
      const sectionId = section.getAttribute('id');
      const targetNavLink = document.getElementById(`nav-${sectionId}`);
      if (targetNavLink && scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        navLinks.forEach(link => link.classList.remove('active'));
        targetNavLink.classList.add('active');
      }
    });
  };
  window.addEventListener('scroll', handleScrollEffects);
  // Run on initial load to set state
  handleScrollEffects();
  // Scroll to Top Button Action
  backToTop.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
  /* ==========================================
     4. MOBILE HAMBURGER MENU
     ========================================== */
  const hamburgerToggle = document.getElementById('hamburger-toggle');
  const navbar = document.getElementById('navbar');
  const toggleMobileMenu = () => {
    hamburgerToggle.classList.toggle('active');
    navbar.classList.toggle('open');
  };
  hamburgerToggle.addEventListener('click', toggleMobileMenu);
  // Close mobile menu when nav link clicked
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navbar.classList.contains('open')) {
        toggleMobileMenu();
      }
    });
  });
  // Close mobile menu if clicked outside
  document.addEventListener('click', (e) => {
    if (navbar.classList.contains('open') && 
        !navbar.contains(e.target) && 
        !hamburgerToggle.contains(e.target)) {
      toggleMobileMenu();
    }
  });
  /* ==========================================
     5. SEARCH PANEL BAR OVERLAY
     ========================================== */
  const searchToggle = document.getElementById('search-toggle');
  const searchOverlay = document.getElementById('search-overlay');
  const searchClose = document.getElementById('search-close');
  const searchInput = document.getElementById('search-input');
  const menuItems = document.querySelectorAll('.menu-item-card');
  const openSearch = () => {
    searchOverlay.classList.add('open');
    searchInput.focus();
  };
  const closeSearch = () => {
    searchOverlay.classList.remove('open');
    searchInput.value = '';
    // Reset any search filtering on close
    filterMenuItemsByName('');
  };
  searchToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    openSearch();
  });
  searchClose.addEventListener('click', closeSearch);
  // Close Search on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSearch();
    }
  });
  // Prevent closing search when clicking search box content
  searchOverlay.addEventListener('click', (e) => {
    e.stopPropagation();
  });
  // Close search when clicking outside
  document.addEventListener('click', () => {
    if (searchOverlay.classList.contains('open')) {
      closeSearch();
    }
  });
  // Filter menu items on typing in search
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    filterMenuItemsByName(query);
  });
  const filterMenuItemsByName = (query) => {
    menuItems.forEach(card => {
      const name = card.getAttribute('data-name');
      if (name.includes(query)) {
        card.classList.remove('hidden');
        card.style.opacity = '1';
        card.style.transform = 'scale(1)';
      } else {
        card.classList.add('hidden');
      }
    });
  };
  /* ==========================================
     6. MENU CATEGORY FILTER TAB CONTROLS
     ========================================== */
  const filterButtons = document.querySelectorAll('.filter-btn');
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Set active button
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filterVal = btn.getAttribute('data-filter');
      menuItems.forEach(card => {
        const category = card.getAttribute('data-category');
        
        // Hide overlay or search results before switching tab filters
        if (searchOverlay.classList.contains('open')) {
          closeSearch();
        }
        if (filterVal === 'all' || category === filterVal) {
          card.classList.remove('hidden');
          // Smooth fade-in animation
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 50);
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
  /* ==========================================
     7. SHOPPING CART LOGIC STATE & UI
     ========================================== */
  let cart = [];
  // DOM Elements
  const cartToggle = document.getElementById('cart-toggle');
  const cartClose = document.getElementById('cart-close');
  const cartSidebar = document.getElementById('cart-sidebar');
  const cartBackdrop = document.getElementById('cart-backdrop');
  const cartBadge = document.getElementById('cart-badge');
  const cartItemsContainer = document.getElementById('cart-items-container');
  const emptyCartMessage = document.getElementById('empty-cart-message');
  const cartFooterBlock = document.getElementById('cart-sidebar-footer');
  
  const cartSubtotal = document.getElementById('cart-subtotal');
  const cartTax = document.getElementById('cart-tax');
  const cartTotal = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('cart-checkout-btn');
  const checkoutModal = document.getElementById('checkout-modal');
  const modalClose = document.getElementById('modal-close');
  const checkoutDoneBtn = document.getElementById('checkout-done-btn');
  const orderIdRef = document.getElementById('order-id-ref');
  // Load cart from localStorage if exists
  const loadCartData = () => {
    const savedCart = localStorage.getItem('coffee_cart');
    if (savedCart) {
      cart = JSON.parse(savedCart);
      updateCartUI();
    }
  };
  // Save cart to localStorage
  const saveCartData = () => {
    localStorage.setItem('coffee_cart', JSON.stringify(cart));
  };
  // Toggle Cart Sidebar
  const toggleCartSidebar = () => {
    cartSidebar.classList.toggle('open');
    cartBackdrop.classList.toggle('open');
  };
  cartToggle.addEventListener('click', toggleCartSidebar);
  cartClose.addEventListener('click', toggleCartSidebar);
  cartBackdrop.addEventListener('click', toggleCartSidebar);
  // Add Item to Cart
  const addToCart = (id, title, price, image) => {
    const existingItem = cart.find(item => item.id === id);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id,
        title,
        price: parseFloat(price),
        image,
        quantity: 1
      });
    }
    // Trigger visual pop animation on cart badge
    cartBadge.classList.add('pop');
    setTimeout(() => cartBadge.classList.remove('pop'), 300);
    updateCartUI();
    saveCartData();
  };
  // Remove Item completely
  const removeFromCart = (id) => {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
    saveCartData();
  };
  // Increment or Decrement quantity
  const updateQuantity = (id, change) => {
    const item = cart.find(item => item.id === id);
    if (!item) return;
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(id);
    } else {
      updateCartUI();
      saveCartData();
    }
  };
  // Render list of cart items
  const updateCartUI = () => {
    const totalCount = cart.reduce((total, item) => total + item.quantity, 0);
    cartBadge.textContent = totalCount;
    if (cart.length === 0) {
      emptyCartMessage.style.display = 'flex';
      cartFooterBlock.style.display = 'none';
      
      // Clear dynamically generated items
      const existingItems = cartItemsContainer.querySelectorAll('.cart-item');
      existingItems.forEach(el => el.remove());
      return;
    }
    emptyCartMessage.style.display = 'none';
    cartFooterBlock.style.display = 'block';
    // Clear dynamic elements and rebuild
    const existingItems = cartItemsContainer.querySelectorAll('.cart-item');
    existingItems.forEach(el => el.remove());
    cart.forEach(item => {
      const cartItemHTML = `
        <div class="cart-item" data-id="${item.id}">
          <img src="${item.image}" alt="${item.title}">
          <div class="cart-item-info">
            <div class="cart-item-title-row">
              <h4>${item.title}</h4>
              <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
            <p class="cart-item-desc">$${item.price.toFixed(2)} each</p>
            <div class="cart-item-actions">
              <div class="quantity-controls">
                <button class="quantity-btn btn-dec" aria-label="Decrease quantity"><i class="fa-solid fa-minus"></i></button>
                <span class="quantity-num">${item.quantity}</span>
                <button class="quantity-btn btn-inc" aria-label="Increase quantity"><i class="fa-solid fa-plus"></i></button>
              </div>
              <button class="cart-item-remove-btn" aria-label="Remove item"><i class="fa-regular fa-trash-can"></i> Remove</button>
            </div>
          </div>
        </div>
      `;
      cartItemsContainer.insertAdjacentHTML('beforeend', cartItemHTML);
    });
    // Rebind listeners inside dynamically added items
    bindCartItemEvents();
    calculateTotals();
  };
  // Bind Events for +/- and trash buttons
  const bindCartItemEvents = () => {
    const items = cartItemsContainer.querySelectorAll('.cart-item');
    items.forEach(itemEl => {
      const id = parseInt(itemEl.getAttribute('data-id'));
      
      itemEl.querySelector('.btn-dec').addEventListener('click', () => updateQuantity(id, -1));
      itemEl.querySelector('.btn-inc').addEventListener('click', () => updateQuantity(id, 1));
      itemEl.querySelector('.cart-item-remove-btn').addEventListener('click', () => removeFromCart(id));
    });
  };
  // Calculations
  const calculateTotals = () => {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const taxRate = 0.0825; // 8.25% NY Sales Tax
    const tax = subtotal * taxRate;
    const total = subtotal + tax;
    cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    cartTax.textContent = `$${tax.toFixed(2)}`;
    cartTotal.textContent = `$${total.toFixed(2)}`;
  };
  // Bind Menu Cards "Add to Cart" Buttons
  const bindMenuCardTriggers = () => {
    const addButtons = document.querySelectorAll('.add-to-cart-btn');
    addButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.getAttribute('data-id'));
        const title = btn.getAttribute('data-title');
        const price = btn.getAttribute('data-price');
        const image = btn.getAttribute('data-image');
        addToCart(id, title, price, image);
        
        // Auto open cart sidebar to show user confirmation feedback
        setTimeout(() => {
          if (!cartSidebar.classList.contains('open')) {
            toggleCartSidebar();
          }
        }, 150);
      });
    });
  };
  bindMenuCardTriggers();
  // Checkout modal controls
  checkoutBtn.addEventListener('click', () => {
    // Generate simple random order reference ID
    const refNum = Math.floor(100000 + Math.random() * 900000);
    orderIdRef.textContent = `BH-${refNum}`;
    // Close Cart Sidebar
    toggleCartSidebar();
    // Reset Cart array State
    cart = [];
    saveCartData();
    updateCartUI();
    // Show modal
    setTimeout(() => {
      checkoutModal.classList.add('open');
    }, 300);
  });
  const closeCheckoutModal = () => {
    checkoutModal.classList.remove('open');
  };
  modalClose.addEventListener('click', closeCheckoutModal);
  checkoutDoneBtn.addEventListener('click', closeCheckoutModal);
  
  // Close modal if clicked outside
  checkoutModal.addEventListener('click', (e) => {
    if (e.target === checkoutModal) {
      closeCheckoutModal();
    }
  });
  // Load existing cart items
  loadCartData();
  /* ==========================================
     8. GALLERY LIGHTBOX MODAL
     ========================================== */
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  let activeIndex = 0;
  // Prepare simple gallery registry
  const galleryImages = Array.from(galleryItems).map(item => ({
    src: item.getAttribute('data-src'),
    caption: item.getAttribute('data-caption')
  }));
  const openLightbox = (index) => {
    activeIndex = index;
    updateLightboxUI();
    lightboxModal.classList.add('open');
  };
  const closeLightbox = () => {
    lightboxModal.classList.remove('open');
  };
  const updateLightboxUI = () => {
    const currentItem = galleryImages[activeIndex];
    lightboxImg.src = currentItem.src;
    lightboxCaption.textContent = currentItem.caption;
  };
  const showNextImage = () => {
    activeIndex = (activeIndex + 1) % galleryImages.length;
    updateLightboxUI();
  };
  const showPrevImage = () => {
    activeIndex = (activeIndex - 1 + galleryImages.length) % galleryImages.length;
    updateLightboxUI();
  };
  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const index = parseInt(item.getAttribute('data-index'));
      openLightbox(index);
    });
  });
  lightboxClose.addEventListener('click', closeLightbox);
  lightboxNext.addEventListener('click', showNextImage);
  lightboxPrev.addEventListener('click', showPrevImage);
  // Keyboard controls
  document.addEventListener('keydown', (e) => {
    if (!lightboxModal.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') showNextImage();
    if (e.key === 'ArrowLeft') showPrevImage();
  });
  // Close lightbox clicking on backdrop
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) {
      closeLightbox();
    }
  });
  /* ==========================================
     9. SCROLL REVEAL (Intersection Observer)
     ========================================== */
  const revealElements = document.querySelectorAll('.scroll-reveal');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Stop observing once animated
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15, // trigger when 15% is visible
    rootMargin: '0px 0px -50px 0px' // offset bottom trigger slightly
  });
  revealElements.forEach(el => revealObserver.observe(el));
  /* ==========================================
     10. STATISTICS SCROLL COUNTER
     ========================================== */
  const statsSection = document.getElementById('stats');
  const statNumbers = document.querySelectorAll('.stat-num');
  let counterTriggered = false;
  const countUp = () => {
    statNumbers.forEach(stat => {
      const targetVal = parseInt(stat.getAttribute('data-val'));
      const duration = 2000; // 2 seconds animation
      const startVal = 0;
      let startTime = null;
      const animateStep = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        
        // Eased progress (quadratic easeOut)
        const easeVal = progress * (2 - progress);
        const currentCount = Math.floor(easeVal * (targetVal - startVal) + startVal);
        
        // Append plus symbol for happy customers and coffee types
        if (targetVal >= 5000) {
          stat.textContent = `${currentCount.toLocaleString()}+`;
        } else if (targetVal >= 50) {
          stat.textContent = `${currentCount}+`;
        } else {
          stat.textContent = `${currentCount}+`;
        }
        if (progress < 1) {
          window.requestAnimationFrame(animateStep);
        }
      };
      window.requestAnimationFrame(animateStep);
    });
  };
  const statsObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !counterTriggered) {
        counterTriggered = true;
        countUp();
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.3
  });
  if (statsSection) {
    statsObserver.observe(statsSection);
  }
  /* ==========================================
     11. CONTACT FORM CUSTOM VALIDATION & SUBMISSION
     ========================================== */
  const contactForm = document.getElementById('contact-form');
  const formSuccessBox = document.getElementById('form-success-box');
  const formSubmitBtn = document.getElementById('form-submit-btn');
  // Utility checking Email format correctness
  const isValidEmail = (email) => {
    const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
  };
  const validateField = (inputEl, errorEl, checkFn) => {
    const isValid = checkFn(inputEl.value);
    const parent = inputEl.parentElement;
    if (!isValid) {
      parent.classList.add('invalid');
    } else {
      parent.classList.remove('invalid');
    }
    return isValid;
  };
  // Individual field checks
  const nameInput = document.getElementById('contact-name');
  const nameError = document.getElementById('name-error');
  const emailInput = document.getElementById('contact-email');
  const emailError = document.getElementById('email-error');
  const subjectInput = document.getElementById('contact-subject');
  const subjectError = document.getElementById('subject-error');
  const messageInput = document.getElementById('contact-message');
  const messageError = document.getElementById('message-error');
  // Input listener resets invalid state
  [nameInput, subjectInput, messageInput].forEach(input => {
    input.addEventListener('input', () => {
      if (input.value.trim() !== '') {
        input.parentElement.classList.remove('invalid');
      }
    });
  });
  emailInput.addEventListener('input', () => {
    if (isValidEmail(emailInput.value.trim())) {
      emailInput.parentElement.classList.remove('invalid');
    }
  });
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    // Trigger validation checks
    const isNameValid = validateField(nameInput, nameError, val => val.trim() !== '');
    const isEmailValid = validateField(emailInput, emailError, val => isValidEmail(val.trim()));
    const isSubjectValid = validateField(subjectInput, subjectError, val => val.trim() !== '');
    const isMessageValid = validateField(messageInput, messageError, val => val.trim() !== '');
    const isFormValid = isNameValid && isEmailValid && isSubjectValid && isMessageValid;
    if (isFormValid) {
      // Show processing loading animation
      formSubmitBtn.disabled = true;
      formSubmitBtn.innerHTML = 'Sending message <i class="fa-solid fa-spinner fa-spin"></i>';
      // Mock AJAX request delay
      setTimeout(() => {
        // Open Success Box Overlay with fade-in transition
        formSuccessBox.classList.add('open');
        
        // Reset inputs
        contactForm.reset();
        
        // Reset button
        formSubmitBtn.disabled = false;
        formSubmitBtn.innerHTML = 'Send Message <i class="fa-solid fa-paper-plane"></i>';
      }, 1500);
    }
  });
});
