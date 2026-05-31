const token = getToken();
const currentUser = getUser();

if (!token) {
    window.location.href = 'login.html';
}

let allOrders = [];
let activeFilter = 'all';

const TRACKER_STEPS = ['pending', 'processing', 'shipped', 'delivered'];

const STATUS_LABELS = {
    pending: 'Pending',
    processing: 'Processing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled'
};

// ── Init ─────────────────────────────────────────────────────────────────────
async function initDashboard() {
    if (currentUser) {
        document.getElementById('greeting-name').textContent =
            `Welcome back, ${currentUser.full_name || 'there'}! 👋`;
    }

    const container = document.getElementById('orders-container');

    try {
        const data = await api.get('/orders', token);
        allOrders = Array.isArray(data) ? data : [];

        renderStats();
        renderFilterTabs();
        renderOrders();
    } catch (err) {
        console.error('Error loading orders:', err);
        container.innerHTML = `
            <div class="empty-state">
                <h3>Could not load orders</h3>
                <p>Please try refreshing the page.</p>
            </div>`;
    }
}

// ── Stats ────────────────────────────────────────────────────────────────────
function renderStats() {
    const counts = {
        all: allOrders.length,
        pending: allOrders.filter(o => o.status === 'pending').length,
        processing: allOrders.filter(o => o.status === 'processing').length,
        shipped: allOrders.filter(o => o.status === 'shipped').length,
        delivered: allOrders.filter(o => o.status === 'delivered').length
    };
    const spent = allOrders.reduce((s, o) => s + parseFloat(o.total_amount || 0), 0);

    const statsGrid = document.getElementById('orders-stats-grid');
    statsGrid.innerHTML = `
        <div class="o-stat-card ${activeFilter === 'all' ? 'active' : ''}" onclick="setFilter('all')">
            <div class="o-stat-num">${counts.all}</div>
            <div class="o-stat-label">All Orders</div>
        </div>
        <div class="o-stat-card ${activeFilter === 'pending' ? 'active' : ''}" onclick="setFilter('pending')">
            <div class="o-stat-num" style="color:#d97706;">${counts.pending}</div>
            <div class="o-stat-label">Pending</div>
        </div>
        <div class="o-stat-card ${activeFilter === 'shipped' ? 'active' : ''}" onclick="setFilter('shipped')">
            <div class="o-stat-num" style="color:#2563eb;">${counts.shipped}</div>
            <div class="o-stat-label">Shipped</div>
        </div>
        <div class="o-stat-card ${activeFilter === 'delivered' ? 'active' : ''}" onclick="setFilter('delivered')">
            <div class="o-stat-num" style="color:#16a34a;">${counts.delivered}</div>
            <div class="o-stat-label">Delivered</div>
        </div>
        <div class="o-stat-card">
            <div class="o-stat-num spent">$${spent.toFixed(2)}</div>
            <div class="o-stat-label">Total Spent</div>
        </div>
    `;
}

// ── Filter Tabs ───────────────────────────────────────────────────────────────
function renderFilterTabs() {
    const tabs = [
        { key: 'all', label: 'All Orders' },
        { key: 'pending', label: 'Pending' },
        { key: 'processing', label: 'Processing' },
        { key: 'shipped', label: 'Shipped' },
        { key: 'delivered', label: 'Delivered' },
        { key: 'cancelled', label: 'Cancelled' }
    ];
    document.getElementById('filter-tabs').innerHTML = tabs.map(t => `
        <button class="filter-tab ${activeFilter === t.key ? 'active' : ''}"
                onclick="setFilter('${t.key}')">${t.label}</button>
    `).join('');
}

function setFilter(filter) {
    activeFilter = filter;
    renderStats();
    renderFilterTabs();
    renderOrders();
}

// ── Order List ────────────────────────────────────────────────────────────────
function renderOrders() {
    const container = document.getElementById('orders-container');
    const filtered = activeFilter === 'all'
        ? allOrders
        : allOrders.filter(o => o.status === activeFilter);

    if (allOrders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ccc" stroke-width="1.5" style="margin-bottom:16px;">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                    <line x1="3" y1="6" x2="21" y2="6"></line>
                    <path d="M16 10a4 4 0 0 1-8 0"></path>
                </svg>
                <h3>No orders yet</h3>
                <p>Looks like you haven't placed any orders.</p>
                <a href="products.html" class="btn btn-primary" style="margin-top:16px;">Start Shopping</a>
            </div>`;
        return;
    }

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No ${STATUS_LABELS[activeFilter] || activeFilter} orders</h3>
                <p>You have no orders with this status.</p>
            </div>`;
        return;
    }

    container.innerHTML = filtered.map(order => buildOrderCard(order)).join('');
}

// ── Order Card ────────────────────────────────────────────────────────────────
function buildOrderCard(order) {
    const items = Array.isArray(order.items) ? order.items.filter(i => i && i.product_name) : [];
    const date = new Date(order.created_at).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
    });
    const isCancelled = order.status === 'cancelled';
    const MAX_VISIBLE = 3;
    const extraCount = items.length - MAX_VISIBLE;

    const itemsHtml = items.slice(0, MAX_VISIBLE).map(item => `
        <div class="order-item-row">
            <span class="order-item-name">${item.product_name}</span>
            <span class="order-item-qty">× ${item.quantity}</span>
            <span class="order-item-price">$${(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');

    const moreHtml = extraCount > 0
        ? `<div class="order-item-more">+${extraCount} more item${extraCount > 1 ? 's' : ''}</div>`
        : '';

    return `
        <div class="order-card-v2">
            <div class="order-card-header">
                <div class="order-card-meta">
                    <h3>Order #${order.id}</h3>
                    <div class="order-card-date">${date}</div>
                </div>
                <span class="order-status-badge ${order.status}">${STATUS_LABELS[order.status] || order.status}</span>
            </div>

            <div class="order-card-body">
                ${isCancelled ? buildCancelledBanner() : buildTracker(order.status)}

                <div class="order-items-preview">
                    ${itemsHtml}
                    ${moreHtml}
                </div>
            </div>

            <div class="order-card-footer">
                <div>
                    <div class="order-total-amount">Total: <span>$${parseFloat(order.total_amount).toFixed(2)}</span></div>
                    ${order.shipping_address
                        ? `<div class="order-address" title="${order.shipping_address}">
                               📍 ${order.shipping_address}
                           </div>`
                        : ''}
                </div>
            </div>
        </div>
    `;
}

function buildTracker(status) {
    const currentIdx = TRACKER_STEPS.indexOf(status);
    let html = '<div class="status-tracker">';

    TRACKER_STEPS.forEach((step, i) => {
        const isDone    = i < currentIdx;
        const isCurrent = i === currentIdx;
        const dotClass  = isDone ? 'done' : isCurrent ? 'current' : '';
        const lblClass  = isDone || isCurrent ? 'done' : '';

        html += `<div class="tracker-step">
            <div class="tracker-dot ${dotClass}"></div>
            <div class="tracker-label ${lblClass}">${STATUS_LABELS[step]}</div>
        </div>`;

        if (i < TRACKER_STEPS.length - 1) {
            html += `<div class="tracker-line ${isDone ? 'done' : ''}"></div>`;
        }
    });

    html += '</div>';
    return html;
}

function buildCancelledBanner() {
    return `<div class="cancelled-banner">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="15" y1="9" x2="9" y2="15"></line>
            <line x1="9" y1="9" x2="15" y2="15"></line>
        </svg>
        This order was cancelled
    </div>`;
}

initDashboard();
