/* ============================================================
   Pizza Palace - Menu Module
   ============================================================ */

const menu = {
    items: [
        { id: 1, name: 'Margherita', description: 'Classic tomato sauce, fresh mozzarella, and basil', price: 250.00, category: 'classic', emoji: '🍕', image: 'images/pizza-caprese-removebg-preview.png' },
        { id: 2, name: 'Pepperoni', description: 'Rich tomato sauce, mozzarella, and spicy pepperoni', price: 320.00, category: 'classic', emoji: '🍕', image: 'images/pizza-peperoni-white-isolated-background-260nw-2552267107-removebg-preview.png' },
        { id: 3, name: 'Hawaiian', description: 'Tomato sauce, mozzarella, ham, and sweet pineapple', price: 340.00, category: 'classic', emoji: '🍍', image: 'images/hawaiian-pizza-olive-oil-base-02-removebg-preview.png' },
        { id: 4, name: 'Veggie Supreme', description: 'Bell peppers, mushrooms, onions, olives, and tomatoes', price: 330.00, category: 'vegetarian', emoji: '🥬', image: 'images/veggie-pizza-supreme-png-removebg-preview.png' },
        { id: 5, name: 'BBQ Chicken', description: 'BBQ sauce, grilled chicken, red onions, and cilantro', price: 390.00, category: 'specialty', emoji: '🍗', image: 'images/bbq_chicken_pizza-removebg-preview.png' },
        { id: 6, name: 'Meat Lovers', description: 'Pepperoni, sausage, bacon, ham, and ground beef', price: 420.00, category: 'specialty', emoji: '🥩', image: 'images/meat_lovers_pizza-removebg-preview.png' },
        { id: 7, name: 'Four Cheese', description: 'Mozzarella, cheddar, parmesan, and gorgonzola blend', price: 340.00, category: 'vegetarian', emoji: '🧀', image: 'images/four_cheese_pizza-removebg-preview.png' },
        { id: 8, name: 'Truffle Mushroom', description: 'Truffle oil, wild mushrooms, garlic, and parmesan', price: 450.00, category: 'specialty', emoji: '🍄', image: 'images/truffle_mushroom_pizza-removebg-preview.png' },
        { id: 9, name: 'Mediterranean', description: 'Feta cheese, olives, sun-dried tomatoes, and spinach', price: 360.00, category: 'vegetarian', emoji: '🫒', image: 'images/mediterranean_pizza-removebg-preview.png' },
        { id: 10, name: 'Buffalo Chicken', description: 'Spicy buffalo sauce, chicken, blue cheese, and ranch', price: 410.00, category: 'specialty', emoji: '🌶️', image: 'images/buffalo_chicken_pizza-removebg-preview.png' },
        { id: 11, name: 'Caprese', description: 'Fresh mozzarella, tomatoes, basil, and balsamic glaze', price: 300.00, category: 'vegetarian', emoji: '🍅', image: 'images/pizza-caprese-removebg-preview.png' },
        { id: 12, name: 'Supreme', description: 'Pepperoni, sausage, bell peppers, onions, and mushrooms', price: 430.00, category: 'classic', emoji: '👑', image: 'images/supreme_pizza-removebg-preview.png' }
    ],

    init() {
        this.renderHomeGrid();
        this.renderMenuGrid();
        this.setupFilters();
    },

    renderHomeGrid() {
        const grid = document.getElementById('home-pizza-grid');
        if (!grid) return;
        const popular = this.items.slice(0, 6);
        grid.innerHTML = popular.map(item => this.createCard(item, true)).join('');
    },

    renderMenuGrid(category = 'all') {
        const grid = document.getElementById('menu-pizza-grid');
        if (!grid) return;
        const items = category === 'all' ? this.items : this.items.filter(i => i.category === category);
        grid.innerHTML = items.map(item => this.createCard(item, true)).join('');
    },

    createCard(item, showAddBtn) {
        const categoryLabel = item.category.charAt(0).toUpperCase() + item.category.slice(1);
        return `
            <div class="pizza-card" data-category="${item.category}" role="listitem">
                <div class="pizza-card-img">
                    ${item.image ? `<img src="${item.image}" alt="${item.name}" loading="lazy">` : `<span aria-hidden="true">${item.emoji}</span>`}
                    <span class="pizza-card-emoji" aria-hidden="true">${item.emoji}</span>
                    <span class="category-badge">${categoryLabel}</span>
                </div>
                <div class="pizza-card-content">
                    <h3>${item.name}</h3>
                    <p>${item.description}</p>
                    <div class="pizza-card-price">₱${item.price.toFixed(2)}</div>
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

    setupFilters() {
        document.querySelectorAll('.filter-btn[data-category]').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => {
                    b.classList.remove('active');
                    b.setAttribute('aria-pressed', 'false');
                });
                btn.classList.add('active');
                btn.setAttribute('aria-pressed', 'true');
                this.renderMenuGrid(btn.dataset.category);
            });
        });
    },

    renderOrderPage() {
        const container = document.getElementById('order-pizza-options');
        if (!container) return;
        container.innerHTML = this.items.map(item => `
            <div class="order-pizza-item">
                <div class="order-pizza-item-img" aria-hidden="true">${item.emoji}</div>
                <div class="order-pizza-item-info">
                    <h4>${item.name}</h4>
                    <p>${item.description}</p>
                    <div class="pizza-card-price">₱${item.price.toFixed(2)}</div>
                </div>
                <div class="order-pizza-item-actions">
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="menu.updateQty(${item.id}, -1)" aria-label="Decrease quantity of ${item.name}">−</button>
                        <span class="quantity-value" id="qty-${item.id}" aria-live="polite">0</span>
                        <button class="quantity-btn" onclick="menu.updateQty(${item.id}, 1)" aria-label="Increase quantity of ${item.name}">+</button>
                    </div>
                    <button class="btn btn-primary btn-sm" onclick="menu.addFromOrder(${item.id})" aria-label="Add ${item.name} to cart">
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
        if (qty === 0) {
            app.showToast('Please select a quantity', 'warning');
            return;
        }
        const item = this.items.find(i => i.id === id);
        for (let i = 0; i < qty; i++) app.addToCart(id, true);
        el.textContent = '0';
        app.showToast(`Added ${qty}× ${item.name} to cart`, 'success');
    }
};

// Initialize menu when DOM is ready
document.addEventListener('DOMContentLoaded', () => menu.init());