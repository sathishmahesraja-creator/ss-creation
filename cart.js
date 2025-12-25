// ============================================
// Mehendi Magician - Cart Management
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    initCart();
});

function initCart() {
    renderCart();
    setupEventListeners();
}

function renderCart() {
    const cart = window.MehendiApp.getCart();
    const emptyCart = document.getElementById('empty-cart');
    const cartContent = document.getElementById('cart-content');
    const cartItems = document.getElementById('cart-items');
    
    if (cart.length === 0) {
        if (emptyCart) emptyCart.classList.add('show');
        if (cartContent) cartContent.classList.remove('show');
        return;
    }
    
    if (emptyCart) emptyCart.classList.remove('show');
    if (cartContent) cartContent.classList.add('show');
    
    // Render cart items
    if (cartItems) {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item" data-item-id="${item.id}">
                <div class="cart-item-image ${item.designImage}"></div>
                <div class="cart-item-details">
                    <h3 class="cart-item-name">${item.designName}</h3>
                    <p class="cart-item-service">${item.serviceName}</p>
                    <p class="cart-item-date">
                        ${window.MehendiApp.formatDate(item.date)} at ${item.time}
                    </p>
                    <div class="cart-item-actions">
                        <div class="quantity-control">
                            <button class="quantity-btn" onclick="decreaseQuantity('${item.id}')">−</button>
                            <span class="quantity-value">${item.quantity}</span>
                            <button class="quantity-btn" onclick="increaseQuantity('${item.id}')">+</button>
                        </div>
                        <button class="remove-item" onclick="removeItem('${item.id}')">Remove</button>
                    </div>
                </div>
                <div class="cart-item-price">
                    ${window.MehendiApp.formatCurrency(item.price * item.quantity)}
                </div>
            </div>
        `).join('');
    }
    
    updateCartSummary();
}

function updateCartSummary() {
    const cart = window.MehendiApp.getCart();
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const serviceCharge = 200;
    const gst = (subtotal + serviceCharge) * 0.18;
    const total = subtotal + serviceCharge + gst;
    
    document.getElementById('cart-subtotal').textContent = window.MehendiApp.formatCurrency(subtotal);
    document.getElementById('cart-gst').textContent = window.MehendiApp.formatCurrency(gst);
    document.getElementById('cart-total').textContent = window.MehendiApp.formatCurrency(total);
}

function increaseQuantity(itemId) {
    const cart = window.MehendiApp.getCart();
    const item = cart.find(i => i.id === itemId);
    
    if (item) {
        item.quantity += 1;
        window.MehendiApp.saveCart(cart);
        renderCart();
    }
}

function decreaseQuantity(itemId) {
    const cart = window.MehendiApp.getCart();
    const item = cart.find(i => i.id === itemId);
    
    if (item && item.quantity > 1) {
        item.quantity -= 1;
        window.MehendiApp.saveCart(cart);
        renderCart();
    }
}

function removeItem(itemId) {
    if (!confirm('Are you sure you want to remove this item from your cart?')) {
        return;
    }
    
    const cart = window.MehendiApp.getCart();
    const filteredCart = cart.filter(item => item.id !== itemId);
    window.MehendiApp.saveCart(filteredCart);
    
    // Add removal animation
    const cartItem = document.querySelector(`[data-item-id="${itemId}"]`);
    if (cartItem) {
        cartItem.classList.add('removing');
        setTimeout(() => {
            renderCart();
        }, 500);
    } else {
        renderCart();
    }
}

function setupEventListeners() {
    // Checkout button
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', showCheckoutModal);
    }
    
    // Checkout form
    const checkoutForm = document.getElementById('checkout-form');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', handleCheckout);
    }
    
    // Modal close buttons
    const modalCloses = document.querySelectorAll('.modal-close');
    modalCloses.forEach(close => {
        close.addEventListener('click', function() {
            this.closest('.modal').classList.remove('show');
        });
    });
    
    // Close success modal
    const closeSuccessModal = document.getElementById('close-success-modal');
    if (closeSuccessModal) {
        closeSuccessModal.addEventListener('click', function() {
            document.getElementById('success-modal').classList.remove('show');
        });
    }
    
    // Close modals on outside click
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('show');
        }
    });
}

function showCheckoutModal() {
    const cart = window.MehendiApp.getCart();
    if (cart.length === 0) {
        alert('Your cart is empty');
        return;
    }
    
    const modal = document.getElementById('checkout-modal');
    if (modal) {
        // Calculate total
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const serviceCharge = 200;
        const gst = (subtotal + serviceCharge) * 0.18;
        const total = subtotal + serviceCharge + gst;
        
        document.getElementById('checkout-total').textContent = window.MehendiApp.formatCurrency(total);
        
        // Pre-fill user data if available
        const currentUser = window.MehendiApp.getCurrentUser();
        if (currentUser) {
            const nameInput = document.getElementById('checkout-name');
            const emailInput = document.getElementById('checkout-email');
            const phoneInput = document.getElementById('checkout-phone');
            
            if (nameInput) nameInput.value = currentUser.name || '';
            if (emailInput) emailInput.value = currentUser.email || '';
            if (phoneInput) phoneInput.value = currentUser.phone || '';
        }
        
        modal.classList.add('show');
    }
}

function handleCheckout(e) {
    e.preventDefault();
    
    const name = document.getElementById('checkout-name').value;
    const email = document.getElementById('checkout-email').value;
    const phone = document.getElementById('checkout-phone').value;
    const address = document.getElementById('checkout-address').value;
    const payment = document.getElementById('checkout-payment').value;
    
    // Validate inputs
    if (!name || !email || !phone || !address || !payment) {
        alert('Please fill in all fields');
        return;
    }
    
    if (!window.MehendiApp.validateEmail(email)) {
        alert('Please enter a valid email address');
        return;
    }
    
    if (!window.MehendiApp.validatePhone(phone)) {
        alert('Please enter a valid 10-digit phone number');
        return;
    }
    
    // Save booking
    const cart = window.MehendiApp.getCart();
    const booking = {
        id: Date.now().toString(),
        items: cart,
        customer: {
            name,
            email,
            phone,
            address
        },
        payment: {
            method: payment,
            status: payment === 'cash' ? 'pending' : 'pending'
        },
        total: calculateTotal(),
        status: 'confirmed',
        createdAt: new Date().toISOString()
    };
    
    // Save booking to localStorage (in production, this would be sent to a server)
    const bookings = JSON.parse(localStorage.getItem('mehendiBookings') || '[]');
    bookings.push(booking);
    localStorage.setItem('mehendiBookings', JSON.stringify(bookings));
    
    // Clear cart
    window.MehendiApp.saveCart([]);
    
    // Close checkout modal
    document.getElementById('checkout-modal').classList.remove('show');
    
    // Show success modal
    const successModal = document.getElementById('success-modal');
    if (successModal) {
        successModal.classList.add('show');
    }
}

function calculateTotal() {
    const cart = window.MehendiApp.getCart();
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const serviceCharge = 200;
    const gst = (subtotal + serviceCharge) * 0.18;
    return subtotal + serviceCharge + gst;
}

// Make functions globally available for onclick handlers
window.increaseQuantity = increaseQuantity;
window.decreaseQuantity = decreaseQuantity;
window.removeItem = removeItem;

