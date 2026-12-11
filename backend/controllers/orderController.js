import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import Razorpay from 'razorpay';
import pool, { executeSP } from '../config/db.js';
import { JWT_SECRET } from '../middleware/authMiddleware.js';
import { requireEnv } from '../config/env.js';

const CHECKOUT_TOKEN_TTL = '15m';

function getRazorpayClient() {
  return new Razorpay({
    key_id: requireEnv('RAZORPAY_KEY_ID'),
    key_secret: requireEnv('RAZORPAY_KEY_SECRET')
  });
}

async function getCanonicalItems(items, db = pool, lockRows = false) {
  if (!Array.isArray(items) || items.length === 0) {
    const error = new Error('At least one item is required.');
    error.status = 400;
    throw error;
  }

  const quantities = new Map();
  for (const item of items) {
    const id = item.id || item.product_id;
    const quantity = Number.parseInt(item.quantity ?? item.qty, 10);
    if (!id || !Number.isInteger(quantity) || quantity < 1) {
      const error = new Error('Each order item must include a product id and a positive quantity.');
      error.status = 400;
      throw error;
    }
    quantities.set(String(id), (quantities.get(String(id)) || 0) + quantity);
  }

  const productIds = [...quantities.keys()];
  const placeholders = productIds.map(() => '?').join(', ');
  const [products] = await db.query(
    `SELECT id, title, price, image, stock, status FROM products WHERE id IN (${placeholders}) OR title IN (${placeholders})${lockRows ? ' FOR UPDATE' : ''}`,
    [...productIds, ...productIds]
  );

  const productById = new Map();
  for (const product of products) {
    productById.set(String(product.id), product);
    productById.set(product.title.toLowerCase(), product);
  }

  const canonicalItems = [];
  for (const [key, quantity] of quantities.entries()) {
    const product = productById.get(key) || productById.get(key.toLowerCase());
    if (!product) {
      const error = new Error(`Product '${key}' is unavailable.`);
      error.status = 400;
      throw error;
    }
    if (product.status !== 'Active' || Number(product.stock) < quantity) {
      const error = new Error(`Product '${product.title}' is unavailable in the requested quantity.`);
      error.status = 400;
      throw error;
    }
    canonicalItems.push({
      id: product.id,
      title: product.title,
      price: Number(product.price),
      quantity,
      image: product.image || ''
    });
  }

  const total = canonicalItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { items: canonicalItems, total: Number(total.toFixed(2)) };
}

function verifyCheckoutToken(token, userId, expectedType) {
  const payload = jwt.verify(token, JWT_SECRET);
  if (payload.type !== expectedType || payload.userId !== userId) {
    const error = new Error('This checkout session is invalid for the current user.');
    error.status = 403;
    throw error;
  }
  return payload;
}

/** POST /api/orders/create */
export const createOrder = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { customer_name, customer_email, customer_phone, shipping_address, payment_method, payment_token, items } = req.body;
    if (!customer_name || !customer_email || !shipping_address) {
      connection.release();
      return res.status(400).json({ success: false, message: 'Customer name, email, and shipping address are required.' });
    }

    const isCashOnDelivery = payment_method === 'Cash on Delivery';
    let checkout;
    let paymentStatus;
    let razorpayOrderId = null;
    let razorpayPaymentId = null;
    if (!isCashOnDelivery && !payment_token) {
      connection.release();
      return res.status(400).json({ success: false, message: 'A verified payment is required for online orders.' });
    }

    await connection.beginTransaction();
    if (isCashOnDelivery) {
      checkout = await getCanonicalItems(items, connection, true);
      paymentStatus = 'Pending';
    } else {
      const payment = verifyCheckoutToken(payment_token, req.user.id, 'payment');
      checkout = await getCanonicalItems(payment.items, connection, true);
      if (checkout.total !== Number(payment.total)) {
        const error = new Error('Product pricing changed. Please start checkout again.');
        error.status = 409;
        throw error;
      }
      paymentStatus = 'Paid';
      razorpayOrderId = payment.razorpayOrderId;
      razorpayPaymentId = payment.razorpayPaymentId;

      const [existingOrders] = await connection.query('SELECT id FROM orders WHERE razorpay_payment_id = ? LIMIT 1', [razorpayPaymentId]);
      if (existingOrders.length > 0) {
        const error = new Error('This payment has already been used for an order.');
        error.status = 409;
        throw error;
      }
    }

    const orderId = `ord-${crypto.randomUUID()}`;
    const orderNumber = `ORD-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    const [spResults] = await connection.query('CALL sp_CreateOrder(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
      orderId, orderNumber, req.user.id, customer_name, customer_email, customer_phone || null, shipping_address,
      payment_method || 'Razorpay', paymentStatus, razorpayOrderId, razorpayPaymentId,
      checkout.total, 0, checkout.total, JSON.stringify(checkout.items)
    ]);

    // Insert atomic payment audit record into payments table
    const transactionRef = razorpayPaymentId || `cod_${orderNumber}`;
    await connection.query(
      `INSERT INTO payments (order_id, payment_method, transaction_id, gateway_order_id, amount, currency, status)
       VALUES (?, ?, ?, ?, ?, 'INR', ?)`,
      [orderId, payment_method || 'Razorpay', transactionRef, razorpayOrderId, checkout.total, paymentStatus]
    );

    // Atomically decrement stock in catalog for purchased products
    for (const item of checkout.items) {
      const [updateResult] = await connection.query(
        'UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?',
        [item.quantity, item.id, item.quantity]
      );
      if (updateResult.affectedRows !== 1) {
        const error = new Error(`Product '${item.title}' is no longer available in the requested quantity.`);
        error.status = 409;
        throw error;
      }
    }

    await connection.commit();
    connection.release();

    const createdOrder = Array.isArray(spResults) && spResults.length > 0 ? spResults[0][0] : {};

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      data: { ...createdOrder, order_number: orderNumber }
    });
  } catch (error) {
    if (connection) {
      try { await connection.rollback(); } catch {}
      connection.release();
    }
    console.error('[createOrder]', error.message);
    return res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Failed to create order.' });
  }
};

/** GET /api/admin/orders */
export const getAdminOrders = async (_req, res) => {
  try {
    res.json({ success: true, data: await executeSP('sp_GetOrdersList') });
  } catch (error) {
    console.error('[getAdminOrders]', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch orders.' });
  }
};

/** GET /api/admin/payments */
export const getAdminPayments = async (_req, res) => {
  try {
    const rows = await executeSP('sp_GetPaymentsList');
    res.json({ success: true, data: rows || [] });
  } catch (error) {
    console.error('[getAdminPayments]', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch payments.' });
  }
};

/** GET /api/orders/customer/:id (Customer object-level authorization check) */
export const getCustomerOrderById = async (req, res) => {
  try {
    let [results] = await pool.query('CALL sp_GetOrderDetails(?)', [req.params.id]);
    let order = results[0]?.[0];
    let items = results[1] || [];

    if (!order) {
      const [byNum] = await pool.query('SELECT id FROM orders WHERE order_number = ? LIMIT 1', [req.params.id]);
      if (byNum && byNum.length > 0) {
        [results] = await pool.query('CALL sp_GetOrderDetails(?)', [byNum[0].id]);
        order = results[0]?.[0];
        items = results[1] || [];
      }
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Ownership check: Customer can only access their own order
    if (String(order.user_id) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: 'Forbidden: You do not have permission to view this order.' });
    }

    res.json({ success: true, data: { ...order, items } });
  } catch (error) {
    console.error('[getCustomerOrderById]', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch customer order.' });
  }
};

/** GET /api/admin/orders/:id */
export const getAdminOrderById = async (req, res) => {
  try {
    let [results] = await pool.query('CALL sp_GetOrderDetails(?)', [req.params.id]);
    let order = results[0]?.[0];

    // If not found by primary key ID, lookup by order_number
    if (!order) {
      const [byNum] = await pool.query('SELECT id FROM orders WHERE order_number = ? LIMIT 1', [req.params.id]);
      if (byNum && byNum.length > 0) {
        [results] = await pool.query('CALL sp_GetOrderDetails(?)', [byNum[0].id]);
        order = results[0]?.[0];
      }
    }

    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, data: { ...order, items: results[1] || [] } });
  } catch (error) {
    console.error('[getAdminOrderById]', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch order details.' });
  }
};

/** PATCH /api/admin/orders/:id/status */
export const updateOrderStatus = async (req, res) => {
  try {
    const { order_status } = req.body;
    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!order_status || !validStatuses.includes(order_status)) {
      return res.status(400).json({ success: false, message: `Invalid status. Valid: ${validStatuses.join(', ')}` });
    }
    const rows = await executeSP('sp_UpdateOrderStatus', [req.params.id, order_status]);
    if (!rows || rows.length === 0) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, message: `Order status updated to '${order_status}'.`, data: rows[0] });
  } catch (error) {
    console.error('[updateOrderStatus]', error.message);
    res.status(500).json({ success: false, message: 'Failed to update order status.' });
  }
};

/** GET /api/orders/my-orders */
export const getUserOrders = async (req, res) => {
  try {
    const rows = await executeSP('sp_GetUserOrders', [req.user.id]);
    const ordersMap = new Map();
    for (const row of rows) {
      if (!ordersMap.has(row.id)) {
        ordersMap.set(row.id, {
          id: row.id, order_number: row.order_number, user_id: row.user_id, customer_name: row.customer_name,
          customer_email: row.customer_email, customer_phone: row.customer_phone, shipping_address: row.shipping_address,
          payment_method: row.payment_method, payment_status: row.payment_status, razorpay_order_id: row.razorpay_order_id,
          razorpay_payment_id: row.razorpay_payment_id, subtotal: parseFloat(row.subtotal) || 0,
          shipping: parseFloat(row.shipping) || 0, total: parseFloat(row.total) || 0,
          order_status: row.order_status, created_at: row.created_at, items: []
        });
      }
      if (row.product_id) ordersMap.get(row.id).items.push({
        product_id: row.product_id, title: row.item_title, price: parseFloat(row.item_price) || 0,
        quantity: row.quantity || 1, image: row.item_image || ''
      });
    }
    res.json({ success: true, data: [...ordersMap.values()] });
  } catch (error) {
    console.error('[getUserOrders]', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch orders.' });
  }
};

/** POST /api/orders/razorpay-create */
export const createRazorpayOrder = async (req, res) => {
  try {
    const checkout = await getCanonicalItems(req.body.items);
    const receipt = String(req.body.receipt || `rcpt_${Date.now()}`).slice(0, 40);
    const razorpayOrder = await getRazorpayClient().orders.create({
      amount: Math.round(checkout.total * 100), currency: 'INR', receipt
    });
    const checkoutToken = jwt.sign({
      type: 'checkout', userId: req.user.id, items: checkout.items, total: checkout.total,
      razorpayOrderId: razorpayOrder.id
    }, JWT_SECRET, { expiresIn: CHECKOUT_TOKEN_TTL });
    res.json({
      success: true,
      data: {
        id: razorpayOrder.id, amount: razorpayOrder.amount, currency: razorpayOrder.currency,
        key_id: requireEnv('RAZORPAY_KEY_ID'), checkout_token: checkoutToken
      }
    });
  } catch (error) {
    console.error('[createRazorpayOrder]', error.message);
    res.status(error.status || 502).json({ success: false, message: error.status ? error.message : 'Unable to start payment. Please try again.' });
  }
};

/** POST /api/orders/verify-payment */
export const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, checkout_token } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !checkout_token) {
      return res.status(400).json({ success: false, message: 'Payment verification details are required.' });
    }
    const checkout = verifyCheckoutToken(checkout_token, req.user.id, 'checkout');
    if (checkout.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({ success: false, message: 'Payment order does not match this checkout session.' });
    }
    const expected = crypto.createHmac('sha256', requireEnv('RAZORPAY_KEY_SECRET'))
      .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
    const validSignature = razorpay_signature.length === expected.length && crypto.timingSafeEqual(
      Buffer.from(razorpay_signature, 'utf8'), Buffer.from(expected, 'utf8')
    );
    if (!validSignature) return res.status(400).json({ success: false, message: 'Invalid payment signature.' });

    const paymentToken = jwt.sign({
      type: 'payment', userId: req.user.id, items: checkout.items, total: checkout.total,
      razorpayOrderId: razorpay_order_id, razorpayPaymentId: razorpay_payment_id
    }, JWT_SECRET, { expiresIn: CHECKOUT_TOKEN_TTL });
    res.json({ success: true, data: { payment_token: paymentToken } });
  } catch (error) {
    console.error('[verifyRazorpayPayment]', error.message);
    res.status(error.status || 400).json({ success: false, message: error.status ? error.message : 'Payment verification failed.' });
  }
};
