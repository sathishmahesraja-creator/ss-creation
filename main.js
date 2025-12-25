// ============================================
// Mehendi Magician - Main JavaScript
// ============================================

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    updateCartCount();
    checkAuthStatus();
    initScrollReveal();
    initMobileMenu();
    initClientsGallery();
});

// Navigation Functions
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    navLinks.forEach(link => {
        const linkPage = link.getAttribute('href');
        if (linkPage === currentPage || (currentPage === '' && linkPage === 'index.html')) {
            link.classList.add('active');
        }
    });
}

// Mobile Menu Toggle
function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
        
        // Close menu when clicking on a link
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
            });
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
            }
        });
    }
}

// Update Cart Count
function updateCartCount() {
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        const cart = getCart();
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'inline-block' : 'none';
    }
}

// Get Cart from LocalStorage
function getCart() {
    const cart = localStorage.getItem('mehendiCart');
    return cart ? JSON.parse(cart) : [];
}

// Save Cart to LocalStorage
function saveCart(cart) {
    localStorage.setItem('mehendiCart', JSON.stringify(cart));
    updateCartCount();
}

// Check Authentication Status
function checkAuthStatus() {
    const loginLink = document.getElementById('login-link');
    const currentUser = getCurrentUser();
    
    if (loginLink) {
        if (currentUser) {
            loginLink.textContent = currentUser.name || 'Profile';
            loginLink.href = '#';
            loginLink.addEventListener('click', function(e) {
                e.preventDefault();
                if (confirm('Do you want to logout?')) {
                    logout();
                }
            });
        } else {
            loginLink.textContent = 'Login';
            loginLink.href = 'login.html';
        }
    }
}

// Get Current User
function getCurrentUser() {
    const user = localStorage.getItem('mehendiUser');
    return user ? JSON.parse(user) : null;
}

// Logout
function logout() {
    localStorage.removeItem('mehendiUser');
    localStorage.removeItem('mehendiSession');
    window.location.href = 'index.html';
}

// Scroll Reveal Animation
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, {
        threshold: 0.1
    });
    
    reveals.forEach(reveal => {
        revealObserver.observe(reveal);
    });
}

// Smooth Scroll for Anchor Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }
    });
});

// Show Notification
function showNotification(message, type = 'success') {
    const notification = document.getElementById('success-notification');
    if (notification) {
        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
}

// Format Currency
function formatCurrency(amount) {
    return `₹${amount.toLocaleString('en-IN')}`;
}

// Format Date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Format Time
function formatTime(timeString) {
    return timeString; // Already in HH:MM format
}

// Validate Email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Validate Phone
function validatePhone(phone) {
    const re = /^[6-9]\d{9}$/;
    return re.test(phone.replace(/\D/g, ''));
}

// Debounce Function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle Function
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Initialize Clients Gallery
function initClientsGallery() {
    const gallery = document.getElementById('clients-gallery');
    if (!gallery) return;
    
    // Client images - map actual file extensions
    // Files 1-4 are .jpeg, files 5-30 are .png
    const clientImages = [];
    for (let i = 1; i <= 30; i++) {
        let extension = 'png';
        if (i <= 4) {
            extension = 'jpeg';
        }
        
        const imagePath = `assets/images/clients/client_${i}.${extension}`;
        
        clientImages.push({ 
            id: i, 
            path: imagePath
        });
    }
    
    // Render gallery
    gallery.innerHTML = clientImages.map((item, index) => {
        return `
            <div class="gallery-item reveal" data-index="${index}">
                <div class="gallery-image-wrapper">
                    <img src="${item.path}" 
                         alt="Client Mehendi Design ${item.id}" 
                         class="gallery-image"
                         loading="lazy"
                         onload="this.style.opacity='1';"
                         onerror="this.onerror=null; this.src=this.src.replace('.png', '.jpeg').replace('.jpeg', '.png'); this.style.opacity='1';">
                    <div class="gallery-overlay">
                        <div class="gallery-icon">👁️</div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    // Add click handlers for lightbox
    document.querySelectorAll('.gallery-item').forEach((item, index) => {
        item.addEventListener('click', function() {
            showImageLightbox(index);
        });
    });
}

// Show Image Lightbox
function showImageLightbox(index) {
    // Create lightbox if it doesn't exist
    let lightbox = document.getElementById('image-lightbox');
    if (!lightbox) {
        lightbox = document.createElement('div');
        lightbox.id = 'image-lightbox';
        lightbox.className = 'lightbox';
        lightbox.innerHTML = `
            <span class="lightbox-close">&times;</span>
            <span class="lightbox-prev">‹</span>
            <span class="lightbox-next">›</span>
            <img class="lightbox-image" src="" alt="Client Mehendi Design">
            <div class="lightbox-counter"></div>
        `;
        document.body.appendChild(lightbox);
        
        // Close handlers
        lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', function(e) {
            if (e.target === lightbox) closeLightbox();
        });
        
        // Navigation handlers
        lightbox.querySelector('.lightbox-prev').addEventListener('click', function(e) {
            e.stopPropagation();
            navigateLightbox(-1);
        });
        lightbox.querySelector('.lightbox-next').addEventListener('click', function(e) {
            e.stopPropagation();
            navigateLightbox(1);
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', function(e) {
            if (lightbox.classList.contains('show')) {
                if (e.key === 'Escape') closeLightbox();
                if (e.key === 'ArrowLeft') navigateLightbox(-1);
                if (e.key === 'ArrowRight') navigateLightbox(1);
            }
        });
    }
    
    currentLightboxIndex = index;
    updateLightboxImage();
    lightbox.classList.add('show');
    document.body.style.overflow = 'hidden';
}

let currentLightboxIndex = 0;

function updateLightboxImage() {
    const lightbox = document.getElementById('image-lightbox');
    if (!lightbox) return;
    
    const img = lightbox.querySelector('.lightbox-image');
    const counter = lightbox.querySelector('.lightbox-counter');
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    if (galleryItems.length === 0) return;
    
    const currentItem = galleryItems[currentLightboxIndex];
    const currentImg = currentItem.querySelector('.gallery-image');
    
    img.src = currentImg.src;
    img.alt = currentImg.alt;
    
    if (counter) {
        counter.textContent = `${currentLightboxIndex + 1} / ${galleryItems.length}`;
    }
}

function navigateLightbox(direction) {
    const galleryItems = document.querySelectorAll('.gallery-item');
    if (galleryItems.length === 0) return;
    
    currentLightboxIndex += direction;
    
    if (currentLightboxIndex < 0) {
        currentLightboxIndex = galleryItems.length - 1;
    } else if (currentLightboxIndex >= galleryItems.length) {
        currentLightboxIndex = 0;
    }
    
    updateLightboxImage();
}

function closeLightbox() {
    const lightbox = document.getElementById('image-lightbox');
    if (lightbox) {
        lightbox.classList.remove('show');
        document.body.style.overflow = '';
    }
}

// Export functions for use in other scripts
window.MehendiApp = {
    getCart,
    saveCart,
    updateCartCount,
    getCurrentUser,
    showNotification,
    formatCurrency,
    formatDate,
    formatTime,
    validateEmail,
    validatePhone
};

