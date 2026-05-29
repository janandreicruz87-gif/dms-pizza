/* ============================================================
   Pizza Palace - Analytics Module
   ============================================================ */

const analytics = {
    charts: {},

    renderRevenueChart(orders) {
        const canvas = document.getElementById('revenue-chart');
        if (!canvas) return;

        const activeOrders = orders.filter(o => o.status !== 'cancelled');
        const dateMap = {};

        activeOrders.forEach(o => {
            const d = new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            dateMap[d] = (dateMap[d] || 0) + o.total;
        });

        // If Chart.js is loaded
        if (typeof Chart !== 'undefined') {
            if (this.charts.revenue) this.charts.revenue.destroy();

            this.charts.revenue = new Chart(canvas, {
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
                    plugins: {
                        legend: { display: true, position: 'top' }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { callback: v => '$' + v.toFixed(0) }
                        }
                    }
                }
            });
        }
    },

    renderCategoryChart(orders) {
        const canvas = document.getElementById('category-chart');
        if (!canvas || typeof Chart === 'undefined') return;
        if (this.charts.category) this.charts.category.destroy();

        const catMap = {};
        orders.filter(o => o.status !== 'cancelled').forEach(order => {
            order.items.forEach(item => {
                const mi = app.menuItems.find(m => m.id === item.id);
                const cat = mi ? mi.category : 'other';
                catMap[cat] = (catMap[cat] || 0) + 1;
            });
        });

        this.charts.category = new Chart(canvas, {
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
        if (this.charts.status) this.charts.status.destroy();

        const statusMap = { pending: 0, processing: 0, delivered: 0, cancelled: 0 };
        orders.forEach(o => { if (statusMap.hasOwnProperty(o.status)) statusMap[o.status]++; });

        this.charts.status = new Chart(canvas, {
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
        if (this.charts.hourly) this.charts.hourly.destroy();

        const hours = Array(24).fill(0);
        orders.filter(o => o.status !== 'cancelled').forEach(o => {
            hours[new Date(o.createdAt).getHours()]++;
        });

        this.charts.hourly = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: Array.from({ length: 24 }, (_, i) => `${i}:00`),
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
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { stepSize: 1 }
                    }
                }
            }
        });
    },

    renderMonthlyChart(orders) {
        const canvas = document.getElementById('monthly-chart');
        if (!canvas || typeof Chart === 'undefined') return;
        if (this.charts.monthly) this.charts.monthly.destroy();

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const revenue = Array(12).fill(0);
        orders.filter(o => o.status !== 'cancelled').forEach(o => {
            revenue[new Date(o.createdAt).getMonth()] += o.total;
        });

        this.charts.monthly = new Chart(canvas, {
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
                    y: {
                        beginAtZero: true,
                        ticks: { callback: v => '$' + v.toFixed(0) }
                    }
                }
            }
        });
    },

    renderAllCharts(orders) {
        this.renderRevenueChart(orders);
        this.renderCategoryChart(orders);
        this.renderStatusChart(orders);
        this.renderHourlyChart(orders);
        this.renderMonthlyChart(orders);
    }
};