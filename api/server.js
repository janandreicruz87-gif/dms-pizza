/* ============================================================
 *  Pizza Palace - Express.js REST API (MySQL)
 *
 *  Usage:
 *    1. Create the database:
 *       mysql -u root -p < database/schema.sql
 *
 *    2. Install dependencies:
 *       npm install express mysql2 cors bcrypt jsonwebtoken
 *
 *    3. Run:
 *       node api/server.js
 *
 *  The API serves all frontend requests when connected to a real
 *  MySQL database instead of localStorage.
 * ============================================================ */

require('dotenv').config?.();

const express = require('express');
const mysql   = require('mysql2/promise');
const cors    = require('cors');
const bcrypt  = require('bcrypt');
const jwt     = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

/* ── Database pool ─────────────────────────────────────────── */
const pool = mysql.createPool({
    host:     process.env.DB_HOST     || 'localhost',
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME     || 'pizza_palace',
    waitForConnections: true,
    connectionLimit: 10
});

/* ── Middleware ────────────────────────────────────────────── */
function auth(req, res, next) {
    const h = req.headers.authorization;
    if (!h?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
    try {
        req.user = jwt.verify(h.split(' ')[1], process.env.JWT_SECRET || 'dev-secret');
        next();
    } catch { res.status(401).json({ error: 'Invalid token' }); }
}

function adminOnly(req, res, next) {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin required' });
    next();
}

/* ===========================================================
 *  AUTH
 * =========================================================== */
app.post('/api/auth/register', async (req, res) => {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
    try {
        const [[existing]] = await pool.query('SELECT id FROM users WHERE email=?', [email]);
        if (existing) return res.status(409).json({ error: 'Email taken' });

        const hash = await bcrypt.hash(password, 10);
        const [r] = await pool.query('INSERT INTO users (name,email,phone,password_hash) VALUES (?,?,?,?)', [name, email, phone, hash]);
        const token = jwt.sign({ id: r.insertId, name, email, role:'user' }, process.env.JWT_SECRET || 'dev-secret', { expiresIn:'7d' });
        res.status(201).json({ token, user: { id: r.insertId, name, email, phone, role:'user' } });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE email=?', [email]);
        if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
        const u = rows[0];
        if (!await bcrypt.compare(password, u.password_hash)) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign({ id:u.id, name:u.name, email:u.email, role:u.role }, process.env.JWT_SECRET || 'dev-secret', { expiresIn:'7d' });
        res.json({ token, user: { id:u.id, name:u.name, email:u.email, phone:u.phone, role:u.role } });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ===========================================================
 *  MENU
 * =========================================================== */
app.get('/api/menu', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM menu_items WHERE is_available=1 ORDER BY name');
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ===========================================================
 *  ORDERS
 * =========================================================== */
app.post('/api/orders', auth, async (req, res) => {
    const { items, total, delivery_address, phone, notes, payment_method } = req.body;
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const [o] = await conn.query(
            'INSERT INTO orders (user_id,subtotal,tax,delivery_fee,total,delivery_address,phone,notes,payment_method) VALUES (0,0,0,0,?,?,?,?,?)',
            [total, delivery_address, phone, notes, payment_method]
        );
        // Fix: use actual user_id
        await conn.query('UPDATE orders SET user_id=? WHERE id=?', [req.user.id, o.insertId]);

        for (const item of items) {
            await conn.query('INSERT INTO order_items (order_id,menu_item_id,quantity,price) VALUES (?,?,?,?)',
                [o.insertId, item.id, item.quantity, item.price]);
        }
        await conn.commit();
        res.status(201).json({ id: o.insertId, message: 'Order created' });
    } catch (e) { await conn.rollback(); res.status(500).json({ error: e.message }); }
    finally { conn.release(); }
});

app.get('/api/orders', auth, async (req, res) => {
    try {
        let sql, params;
        if (req.user.role === 'admin') {
            sql = 'SELECT o.*, u.name AS user_name FROM orders o JOIN users u ON o.user_id=u.id ORDER BY o.created_at DESC';
            params = [];
        } else {
            sql = 'SELECT * FROM orders WHERE user_id=? ORDER BY created_at DESC';
            params = [req.user.id];
        }
        const [rows] = await pool.query(sql, params);
        for (const o of rows) {
            const [items] = await pool.query('SELECT oi.*,mi.name,mi.category FROM order_items oi JOIN menu_items mi ON oi.menu_item_id=mi.id WHERE oi.order_id=?', [o.id]);
            o.items = items;
        }
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/orders/:id/status', auth, adminOnly, async (req, res) => {
    const { status } = req.body;
    if (!['pending','processing','delivered','cancelled'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
    try {
        await pool.query('UPDATE orders SET status=? WHERE id=?', [status, req.params.id]);
        res.json({ message: 'Status updated' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/orders/:id', auth, adminOnly, async (req, res) => {
    try {
        await pool.query('DELETE FROM orders WHERE id=?', [req.params.id]);
        res.json({ message: 'Order deleted' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ===========================================================
 *  USERS
 * =========================================================== */
app.get('/api/users', auth, adminOnly, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id,name,email,phone,role,created_at FROM users ORDER BY created_at DESC');
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/users/:id', auth, async (req, res) => {
    if (req.user.role !== 'admin' && req.user.id !== parseInt(req.params.id)) return res.status(403).json({ error: 'Forbidden' });
    const { name, email, phone } = req.body;
    try {
        await pool.query('UPDATE users SET name=?,email=?,phone=? WHERE id=?', [name, email, phone, req.params.id]);
        res.json({ message: 'Updated' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/users/:id/password', auth, async (req, res) => {
    if (req.user.id !== parseInt(req.params.id)) return res.status(403).json({ error: 'Forbidden' });
    const { currentPassword, newPassword } = req.body;
    try {
        const [[u]] = await pool.query('SELECT password_hash FROM users WHERE id=?', [req.params.id]);
        if (!u) return res.status(404).json({ error: 'Not found' });
        if (!await bcrypt.compare(currentPassword, u.password_hash)) return res.status(401).json({ error: 'Wrong password' });
        const hash = await bcrypt.hash(newPassword, 10);
        await pool.query('UPDATE users SET password_hash=? WHERE id=?', [hash, req.params.id]);
        res.json({ message: 'Password changed' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/users/:id', auth, adminOnly, async (req, res) => {
    try {
        await pool.query('DELETE FROM users WHERE id=?', [req.params.id]);
        res.json({ message: 'Deleted' });
    } catch (e) { res.status(500).json({ error: ee.message }); }
});

/* ===========================================================
 *  SETTINGS
 * =========================================================== */
app.get('/api/settings', auth, adminOnly, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT setting_key, setting_value FROM settings');
        const obj = {}; rows.forEach(r => obj[r.setting_key] = r.setting_value);
        res.json(obj);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/settings', auth, adminOnly, async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        for (const [k, v] of Object.entries(req.body)) {
            await conn.query('INSERT INTO settings (setting_key,setting_value) VALUES (?,?) ON DUPLICATE KEY UPDATE setting_value=?', [k, v, v]);
        }
        await conn.commit();
        res.json({ message: 'Saved' });
    } catch (e) { await conn.rollback(); res.status(500).json({ error: e.message }); }
    finally { conn.release(); }
});

/* ===========================================================
 *  ANALYTICS
 * =========================================================== */
app.get('/api/analytics/overview', auth, adminOnly, async (req, res) => {
    try {
        const [[{ revenue }]] = await pool.query("SELECT COALESCE(SUM(total),0) AS revenue FROM orders WHERE status!='cancelled'");
        const [[{ orders }]]  = await pool.query("SELECT COUNT(*) AS orders FROM orders");
        const [[{ users }]]   = await pool.query("SELECT COUNT(*) AS users FROM users");
        const [[pop]]         = await pool.query("SELECT name FROM popular_items LIMIT 1");
        const [daily]         = await pool.query("SELECT DATE(created_at) AS date, SUM(total) AS revenue FROM orders WHERE status!='cancelled' AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) GROUP BY date ORDER BY date");
        res.json({ revenue:+revenue, orders:+orders, users:+users, popular:pop?.name||'-', daily });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/analytics/categories', auth, adminOnly, async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT category, SUM(total_quantity) AS total_quantity, SUM(total_revenue) AS total_revenue FROM popular_items GROUP BY category");
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/analytics/hourly', auth, adminOnly, async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT HOUR(created_at) AS h, COUNT(*) AS cnt FROM orders GROUP BY h ORDER BY h");
        const hourly = Array(24).fill(0);
        rows.forEach(r => hourly[r.h] = +r.cnt);
        res.json({ hourly });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/analytics/monthly', auth, adminOnly, async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT MONTH(created_at) AS m, SUM(total) AS rev FROM orders WHERE status!='cancelled' AND YEAR(created_at)=YEAR(NOW()) GROUP BY m ORDER BY m");
        const monthly = Array(12).fill(0);
        rows.forEach(r => monthly[r.m - 1] = +r.rev);
        res.json({ monthly });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ===========================================================
 *  SERVE STATIC FILES  (frontend)
 * =========================================================== */
const path = require('path');
app.use(express.static(path.join(__dirname, '..')));

/* ── Start ─────────────────────────────────────────────────── */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🍕 Pizza Palace API running on http://localhost:${PORT}`));