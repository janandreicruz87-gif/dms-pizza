/* ============================================================
   Pizza Palace - Main Application
   ============================================================ */

const app = {
    currentUser: null,
    cart: [],
    charts: {},
    settings: { taxRate: 8, deliveryFee: 50.00, discountCode: 'PIZZA10', discountPercent: 10 },

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }).format(amount);
    },

    menuItems: [
        { id: 1, name: 'Margherita', description: 'Classic tomato sauce, fresh mozzarella, and basil', price: 250.00, category: 'classic', emoji: '🍕', image: './images/margherita.png' },
        { id: 2, name: 'Pepperoni', description: 'Rich tomato sauce, mozzarella, and spicy pepperoni', price: 320.00, category: 'classic', emoji: '🍕', image: './images/pepperoni.png' },
        { id: 3, name: 'Hawaiian', description: 'Tomato sauce, mozzarella, ham, and sweet pineapple', price: 340.00, category: 'classic', emoji: '🍍', image: './images/hawaiian.png' },
        { id: 4, name: 'Veggie Supreme', description: 'Bell peppers, mushrooms, onions, olives, and tomatoes', price: 330.00, category: 'vegetarian', emoji: '🥬', image: './images/veggie-supreme.png' },
        { id: 5, name: 'BBQ Chicken', description: 'BBQ sauce, grilled chicken, red onions, and cilantro', price: 390.00, category: 'specialty', emoji: '🍗', image: './images/bbq-chicken.png' },
        { id: 6, name: 'Meat Lovers', description: 'Pepperoni, sausage, bacon, ham, and ground beef', price: 420.00, category: 'specialty', emoji: '🥩', image: './images/meat-lovers.png' },
        { id: 7, name: 'Four Cheese', description: 'Mozzarella, cheddar, parmesan, and gorgonzola blend', price: 340.00, category: 'vegetarian', emoji: '🧀', image: './images/four-cheese.png' },
        { id: 8, name: 'Truffle Mushroom', description: 'Truffle oil, wild mushrooms, garlic, and parmesan', price: 450.00, category: 'specialty', emoji: '🍄', image: './images/truffle-mushroom.png' },
        { id: 9, name: 'Mediterranean', description: 'Feta cheese, olives, sun-dried tomatoes, and spinach', price: 360.00, category: 'vegetarian', emoji: '🫒', image: './images/mediterranean.png' },
        { id: 10, name: 'Buffalo Chicken', description: 'Spicy buffalo sauce, chicken, blue cheese, and ranch', price: 410.00, category: 'specialty', emoji: '🌶️', image: './images/buffalo-chicken.png' },
        { id: 11, name: 'Caprese', description: 'Fresh mozzarella, tomatoes, basil, and balsamic glaze', price: 300.00, category: 'vegetarian', emoji: '🍅', image: './images/caprese.png' },
        { id: 12, name: 'Supreme', description: 'Pepperoni, sausage, bell peppers, onions, and mushrooms', price: 430.00, category: 'classic', emoji: '👑', image: './images/supreme.png' }
    ],

    /* ── Initialization ── */
    init() {
        this.loadUser();
        this.loadSettings();
        this.loadCart();
        this.setupNavigation();
        this.setupEventListeners();
        this.renderPizzaGrid();
        this.updateCartUI();
        this.checkAuthState();
    },

    /* ── Navigation ── */
    navigateTo(page) {
        const requiresAuth = ['order', 'dashboard', 'settings', 'orders'];
        const requiresAdmin = ['dashboard'];

        if (requiresAuth.includes(page) && !this.currentUser) {
            this.showToast('Please login to access this page', 'warning');
            this.showPage('login');
            return;
        }
        if (requiresAdmin.includes(page) && this.currentUser?.role !== 'admin') {
            this.showToast('Access denied. Admin privileges required.', 'error');
            return;
        }

        this.showPage(page);
        this.loadPageData(page);
        window.location.hash = page;
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Close mobile menu
        document.getElementById('nav-menu')?.classList.remove('active');
        const navToggle = document.getElementById('nav-toggle');
        if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    },

    showPage(page) {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        const target = document.getElementById(page);
        if (target) target.classList.add('active');

        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === page) link.classList.add('active');
        });
    },

    loadPageData(page) {
        switch(page) {
            case 'home':
                this.renderPizzaGrid();
                break;
            case 'menu':
                this.renderPizzaGrid();
                break;
            case 'order':
                this.renderOrderPage();
                break;
            case 'dashboard':
                if (this.currentUser?.role === 'admin' && dashboard) dashboard.loadDashboardData();
                break;
            case 'orders':
                if (orders) orders.renderOrderHistory();
                break;
            case 'settings':
                this.loadUserSettings();
                break;
        }
    },

    setupNavigation() {
        // Nav link clicks
        document.querySelectorAll('.nav-link[data-page], .nav-btn[data-page]').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                const page = el.dataset.page;
                if (page) this.navigateTo(page);
            });
            el.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const page = el.dataset.page;
                    if (page) this.navigateTo(page);
                }
            });
        });

        // Mobile menu toggle
        const navToggle = document.getElementById('nav-toggle');
        const navMenu = document.getElementById('nav-menu');
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                const expanded = navToggle.getAttribute('aria-expanded') === 'true';
                navToggle.setAttribute('aria-expanded', !expanded);
                navMenu.classList.toggle('active');
            });
        }

        // Dashboard tabs
        document.querySelectorAll('.dashboard-nav a[data-tab]').forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                if (dashboard) dashboard.switchTab(tab.dataset.tab);
            });
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn[data-category]').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => {
                    b.classList.remove('active');
                    b.setAttribute('aria-pressed', 'false');
                });
                btn.classList.add('active');
                btn.setAttribute('aria-pressed', 'true');
                this.filterMenu(btn.dataset.category);
            });
        });

        // Handle URL hash
        const hash = window.location.hash.slice(1);
        if (hash && document.getElementById(hash)) {
            this.navigateTo(hash);
        }

        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.slice(1);
            if (hash && document.getElementById(hash)) {
                this.showPage(hash);
                this.loadPageData(hash);
            }
        });
    },

    setupEventListeners() {
        // Login form
        document.getElementById('login-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Register form
        document.getElementById('register-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        // Logout
        document.getElementById('nav-logout-btn')?.addEventListener('click', () => this.handleLogout());

        // Profile form
        document.getElementById('profile-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateProfile();
        });

        // Password form
        document.getElementById('password-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.changePassword();
        });

        // Admin settings form
        document.getElementById('admin-settings-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveSettings();
        });

        // Close modals on outside click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) modal.classList.remove('active');
            });
        });

        // Forgot password form
        document.getElementById('forgot-password-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleForgotPassword();
        });

        // Escape key to close modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(m => m.classList.remove('active'));
            }
        });
    },

    /* ── Authentication ── */
    async handleLogin() {
        const email = document.getElementById('login-email').value.trim().toLowerCase();
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            this.showToast('Please fill in all fields', 'warning');
            return;
        }

        if (auth) {
            const result = await auth.login(email, password);
            if (result.success) {
                this.currentUser = result.user;
                localStorage.setItem('pizzaCurrentUser', JSON.stringify(result.user));
                this.checkAuthState();
                this.showToast(`Welcome back, ${result.user.name}! 🎉`, 'success');
                this.navigateTo('home');
            } else {
                this.showToast(result.error, 'error');
            }
        } else {
            // Fallback to localStorage
            const users = this.getUsers();
            const user = users.find(u => u.email === email && u.password === password);
            if (user) {
                this.currentUser = { ...user };
                delete this.currentUser.password;
                localStorage.setItem('pizzaUser', JSON.stringify(this.currentUser));
                localStorage.setItem('pizzaCurrentUser', JSON.stringify(this.currentUser));
                this.checkAuthState();
                this.showToast(`Welcome back, ${user.name}! 🎉`, 'success');
                this.navigateTo('home');
            } else {
                this.showToast('Invalid email or password', 'error');
            }
        }
    },

    async handleRegister() {
        const name = document.getElementById('register-name').value.trim();
        const email = document.getElementById('register-email').value.trim().toLowerCase();
        const phone = document.getElementById('register-phone').value.trim();
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm-password').value;
        const terms = document.getElementById('register-terms').checked;

        if (!name || !email || !phone || !password || !confirmPassword) {
            this.showToast('Please fill in all fields', 'warning');
            return;
        }
        if (password !== confirmPassword) {
            this.showToast('Passwords do not match', 'error');
            return;
        }
        if (password.length < 6) {
            this.showToast('Password must be at least 6 characters', 'warning');
            return;
        }
        if (!terms) {
            this.showToast('Please accept the terms and conditions', 'warning');
            return;
        }

        if (auth) {
            const result = await auth.register({ name, email, phone, password });
            if (result.success) {
                this.currentUser = result.user;
                this.checkAuthState();
                this.showToast('Account created successfully! Welcome to Pizza Palace! 🍕', 'success');
                this.navigateTo('home');
                document.getElementById('register-form').reset();
            } else {
                this.showToast(result.error, 'error');
            }
        } else {
            // Fallback
            const users = this.getUsers();
            if (users.find(u => u.email === email)) {
                this.showToast('Email already registered', 'error');
                return;
            }
            const newUser = {
                id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
                name, email, phone, password,
                role: 'user',
                registeredAt: new Date().toISOString()
            };
            users.push(newUser);
            this.saveUsers(users);
            this.currentUser = { ...newUser };
            delete this.currentUser.password;
            localStorage.setItem('pizzaUser', JSON.stringify(this.currentUser));
            localStorage.setItem('pizzaCurrentUser', JSON.stringify(this.currentUser));
            this.checkAuthState();
            this.showToast('Account created successfully! Welcome! 🍕', 'success');
            this.navigateTo('home');
            document.getElementById('register-form').reset();
        }
    },

    handleLogout() {
        if (auth) {
            auth.logout();
        }
        this.currentUser = null;
        this.cart = [];
        this.saveCart();
        localStorage.removeItem('pizzaCurrentUser');
        localStorage.removeItem('pizzaUser');
        this.updateCartUI();
        this.checkAuthState();
        this.showToast('Logged out successfully', 'success');
        this.navigateTo('home');
    },

    checkAuthState() {
        const loginBtn = document.getElementById('nav-login-btn');
        const registerBtn = document.getElementById('nav-register-btn');
        const logoutBtn = document.getElementById('nav-logout-btn');
        const navUserInfo = document.getElementById('nav-user-info');
        const navUsername = document.getElementById('nav-username');
        const navDashboard = document.getElementById('nav-dashboard');
        const navSettings = document.getElementById('nav-settings');
        const navOrders = document.getElementById('nav-orders');
        const adminSettings = document.getElementById('admin-settings');

        if (this.currentUser) {
            loginBtn.style.display = 'none';
            registerBtn.style.display = 'none';
            logoutBtn.style.display = 'inline-flex';
            navUserInfo.style.display = 'flex';
            navUsername.textContent = this.currentUser.name;
            navSettings.style.display = 'inline-flex';
            navOrders.style.display = 'inline-flex';

            if (this.currentUser.role === 'admin') {
                navDashboard.style.display = 'inline-flex';
                adminSettings.style.display = 'block';
            } else {
                navDashboard.style.display = 'none';
                adminSettings.style.display = 'none';
            }
        } else {
            loginBtn.style.display = 'inline-flex';
            registerBtn.style.display = 'inline-flex';
            logoutBtn.style.display = 'none';
            navUserInfo.style.display = 'none';
            navDashboard.style.display = 'none';
            navSettings.style.display = 'none';
            navOrders.style.display = 'none';
            adminSettings.style.display = 'none';
        }
    },

    loadUser() {
        const user = localStorage.getItem('pizzaCurrentUser') || localStorage.getItem('pizzaUser');
        if (user) {
            try {
                this.currentUser = JSON.parse(user);
            } catch (error) {
                localStorage.removeItem('pizzaCurrentUser');
                localStorage.removeItem('pizzaUser');
                this.currentUser = null;
            }
        }
    },

    getUsers() {
        let users = JSON.parse(localStorage.getItem('pizzaUsers') || 'null');
        if (!users) {
            users = [
                { id: 1, name: 'Admin User', email: 'admin@pizzapalace.com', phone: '555-000-0001', password: 'admin123', role: 'admin', registeredAt: '2026-01-01T00:00:00.000Z' },
                { id: 2, name: 'John Doe', email: 'john@example.com', phone: '555-000-0002', password: 'user123', role: 'user', registeredAt: '2026-01-15T00:00:00.000Z' }
            ];
            this.saveUsers(users);
        }
        return users;
    },

    saveUsers(users) {
        localStorage.setItem('pizzaUsers', JSON.stringify(users));
    },

    updateProfile() {
        const name = document.getElementById('settings-name').value.trim();
        const email = document.getElementById('settings-email').value.trim();
        const phone = document.getElementById('settings-phone').value.trim();

        if (!name || !email) {
            this.showToast('Name and email are required', 'warning');
            return;
        }

        const users = this.getUsers();
        const idx = users.findIndex(u => u.id === this.currentUser.id);
        if (idx === -1) { this.showToast('User not found', 'error'); return; }

        users[idx].name = name;
        users[idx].email = email;
        users[idx].phone = phone;
        this.saveUsers(users);

        this.currentUser = { ...users[idx] };
        delete this.currentUser.password;
        localStorage.setItem('pizzaUser', JSON.stringify(this.currentUser));
        this.checkAuthState();
        this.showToast('Profile updated successfully! ✅', 'success');
    },

    changePassword() {
        const current = document.getElementById('current-password').value;
        const newPwd = document.getElementById('new-password').value;
        const confirm = document.getElementById('confirm-new-password').value;

        if (!current || !newPwd || !confirm) {
            this.showToast('Please fill in all fields', 'warning');
            return;
        }

        const users = this.getUsers();
        const user = users.find(u => u.id === this.currentUser.id);
        if (!user) { this.showToast('User not found', 'error'); return; }

        if (user.password !== current) {
            this.showToast('Current password is incorrect', 'error');
            return;
        }
        if (newPwd !== confirm) {
            this.showToast('New passwords do not match', 'error');
            return;
        }
        if (newPwd.length < 6) {
            this.showToast('Password must be at least 6 characters', 'warning');
            return;
        }

        user.password = newPwd;
        this.saveUsers(users);
        document.getElementById('password-form').reset();
        this.showToast('Password changed successfully! 🔐', 'success');
    },

    loadUserSettings() {
        if (!this.currentUser) return;
        const users = this.getUsers();
        const user = users.find(u => u.id === this.currentUser.id);
        if (user) {
            document.getElementById('settings-name').value = user.name || '';
            document.getElementById('settings-email').value = user.email || '';
            document.getElementById('settings-phone').value = user.phone || '';
        }
        document.getElementById('tax-rate').value = this.settings.taxRate;
        document.getElementById('delivery-fee').value = this.settings.deliveryFee;
        document.getElementById('discount-code').value = this.settings.discountCode;
        document.getElementById('discount-percent').value = this.settings.discountPercent;
    },

    saveSettings() {
        this.settings.taxRate = parseFloat(document.getElementById('tax-rate').value) || 0;
        this.settings.deliveryFee = parseFloat(document.getElementById('delivery-fee').value) || 0;
        this.settings.discountCode = document.getElementById('discount-code').value || 'PIZZA10';
        this.settings.discountPercent = parseInt(document.getElementById('discount-percent').value) || 0;
        localStorage.setItem('pizzaSettings', JSON.stringify(this.settings));
        this.updateCartUI();
        this.showToast('Settings saved successfully! ⚙️', 'success');
    },

    loadSettings() {
        const s = localStorage.getItem('pizzaSettings');
        if (s) Object.assign(this.settings, JSON.parse(s));
    },

    /* ── Menu ── */
    renderPizzaGrid() {
        const homeGrid = document.getElementById('home-pizza-grid');
        const menuGrid = document.getElementById('menu-pizza-grid');

        if (homeGrid) {
            homeGrid.innerHTML = this.menuItems.slice(0, 6).map(item => this.createPizzaCard(item, true)).join('');
        }
        if (menuGrid) {
            menuGrid.innerHTML = this.createFullMenuSections();
        }
    },

    createPizzaCard(item, showAddBtn) {
        const categoryLabel = item.category.charAt(0).toUpperCase() + item.category.slice(1);
        return `
            <div class="pizza-card" data-category="${item.category}" role="listitem">
                <div class="pizza-card-img">
                    ${item.image ? `<img src="${item.image}" alt="${item.name}" loading="lazy">` : `<span aria-hidden="true">${item.emoji}</span>`}
                    <span class="category-badge">${categoryLabel}</span>
                </div>
                <div class="pizza-card-content">
                    <h3>${item.name}</h3>
                    <p>${item.description}</p>
                    <div class="pizza-card-price">${this.formatCurrency(item.price)}</div>
                    ${showAddBtn ? `
                        <div class="pizza-card-actions">
                            <button class="btn btn-primary" onclick="app.addToCart(${item.id})" aria-label="Add ${item.name} to cart">
                                <i class="fas fa-cart-plus" aria-hidden="true"></i> Add to Cart
                            </button>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    },

    filterMenu(category) {
        const grid = document.getElementById('menu-pizza-grid');
        if (!grid) return;
        if (category === 'all') {
            grid.innerHTML = this.createFullMenuSections();
            return;
        }
        const sectionTitle = this.getCategoryTitle(category);
        grid.innerHTML = this.createCategorySection(category, sectionTitle);
    },

    getCategoryTitle(category) {
        const titles = {
            classic: 'Classic Pizzas',
            specialty: 'Specialty Pizzas',
            vegetarian: 'Vegetarian Pizzas'
        };
        return titles[category] || 'Menu';
    },

    createCategorySection(category, title) {
        const items = this.menuItems.filter(i => i.category === category);
        if (!items.length) return '';
        return `
            <section class="menu-category-section" data-category="${category}">
                <div class="menu-category-header">
                    <div>
                        <h2>${title}</h2>
                        <p>${items.length} delicious ${items.length === 1 ? 'option' : 'options'}</p>
                    </div>
                </div>
                <div class="pizza-grid">
                    ${items.map(item => this.createPizzaCard(item, true)).join('')}
                </div>
            </section>
        `;
    },

    createFullMenuSections() {
        return [
            { category: 'classic', title: 'Classic Pizzas' },
            { category: 'specialty', title: 'Specialty Pizzas' },
            { category: 'vegetarian', title: 'Vegetarian Pizzas' }
        ].map(section => this.createCategorySection(section.category, section.title)).join('');
    },

    renderOrderPage() {
        const container = document.getElementById('order-pizza-options');
        if (!container) return;
        container.innerHTML = this.menuItems.map(item => `
            <div class="order-pizza-item">
                <div class="order-pizza-item-img">
                    ${item.image ? `<img src="${item.image}" alt="${item.name}">` : `<span aria-hidden="true">${item.emoji}</span>`}
                </div>
                <div class="order-pizza-item-info">
                    <h4>${item.name}</h4>
                    <p>${item.description}</p>
                    <div class="pizza-card-price">${this.formatCurrency(item.price)}</div>
                </div>
                <div class="order-pizza-item-actions">
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="app.updateQty(${item.id}, -1)" aria-label="Decrease quantity of ${item.name}">−</button>
                        <span class="quantity-value" id="qty-${item.id}" aria-live="polite">0</span>
                        <button class="quantity-btn" onclick="app.updateQty(${item.id}, 1)" aria-label="Increase quantity of ${item.name}">+</button>
                    </div>
                    <button class="btn btn-primary btn-sm" onclick="app.addFromOrder(${item.id})" aria-label="Add ${item.name} to cart">
                        <i class="fas fa-plus" aria-hidden="true"></i> Add
                    </button>
                </div>
            </div>
        `).join('');
    },

    updateQty(id, delta) {
        const el = document.getElementById(`qty-${id}`);
        if (!el) return;
        let qty = parseInt(el.textContent) + delta;
        if (qty < 0) qty = 0;
        el.textContent = qty;
    },

    addFromOrder(id) {
        const el = document.getElementById(`qty-${id}`);
        const qty = parseInt(el?.textContent || '0');
        if (qty === 0) { this.showToast('Please select a quantity', 'warning'); return; }
        const item = this.menuItems.find(i => i.id === id);
        for (let i = 0; i < qty; i++) this.addToCart(id, true);
        el.textContent = '0';
        this.showToast(`Added ${qty}× ${item.name} to cart`, 'success');
    },

    /* ── Cart ── */
    addToCart(id, silent) {
        const item = this.menuItems.find(i => i.id === id);
        if (!item) return;

        const existing = this.cart.find(c => c.id === id);
        if (existing) existing.quantity++;
        else this.cart.push({ ...item, quantity: 1 });

        this.saveCart();
        this.updateCartUI();
        if (!silent) this.showToast(`${item.name} added to cart 🛒`, 'success');
    },

    removeFromCart(id) {
        this.cart = this.cart.filter(i => i.id !== id);
        this.saveCart();
        this.updateCartUI();
    },

    updateCartQty(id, delta) {
        const item = this.cart.find(i => i.id === id);
        if (!item) return;
        item.quantity += delta;
        if (item.quantity <= 0) this.removeFromCart(id);
        else { this.saveCart(); this.updateCartUI(); }
    },

    getCartTotals() {
        const subtotal = this.cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
        const tax = subtotal * (this.settings.taxRate / 100);
        const delivery = subtotal > 0 ? this.settings.deliveryFee : 0;
        return { subtotal, tax, delivery, total: subtotal + tax + delivery };
    },

    updateCartUI() {
        const container = document.getElementById('cart-items');
        const checkoutBtn = document.getElementById('checkout-btn');
        const countEl = document.getElementById('cart-count');

        // Update cart count badge
        const totalItems = this.cart.reduce((sum, i) => sum + i.quantity, 0);
        if (countEl) countEl.textContent = totalItems;

        if (this.cart.length === 0) {
            container.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
            if (checkoutBtn) checkoutBtn.disabled = true;
            this.setTotals(0, 0, 0, 0);
            return;
        }

        if (checkoutBtn) checkoutBtn.disabled = false;
        container.innerHTML = this.cart.map(item => `
            <div class="cart-item">
                <span class="cart-item-name">${item.emoji} ${item.name}</span>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="app.updateCartQty(${item.id}, -1)" aria-label="Decrease quantity">−</button>
                    <span class="quantity-value" aria-live="polite">${item.quantity}</span>
                    <button class="quantity-btn" onclick="app.updateCartQty(${item.id}, 1)" aria-label="Increase quantity">+</button>
                </div>
                <span class="cart-item-price">${this.formatCurrency(item.price * item.quantity)}</span>
                <button class="cart-item-remove" onclick="app.removeFromCart(${item.id})" aria-label="Remove ${item.name}">
                    <i class="fas fa-trash-alt" aria-hidden="true"></i>
                </button>
            </div>
        `).join('');

        const t = this.getCartTotals();
        this.setTotals(t.subtotal, t.tax, t.delivery, t.total);
    },

    setTotals(subtotal, tax, delivery, total) {
        const subEl = document.getElementById('cart-subtotal');
        const taxEl = document.getElementById('cart-tax');
        const delEl = document.getElementById('cart-delivery');
        const totalEl = document.getElementById('cart-total-price');
        if (subEl) subEl.textContent = this.formatCurrency(subtotal);
        if (taxEl) taxEl.textContent = this.formatCurrency(tax);
        if (delEl) delEl.textContent = this.formatCurrency(delivery);
        if (totalEl) totalEl.textContent = this.formatCurrency(total);
    },

    saveCart() { localStorage.setItem('pizzaCart', JSON.stringify(this.cart)); },
    loadCart() {
        const c = localStorage.getItem('pizzaCart');
        if (c) this.cart = JSON.parse(c);
    },

    proceedToCheckout() {
        if (!this.currentUser) {
            this.showToast('Please login to checkout', 'warning');
            this.navigateTo('login');
            return;
        }
        if (this.cart.length === 0) { this.showToast('Your cart is empty', 'warning'); return; }
        document.getElementById('order-modal').classList.add('active');
        // Pre-fill user info
        document.getElementById('delivery-address').value = this.currentUser.address || '';
        document.getElementById('phone-number').value = this.currentUser.phone || '';
    },

    placeOrder() {
        const address = document.getElementById('delivery-address').value.trim();
        const phone = document.getElementById('phone-number').value.trim();
        const notes = document.getElementById('order-notes').value.trim();
        const paymentMethod = document.getElementById('payment-method').value;
        const terms = document.getElementById('terms-accept').checked;

        if (!address) { this.showToast('Please enter delivery address', 'warning'); return; }
        if (!phone) { this.showToast('Please enter phone number', 'warning'); return; }
        if (!paymentMethod) { this.showToast('Please select a payment method', 'warning'); return; }
        if (!terms) { this.showToast('Please accept the terms and conditions', 'warning'); return; }

        const totals = this.getCartTotals();
        const order = {
            id: Date.now(),
            userId: this.currentUser.id,
            userName: this.currentUser.name,
            items: JSON.parse(JSON.stringify(this.cart)),
            subtotal: totals.subtotal,
            tax: totals.tax,
            deliveryFee: totals.delivery,
            total: totals.total,
            address, phone, notes, paymentMethod,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        const orders = this.getOrders();
        orders.push(order);
        this.saveOrders(orders);
        if (window.orders && typeof window.orders.renderOrderHistory === 'function') {
            window.orders.renderOrderHistory();
        }

        // Update user address
        const users = this.getUsers();
        const uIdx = users.findIndex(u => u.id === this.currentUser.id);
        if (uIdx >= 0) { users[uIdx].address = address; this.saveUsers(users); }

        this.cart = [];
        this.saveCart();
        this.updateCartUI();
        document.getElementById('order-modal').classList.remove('active');
        document.getElementById('order-form').reset();
        this.showToast('Order placed successfully! 🎉', 'success');
        this.navigateTo('orders');
    },

    openForgotPasswordModal() {
        const modal = document.getElementById('forgot-password-modal');
        if (!modal) return;
        modal.classList.add('active');
        document.getElementById('reset-email').value = document.getElementById('login-email')?.value.trim() || '';
        document.getElementById('reset-new-password').value = '';
        document.getElementById('reset-confirm-password').value = '';
    },

    handleForgotPassword() {
        const email = document.getElementById('reset-email')?.value.trim().toLowerCase();
        const newPassword = document.getElementById('reset-new-password')?.value;
        const confirmPassword = document.getElementById('reset-confirm-password')?.value;

        if (!email || !newPassword || !confirmPassword) {
            this.showToast('Please complete all fields', 'warning');
            return;
        }
        if (newPassword.length < 6) {
            this.showToast('Password must be at least 6 characters', 'warning');
            return;
        }
        if (newPassword !== confirmPassword) {
            this.showToast('Passwords do not match', 'error');
            return;
        }

        const users = this.getUsers();
        const userIndex = users.findIndex(u => u.email.trim().toLowerCase() === email);
        if (userIndex === -1) {
            this.showToast('No account found with that email', 'error');
            return;
        }

        users[userIndex].password = newPassword;
        this.saveUsers(users);
        closeModal('forgot-password-modal');
        this.showToast('Password reset successfully! Please login with your new password.', 'success');
    },

    /* ── Orders ── */
    getOrders() {
        let orders = JSON.parse(localStorage.getItem('pizzaOrders') || 'null');
        if (!orders) {
            orders = this.generateSampleOrders();
            this.saveOrders(orders);
        }
        return orders;
    },

    saveOrders(orders) { localStorage.setItem('pizzaOrders', JSON.stringify(orders)); },

    generateSampleOrders() {
        const now = Date.now();
        return [
            { id: 1001, userId: 2, userName: 'John Doe', items: [{ id:1, name:'Margherita', price:12.99, quantity:2 }, { id:5, name:'BBQ Chicken', price:17.99, quantity:1 }], subtotal:43.97, tax:3.52, deliveryFee:2.99, total:50.48, address:'123 Main St', phone:'555-000-0002', notes:'Extra cheese please', paymentMethod:'credit', status:'delivered', createdAt: new Date(now - 7*86400000).toISOString() },
            { id: 1002, userId: 2, userName: 'John Doe', items: [{ id:3, name:'Hawaiian', price:15.99, quantity:1 }], subtotal:15.99, tax:1.28, deliveryFee:2.99, total:20.26, address:'123 Main St', phone:'555-000-0002', notes:'', paymentMethod:'cash', status:'processing', createdAt: new Date(now - 2*86400000).toISOString() },
            { id: 1003, userId: 2, userName: 'John Doe', items: [{ id:6, name:'Meat Lovers', price:19.99, quantity:2 }, { id:7, name:'Four Cheese', price:15.99, quantity:1 }], subtotal:55.97, tax:4.48, deliveryFee:2.99, total:63.44, address:'123 Main St', phone:'555-000-0002', notes:'', paymentMethod:'debit', status:'pending', createdAt: new Date(now - 86400000).toISOString() },
            { id: 1004, userId: 2, userName: 'John Doe', items: [{ id:8, name:'Truffle Mushroom', price:21.99, quantity:1 }, { id:9, name:'Mediterranean', price:16.99, quantity:1 }], subtotal:38.98, tax:3.12, deliveryFee:2.99, total:45.09, address:'456 Oak Ave', phone:'555-000-0003', notes:'No olives', paymentMethod:'credit', status:'delivered', createdAt: new Date(now - 14*86400000).toISOString() }
        ];
    },

    cancelOrder(orderId) {
        if (!confirm('Are you sure you want to cancel this order?')) return;
        const orders = this.getOrders();
        const order = orders.find(o => o.id === orderId);
        if (order) {
            order.status = 'cancelled';
            this.saveOrders(orders);
            this.showToast('Order cancelled', 'warning');
            if (window.orders && typeof window.orders.renderOrderHistory === 'function') {
                window.orders.renderOrderHistory();
            }
            if (window.dashboard && typeof window.dashboard.loadDashboardData === 'function') {
                window.dashboard.loadDashboardData();
            }
        }
    },

    /* ── Utility ── */
    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        if (!toast) return;
        const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
        toast.innerHTML = `${icons[type] || ''} ${message}`;
        toast.className = `toast ${type} show`;
        clearTimeout(this._toastTimer);
        this._toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
    }
};

// Global helpers
function navigateTo(page) { app.navigateTo(page); }
function closeModal(id) { document.getElementById(id)?.classList.remove('active'); }
function proceedToCheckout() { app.proceedToCheckout(); }
function placeOrder() { app.placeOrder(); }
function togglePasswordVisibility(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    const icon = input.parentElement.querySelector('.toggle-password i');
    if (icon) icon.className = isPassword ? 'fas fa-eye-slash' : 'fas fa-eye';
}
function filterOrdersByStatus(status) {
    if (dashboard) {
        const orders = app.getOrders();
        dashboard.renderOrdersTable(orders, status);
    }
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => app.init());