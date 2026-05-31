// Get product ID from URL
const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('id');

if (!productId) {
    window.location.href = 'products.html';
}

// Load product details
async function loadProductDetail() {
    const container = document.getElementById('product-detail');
    
    try {
        const product = await api.get(`/products/${productId}`);
        
        // Update breadcrumb
        const breadcrumbName = document.getElementById('breadcrumb-product-name');
        if (breadcrumbName) {
            breadcrumbName.textContent = product.name;
        }
        
        const stockClass = product.stock_quantity === 0 ? 'stock-out' : 
                           product.stock_quantity < 10 ? 'stock-low' : 'stock-available';
        const stockText = product.stock_quantity === 0 ? 'Out of Stock' : 
                          product.stock_quantity < 10 ? `Only ${product.stock_quantity} left!` : 'In Stock';
        
        container.innerHTML = `
            <div>
                <img src="${product.image_url || 'https://via.placeholder.com/500?text=No+Image'}" 
                     alt="${product.name}" class="product-detail-image">
            </div>
            <div class="product-detail-info">
                <h1>${product.name}</h1>
                <p class="product-detail-price">$${parseFloat(product.price).toFixed(2)}</p>
                <p class="product-detail-description">${product.description || 'No description available.'}</p>
                <p class="product-detail-stock ${stockClass}">${stockText}</p>
                ${product.category_name ? `<p><strong>Category:</strong> ${product.category_name}</p>` : ''}
                <div class="add-to-cart-section">
                    <input type="number" id="quantity" value="1" min="1" max="${product.stock_quantity}" 
                           class="quantity-input" ${product.stock_quantity === 0 ? 'disabled' : ''}>
                    <button class="btn btn-primary" id="add-to-cart-btn" 
                            ${product.stock_quantity === 0 ? 'disabled' : ''}>
                        Add to Cart
                    </button>
                </div>
            </div>
        `;
        
        // Add to cart functionality
        const addBtn = document.getElementById('add-to-cart-btn');
        if (addBtn && product.stock_quantity > 0) {
            addBtn.addEventListener('click', () => addToCart(product));
        }
    } catch (error) {
        console.error('Error loading product:', error);
        container.innerHTML = '<div class="empty-state"><h3>Product not found</h3></div>';
    }
}

async function addToCart(product) {
    const token = getToken();
    const quantity = parseInt(document.getElementById('quantity').value);
    
    if (!token) {
        // Guest mode - add to localStorage directly
        let guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
        const existingItem = guestCart.find(item => item.product_id === product.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            guestCart.push({ product_id: product.id, quantity });
        }
        
        localStorage.setItem('guestCart', JSON.stringify(guestCart));
        Modal.success('Product added to cart successfully!');
        
        // Update cart count
        if (typeof window.updateCartCount === 'function') {
            window.updateCartCount();
        }
        return;
    }
    
    // Logged in user - use API
    try {
        const response = await api.post('/cart', { product_id: product.id, quantity }, token);
        
        if (response.error) {
            Modal.error(response.error);
        } else {
            Modal.success('Product added to cart successfully!');
            
            // Update cart count
            if (typeof window.updateCartCount === 'function') {
                window.updateCartCount();
            }
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        Modal.error('Failed to add product to cart. Please try again.');
    }
}

loadProductDetail();
