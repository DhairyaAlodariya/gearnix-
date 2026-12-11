import pool from '../config/db.js';

/**
 * GET /api/admin/dashboard/stats
 * Admin: Real-time aggregated KPIs from MySQL
 */
export const getDashboardStats = async (_req, res) => {
  try {
    const [[usersResult]] = await pool.query('SELECT COUNT(*) AS total_users FROM users');
    const [[ordersResult]] = await pool.query(`
      SELECT
        COUNT(*) AS total_orders,
        IFNULL(SUM(CASE WHEN payment_status = 'Paid' THEN total ELSE 0 END), 0) AS total_revenue
      FROM orders
    `);
    const [[productsResult]] = await pool.query('SELECT COUNT(*) AS total_products FROM products');
    const [[blogsResult]] = await pool.query('SELECT COUNT(*) AS total_blogs FROM blogs');

    res.json({
      success: true,
      data: {
        total_users: usersResult.total_users,
        total_orders: ordersResult.total_orders,
        total_revenue: parseFloat(ordersResult.total_revenue || 0).toFixed(2),
        total_products: productsResult.total_products,
        total_blogs: blogsResult.total_blogs,
      }
    });
  } catch (error) {
    console.error('[getDashboardStats]', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats.' });
  }
};
