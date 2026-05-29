/* ============================================================
   Pizza Palace - Dashboard & Analytics
   ============================================================ */

const dashboard = {
    currentTab: 'overview',
    chartInstances: {},

    /* ── Tab Switching ── */
    switchTab(tab) {
        this.currentTab = tab;
        document.querySelectorAll('.dashboard-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.dashboard-nav a').forEach(a => {
            a.classList.remove('active');
            a.setAttribute('aria-selected', 'false');
        });

        const tabEl = document.getElementById(`tab-${tab}`);
        const linkEl = document.querySelector(`[data-tab="${tab}"]`);
        if (tabEl) tabEl.classList.add('active');
        if (linkEl) {
            linkEl.classList.add('active');
            linkEl.setAttribute('aria-selected', 'true');
        }

        if (tab === 'analytics') this.renderAllCharts();
    },

    /* ── Load Dashboard ── */
    loadDashboardData() {
        if (!app.currentUser || app.currentUser.role !== 'admin') return;

        const orders = app.getOrders();
        const users = app.getUsers();

        this.updateStats(orders, users);
        this.renderOrdersTable(orders);
        this.renderUsersTable(users, orders);
        this.renderRevenueChart(orders);
    },

    updateStats(orders, users) {
        const activeOrders = orders.filter(o => o.status !== 'cancelled');
        const totalRevenue = activeOrders.reduce((sum, o) => sum + o.total, 0);

        // Popular pizza
        const pizzaCounts = {};
        activeOrders.forEach(order => {
            order.items.forEach(item => {
                pizzaCounts[item.name] = (pizzaCounts[item.name] || 0) + item.quantity;
            });
        });
        const popular = Object.entries(pizzaCounts).sort((a, b) => b[1] - a[1]);
        const popularName = popular.length > 0 ? popular[0][0] : '—';
        const popularQty = popular.length > 0 ? `${popular[0][1]} sold` : '';

        document.getElementById('stat-revenue').textContent = `₱${totalRevenue.toFixed(2)}`;
        document.getElementById('stat-orders').textContent = orders.length;
        document.getElementById('stat-users').textContent = users.length;
        document.getElementById('stat-popular').textContent = popularName;
        document.getElementById('stat-popular-qty').textContent = popularQty;

        document.getElementById('stat-revenue-change').textContent = '+12.5% from last month';
        document.getElementById('stat-orders-change').textContent = '+8.3% from last month';
        document.getElementById('stat-users-change').textContent = '+3 new this week';
    },

    /* ── Orders Table ── */
    renderOrdersTable(orders, filter) {
        const tbody = document.getElementById('orders-table-body');
        if (!tbody) return;

        let filtered = orders;
        if (filter && filter !== 'all') {
            filtered = orders.filter(o => o.status === filter);
        }

        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:2rem;color:var(--gray-dark);">No orders found</td></tr>';
            return;
        }

        tbody.innerHTML = filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(order => `
            <tr>
                <td><strong>#${order.id}</strong></td>
                <td>${order.userName}</td>
                <td>${order.items.map(i => `${i.name} ×${i.quantity}`).join(', ')}</td>
                <td><strong>₱${order.total.toFixed(2)}</strong></td>
                <td>
                    <select class="status-select" onchange="dashboard.updateOrderStatus(${order.id}, this.value)" aria-label="Update order status">
                        <option value="pending" ${order.status==='pending'?'selected':''}>Pending</option>
                        <option value="processing" ${order.status==='processing'?'selected':''}>Processing</option>
                        <option value="delivered" ${order.status==='delivered'?'selected':''}>Delivered</option>
                        <option value="cancelled" ${order.status==='cancelled'?'selected':''}>Cancelled</option>
                    </select>
                </td>
                <td>${new Date(order.createdAt).toLocaleDateString()}</td>
                <td>
                    <div style="display:flex;gap:4px;">
                        <button class="btn btn-sm btn-outline" onclick="dashboard.viewOrder(${order.id})" aria-label="View order #${order.id}" title="View details">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="dashboard.deleteOrder(${order.id})" aria-label="Delete order #${order.id}" title="Delete order">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    },

    updateOrderStatus(orderId, status) {
        const orders = app.getOrders();
        const order = orders.find(o => o.id === orderId);
        if (order) {
            order.status = status;
            app.saveOrders(orders);
            this.loadDashboardData();
            app.showToast(`Order #${orderId} → ${status}`, 'success');
        }
    },

    viewOrder(orderId) {
        const orders = app.getOrders();
        const order = orders.find(o => o.id === orderId);
        if (!order) return;

        const details = `
        ╔══════════════════════════════════════╗
        ║       Order #${order.id} Details         ║
        ╠══════════════════════════════════════╣
        ║  Customer:  ${order.userName.padEnd(28)}║
        ║  Date:      ${new Date(order.createdAt).toLocaleString().padEnd(28)}║
        ║  Status:    ${order.status.padEnd(28)}║
        ║  Address:   ${order.address.padEnd(28)}║
        ║  Phone:     ${order.phone.padEnd(28)}║
        ║  Payment:   ${order.paymentMethod.padEnd(28)}║
        ║  Notes:     ${(order.notes || 'None').padEnd(28)}║
        ╠══════════════════════════════════════╣
        ║  Items:                                ║
        ${order.items.map(i => `║    • ${i.name} ×${i.quantity}    ₱${(i.price*i.quantity).toFixed(2).padStart(14)}   ║`).join('\n')}
        ╠══════════════════════════════════════╣
        ║  Subtotal:    ₱${order.subtotal.toFixed(2).padStart(20)}║
        ║  Tax:         ₱${(order.tax||0).toFixed(2).padStart(20)}║
        ║  Delivery:    ₱${(order.deliveryFee||0).toFixed(2).padStart(20)}║
        ║  ─────────────────────────────────    ║
        ║  TOTAL:       ₱${order.total.toFixed(2).padStart(20)}║
        ╚══════════════════════════════════════╝`;

        alert(details);
    },

    deleteOrder(orderId) {
        if (!confirm(`Delete order #${orderId}? This cannot be undone.`)) return;
        const orders = app.getOrders().filter(o => o.id !== orderId);
        app.saveOrders(orders);
        this.loadDashboardData();
        app.showToast('Order deleted', 'success');
    },

    /* ── Users Table ── */
    renderUsersTable(users, orders) {
        const tbody = document.getElementById('users-table-body');
        if (!tbody) return;

        if (users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:2rem;color:var(--gray-dark);">No users found</td></tr>';
            return;
        }

        tbody.innerHTML = users.map(user => {
            const userOrders = orders ? orders.filter(o => o.userId === user.id).length : 0;
            const userSpent = orders ? orders.filter(o => o.userId === user.id).reduce((s, o) => s + o.total, 0) : 0;
            return `
                <tr>
                    <td>#${user.id}</td>
                    <td><strong>${user.name}</strong></td>
                    <td>${user.email}</td>
                    <td>
                        <select class="role-select" onchange="dashboard.updateUserRole(${user.id}, this.value)" aria-label="Update role for ${user.name}">
                            <option value="user" ${user.role==='user'?'selected':''}>User</option>
                            <option value="admin" ${user.role==='admin'?'selected':''}>Admin</option>
                        </select>
                    </td>
                    <td>${new Date(user.registeredAt).toLocaleDateString()}</td>
                    <td>
                        <div style="text-align:center;">
                            <strong>${userOrders}</strong> orders<br>
                            <small style="color:var(--gray-dark);">₱${userSpent.toFixed(2)}</small>
                        </div>
                    </td>
                    <td>
                        ${user.id !== app.currentUser.id ? `
                        <button class="btn btn-sm btn-danger" onclick="dashboard.deleteUser(${user.id})" aria-label="Delete user ${user.name}" title="Delete user">
                            <i class="fas fa-trash"></i>
                        </button>` : '<span style="color:var(--gray);font-size:0.8rem;">(You)</span>'}
                    </td>
                </tr>
            `;
        }).join('');
    },

    updateUserRole(userId, role) {
        const users = app.getUsers();
        const user = users.find(u => u.id === userId);
        if (user) {
            user.role = role;
            app.saveUsers(users);
            this.loadDashboardData();
            app.showToast(`${user.name} is now a ${role}`, 'success');
        }
    },

    deleteUser(userId) {
        const user = app.getUsers().find(u => u.id === userId);
        if (!user || !confirm(`Delete user "${user.name}"?`)) return;
        const users = app.getUsers().filter(u => u.id !== userId);
        app.saveUsers(users);
        this.loadDashboardData();
        app.showToast('User deleted', 'success');
    },

    /* ── Charts ── */
    renderRevenueChart(orders) {
        const canvas = document.getElementById('revenue-chart');
        if (!canvas || typeof Chart === 'undefined') return;
        if (this.chartInstances.revenue) this.chartInstances.revenue.destroy();

        const active = orders.filter(o => o.status !== 'cancelled');
        const dateMap = {};
        active.forEach(o => {
            const d = new Date(o.createdAt).toLocaleDateString('en-US', { month:'short', day:'numeric' });
            dateMap[d] = (dateMap[d] || 0) + o.total;
        });

        this.chartInstances.revenue = new Chart(canvas, {
            type: 'line',
            data: {
                labels: Object.keys(dateMap),
                datasets: [{
                    label: 'Revenue ($)',
                    data: Object.values(dateMap),
                    borderColor: '#e74c3c',
                    backgroundColor: 'rgba(231, 76, 60, 0.08)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#e74c3c',
                    pointRadius: 5,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: true, position: 'top' } },
                scales: {
                    y: { beginAtZero: true, ticks: { callback: v => '$' + v.toFixed(0) } }
                }
            }
        });
    },

    renderAllCharts() {
        const orders = app.getOrders();
        this.renderCategoryChart(orders);
        this.renderStatusChart(orders);
        this.renderHourlyChart(orders);
        this.renderMonthlyChart(orders);
    },

    renderCategoryChart(orders) {
        const canvas = document.getElementById('category-chart');
        if (!canvas || typeof Chart === 'undefined') return;
        if (this.chartInstances.category) this.chartInstances.category.destroy();

        const catMap = {};
        orders.filter(o => o.status !== 'cancelled').forEach(order => {
            order.items.forEach(item => {
                const mi = app.menuItems.find(m => m.id === item.id);
                const cat = mi ? mi.category : 'other';
                catMap[cat] = (catMap[cat] || 0) + 1;
            });
        });

        this.chartInstances.category = new Chart(canvas, {
            type: 'doughnut',
            data: {
                labels: Object.keys(catMap).map(c => c.charAt(0).toUpperCase() + c.slice(1)),
                datasets: [{
                    data: Object.values(catMap),
                    backgroundColor: ['#e74c3c', '#f39c12', '#2ecc71', '#3498db', '#9b59b6'],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    },

    renderStatusChart(orders) {
        const canvas = document.getElementById('status-chart');
        if (!canvas || typeof Chart === 'undefined') return;
        if (this.chartInstances.status) this.chartInstances.status.destroy();

        const statusMap = { pending: 0, processing: 0, delivered: 0, cancelled: 0 };
        orders.forEach(o => { if (statusMap.hasOwnProperty(o.status)) statusMap[o.status]++; });

        this.chartInstances.status = new Chart(canvas, {
            type: 'pie',
            data: {
                labels: Object.keys(statusMap).map(s => s.charAt(0).toUpperCase() + s.slice(1)),
                datasets: [{
                    data: Object.values(statusMap),
                    backgroundColor: ['#f1c40f', '#3498db', '#27ae60', '#e74c3c'],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    },

    renderHourlyChart(orders) {
        const canvas = document.getElementById('hourly-chart');
        if (!canvas || typeof Chart === 'undefined') return;
        if (this.chartInstances.hourly) this.chartInstances.hourly.destroy();

        const hours = Array(24).fill(0);
        orders.filter(o => o.status !== 'cancelled').forEach(o => {
            hours[new Date(o.createdAt).getHours()]++;
        });

        this.chartInstances.hourly = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: Array.from({length: 24}, (_, i) => `${i}:00`),
                datasets: [{
                    label: 'Orders',
                    data: hours,
                    backgroundColor: 'rgba(231, 76, 60, 0.7)',
                    borderColor: '#e74c3c',
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
            }
        });
    },

    renderMonthlyChart(orders) {
        const canvas = document.getElementById('monthly-chart');
        if (!canvas || typeof Chart === 'undefined') return;
        if (this.chartInstances.monthly) this.chartInstances.monthly.destroy();

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const revenue = Array(12).fill(0);
        orders.filter(o => o.status !== 'cancelled').forEach(o => {
            revenue[new Date(o.createdAt).getMonth()] += o.total;
        });

        this.chartInstances.monthly = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: months,
                datasets: [{
                    label: 'Revenue ($)',
                    data: revenue,
                    backgroundColor: 'rgba(46, 204, 113, 0.7)',
                    borderColor: '#2ecc71',
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, ticks: { callback: v => '$' + v.toFixed(0) } }
                }
            }
        });
    }
};