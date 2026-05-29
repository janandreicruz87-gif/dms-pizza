/* ============================================================
   Pizza Palace - Orders Module
   ============================================================ */

const orders = {
    getOrders() {
        let orders = JSON.parse(localStorage.getItem('pizzaOrders') || 'null');
        if (!orders) {
            orders = this.generateSampleOrders();
            this.saveOrders(orders);
        }
        return orders;
    },

    saveOrders(orders) {
        localStorage.setItem('pizzaOrders', JSON.stringify(orders));
    },

    generateSampleOrders() {
        const now = Date.now();
        return [
            {
                id: 1001,
                userId: 2,
                userName: 'John Doe',
                items: [
                    { id: 1, name: 'Margherita', price: 12.99, quantity: 2 },
                    { id: 5, name: 'BBQ Chicken', price: 17.99, quantity: 1 }
                ],
                subtotal: 43.97,
                tax: 3.52,
                deliveryFee: 2.99,
                total: 50.48,
                address: '123 Main St',
                phone: '555-000-0002',
                notes: 'Extra cheese please',
                paymentMethod: 'credit',
                status: 'delivered',
                createdAt: new Date(now - 7 * 86400000).toISOString()
            },
            {
                id: 1002,
                userId: 2,
                userName: 'John Doe',
                items: [
                    { id: 3, name: 'Hawaiian', price: 15.99, quantity: 1 }
                ],
                subtotal: 15.99,
                tax: 1.28,
                deliveryFee: 2.99,
                total: 20.26,
                address: '123 Main St',
                phone: '555-000-0002',
                notes: '',
                paymentMethod: 'cash',
                status: 'processing',
                createdAt: new Date(now - 2 * 86400000).toISOString()
            },
            {
                id: 1003,
                userId: 2,
                userName: 'John Doe',
                items: [
                    { id: 6, name: 'Meat Lovers', price: 19.99, quantity: 2 },
                    { id: 7, name: 'Four Cheese', price: 15.99, quantity: 1 }
                ],
                subtotal: 55.97,
                tax: 4.48,
                deliveryFee: 2.99,
                total: 63.44,
                address: '123 Main St',
                phone: '555-000-0002',
                notes: '',
                paymentMethod: 'debit',
                status: 'pending',
                createdAt: new Date(now - 86400000).toISOString()
            },
            {
                id: 1004,
                userId: 2,
                userName: 'John Doe',
                items: [
                    { id: 8, name: 'Truffle Mushroom', price: 21.99, quantity: 1 },
                    { id: 9, name: 'Mediterranean', price: 16.99, quantity: 1 }
                ],
                subtotal: 38.98,
                tax: 3.12,
                deliveryFee: 2.99,
                total: 45.09,
                address: '456 Oak Ave',
                phone: '555-000-0003',
                notes: 'No olives on Mediterranean',
                paymentMethod: 'credit',
                status: 'delivered',
                createdAt: new Date(now - 14 * 86400000).toISOString()
            }
        ];
    },

    placeOrder(orderData) {
        const orders = this.getOrders();
        orders.push(orderData);
        this.saveOrders(orders);
        return orderData;
    },

    updateOrderStatus(orderId, newStatus) {
        const orders = this.getOrders();
        const order = orders.find(o => o.id === orderId);
        if (order) {
            order.status = newStatus;
            this.saveOrders(orders);
            return true;
        }
        return false;
    },

    deleteOrder(orderId) {
        let orders = this.getOrders();
        orders = orders.filter(o => o.id !== orderId);
        this.saveOrders(orders);
    },

    getUserOrders(userId) {
        return this.getOrders().filter(o => o.userId === userId);
    },

    renderOrderHistory() {
        const container = document.getElementById('order-history-list');
        if (!container) return;

        const userOrders = this.getUserOrders(app.currentUser?.id || 0);

        if (userOrders.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 3rem;">
                    <i class="fas fa-receipt" style="font-size: 3rem; color: var(--gray-light); margin-bottom: 1rem;"></i>
                    <p style="color: var(--gray-dark); font-size: 1.1rem;">You haven't placed any orders yet</p>
                    <button class="btn btn-primary" onclick="app.navigateTo('order')" style="margin-top: 1rem;">
                        <i class="fas fa-pizza-slice"></i> Order Now
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = userOrders.reverse().map(order => {
            const statusClass = `status-${order.status}`;
            const statusLabel = order.status.charAt(0).toUpperCase() + order.status.slice(1);
            return `
                <div class="order-card" role="listitem">
                    <div class="order-card-header">
                        <div>
                            <h3>Order #${order.id}</h3>
                            <small style="color: var(--gray-dark);">
                                ${new Date(order.createdAt).toLocaleString('en-US', { 
                                    year: 'numeric', 
                                    month: 'short', 
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </small>
                        </div>
                        <span class="status-badge ${statusClass}">${statusLabel}</span>
                    </div>
                    <div class="order-card-details">
                        <p><strong>Address:</strong> ${order.address}</p>
                        <p><strong>Phone:</strong> ${order.phone}</p>
                        <p><strong>Payment:</strong> ${order.paymentMethod.charAt(0).toUpperCase() + order.paymentMethod.slice(1)}</p>
                    </div>
                    ${order.notes ? `<p style="margin-bottom: 0.75rem;"><strong>Notes:</strong> ${order.notes}</p>` : ''}
                    <div class="order-card-items">
                        ${order.items.map(item => `
                            <div class="order-card-item">
                                <span>${item.name} × ${item.quantity}</span>
                                <span>${app.formatCurrency(item.price * item.quantity)}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="order-card-total">
                        <span>Order Total</span>
                        <span>${app.formatCurrency(order.total)}</span>
                    </div>
                    ${order.status === 'pending' ? `
                        <div style="margin-top: 0.75rem; text-align: right;">
                            <button class="btn btn-sm btn-danger" onclick="orders.cancelOrder(${order.id})">
                                <i class="fas fa-times"></i> Cancel Order
                            </button>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    },

    cancelOrder(orderId) {
        if (!confirm('Are you sure you want to cancel this order?')) return;
        if (this.updateOrderStatus(orderId, 'cancelled')) {
            app.showToast('Order cancelled successfully', 'warning');
            this.renderOrderHistory();
            if (window.dashboard) dashboard.loadDashboardData();
        }
    }
};

// Initialize orders when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Preload orders data
    orders.getOrders();
});