/* ============================================================
   Pizza Palace - Authentication Module
   ============================================================ */

const auth = {
    /* ── User Management ── */
    getUsers() {
        let users = JSON.parse(localStorage.getItem('pizzaUsers') || 'null');
        if (!users) {
            users = this.initializeDefaultUsers();
        }
        return users;
    },

    apiRoot: '/api',

    saveUsers(users) {
        localStorage.setItem('pizzaUsers', JSON.stringify(users));
    },

    initializeDefaultUsers() {
        const defaultUsers = [
            {
                id: 1,
                name: 'Admin User',
                email: 'admin@pizzapalace.com',
                phone: '555-000-0001',
                password: 'admin123',
                role: 'admin',
                address: 'Admin Office, Pizza Palace HQ',
                registeredAt: '2026-01-01T00:00:00.000Z'
            },
            {
                id: 2,
                name: 'John Doe',
                email: 'john@example.com',
                phone: '555-000-0002',
                password: 'user123',
                role: 'user',
                address: '123 Main St, Foodville, CA',
                registeredAt: '2026-01-15T00:00:00.000Z'
            }
        ];
        this.saveUsers(defaultUsers);
        return defaultUsers;
    },

    /* ── Authentication ── */
    async login(email, password) {
        const normalizedEmail = email.trim().toLowerCase();
        if (!normalizedEmail || !password) {
            return { success: false, error: 'Email and password are required' };
        }

        try {
            const resp = await fetch(`${this.apiRoot}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: normalizedEmail, password })
            });

            if (resp.ok) {
                const data = await resp.json();
                if (data.token && data.user) {
                    this.token = data.token;
                    this.currentUser = data.user;
                    localStorage.setItem('pizzaAuthToken', data.token);
                    localStorage.setItem('pizzaCurrentUser', JSON.stringify(data.user));
                    return { success: true, user: data.user };
                }
            }

            if (resp.status < 500) {
                const data = await resp.json().catch(() => ({}));
                return { success: false, error: data.error || 'Invalid email or password' };
            }
        } catch (e) {
            // Backend unavailable; will fall back to local storage below.
        }

        const users = this.getUsers();
        const localUser = users.find(u => u.email.trim().toLowerCase() === normalizedEmail && u.password === password);
        if (localUser) {
            const { password: pwd, ...userWithoutPassword } = localUser;
            this.currentUser = userWithoutPassword;
            localStorage.setItem('pizzaCurrentUser', JSON.stringify(userWithoutPassword));
            return { success: true, user: userWithoutPassword };
        }

        return { success: false, error: 'Invalid email or password' };
    },

    async register(userData) {
        const { name, email, phone, password } = userData;
        const normalizedEmail = email.trim().toLowerCase();

        if (!name || !email || !password) {
            return { success: false, error: 'All fields are required' };
        }
        if (password.length < 6) {
            return { success: false, error: 'Password must be at least 6 characters' };
        }

        const users = this.getUsers();
        if (users.find(u => u.email.trim().toLowerCase() === normalizedEmail)) {
            return { success: false, error: 'Email already registered' };
        }

        try {
            const resp = await fetch(`${this.apiRoot}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email: normalizedEmail, phone, password })
            });

            if (resp.ok) {
                const data = await resp.json();
                if (data.token && data.user) {
                    this.token = data.token;
                    this.currentUser = data.user;
                    localStorage.setItem('pizzaAuthToken', data.token);
                    localStorage.setItem('pizzaCurrentUser', JSON.stringify(data.user));
                    return { success: true, user: data.user };
                }
            }

            if (resp.status < 500) {
                const data = await resp.json().catch(() => ({}));
                return { success: false, error: data.error || 'Registration failed' };
            }
        } catch (e) {
            // Backend unavailable; fallback to local storage below.
        }

        const newUser = {
            id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
            name,
            email: normalizedEmail,
            phone,
            password,
            role: 'user',
            registeredAt: new Date().toISOString()
        };

        users.push(newUser);
        this.saveUsers(users);

        const { password: pwd, ...userWithoutPassword } = newUser;
        this.currentUser = userWithoutPassword;
        localStorage.setItem('pizzaCurrentUser', JSON.stringify(userWithoutPassword));

        return { success: true, user: userWithoutPassword };
    },

    logout() {
        this.currentUser = null;
        this.token = null;
        localStorage.removeItem('pizzaCurrentUser');
        localStorage.removeItem('pizzaAuthToken');
        app.cart = [];
        app.saveCart();
        app.updateCartUI();
    },

    loadCurrentUser() {
        const user = localStorage.getItem('pizzaCurrentUser');
        if (user) {
            this.currentUser = JSON.parse(user);
        }
        this.token = localStorage.getItem('pizzaAuthToken') || null;
        return this.currentUser;
    },

    isAuthenticated() {
        return !!this.currentUser;
    },

    isAdmin() {
        return this.currentUser?.role === 'admin';
    },

    updateProfile(userId, profileData) {
        const users = this.getUsers();
        const userIndex = users.findIndex(u => u.id === userId);

        if (userIndex === -1) {
            return { success: false, error: 'User not found' };
        }

        users[userIndex] = { ...users[userIndex], ...profileData };
        this.saveUsers(users);

        if (this.currentUser && this.currentUser.id === userId) {
            const { password, ...updatedUser } = users[userIndex];
            this.currentUser = updatedUser;
            localStorage.setItem('pizzaCurrentUser', JSON.stringify(updatedUser));
        }

        return { success: true };
    },

    changePassword(userId, currentPassword, newPassword) {
        const users = this.getUsers();
        const user = users.find(u => u.id === userId);

        if (!user) {
            return { success: false, error: 'User not found' };
        }
        if (user.password !== currentPassword) {
            return { success: false, error: 'Current password is incorrect' };
        }
        if (newPassword.length < 6) {
            return { success: false, error: 'New password must be at least 6 characters' };
        }

        user.password = newPassword;
        this.saveUsers(users);

        return { success: true };
    },

    deleteUser(userId) {
        const users = this.getUsers().filter(u => u.id !== userId);
        this.saveUsers(users);
        return { success: true };
    }
};

// Alias for backward compatibility and safe startup
const setupAuthAliases = () => {
    if (window.app) {
        window.app.getUsers = () => auth.getUsers();
        window.app.saveUsers = (users) => auth.saveUsers(users);
    }
};

// Load current user on initialization
const initializeAuth = () => {
    auth.loadCurrentUser();
    setupAuthAliases();
};

document.addEventListener('DOMContentLoaded', initializeAuth);