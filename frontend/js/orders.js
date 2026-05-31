// Check authentication
const token = getToken();
if (!token) {
    window.location.href = 'login.html';
}

// Load orders
async function loadOrders() {
    const container = document.getElementById('orders-container');
    
    try {
        const orders = await api.get('/orders', token);
        
        if (orders.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>No orders yet</h3>
                    <a href="products.html" class="btn btn-primary">Start Shopping</a>
                </div>
            `;
            return;
        }
        
        container.innerHTML = orders.map(order => createOrderCard(order)).join('');
    } catch (error) {
        console.error('Error loading orders:', error);
        container.innerHTML = '<div class="empty-state"><h3>Error loading orders</h3></div>';
    }
}

function createOrderCard(order) {
    const date = new Date(order.created_at).toLocaleDateString();
    const statusClass = `status-${order.status}`;
    
    return `
        <div class="order-card">
            <div class="order-header">
                <div>
                    <p class="order-id">Order #${order.id}</p>
                    <p>Date: ${date}</p>
                </div>
                <span class="order-status ${statusClass}">${order.status.toUpperCase()}</span>
            </div>
            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item">
                        <strong>${item.product_name}</strong> - 
                        Quantity: ${item.quantity} - 
                        $${parseFloat(item.price).toFixed(2)} each
                    </div>
                `).join('')}
            </div>
            <p><strong>Shipping Address:</strong> ${order.shipping_address}</p>
            <p class="order-total">Total: $${parseFloat(order.total_amount).toFixed(2)}</p>
        </div>
    `;
}

loadOrders();
