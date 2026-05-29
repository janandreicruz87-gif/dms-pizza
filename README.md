# 🍕 Pizza Palace - Full-Stack Pizza Business Website

A complete, feature-rich pizza ordering platform with user authentication, admin dashboard, analytics, and a MySQL backend. Works **out of the box** with localStorage (no server needed) and can be upgraded to a full MySQL-powered application.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **Homepage** | Hero banner, features section, popular pizzas grid, CTA |
| **Menu** | Full pizza catalog with category filters (Classic, Specialty, Vegetarian) |
| **Ordering** | Add to cart, quantity controls, checkout modal with delivery details |
| **User Auth** | Registration, login, logout with role-based access (user/admin) |
| **Order History** | Users can view past orders, admins can manage all orders |
| **Admin Dashboard** | Stats cards, orders table, users table, real-time analytics |
| **Analytics** | Revenue chart, category breakdown, status distribution, hourly/monthly views |
| **Settings** | Profile management, password change, admin settings (tax, delivery fee, discounts) |
| **Accessibility** | ARIA labels, keyboard navigation, skip links, focus indicators, screen reader support |
| **Responsive** | Fully responsive design for desktop, tablet, and mobile |

---

## 🚀 Quick Start (No Server Needed)

The application works immediately using **localStorage** as a simulated database:

```bash
# Simply open the index.html file in a browser
open index.html
```

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@pizzapalace.com` | `admin123` |
| **User** | `john@example.com` | `user123` |

---

## 🗄️ MySQL Backend Setup

For production use with a real database:

### Prerequisites
- **Node.js** 16+
- **MySQL** 5.7+ or **MariaDB** 10.3+

### 1. Install Dependencies

```bash
npm install express mysql2 cors bcrypt jsonwebtoken dotenv
```

### 2. Create the Database

```bash
mysql -u root -p < database/schema.sql
```

### 3. Configure Environment

Create a `.env` file:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=pizza_palace
JWT_SECRET=your_super_secret_key_change_this
PORT=3000
```

### 4. Start the Server

```bash
node api/server.js
```

The API will be available at `http://localhost:3000` with all static files served.

### 5. API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | ❌ | Register new user |
| `POST` | `/api/auth/login` | ❌ | Login user |
| `GET` | `/api/menu` | ❌ | Get menu items |
| `GET` | `/api/orders` | ✅ | Get orders (user: own, admin: all) |
| `POST` | `/api/orders` | ✅ | Place new order |
| `PATCH` | `/api/orders/:id/status` | 🔒 | Update order status (admin) |
| `DELETE` | `/api/orders/:id` | 🔒 | Delete order (admin) |
| `GET` | `/api/users` | 🔒 | Get all users (admin) |
| `PUT` | `/api/users/:id` | ✅ | Update profile |
| `PUT` | `/api/users/:id/password` | ✅ | Change password |
| `DELETE` | `/api/users/:id` | 🔒 | Delete user (admin) |
| `GET` | `/api/settings` | 🔒 | Get settings (admin) |
| `PUT` | `/api/settings` | 🔒 | Update settings (admin) |
| `GET` | `/api/analytics/overview` | 🔒 | Dashboard stats (admin) |
| `GET` | `/api/analytics/categories` | 🔒 | Category breakdown (admin) |
| `GET` | `/api/analytics/hourly` | 🔒 | Hourly orders (admin) |
| `GET` | `/api/analytics/monthly` | 🔒 | Monthly revenue (admin) |

---

## 📁 Project Structure

```
pizza-website/
├── index.html              # Main HTML file (SPA)
├── css/
│   └── styles.css          # Complete stylesheet
├── js/
│   ├── app.js              # Core app logic, auth, cart, orders
│   └── dashboard.js        # Admin dashboard & analytics
├── api/
│   └── server.js           # Express.js REST API with MySQL
├── database/
│   └── schema.sql          # MySQL schema + seed data
├── package.json            # Node.js dependencies
└── README.md               # This file
```

---

## 🎨 Design System

### Colors
- **Primary:** `#e74c3c` (Red)
- **Secondary:** `#2ecc71` (Green)
- **Accent:** `#f39c12` (Orange)
- **Dark:** `#2c3e50` (Navy)

### Typography
- **Font:** Segoe UI / System UI
- **Scale:** 0.78rem → 3.5rem

### Components
- Cards with hover effects
- Gradient backgrounds
- Smooth animations
- Toast notifications
- Modals with backdrop blur
- Data tables with sorting
- Chart.js visualizations

---

## ♿ Accessibility Features

- Semantic HTML5 elements (`<nav>`, `<main>`, `<section>`, `<footer>`)
- ARIA labels and roles on interactive elements
- Keyboard navigation support
- Skip-to-content link
- Focus indicators on all interactive elements
- Screen reader announcements with `aria-live`
- Reduced motion support via `prefers-reduced-motion`
- Color contrast compliant with WCAG AA

---

## 🔒 Security Considerations (Production)

When deploying the MySQL backend to production:

1. **Never** use plain-text passwords (the schema uses `bcrypt` in the API)
2. Set a strong `JWT_SECRET` in your `.env`
3. Use HTTPS in production
4. Implement rate limiting on auth endpoints
5. Add CORS allowlist for specific domains
6. Use parameterized queries (already implemented)
7. Sanitize all user inputs
8. Consider adding CSRF protection

---

## 📊 Database Schema

```
users ──┬── orders ── order_items ── menu_items
        │
        └── settings (config key/value pairs)

Views: daily_revenue, popular_items, user_stats
```

---

## 🛠️ Customization

### Add New Pizza

Edit the `menuItems` array in `js/app.js`:

```javascript
{
    id: 13,
    name: 'Your New Pizza',
    description: 'Description here',
    price: 19.99,
    category: 'specialty',
    emoji: '🍕'
}
```

### Change Theme Colors

Edit the CSS variables in `css/styles.css`:

```css
:root {
    --primary: #e74c3c;      /* Main brand color */
    --secondary: #2ecc71;    /* Secondary accent */
    --accent: #f39c12;       /* Highlight color */
    --dark: #2c3e50;         /* Dark backgrounds */
}
```

### Update Business Info

Edit the footer in `index.html` and the settings seed data in `database/schema.sql`.

---

## 📱 Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

---

## 📄 License

This project is open source and available for personal and commercial use.

---

**Built with ❤️ and 🍕**