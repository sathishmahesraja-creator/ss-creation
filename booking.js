// ============================================
// Mehendi Magician - Booking System
// ============================================

// Service Data
const services = [
    {
        id: 'bridal',
        name: 'Bridal Mehendi',
        description: 'Elaborate designs for your special day, covering hands and feet with intricate patterns that symbolize love and prosperity.',
        basePrice: 5000,
        duration: '4-6 hours',
        icon: '👰',
        designs: [
            { id: 'b1', name: 'Floral Elegance', price: 5000, image: 'design-1', description: 'Traditional bridal design with intricate floral patterns' },
            { id: 'b2', name: 'Peacock Glory', price: 5500, image: 'design-2', description: 'Majestic peacock motifs with detailed feather patterns' },
            { id: 'b3', name: 'Lotus Bloom', price: 5200, image: 'design-6', description: 'Elegant lotus flowers with mandala patterns' },
            { id: 'b4', name: 'Royal Heritage', price: 6000, image: 'design-4', description: 'Regal traditional patterns with geometric elements' }
        ]
    },
    {
        id: 'party',
        name: 'Party Mehendi',
        description: 'Beautiful designs perfect for festivals, parties, and celebrations. Quick and elegant patterns for any occasion.',
        basePrice: 800,
        duration: '30-45 minutes',
        icon: '🎉',
        designs: [
            { id: 'p1', name: 'Simple Elegance', price: 800, image: 'design-3', description: 'Minimalist design perfect for parties' },
            { id: 'p2', name: 'Festive Touch', price: 1000, image: 'design-2', description: 'Celebratory patterns for special occasions' },
            { id: 'p3', name: 'Quick & Chic', price: 600, image: 'design-5', description: 'Fast application with modern patterns' }
        ]
    },
    {
        id: 'festival',
        name: 'Festival Special',
        description: 'Traditional designs for Diwali, Karva Chauth, Eid, and other festive occasions. Celebrate with style!',
        basePrice: 1200,
        duration: '1-2 hours',
        icon: '🌙',
        designs: [
            { id: 'f1', name: 'Diwali Delight', price: 1200, image: 'design-1', description: 'Traditional patterns for Diwali celebrations' },
            { id: 'f2', name: 'Karva Chauth Special', price: 1500, image: 'design-4', description: 'Beautiful designs for Karva Chauth' },
            { id: 'f3', name: 'Eid Mubarak', price: 1300, image: 'design-6', description: 'Elegant patterns for Eid celebrations' }
        ]
    },
    {
        id: 'simple',
        name: 'Simple & Elegant',
        description: 'Minimalist designs for everyday elegance. Perfect for those who love subtle beauty and sophistication.',
        basePrice: 500,
        duration: '20-30 minutes',
        icon: '✨',
        designs: [
            { id: 's1', name: 'Minimalist Magic', price: 500, image: 'design-5', description: 'Simple yet elegant patterns' },
            { id: 's2', name: 'Geometric Grace', price: 600, image: 'design-3', description: 'Modern geometric patterns' },
            { id: 's3', name: 'Delicate Touch', price: 550, image: 'design-1', description: 'Subtle and refined designs' }
        ]
    }
];

// Time Slots
const timeSlots = [
    '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'
];

let selectedService = null;
let selectedDesign = null;
let selectedDate = null;
let selectedTime = null;

document.addEventListener('DOMContentLoaded', function() {
    initBooking();
});

function initBooking() {
    // Check authentication
    const currentUser = window.MehendiApp ? window.MehendiApp.getCurrentUser() : null;
    if (!currentUser) {
        alert('Please login to book a session');
        window.location.href = 'login.html';
        return;
    }
    
    renderServices();
    setupEventListeners();
    setupDatePicker();
}

function renderServices() {
    const servicesGrid = document.getElementById('services-grid');
    if (!servicesGrid) return;
    
    servicesGrid.innerHTML = services.map(service => `
        <div class="service-selection-card" data-service-id="${service.id}">
            <div class="service-icon" style="font-size: 3rem; margin-bottom: 1rem;">${service.icon}</div>
            <h3 class="service-title">${service.name}</h3>
            <p class="service-description">${service.description}</p>
            <div class="service-price">Starting at ${window.MehendiApp.formatCurrency(service.basePrice)}</div>
            <div class="service-duration">Duration: ${service.duration}</div>
        </div>
    `).join('');
    
    // Add click listeners
    document.querySelectorAll('.service-selection-card').forEach(card => {
        card.addEventListener('click', function() {
            const serviceId = this.getAttribute('data-service-id');
            selectService(serviceId);
        });
    });
}

function selectService(serviceId) {
    selectedService = services.find(s => s.id === serviceId);
    if (!selectedService) return;
    
    // Update UI
    document.querySelectorAll('.service-selection-card').forEach(card => {
        card.classList.remove('selected');
        if (card.getAttribute('data-service-id') === serviceId) {
            card.classList.add('selected');
        }
    });
    
    // Show selected service info
    document.getElementById('selected-service-name').textContent = selectedService.name;
    document.getElementById('selected-service-price').textContent = 
        `Starting at ${window.MehendiApp.formatCurrency(selectedService.basePrice)}`;
    
    // Render designs
    renderDesigns(selectedService.designs);
    
    // Move to design step
    showStep('step-designs');
}

function renderDesigns(designs) {
    const designsGallery = document.getElementById('designs-gallery');
    if (!designsGallery) return;
    
    designsGallery.innerHTML = designs.map(design => `
        <div class="design-gallery-item" data-design-id="${design.id}">
            <div class="design-gallery-image ${design.image}"></div>
            <div class="design-gallery-info">
                <h4 class="design-gallery-name">${design.name}</h4>
                <div class="design-gallery-price">${window.MehendiApp.formatCurrency(design.price)}</div>
            </div>
        </div>
    `).join('');
    
    // Add click listeners
    document.querySelectorAll('.design-gallery-item').forEach(item => {
        item.addEventListener('click', function() {
            const designId = this.getAttribute('data-design-id');
            const design = designs.find(d => d.id === designId);
            if (design) {
                showDesignModal(design);
            }
        });
    });
}

function showDesignModal(design) {
    const modal = document.getElementById('design-modal');
    const modalImage = document.getElementById('modal-design-image');
    const modalName = document.getElementById('modal-design-name');
    const modalPrice = document.getElementById('modal-design-price');
    const modalDescription = document.getElementById('modal-design-description');
    
    if (modal && modalImage && modalName && modalPrice) {
        modalImage.className = `modal-design-image ${design.image}`;
        modalName.textContent = design.name;
        modalPrice.textContent = window.MehendiApp.formatCurrency(design.price);
        
        // Show description if available
        if (modalDescription && design.description) {
            modalDescription.textContent = design.description;
        }
        
        modal.classList.add('show');
        
        // Set up select button
        const selectBtn = document.getElementById('select-design-btn');
        if (selectBtn) {
            selectBtn.onclick = () => selectDesign(design);
        }
    }
}

function selectDesign(design) {
    selectedDesign = design;
    
    // Close modal
    const modal = document.getElementById('design-modal');
    if (modal) {
        modal.classList.remove('show');
    }
    
    // Update UI
    document.getElementById('selected-design-name').textContent = design.name;
    const preview = document.getElementById('selected-design-preview');
    if (preview) {
        preview.className = `design-preview-small ${design.image}`;
    }
    
    // Move to time selection step
    showStep('step-time');
    updatePriceSummary();
}

function setupDatePicker() {
    const dateInput = document.getElementById('booking-date');
    if (dateInput) {
        // Set minimum date to today
        const today = new Date();
        today.setDate(today.getDate() + 1); // Allow booking from tomorrow
        dateInput.min = today.toISOString().split('T')[0];
        
        // Set maximum date to 3 months from now
        const maxDate = new Date();
        maxDate.setMonth(maxDate.getMonth() + 3);
        dateInput.max = maxDate.toISOString().split('T')[0];
        
        dateInput.addEventListener('change', function() {
            selectedDate = this.value;
            renderTimeSlots();
            updatePriceSummary();
        });
    }
}

function renderTimeSlots() {
    const timeSlotsGrid = document.getElementById('time-slots-grid');
    if (!timeSlotsGrid) return;
    
    // Filter out past times for today
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const currentHour = now.getHours();
    
    const availableSlots = timeSlots.filter(slot => {
        if (selectedDate === today) {
            const slotHour = parseInt(slot.split(':')[0]);
            return slotHour > currentHour;
        }
        return true;
    });
    
    timeSlotsGrid.innerHTML = availableSlots.map(slot => `
        <div class="time-slot" data-time="${slot}">${slot}</div>
    `).join('');
    
    // Add click listeners
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.addEventListener('click', function() {
            if (this.classList.contains('disabled')) return;
            
            // Remove previous selection
            document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
            
            // Select this slot
            this.classList.add('selected');
            selectedTime = this.getAttribute('data-time');
            updatePriceSummary();
        });
    });
}

function updatePriceSummary() {
    const servicePrice = selectedService ? selectedService.basePrice : 0;
    const designPrice = selectedDesign ? selectedDesign.price : 0;
    const total = servicePrice + designPrice;
    
    document.getElementById('summary-service-price').textContent = 
        window.MehendiApp.formatCurrency(servicePrice);
    document.getElementById('summary-design-price').textContent = 
        window.MehendiApp.formatCurrency(designPrice);
    document.getElementById('summary-total-price').textContent = 
        window.MehendiApp.formatCurrency(total);
}

function showStep(stepId) {
    document.querySelectorAll('.booking-step').forEach(step => {
        step.classList.remove('active');
    });
    
    const step = document.getElementById(stepId);
    if (step) {
        step.classList.add('active');
        step.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function setupEventListeners() {
    // Back to services
    const backToServices = document.getElementById('back-to-services');
    if (backToServices) {
        backToServices.addEventListener('click', () => showStep('step-services'));
    }
    
    // Back to designs
    const backToDesigns = document.getElementById('back-to-designs');
    if (backToDesigns) {
        backToDesigns.addEventListener('click', () => showStep('step-designs'));
    }
    
    // Add to cart
    const addToCartBtn = document.getElementById('add-to-cart-btn');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', addToCart);
    }
    
    // Modal close
    const modalClose = document.querySelector('.modal-close');
    if (modalClose) {
        modalClose.addEventListener('click', () => {
            document.getElementById('design-modal').classList.remove('show');
        });
    }
    
    // Close modal on outside click
    window.addEventListener('click', function(e) {
        const modal = document.getElementById('design-modal');
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });
}

function addToCart() {
    // Validate selections
    if (!selectedService || !selectedDesign || !selectedDate || !selectedTime) {
        alert('Please complete all selections (service, design, date, and time)');
        return;
    }
    
    // Create cart item
    const cartItem = {
        id: Date.now().toString(),
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        designId: selectedDesign.id,
        designName: selectedDesign.name,
        designImage: selectedDesign.image,
        price: selectedDesign.price,
        date: selectedDate,
        time: selectedTime,
        quantity: 1,
        addedAt: new Date().toISOString()
    };
    
    // Get current cart
    const cart = window.MehendiApp.getCart();
    
    // Add to cart
    cart.push(cartItem);
    window.MehendiApp.saveCart(cart);
    
    // Show success notification
    if (window.MehendiApp.showNotification) {
        window.MehendiApp.showNotification('Item added to cart successfully!', 'success');
    }
    
    // Show notification element if exists
    const notification = document.getElementById('success-notification');
    if (notification) {
        notification.classList.add('show');
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
    
    // Reset selections
    selectedService = null;
    selectedDesign = null;
    selectedDate = null;
    selectedTime = null;
    
    // Reset form
    document.getElementById('booking-date').value = '';
    document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
    
    // Go back to services
    showStep('step-services');
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

