// Check admin authentication
const token = getToken();
const user = getUser();

if (!token || !user || !user.is_admin) {
    Modal.error('Admin access required', () => {
        window.location.href = 'index.html';
    });
}

// Display admin name
document.getElementById('admin-user-name').textContent = user.full_name || 'Admin';

// Sidebar navigation
const sidebarLinks = document.querySelectorAll('.sidebar-link[data-section]');
const sidebarToggle = document.getElementById('sidebar-toggle');
const sidebar = document.getElementById('admin-sidebar');

sidebarLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = link.dataset.section;
        
        // Update active link
        sidebarLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        
        // Hide all sections
        document.querySelectorAll('.admin-content-section').forEach(s => {
            s.style.display = 'none';
        });
        
        // Show selected section
        document.getElementById(`${section}-section`).style.display = 'block';
        
        // Update page title
        const titles = {
            dashboard: 'Dashboard',
            products: 'Products Management',
            orders: 'Orders Management',
            users: 'Users Management',
            categories: 'Categories Management',
            settings: 'Admin Settings'
        };
        document.getElementById('page-title').textContent = titles[section] || section;
        
        // Load data for the selected section
        if (section === 'dashboard') loadStats();
        else if (section === 'products') loadProducts();
        else if (section === 'orders') loadOrders();
        else if (section === 'users') loadUsers();
        else if (section === 'categories') loadCategories();
        else if (section === 'settings') loadAdminSettings();
        
        // Close sidebar on mobile
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('active');
        }
    });
});

// Mobile sidebar toggle
if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });
}

// Admin logout with confirmation
document.getElementById('admin-logout-btn').addEventListener('click', () => {
    Modal.confirm(
        'Are you sure you want to logout?',
        () => {
            clearAuth();
            window.location.href = 'index.html';
        },
        null,
        'Logout',
        'Cancel'
    );
});

// Load dashboard stats
async function loadStats() {
    try {
        const stats = await api.get('/admin/stats', token);
        document.getElementById('stat-users').textContent = stats.users || 0;
        document.getElementById('stat-products').textContent = stats.products || 0;
        document.getElementById('stat-orders').textContent = stats.orders || 0;
        document.getElementById('stat-revenue').textContent = `$${(stats.revenue || 0).toFixed(2)}`;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load products
async function loadProducts() {
    const container = document.getElementById('products-list');
    container.innerHTML = '<div class="loading">Loading products...</div>';
    
    try {
        const products = await api.get('/products');
        
        if (products.length === 0) {
            container.innerHTML = '<p style="padding: 2rem; text-align: center;">No products found</p>';
            return;
        }
        
        container.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Category</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${products.map(p => `
                        <tr>
                            <td>#${p.id}</td>
                            <td>${p.name}</td>
                            <td>$${parseFloat(p.price).toFixed(2)}</td>
                            <td>${p.stock_quantity}</td>
                            <td>${p.category_name || 'N/A'}</td>
                            <td>
                                <button class="action-btn btn-edit" onclick="editProduct(${p.id})">Edit</button>
                                <button class="action-btn btn-delete" onclick="deleteProduct(${p.id})">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading products:', error);
        container.innerHTML = '<p style="padding: 2rem; text-align: center; color: #dc3545;">Error loading products</p>';
    }
}

// Load orders
async function loadOrders() {
    const container = document.getElementById('orders-list');
    container.innerHTML = '<div class="loading">Loading orders...</div>';
    
    try {
        const orders = await api.get('/orders/all', token);
        
        if (orders.length === 0) {
            container.innerHTML = '<p style="padding: 2rem; text-align: center;">No orders found</p>';
            return;
        }
        
        container.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Email</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${orders.map(o => `
                        <tr>
                            <td>#${o.id}</td>
                            <td>
                                ${o.customer_name || 'N/A'}
                                ${o.is_guest ? '<span class="guest-badge">GUEST</span>' : ''}
                            </td>
                            <td>${o.customer_email || 'N/A'}</td>
                            <td>$${parseFloat(o.total_amount).toFixed(2)}</td>
                            <td><span class="order-status-badge ${o.status}">${o.status}</span></td>
                            <td>${new Date(o.created_at).toLocaleDateString()}</td>
                            <td>
                                <button class="action-btn btn-view" onclick="viewOrderDetails(${o.id})">View</button>
                                <select class="action-btn" onchange="updateOrderStatus(${o.id}, this.value)" style="padding: 6px;">
                                    <option value="">Change Status</option>
                                    <option value="pending">Pending</option>
                                    <option value="processing">Processing</option>
                                    <option value="shipped">Shipped</option>
                                    <option value="delivered">Delivered</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                                <button class="action-btn btn-delete" onclick="deleteOrder(${o.id})">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading orders:', error);
        container.innerHTML = '<p style="padding: 2rem; text-align: center; color: #dc3545;">Error loading orders</p>';
    }
}

// View order details
async function viewOrderDetails(orderId) {
    const modal = document.getElementById('order-details-modal');
    const content = document.getElementById('order-details-content');
    
    modal.style.display = 'block';
    content.innerHTML = '<div class="loading">Loading order details...</div>';
    
    try {
        const orders = await api.get('/orders/all', token);
        const order = orders.find(o => o.id === orderId);
        
        if (!order) {
            content.innerHTML = '<p>Order not found</p>';
            return;
        }
        
        const items = Array.isArray(order.items) ? order.items : [];
        
        content.innerHTML = `
            <div class="order-details-grid">
                <div class="order-info-section">
                    <h3>Order Information</h3>
                    <div class="order-info-row">
                        <span class="order-info-label">Order ID:</span>
                        <span>#${order.id}</span>
                    </div>
                    <div class="order-info-row">
                        <span class="order-info-label">Status:</span>
                        <span class="order-status-badge ${order.status}">${order.status}</span>
                    </div>
                    <div class="order-info-row">
                        <span class="order-info-label">Order Date:</span>
                        <span>${new Date(order.created_at).toLocaleString()}</span>
                    </div>
                    <div class="order-info-row">
                        <span class="order-info-label">Type:</span>
                        <span>${order.is_guest ? '<span class="guest-badge">GUEST ORDER</span>' : 'Registered User'}</span>
                    </div>
                </div>
                
                <div class="order-info-section">
                    <h3>Customer Information</h3>
                    <div class="order-info-row">
                        <span class="order-info-label">Name:</span>
                        <span>${order.customer_name || 'N/A'}</span>
                    </div>
                    <div class="order-info-row">
                        <span class="order-info-label">Email:</span>
                        <span>${order.customer_email || 'N/A'}</span>
                    </div>
                    <div class="order-info-row">
                        <span class="order-info-label">Phone:</span>
                        <span>${order.customer_phone || 'N/A'}</span>
                    </div>
                    <div class="order-info-row">
                        <span class="order-info-label">Shipping Address:</span>
                        <span>${order.shipping_address || 'N/A'}</span>
                    </div>
                </div>
                
                <div class="order-info-section">
                    <h3>Order Items</h3>
                    <table class="order-items-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Price</th>
                                <th>Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${items.map(item => `
                                <tr>
                                    <td>${item.product_name || 'Unknown Product'}</td>
                                    <td>${item.quantity}</td>
                                    <td>$${parseFloat(item.price).toFixed(2)}</td>
                                    <td>$${(parseFloat(item.price) * item.quantity).toFixed(2)}</td>
                                </tr>
                            `).join('')}
                            <tr class="order-total-row">
                                <td colspan="3" style="text-align: right;">Total:</td>
                                <td>$${parseFloat(order.total_amount).toFixed(2)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error loading order details:', error);
        content.innerHTML = '<p style="color: #dc3545;">Error loading order details</p>';
    }
}

// Load users
async function loadUsers() {
    const container = document.getElementById('users-list');
    container.innerHTML = '<div class="loading">Loading users...</div>';
    
    try {
        const users = await api.get('/admin/users', token);
        
        container.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Role</th>
                        <th>Joined</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${users.map(u => `
                        <tr>
                            <td>#${u.id}</td>
                            <td>${u.full_name}</td>
                            <td>${u.email}</td>
                            <td>${u.phone || 'N/A'}</td>
                            <td>${u.is_admin ? '<span class="order-status-badge delivered">Admin</span>' : '<span class="order-status-badge pending">User</span>'}</td>
                            <td>${new Date(u.created_at).toLocaleDateString()}</td>
                            <td>
                                ${u.id !== user.id ? `<button class="action-btn btn-delete" onclick="deleteUser(${u.id}, '${u.full_name}')">Delete</button>` : '<span style="color:#999;font-size:0.85rem;">You</span>'}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading users:', error);
        container.innerHTML = '<p style="padding: 2rem; text-align: center; color: #dc3545;">Error loading users</p>';
    }
}

async function deleteUser(userId, userName) {
    Modal.confirm(
        `Delete user "${userName}"? This action cannot be undone.`,
        async () => {
            try {
                const result = await api.delete(`/admin/users/${userId}`, token);
                if (result.error) { Modal.error(result.error); return; }
                Modal.success('User deleted successfully!', () => {
                    loadUsers();
                    loadStats();
                });
            } catch (error) {
                console.error('Error deleting user:', error);
                Modal.error('Failed to delete user');
            }
        },
        null,
        'Delete',
        'Cancel'
    );
}

// Load categories
async function loadCategories() {
    const container = document.getElementById('categories-list');
    container.innerHTML = '<div class="loading">Loading categories...</div>';
    
    try {
        const categories = await api.get('/categories');
        
        container.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${categories.map(c => `
                        <tr>
                            <td>#${c.id}</td>
                            <td>${c.name}</td>
                            <td>${c.description || 'N/A'}</td>
                            <td>
                                <button class="action-btn btn-delete" onclick="deleteCategory(${c.id})">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading categories:', error);
        container.innerHTML = '<p style="padding: 2rem; text-align: center; color: #dc3545;">Error loading categories</p>';
    }
}

// Load admin settings
async function loadAdminSettings() {
    const container = document.getElementById('admin-users-list');
    container.innerHTML = '<div class="loading">Loading admin users...</div>';
    
    try {
        const users = await api.get('/admin/users', token);
        const admins = users.filter(u => u.is_admin);
        
        container.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${admins.map(a => `
                        <tr>
                            <td>#${a.id}</td>
                            <td>${a.full_name}</td>
                            <td>${a.email}</td>
                            <td>
                                ${a.id !== user.id ? `<button class="action-btn btn-delete" onclick="removeAdmin(${a.id})">Remove Admin</button>` : '<span style="color: #999;">Current User</span>'}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <div style="margin-top: 1.5rem;">
                <button class="btn btn-primary" onclick="showAddAdminForm()">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Add New Admin
                </button>
            </div>
        `;
    } catch (error) {
        console.error('Error loading admin settings:', error);
        container.innerHTML = '<p style="padding: 2rem; text-align: center; color: #dc3545;">Error loading admin settings</p>';
    }
}

// Show add admin form
function showAddAdminForm() {
    Modal.show({
        title: 'Add New Admin',
        message: `
            <div style="text-align: left;">
                <p style="margin-bottom: 1rem;">Select a user to promote to admin:</p>
                <select id="user-select-admin" style="width: 100%; padding: 10px; border: 2px solid #ddd; border-radius: 8px;">
                    <option value="">Loading users...</option>
                </select>
            </div>
        `,
        type: 'info',
        showCancel: true,
        confirmText: 'Add Admin',
        cancelText: 'Cancel',
        onConfirm: async () => {
            const userId = document.getElementById('user-select-admin').value;
            if (!userId) {
                Modal.error('Please select a user');
                return;
            }
            await makeUserAdmin(parseInt(userId));
        }
    });
    
    // Load non-admin users
    api.get('/admin/users', token).then(users => {
        const nonAdmins = users.filter(u => !u.is_admin);
        const select = document.getElementById('user-select-admin');
        if (nonAdmins.length === 0) {
            select.innerHTML = '<option value="">No users available</option>';
        } else {
            select.innerHTML = '<option value="">Select a user</option>' +
                nonAdmins.map(u => `<option value="${u.id}">${u.full_name} (${u.email})</option>`).join('');
        }
    });
}

// Make user admin
async function makeUserAdmin(userId) {
    try {
        await api.put(`/admin/users/${userId}/admin`, {}, token);
        Modal.success('User promoted to admin successfully!', () => {
            loadAdminSettings();
        });
    } catch (error) {
        console.error('Error making user admin:', error);
        Modal.error('Failed to promote user to admin');
    }
}

// Remove admin
function removeAdmin(userId) {
    Modal.confirm(
        'Are you sure you want to remove admin privileges from this user?',
        async () => {
            try {
                await api.put(`/admin/users/${userId}/admin`, {}, token);
                Modal.success('Admin privileges removed successfully!', () => {
                    loadAdminSettings();
                });
            } catch (error) {
                console.error('Error removing admin:', error);
                Modal.error('Failed to remove admin privileges');
            }
        },
        null,
        'Remove',
        'Cancel'
    );
}

// Action functions
async function updateOrderStatus(orderId, status) {
    if (!status) return;
    
    try {
        await api.put(`/orders/${orderId}/status`, { status }, token);
        Modal.success('Order status updated successfully!', () => {
            loadOrders();
        });
    } catch (error) {
        console.error('Error updating order:', error);
        Modal.error('Failed to update order status');
    }
}

async function deleteOrder(orderId) {
    Modal.confirm(
        `Permanently delete Order #${orderId}? This cannot be undone.`,
        async () => {
            try {
                const result = await api.delete(`/orders/${orderId}`, token);
                if (result.error) { Modal.error(result.error); return; }
                Modal.success('Order deleted successfully!', () => {
                    loadOrders();
                    loadStats();
                });
            } catch (error) {
                console.error('Error deleting order:', error);
                Modal.error('Failed to delete order');
            }
        },
        null,
        'Delete',
        'Cancel'
    );
}

async function deleteProduct(productId) {
    Modal.confirm('Delete this product? This action cannot be undone.', async () => {
        try {
            await api.delete(`/products/${productId}`, token);
            Modal.success('Product deleted successfully!', () => {
                loadProducts();
                loadStats();
            });
        } catch (error) {
            console.error('Error deleting product:', error);
            Modal.error('Failed to delete product');
        }
    });
}

async function deleteCategory(categoryId) {
    Modal.confirm('Delete this category? Products in this category will not be deleted.', async () => {
        try {
            await api.delete(`/categories/${categoryId}`, token);
            Modal.success('Category deleted successfully!', () => {
                loadCategories();
            });
        } catch (error) {
            console.error('Error deleting category:', error);
            Modal.error('Failed to delete category');
        }
    });
}

// ─── Image Upload Setup ────────────────────────────────────────────────────
const imageOptions = document.querySelectorAll('.image-option-btn');
const imageUrlInput = document.getElementById('product-image');
const imageStockSelect = document.getElementById('product-image-stock');
const imageFileInput = document.getElementById('product-image-file');
const imagePreview = document.getElementById('image-preview');
const dropZone = document.getElementById('file-drop-zone');

let selectedImageFile = null;

function updateImagePreview(url) {
    if (url) {
        imagePreview.src = url;
        imagePreview.style.display = 'block';
    } else {
        imagePreview.style.display = 'none';
    }
}

function handleFileSelected(file) {
    if (!file) return;
    selectedImageFile = file;
    document.getElementById('selected-file-name').textContent = file.name;
    dropZone.classList.add('has-file');
    const reader = new FileReader();
    reader.onload = (ev) => updateImagePreview(ev.target.result);
    reader.readAsDataURL(file);
}

function resetFileSection() {
    selectedImageFile = null;
    imageFileInput.value = '';
    document.getElementById('selected-file-name').textContent = '';
    dropZone.classList.remove('has-file');
}

imageOptions.forEach(btn => {
    btn.addEventListener('click', () => {
        imageOptions.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const option = btn.dataset.option;
        document.getElementById('image-file-section').style.display  = option === 'file'  ? 'block' : 'none';
        document.getElementById('image-url-section').style.display   = option === 'url'   ? 'block' : 'none';
        document.getElementById('image-stock-section').style.display = option === 'stock' ? 'block' : 'none';
    });
});

imageFileInput.addEventListener('change', (e) => handleFileSelected(e.target.files[0]));
imageUrlInput.addEventListener('input', (e) => updateImagePreview(e.target.value));
imageStockSelect.addEventListener('change', (e) => updateImagePreview(e.target.value));

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
        handleFileSelected(files[0]);
    }
});

// ─── Add / Edit Product Button ─────────────────────────────────────────────
document.getElementById('add-product-btn').addEventListener('click', () => {
    document.getElementById('product-modal-title').textContent = 'Add Product';
    document.getElementById('product-id').value = '';
    document.getElementById('product-form').reset();
    resetFileSection();
    imagePreview.style.display = 'none';
    // Reset to file tab
    imageOptions.forEach(b => b.classList.remove('active'));
    document.querySelector('[data-option="file"]').classList.add('active');
    document.getElementById('image-file-section').style.display  = 'block';
    document.getElementById('image-url-section').style.display   = 'none';
    document.getElementById('image-stock-section').style.display = 'none';
    document.getElementById('product-modal').style.display = 'block';
    loadCategoriesForForm();
});

// ─── Edit Product ──────────────────────────────────────────────────────────
async function editProduct(productId) {
    try {
        const product = await api.get(`/products/${productId}`);
        if (product.error) { Modal.error('Product not found'); return; }

        document.getElementById('product-modal-title').textContent = 'Edit Product';
        document.getElementById('product-id').value       = product.id;
        document.getElementById('product-name').value     = product.name;
        document.getElementById('product-description').value = product.description || '';
        document.getElementById('product-price').value    = product.price;
        document.getElementById('product-stock').value    = product.stock_quantity;

        await loadCategoriesForForm();
        if (product.category_id) {
            document.getElementById('product-category').value = product.category_id;
        }

        resetFileSection();

        if (product.image_url) {
            // Switch to URL tab to show existing image
            imageOptions.forEach(b => b.classList.remove('active'));
            document.querySelector('[data-option="url"]').classList.add('active');
            document.getElementById('image-file-section').style.display  = 'none';
            document.getElementById('image-url-section').style.display   = 'block';
            document.getElementById('image-stock-section').style.display = 'none';
            imageUrlInput.value = product.image_url;
            updateImagePreview(product.image_url);
        } else {
            imageOptions.forEach(b => b.classList.remove('active'));
            document.querySelector('[data-option="file"]').classList.add('active');
            document.getElementById('image-file-section').style.display  = 'block';
            document.getElementById('image-url-section').style.display   = 'none';
            document.getElementById('image-stock-section').style.display = 'none';
            imagePreview.style.display = 'none';
        }

        document.getElementById('product-modal').style.display = 'block';
    } catch (error) {
        console.error('Error loading product:', error);
        Modal.error('Failed to load product data');
    }
}

// ─── Load categories for product form ─────────────────────────────────────
async function loadCategoriesForForm() {
    try {
        const categories = await api.get('/categories');
        const select = document.getElementById('product-category');
        select.innerHTML = '<option value="">No Category</option>';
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

// ─── Product form submission (handles both Add and Edit) ───────────────────
document.getElementById('product-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const productId    = document.getElementById('product-id').value;
    const name         = document.getElementById('product-name').value.trim();
    const description  = document.getElementById('product-description').value.trim();
    const price        = parseFloat(document.getElementById('product-price').value);
    const stock_quantity = parseInt(document.getElementById('product-stock').value);
    const category_id  = document.getElementById('product-category').value || null;
    const activeTab    = document.querySelector('.image-option-btn.active').dataset.option;

    let image_url;

    if (activeTab === 'file') {
        if (selectedImageFile) {
            const formData = new FormData();
            formData.append('image', selectedImageFile);
            try {
                const result = await api.upload('/upload/image', formData, token);
                if (result.error) { Modal.error('Image upload failed: ' + result.error); return; }
                image_url = result.url;
            } catch (err) {
                Modal.error('Image upload failed');
                return;
            }
        } else if (!productId) {
            image_url = null;
        }
        // If editing and no new file chosen, image_url stays undefined → COALESCE keeps existing
    } else if (activeTab === 'url') {
        image_url = imageUrlInput.value.trim() || null;
    } else {
        image_url = imageStockSelect.value || null;
    }

    const productData = { name, description, price, stock_quantity, category_id };
    if (image_url !== undefined) productData.image_url = image_url;

    try {
        if (productId) {
            await api.put(`/products/${productId}`, productData, token);
            Modal.success('Product updated successfully!', () => {
                document.getElementById('product-modal').style.display = 'none';
                loadProducts();
                loadStats();
            });
        } else {
            await api.post('/products', productData, token);
            Modal.success('Product added successfully!', () => {
                document.getElementById('product-modal').style.display = 'none';
                loadProducts();
                loadStats();
            });
        }
    } catch (error) {
        console.error('Error saving product:', error);
        Modal.error('Failed to save product');
    }
});

// Add category button
document.getElementById('add-category-btn').addEventListener('click', () => {
    Modal.show({
        title: 'Add New Category',
        message: `
            <div style="text-align: left;">
                <div style="margin-bottom: 1rem;">
                    <label style="display: block; margin-bottom: 0.5rem; font-weight: 600;">Category Name:</label>
                    <input type="text" id="category-name-input" style="width: 100%; padding: 10px; border: 2px solid #ddd; border-radius: 8px;" placeholder="Enter category name" required>
                </div>
                <div>
                    <label style="display: block; margin-bottom: 0.5rem; font-weight: 600;">Description (Optional):</label>
                    <textarea id="category-desc-input" style="width: 100%; padding: 10px; border: 2px solid #ddd; border-radius: 8px;" rows="3" placeholder="Enter description"></textarea>
                </div>
            </div>
        `,
        type: 'info',
        showCancel: true,
        confirmText: 'Add Category',
        cancelText: 'Cancel',
        onConfirm: async () => {
            const name = document.getElementById('category-name-input').value.trim();
            const description = document.getElementById('category-desc-input').value.trim();
            
            if (!name) {
                Modal.error('Category name is required');
                return;
            }
            
            try {
                await api.post('/categories', { name, description }, token);
                Modal.success('Category added successfully!', () => {
                    loadCategories();
                });
            } catch (error) {
                console.error('Error adding category:', error);
                Modal.error('Failed to add category');
            }
        }
    });
});

// Initialize
loadStats();
