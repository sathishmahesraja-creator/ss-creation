// ============================================
// Mehendi Magician - Authentication
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    initAuth();
});

function initAuth() {
    // Tab Switcher
    const tabButtons = document.querySelectorAll('.tab-btn');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    tabButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.getAttribute('data-tab');
            
            // Update active tab
            tabButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Show/hide forms
            if (tab === 'login') {
                loginForm.classList.add('active');
                registerForm.classList.remove('active');
            } else {
                loginForm.classList.remove('active');
                registerForm.classList.add('active');
            }
        });
    });
    
    // Toggle Password Visibility
    const toggleLoginPassword = document.getElementById('toggle-login-password');
    const toggleRegisterPassword = document.getElementById('toggle-register-password');
    const loginPassword = document.getElementById('login-password');
    const registerPassword = document.getElementById('register-password');
    
    if (toggleLoginPassword && loginPassword) {
        toggleLoginPassword.addEventListener('click', function() {
            const type = loginPassword.getAttribute('type') === 'password' ? 'text' : 'password';
            loginPassword.setAttribute('type', type);
        });
    }
    
    if (toggleRegisterPassword && registerPassword) {
        toggleRegisterPassword.addEventListener('click', function() {
            const type = registerPassword.getAttribute('type') === 'password' ? 'text' : 'password';
            registerPassword.setAttribute('type', type);
        });
    }
    
    // Login Form Handler
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Register Form Handler
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    // Check if user is already logged in
    checkExistingSession();
}

function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const rememberMe = document.getElementById('remember-me')?.checked || false;
    const errorDiv = document.getElementById('login-error');
    
    // Clear previous errors
    if (errorDiv) {
        errorDiv.textContent = '';
        errorDiv.classList.remove('show');
    }
    
    // Validate inputs
    if (!email || !password) {
        showError('login-error', 'Please fill in all fields');
        return;
    }
    
    if (!window.MehendiApp.validateEmail(email)) {
        showError('login-error', 'Please enter a valid email address');
        return;
    }
    
    // Get users from localStorage
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
        showError('login-error', 'Invalid email or password');
        return;
    }
    
    // Create session
    const session = {
        userId: user.id,
        email: user.email,
        name: user.name,
        loginTime: new Date().toISOString()
    };
    
    localStorage.setItem('mehendiUser', JSON.stringify(user));
    localStorage.setItem('mehendiSession', JSON.stringify(session));
    
    // Show success message
    if (window.MehendiApp && window.MehendiApp.showNotification) {
        window.MehendiApp.showNotification('Login successful! Redirecting...', 'success');
    }
    
    // Redirect to booking page
    setTimeout(() => {
        window.location.href = 'booking.html';
    }, 1000);
}

function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const phone = document.getElementById('register-phone').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    const terms = document.getElementById('terms').checked;
    const errorDiv = document.getElementById('register-error');
    const successDiv = document.getElementById('register-success');
    
    // Clear previous messages
    if (errorDiv) {
        errorDiv.textContent = '';
        errorDiv.classList.remove('show');
    }
    if (successDiv) {
        successDiv.textContent = '';
        successDiv.classList.remove('show');
    }
    
    // Validate inputs
    if (!name || !email || !phone || !password || !confirmPassword) {
        showError('register-error', 'Please fill in all fields');
        return;
    }
    
    if (!window.MehendiApp.validateEmail(email)) {
        showError('register-error', 'Please enter a valid email address');
        return;
    }
    
    if (!window.MehendiApp.validatePhone(phone)) {
        showError('register-error', 'Please enter a valid 10-digit phone number');
        return;
    }
    
    if (password.length < 6) {
        showError('register-error', 'Password must be at least 6 characters long');
        return;
    }
    
    if (password !== confirmPassword) {
        showError('register-error', 'Passwords do not match');
        return;
    }
    
    if (!terms) {
        showError('register-error', 'Please accept the Terms & Conditions');
        return;
    }
    
    // Check if user already exists
    const users = getUsers();
    if (users.find(u => u.email === email)) {
        showError('register-error', 'An account with this email already exists');
        return;
    }
    
    // Create new user
    const newUser = {
        id: Date.now().toString(),
        name: name,
        email: email,
        phone: phone,
        password: password, // In production, this should be hashed
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    saveUsers(users);
    
    // Show success message
    if (successDiv) {
        successDiv.textContent = 'Account created successfully! You can now login.';
        successDiv.classList.add('show');
    }
    
    // Switch to login tab after 2 seconds
    setTimeout(() => {
        const loginTab = document.querySelector('.tab-btn[data-tab="login"]');
        if (loginTab) {
            loginTab.click();
            document.getElementById('login-email').value = email;
        }
    }, 2000);
}

function getUsers() {
    const users = localStorage.getItem('mehendiUsers');
    return users ? JSON.parse(users) : [];
}

function saveUsers(users) {
    localStorage.setItem('mehendiUsers', JSON.stringify(users));
}

function showError(elementId, message) {
    const errorDiv = document.getElementById(elementId);
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.add('show');
    }
}

function checkExistingSession() {
    const session = localStorage.getItem('mehendiSession');
    if (session) {
        const sessionData = JSON.parse(session);
        const sessionTime = new Date(sessionData.loginTime);
        const now = new Date();
        const hoursDiff = (now - sessionTime) / (1000 * 60 * 60);
        
        // Session expires after 24 hours
        if (hoursDiff < 24) {
            // User is already logged in, redirect to booking
            window.location.href = 'booking.html';
        } else {
            // Session expired
            localStorage.removeItem('mehendiSession');
            localStorage.removeItem('mehendiUser');
        }
    }
}

// Social Login Placeholders
document.querySelectorAll('.social-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const platform = this.classList.contains('google-btn') ? 'Google' : 'Facebook';
        alert(`${platform} login will be implemented in the future. Please use email registration for now.`);
    });
});

