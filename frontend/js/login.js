// Tab switching
const authTabs = document.querySelectorAll('.auth-tab');
const loginContainer = document.getElementById('login-form-container');
const registerContainer = document.getElementById('register-form-container');

authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        authTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        const tabType = tab.dataset.tab;
        if (tabType === 'login') {
            loginContainer.style.display = 'block';
            registerContainer.style.display = 'none';
        } else {
            loginContainer.style.display = 'none';
            registerContainer.style.display = 'block';
        }
    });
});

// Password toggle functionality
document.querySelectorAll('.toggle-password').forEach(button => {
    button.addEventListener('click', function() {
        const wrapper = this.closest('.password-input-wrapper');
        const input = wrapper.querySelector('input');
        
        if (input.type === 'password') {
            input.type = 'text';
            this.classList.add('active');
            this.setAttribute('aria-label', 'Hide password');
        } else {
            input.type = 'password';
            this.classList.remove('active');
            this.setAttribute('aria-label', 'Show password');
        }
    });
});

// Password strength checker
const registerPasswordInput = document.getElementById('register-password');
if (registerPasswordInput) {
    registerPasswordInput.addEventListener('input', function() {
        checkPasswordStrength(this.value);
    });
}

function checkPasswordStrength(password) {
    const strengthFill = document.getElementById('password-strength-fill');
    const strengthText = document.getElementById('password-strength-text');
    
    // Requirements
    const requirements = {
        length: password.length >= 6,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };
    
    // Update requirement indicators
    document.getElementById('req-length').classList.toggle('met', requirements.length);
    document.getElementById('req-uppercase').classList.toggle('met', requirements.uppercase);
    document.getElementById('req-lowercase').classList.toggle('met', requirements.lowercase);
    document.getElementById('req-number').classList.toggle('met', requirements.number);
    document.getElementById('req-special').classList.toggle('met', requirements.special);
    
    // Calculate strength
    const metCount = Object.values(requirements).filter(Boolean).length;
    
    // Remove all strength classes
    strengthFill.className = 'password-strength-fill';
    strengthText.className = 'password-strength-text';
    
    if (password.length === 0) {
        strengthText.textContent = '';
        return;
    }
    
    let strength = '';
    if (metCount <= 1) {
        strength = 'weak';
        strengthText.textContent = 'Weak';
    } else if (metCount === 2) {
        strength = 'fair';
        strengthText.textContent = 'Fair';
    } else if (metCount === 3) {
        strength = 'good';
        strengthText.textContent = 'Good';
    } else if (metCount === 4) {
        strength = 'strong';
        strengthText.textContent = 'Strong';
    } else if (metCount === 5) {
        strength = 'very-strong';
        strengthText.textContent = 'Very Strong';
    }
    
    strengthFill.classList.add(strength);
    strengthText.classList.add(strength);
}

// Login form
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const errorDiv = document.getElementById('login-error');
    
    try {
        const data = await api.post('/auth/login', { email, password });
        
        if (data.error) {
            errorDiv.textContent = data.error;
        } else {
            setAuth(data.token, data.user);
            
            // Check if there's a guest cart to merge
            const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
            let cartMerged = false;
            
            if (guestCart.length > 0) {
                // Add guest cart items to user's cart
                for (const item of guestCart) {
                    try {
                        await api.post('/cart', { 
                            product_id: item.product_id, 
                            quantity: item.quantity 
                        }, data.token);
                        cartMerged = true;
                    } catch (err) {
                        console.error('Error merging cart item:', err);
                    }
                }
                // Clear guest cart
                localStorage.removeItem('guestCart');
            }
            
            // Clear redirect flag
            const redirect = localStorage.getItem('redirectAfterLogin');
            localStorage.removeItem('redirectAfterLogin');
            
            // Determine success message and redirect URL
            let message = 'Login successful!';
            let redirectUrl = 'index.html';
            
            if (data.user.is_admin) {
                // Admin user
                message = 'Welcome back, Admin!';
                redirectUrl = 'admin.html';
            } else if (cartMerged) {
                // Regular user with merged cart
                message = 'Login successful! Your cart has been restored.';
                redirectUrl = redirect ? `${redirect}.html` : 'index.html';
            } else if (redirect) {
                // Regular user with redirect (from checkout)
                message = 'Login successful! Redirecting to checkout...';
                redirectUrl = `${redirect}.html`;
            } else {
                // Regular user, normal login
                message = 'Welcome back!';
                redirectUrl = 'index.html';
            }
            
            Modal.success(message, () => {
                window.location.href = redirectUrl;
            });
        }
    } catch (error) {
        errorDiv.textContent = 'Login failed. Please try again.';
    }
});

// Register form
document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const full_name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const phone = document.getElementById('register-phone').value;
    const address = document.getElementById('register-address').value;
    const errorDiv = document.getElementById('register-error');
    
    // Validate password strength
    const passwordRequirements = {
        length: password.length >= 6,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };
    
    const metCount = Object.values(passwordRequirements).filter(Boolean).length;
    
    // Require at least 3 out of 5 requirements (Good strength or better)
    if (metCount < 3) {
        errorDiv.textContent = 'Password is too weak. Please meet at least 3 requirements for a stronger password.';
        
        // Highlight the password field
        const passwordInput = document.getElementById('register-password');
        passwordInput.style.borderColor = '#dc3545';
        
        setTimeout(() => {
            passwordInput.style.borderColor = '';
        }, 3000);
        
        return;
    }
    
    try {
        const data = await api.post('/auth/register', {
            full_name, email, password, phone, address
        });
        
        if (data.error || data.errors) {
            errorDiv.textContent = data.error || 'Registration failed';
        } else {
            setAuth(data.token, data.user);
            Modal.success('Registration successful! Welcome to ShopHub!', () => {
                window.location.href = 'index.html';
            });
        }
    } catch (error) {
        errorDiv.textContent = 'Registration failed. Please try again.';
    }
});
