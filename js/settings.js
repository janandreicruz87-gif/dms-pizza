/* ============================================================
   Pizza Palace - Settings Module
   ============================================================ */

const settings = {
    /* ── Load Settings ── */
    load() {
        const s = localStorage.getItem('pizzaSettings');
        return s ? JSON.parse(s) : this.defaults();
    },

    /* ── Default Settings ── */
    defaults() {
        return {
            taxRate: 8,
            deliveryFee: 2.99,
            discountCode: 'PIZZA10',
            discountPercent: 10,
            businessName: 'Pizza Palace',
            businessPhone: '(555) 123-4567',
            businessEmail: 'info@pizzapalace.com',
            businessAddress: '123 Pizza Street, Foodville, CA 90210'
        };
    },

    /* ── Save Settings ── */
    save(newSettings) {
        const current = this.load();
        const updated = { ...current, ...newSettings };
        localStorage.setItem('pizzaSettings', JSON.stringify(updated));
        return updated;
    },

    /* ── Admin Settings Form ── */
    saveAdminSettings() {
        const taxRate = document.getElementById('tax-rate')?.value;
        const deliveryFee = document.getElementById('delivery-fee')?.value;
        const discountCode = document.getElementById('discount-code')?.value;
        const discountPercent = document.getElementById('discount-percent')?.value;

        if (!taxRate || !deliveryFee) {
            app.showToast('Please fill in all fields', 'warning');
            return;
        }

        const newSettings = {
            taxRate: parseFloat(taxRate),
            deliveryFee: parseFloat(deliveryFee),
            discountCode: discountCode || 'PIZZA10',
            discountPercent: parseInt(discountPercent) || 10
        };

        const saved = this.save(newSettings);

        // Update app settings
        app.settings = { ...app.settings, ...saved };
        app.updateCartUI();

        app.showToast('Settings saved successfully! ⚙️', 'success');
    },

    /* ── Load Settings into Form ── */
    loadAdminSettings() {
        const s = this.load();
        const taxRate = document.getElementById('tax-rate');
        const deliveryFee = document.getElementById('delivery-fee');
        const discountCode = document.getElementById('discount-code');
        const discountPercent = document.getElementById('discount-percent');

        if (taxRate) taxRate.value = s.taxRate;
        if (deliveryFee) deliveryFee.value = s.deliveryFee;
        if (discountCode) discountCode.value = s.discountCode;
        if (discountPercent) discountPercent.value = s.discountPercent;
    }
};

// Global helper
function saveAdminSettings() {
    settings.saveAdminSettings();
}