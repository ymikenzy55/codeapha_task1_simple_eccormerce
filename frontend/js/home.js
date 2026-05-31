// Hero Slider
let currentSlideIndex = 0;
let slideInterval;

function showSlide(index) {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.dot');
    
    if (!slides.length) return;
    
    if (index >= slides.length) currentSlideIndex = 0;
    if (index < 0) currentSlideIndex = slides.length - 1;
    
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    slides[currentSlideIndex].classList.add('active');
    dots[currentSlideIndex].classList.add('active');
}

function changeSlide(direction) {
    currentSlideIndex += direction;
    showSlide(currentSlideIndex);
    resetSlideInterval();
}

function currentSlide(index) {
    currentSlideIndex = index;
    showSlide(currentSlideIndex);
    resetSlideInterval();
}

function autoSlide() {
    currentSlideIndex++;
    showSlide(currentSlideIndex);
}

function resetSlideInterval() {
    clearInterval(slideInterval);
    slideInterval = setInterval(autoSlide, 5000);
}

// Start auto-slide
if (document.querySelector('.hero-slider')) {
    slideInterval = setInterval(autoSlide, 5000);
}

// Load featured products
async function loadFeaturedProducts() {
    const container = document.getElementById('featured-products');
    
    try {
        const response = await api.get('/products');
        
        // Handle both array and object responses
        const products = Array.isArray(response) ? response : (response.products || []);
        
        if (!products || products.length === 0) {
            container.innerHTML = '<div class="empty-state"><h3>No products available</h3></div>';
            return;
        }
        
        // Show first 6 products
        const featured = products.slice(0, 6);
        container.innerHTML = featured.map(product => createProductCard(product)).join('');
    } catch (error) {
        console.error('Error loading products:', error);
        container.innerHTML = '<div class="empty-state"><h3>Error loading products. Please refresh the page.</h3></div>';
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

loadFeaturedProducts();
