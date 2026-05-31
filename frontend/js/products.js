let allProducts = [];
let categories = [];

// Load categories
async function loadCategories() {
    try {
        categories = await api.get('/categories');
        const select = document.getElementById('category-filter');
        
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Load products
async function loadProducts(categoryId = '', search = '') {
    const container = document.getElementById('products-container');
    container.innerHTML = '<div class="loading">Loading products...</div>';
    
    try {
        let url = '/products?';
        if (categoryId) url += `category=${categoryId}&`;
        if (search) url += `search=${search}`;
        
        allProducts = await api.get(url);
        
        if (allProducts.length === 0) {
            container.innerHTML = '<div class="empty-state"><h3>No products found</h3></div>';
            return;
        }
        
        container.innerHTML = allProducts.map(product => createProductCard(product)).join('');
    } catch (error) {
        console.error('Error loading products:', error);
        container.innerHTML = '<div class="empty-state"><h3>Error loading products</h3></div>';
    }
}

function createProductCard(product) {
    const stockClass = product.stock_quantity === 0 ? 'stock-out' : 
                       product.stock_quantity < 10 ? 'stock-low' : 'stock-available';
    const stockText = product.stock_quantity === 0 ? 'Out of Stock' : 
                      product.stock_quantity < 10 ? `Only ${product.stock_quantity} left` : 'In Stock';
    
    return `
        <div class="product-card" onclick="window.location.href='product-detail.html?id=${product.id}'">
            <img src="${product.image_url || 'https://via.placeholder.com/300x250?text=No+Image'}" 
                 alt="${product.name}" class="product-image">
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-price">$${parseFloat(product.price).toFixed(2)}</p>
                <p class="product-description">${product.description || ''}</p>
                <p class="product-stock ${stockClass}">${stockText}</p>
            </div>
        </div>
    `;
}

// Filters
document.getElementById('category-filter').addEventListener('change', (e) => {
    const search = document.getElementById('search-input').value;
    loadProducts(e.target.value, search);
});

let searchTimeout;
document.getElementById('search-input').addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        const category = document.getElementById('category-filter').value;
        loadProducts(category, e.target.value);
    }, 500);
});

// Initialize
loadCategories();
loadProducts();
