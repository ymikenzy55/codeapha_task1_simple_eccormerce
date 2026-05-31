// Update navigation based on auth status
function updateNav() {
    const token = getToken();
    const user = getUser();
    
    const loginLink = document.getElementById('login-link');
    const logoutBtn = document.getElementById('logout-btn');
    const ordersLink = document.getElementById('orders-link');
    const adminLink = document.getElementById('admin-link');
    
    if (token && user) {
        if (loginLink) loginLink.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'block';
        if (ordersLink) ordersLink.style.display = 'block';
        if (adminLink && user.is_admin) adminLink.style.display = 'block';
    } else {
        if (loginLink) loginLink.style.display = 'block';
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (ordersLink) ordersLink.style.display = 'none';
        if (adminLink) adminLink.style.display = 'none';
    }
}

// Logout functionality
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        clearAuth();
        window.location.href = 'index.html';
    });
}

// Mobile menu toggle
const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
const navLinks = document.getElementById('nav-links');

if (mobileMenuToggle && navLinks) {
    mobileMenuToggle.addEventListener('click', () => {
        mobileMenuToggle.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    // Close menu when clicking a link
    const links = navLinks.querySelectorAll('.nav-link, .btn-logout');
    links.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuToggle.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!mobileMenuToggle.contains(e.target) && !navLinks.contains(e.target)) {
            mobileMenuToggle.classList.remove('active');
            navLinks.classList.remove('active');
        }
    });
}

// Update cart count - Make it globally accessible
window.updateCartCount = async function() {
    const token = getToken();
    const cartCount = document.getElementById('cart-count');
    
    if (!cartCount) return;
    
    try {
        let totalItems = 0;
        
        if (token) {
            // Logged in user - get from API
            try {
                const response = await api.get('/cart', token);
                const cartItems = Array.isArray(response) ? response : (response.items || response.cart || []);
                
                if (Array.isArray(cartItems)) {
                    totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
                }
            } catch (error) {
                // If token is invalid, clear auth and use guest cart
                console.log('Token invalid, switching to guest mode');
                clearAuth();
                const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
                totalItems = guestCart.reduce((sum, item) => sum + item.quantity, 0);
            }
        } else {
            // Guest user - get from localStorage
            const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
            totalItems = guestCart.reduce((sum, item) => sum + item.quantity, 0);
        }
        
        cartCount.textContent = totalItems;
        
        // Show or hide badge based on count
        if (totalItems > 0) {
            cartCount.classList.add('show');
        } else {
            cartCount.classList.remove('show');
        }
    } catch (error) {
        console.error('Error updating cart count:', error);
        // Fallback to guest cart
        const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
        const totalItems = guestCart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        if (totalItems > 0) {
            cartCount.classList.add('show');
        } else {
            cartCount.classList.remove('show');
        }
    }
}

// Initialize
updateNav();
updateCartCount();

// Update cart count periodically (every 30 seconds)
setInterval(updateCartCount, 30000);
