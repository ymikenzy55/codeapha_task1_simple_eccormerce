let cartItems = [];

// Check authentication - Allow guest mode
const token = getToken();

// Load cart
async function loadCart() {
    const container = document.getElementById('cart-items');
    
    if (!token) {
        // Guest mode - use localStorage
        cartItems = JSON.parse(localStorage.getItem('guestCart') || '[]');
        
        if (cartItems.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>Your cart is empty</h3>
                    <a href="products.html" class="btn btn-primary">Continue Shopping</a>
                </div>
            `;
            updateSummary();
            return;
        }
        
        // Fetch product details for guest cart
        try {
            const productPromises = cartItems.map(item => api.get(`/products/${item.product_id}`));
            const products = await Promise.all(productPromises);
            
            cartItems = cartItems.map((item, index) => ({
                ...item,
                ...products[index],
                id: item.product_id
            }));
            
            displayCart();
        } catch (error) {
            console.error('Error loading guest cart:', error);
            container.innerHTML = '<div class="empty-state"><h3>Error loading cart</h3></div>';
        }
    } else {
        // Logged in user
        try {
            const response = await api.get('/cart', token);
            
            // Handle both array and object responses
            cartItems = Array.isArray(response) ? response : (response.items || response.cart || []);
            
            if (!Array.isArray(cartItems)) {
                console.error('Invalid cart response:', response);
                cartItems = [];
            }
            
            if (cartItems.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <h3>Your cart is empty</h3>
                        <a href="products.html" class="btn btn-primary">Continue Shopping</a>
                    </div>
                `;
                updateSummary();
                return;
            }
            
            displayCart();
        } catch (error) {
            console.error('Error loading cart:', error);
            container.innerHTML = '<div class="empty-state"><h3>Error loading cart</h3></div>';
        }
    }
}

function displayCart() {
    const container = document.getElementById('cart-items');
    container.innerHTML = cartItems.map(item => createCartItem(item)).join('');
    updateSummary();
    
    // Add event listeners
    document.querySelectorAll('.quantity-btn').forEach(btn => {
        btn.addEventListener('click', handleQuantityChange);
    });
    
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', handleRemove);
    });
}

function createCartItem(item) {
    return `
        <div class="cart-item" data-id="${item.id}">
            <img src="${item.image_url || 'https://via.placeholder.com/120?text=No+Image'}" 
                 alt="${item.name}" class="cart-item-image">
            <div class="cart-item-info">
                <h3 class="cart-item-name">${item.name}</h3>
                <p class="cart-item-price">$${parseFloat(item.price).toFixed(2)}</p>
                <div class="cart-item-controls">
                    <div class="quantity-control">
                        <button class="quantity-btn" data-id="${item.id}" data-action="decrease">-</button>
                        <input type="number" value="${item.quantity}" class="quantity-input" readonly>
                        <button class="quantity-btn" data-id="${item.id}" data-action="increase">+</button>
                    </div>
                    <button class="remove-btn" data-id="${item.id}">Remove</button>
                </div>
            </div>
        </div>
    `;
}

async function handleQuantityChange(e) {
    const itemId = e.target.dataset.id;
    const action = e.target.dataset.action;
    const item = cartItems.find(i => i.id == itemId || i.product_id == itemId);
    
    if (!item) return;
    
    let newQuantity = item.quantity;
    if (action === 'increase' && item.quantity < item.stock_quantity) {
        newQuantity++;
    } else if (action === 'decrease' && item.quantity > 1) {
        newQuantity--;
    } else {
        return;
    }
    
    if (!token) {
        // Guest mode
        const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
        const cartItem = guestCart.find(i => i.product_id == itemId);
        if (cartItem) {
            cartItem.quantity = newQuantity;
            localStorage.setItem('guestCart', JSON.stringify(guestCart));
            loadCart();
            
            // Update cart count
            if (typeof window.updateCartCount === 'function') {
                window.updateCartCount();
            }
        }
    } else {
        // Logged in user
        try {
            await api.put(`/cart/${itemId}`, { quantity: newQuantity }, token);
            loadCart();
            
            // Update cart count
            if (typeof window.updateCartCount === 'function') {
                window.updateCartCount();
            }
        } catch (error) {
            console.error('Error updating quantity:', error);
            Modal.error('Failed to update quantity. Please try again.');
        }
    }
}

async function handleRemove(e) {
    const itemId = e.target.dataset.id;
    
    Modal.confirm('Remove this item from cart?', async () => {
        if (!token) {
            // Guest mode
            let guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
            guestCart = guestCart.filter(i => i.product_id != itemId);
            localStorage.setItem('guestCart', JSON.stringify(guestCart));
            loadCart();
            
            // Update cart count
            if (typeof window.updateCartCount === 'function') {
                window.updateCartCount();
            }
        } else {
            // Logged in user
            try {
                await api.delete(`/cart/${itemId}`, token);
                loadCart();
                
                // Update cart count
                if (typeof window.updateCartCount === 'function') {
                    window.updateCartCount();
                }
            } catch (error) {
                console.error('Error removing item:', error);
                Modal.error('Failed to remove item. Please try again.');
            }
        }
    });
}

function updateSummary() {
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('total').textContent = `$${subtotal.toFixed(2)}`;
}

// Checkout modal
const modal = document.getElementById('checkout-modal');
const checkoutBtn = document.getElementById('checkout-btn');
const closeBtn = document.querySelector('.close');

checkoutBtn.addEventListener('click', () => {
    if (cartItems.length === 0) {
        Modal.warning('Your cart is empty');
        return;
    }
    
    if (!token) {
        // Guest user - ask if they want to login first
        Modal.confirm(
            'Would you like to login to your account? You can also checkout as a guest.',
            () => {
                // User wants to login
                // Save current cart and redirect to login
                localStorage.setItem('guestCart', JSON.stringify(cartItems.map(item => ({
                    product_id: item.id || item.product_id,
                    quantity: item.quantity
                }))));
                localStorage.setItem('redirectAfterLogin', 'cart');
                window.location.href = 'login.html';
            },
            () => {
                // Continue as guest - show checkout form
                modal.style.display = 'block';
            },
            'Login',
            'Continue as Guest'
        );
        return;
    }
    
    // Logged in user - show checkout modal
    modal.style.display = 'block';
    
    // Pre-fill form with user data
    const user = getUser();
    if (user) {
        document.getElementById('customer-name').value = user.full_name || '';
        document.getElementById('customer-email').value = user.email || '';
        document.getElementById('customer-phone').value = user.phone || '';
        if (user.address) {
            document.getElementById('shipping-address').value = user.address;
        }
    }
});

closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// Checkout form
document.getElementById('checkout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const customer_name = document.getElementById('customer-name').value;
    const customer_email = document.getElementById('customer-email').value;
    const customer_phone = document.getElementById('customer-phone').value;
    const shipping_address = document.getElementById('shipping-address').value;
    
    if (!token) {
        // Guest checkout
        const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
        
        if (guestCart.length === 0) {
            Modal.error('Your cart is empty');
            return;
        }
        
        try {
            const orderData = {
                customer_name,
                customer_email,
                customer_phone,
                shipping_address,
                items: guestCart
            };
            
            const order = await api.post('/orders/guest', orderData);
            
            if (order.error) {
                Modal.error(order.error);
            } else {
                // Clear guest cart
                localStorage.removeItem('guestCart');
                modal.style.display = 'none';
                
                Modal.success('Order placed successfully! We will contact you at ' + customer_email, () => {
                    window.location.href = 'index.html';
                });
                
                // Update cart count
                if (typeof window.updateCartCount === 'function') {
                    window.updateCartCount();
                }
            }
        } catch (error) {
            console.error('Error placing guest order:', error);
            Modal.error('Failed to place order. Please try again.');
        }
    } else {
        // Logged in user checkout
        try {
            const order = await api.post('/orders', { shipping_address }, token);
            
            if (order.error) {
                Modal.error(order.error);
            } else {
                modal.style.display = 'none';
                Modal.success('Order placed successfully!', () => {
                    window.location.href = 'orders.html';
                });
                
                // Update cart count
                if (typeof window.updateCartCount === 'function') {
                    window.updateCartCount();
                }
            }
        } catch (error) {
            console.error('Error placing order:', error);
            Modal.error('Failed to place order. Please try again.');
        }
    }
});

loadCart();
