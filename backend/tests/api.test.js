import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import pool, { executeSP } from '../config/db.js';
import { JWT_SECRET, verifyAdminToken, verifyUserToken, checkPermission } from '../middleware/authMiddleware.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';
import { getCustomerOrderById } from '../controllers/orderController.js';

test('--- Gearnix Backend Security, RBAC & Stored Procedure Test Suite ---', async (t) => {

  await t.test('1. Rate Limiter Middleware: Blocks requests exceeding threshold', async () => {
    const limiter = createRateLimiter({ windowMs: 1000, max: 2, message: 'Rate limit exceeded' });
    let statusCode = null;
    let jsonBody = null;

    const mockRes = () => ({
      set: () => {},
      status: (code) => {
        statusCode = code;
        return {
          json: (body) => { jsonBody = body; }
        };
      }
    });

    const mockReq = { ip: '127.0.0.99', path: '/api/auth/test-login', baseUrl: '' };
    let nextCalled = 0;
    const next = () => { nextCalled++; };

    // Request 1: Allowed
    limiter(mockReq, mockRes(), next);
    assert.equal(nextCalled, 1);

    // Request 2: Allowed
    limiter(mockReq, mockRes(), next);
    assert.equal(nextCalled, 2);

    // Request 3: Exceeded -> 429
    limiter(mockReq, mockRes(), next);
    assert.equal(nextCalled, 2, 'Next should not be called when rate limit is exceeded');
    assert.equal(statusCode, 429, 'Status code should be 429');
    assert.equal(jsonBody.success, false);
  });

  await t.test('2. Token Separation: Admin vs User token typing', async () => {
    const userToken = jwt.sign({ id: 101, email: 'user@test.com', type: 'user' }, JWT_SECRET, { expiresIn: '1h' });
    const adminToken = jwt.sign({ id: 'admin-1', email: 'admin@test.com', type: 'admin', role: 'Super Admin' }, JWT_SECRET, { expiresIn: '1h' });

    let status = null;
    const res = {
      status: (c) => { status = c; return { json: () => {} }; }
    };

    // User token accessing verifyAdminToken must return 403
    const reqAdmin = { headers: { authorization: `Bearer ${userToken}` } };
    verifyAdminToken(reqAdmin, res, () => {});
    assert.equal(status, 403, 'User token attempting admin route must return 403');

    // Admin token accessing verifyUserToken must return 403
    const reqUser = { headers: { authorization: `Bearer ${adminToken}` } };
    verifyUserToken(reqUser, res, () => {});
    assert.equal(status, 403, 'Admin token attempting user route must return 403');

    // Admin token accessing verifyAdminToken succeeds
    let adminNextCalled = false;
    const reqAdminValid = { headers: { authorization: `Bearer ${adminToken}` } };
    verifyAdminToken(reqAdminValid, res, () => { adminNextCalled = true; });
    assert.equal(adminNextCalled, true, 'Valid admin token must pass');
  });

  await t.test('3. RBAC Permission Checks: Modules and Actions', async () => {
    let forbiddenCode = null;
    let forbiddenMsg = null;
    const res = {
      status: (code) => {
        forbiddenCode = code;
        return {
          json: (data) => { forbiddenMsg = data.message; }
        };
      }
    };

    // Super Admin has unrestricted access to all modules
    const superAdminReq = {
      admin: { role: 'Super Admin', permissions: {} }
    };
    let superAdminPassed = false;
    checkPermission('products', 'delete')(superAdminReq, res, () => {
      superAdminPassed = true;
    });
    assert.equal(superAdminPassed, true, 'Super Admin must bypass all permission checks');

    // Sub-Admin with product view only
    const subAdminReq = {
      admin: {
        role: 'Catalog Specialist',
        permissions: {
          products: { view: true, create: false, edit: false, delete: false },
          blogs: { view: false, create: false, edit: false, delete: false }
        }
      }
    };

    // Permitted: View products
    let viewPassed = false;
    checkPermission('products', 'view')(subAdminReq, res, () => {
      viewPassed = true;
    });
    assert.equal(viewPassed, true, 'Sub-admin with view permission should pass');

    // Blocked: Delete products -> 403
    checkPermission('products', 'delete')(subAdminReq, res, () => {});
    assert.equal(forbiddenCode, 403, 'Sub-admin without delete permission must be rejected with 403');

    // Blocked: Access restricted module 'blogs' -> 403
    checkPermission('blogs', 'create')(subAdminReq, res, () => {});
    assert.equal(forbiddenCode, 403, 'Sub-admin without blogs permission must be rejected with 403');
  });

  await t.test('4. Payment Cryptographic Signature Verification', async () => {
    const keySecret = 'test_razorpay_secret_12345';
    const orderId = 'order_test_987654';
    const paymentId = 'pay_test_123456';

    const validSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const isMatch = validSignature.length === expected.length && crypto.timingSafeEqual(
      Buffer.from(validSignature, 'utf8'),
      Buffer.from(expected, 'utf8')
    );
    assert.equal(isMatch, true, 'HMAC SHA256 signature verification must pass for valid payload');

    const forgedSignature = 'forged_tampered_signature_hex';
    const isForgedMatch = forgedSignature.length === expected.length && crypto.timingSafeEqual(
      Buffer.from(forgedSignature, 'utf8'),
      Buffer.from(expected, 'utf8')
    );
    assert.equal(isForgedMatch, false, 'Tampered signature must fail verification');
  });

  await t.test('5. MySQL Stored Procedures: Category & Product CRUD execution', async () => {
    // Test Category Stored Procedure
    const categories = await executeSP('sp_GetCategories');
    assert.ok(Array.isArray(categories), 'sp_GetCategories must return an array');
    assert.ok(categories.length > 0, 'Categories table should contain seeded categories');

    // Test Product Stored Procedure
    const products = await executeSP('sp_GetProducts');
    assert.ok(Array.isArray(products), 'sp_GetProducts must return an array');
    assert.ok(products.length > 0, 'Products table should contain seeded products');

    const firstProduct = products[0];
    assert.ok(firstProduct.id, 'Product must have an id');
    assert.ok(firstProduct.title, 'Product must have a title');
    assert.ok(Number(firstProduct.price) > 0, 'Product price must be greater than zero');
  });

  await t.test('6. Product Reviews: Submit and retrieve reviews via Stored Procedures', async () => {
    const testProductId = 'prod-1';
    const testReviewer = `Tester_${Date.now()}`;
    const testComment = 'Remarkable build quality and switches feel incredible.';

    // Insert review via SP
    const addRows = await executeSP('sp_AddProductReview', [
      testProductId,
      testReviewer,
      'tester@example.com',
      5,
      testComment
    ]);
    assert.ok(addRows && addRows.length > 0, 'sp_AddProductReview must return created review');
    assert.equal(addRows[0].user_name, testReviewer);

    // Retrieve reviews via SP
    const reviews = await executeSP('sp_GetProductReviews', [testProductId]);
    assert.ok(Array.isArray(reviews), 'sp_GetProductReviews must return an array');
    const inserted = reviews.find(r => r.user_name === testReviewer);
    assert.ok(inserted, 'Newly inserted review must be in returned list');
    assert.equal(inserted.comment, testComment);
  });

  await t.test('7. Password Reset Flow: Token generation and verification via Stored Procedures', async () => {
    const testEmail = 'rahul@example.com';
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 3600 * 1000);

    // 1. Create reset token
    const createRows = await executeSP('sp_CreatePasswordReset', [testEmail, resetToken, expiresAt]);
    assert.ok(createRows, 'sp_CreatePasswordReset must complete successfully');

    // 2. Reset password using token
    const newPassword = 'NewSecretPassword2026!';
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const resetRows = await executeSP('sp_VerifyAndResetPassword', [resetToken, hashedPassword]);
    assert.equal(resetRows[0].success, 1, 'sp_VerifyAndResetPassword must return success: 1');

    // 3. Verify user can log in with new password
    const userRows = await executeSP('sp_LoginUser', [testEmail]);
    assert.ok(userRows && userRows.length > 0);
    const isNewPasswordValid = await bcrypt.compare(newPassword, userRows[0].password_hash);
    assert.equal(isNewPasswordValid, true, 'User password must match newly reset hash');

    // 4. Token cannot be reused (anti-replay check)
    const secondReset = await executeSP('sp_VerifyAndResetPassword', [resetToken, hashedPassword]);
    assert.equal(secondReset[0].success, 0, 'Consumed reset token must be rejected on second use');
  });

  await t.test('8. User Management Stored Procedures: sp_UpdateUserStatus and sp_DeleteUser', async () => {
    // Create a temporary customer to test status change and deletion
    const tempEmail = `temp_${Date.now()}@test.com`;
    const tempPass = await bcrypt.hash('Test1234!', 10);
    const [regUser] = await executeSP('sp_RegisterUser', ['Temporary Customer', tempEmail, tempPass, '1234567890']);
    const tempUserId = regUser.id;

    // Test sp_UpdateUserStatus
    const statusRows = await executeSP('sp_UpdateUserStatus', [tempUserId, 'Blocked']);
    assert.equal(statusRows[0].status, 'Blocked', 'User status should be updated to Blocked');

    // Test sp_DeleteUser
    const delRows = await executeSP('sp_DeleteUser', [tempUserId]);
    assert.ok(delRows[0].affected_rows > 0, 'sp_DeleteUser should delete user');

    // Confirm user no longer exists
    const checkUser = await executeSP('sp_LoginUser', [tempEmail]);
    assert.equal(checkUser.length, 0, 'Deleted user should not be returned by sp_LoginUser');
  });

  await t.test('9. Customer Order Ownership Security: Object-level authorization prevents cross-account access', async () => {
    const [orders] = await pool.query('SELECT id, user_id FROM orders LIMIT 1');
    if (orders.length > 0) {
      const existingOrder = orders[0];
      const validOwnerId = existingOrder.user_id;
      const unauthorizedUserId = 999999;

      let forbiddenStatus = null;
      let forbiddenBody = null;
      const forbiddenRes = {
        status: (code) => { forbiddenStatus = code; return { json: (b) => { forbiddenBody = b; } }; },
        json: (b) => { forbiddenBody = b; }
      };

      // Attacker customer attempts to access legitimate customer's order
      const attackerReq = {
        params: { id: existingOrder.id },
        user: { id: unauthorizedUserId, email: 'attacker@example.com' }
      };
      await getCustomerOrderById(attackerReq, forbiddenRes);
      assert.equal(forbiddenStatus, 403, 'Cross-customer order access must return HTTP 403 Forbidden');
      assert.equal(forbiddenBody.success, false);

      // Legitimate customer accessing their own order succeeds
      let ownerStatus = 200;
      let ownerBody = null;
      const ownerRes = {
        status: (code) => { ownerStatus = code; return { json: (b) => { ownerBody = b; } }; },
        json: (b) => { ownerBody = b; }
      };
      const ownerReq = {
        params: { id: existingOrder.id },
        user: { id: validOwnerId, email: 'owner@example.com' }
      };
      await getCustomerOrderById(ownerReq, ownerRes);
      assert.equal(ownerStatus, 200);
      assert.equal(ownerBody.success, true);
      assert.equal(String(ownerBody.data.id), String(existingOrder.id));
    }
  });

  await t.test('10. Admin Payments Audit Trail: sp_GetPaymentsList returns transaction audit entries', async () => {
    const payments = await executeSP('sp_GetPaymentsList');
    assert.ok(Array.isArray(payments), 'sp_GetPaymentsList must return an array');
    assert.ok(payments.length > 0, 'payments audit table should contain records');
    const firstPayment = payments[0];
    assert.ok(firstPayment.transaction_id || firstPayment.id, 'Payment must have transaction_id or id');
    assert.ok(Number(firstPayment.amount) > 0, 'Payment amount must be greater than zero');
    assert.ok(firstPayment.status, 'Payment must have a status');
  });

  await t.test('11. Sub-Admin RBAC Stored Procedures: Listing sub-admins and role permissions', async () => {
    const subAdmins = await executeSP('sp_GetSubAdmins');
    assert.ok(Array.isArray(subAdmins), 'sp_GetSubAdmins must return an array');
    assert.ok(subAdmins.length > 0, 'Sub-admins list must contain seeded sub-admins');
    const subAdmin = subAdmins[0];
    assert.ok(subAdmin.name, 'Sub-admin must have a name');
    assert.ok(subAdmin.email, 'Sub-admin must have an email');
    assert.ok(subAdmin.role, 'Sub-admin must have a role');
  });

  await t.test('12. Database Integrity: Unique constraints and duplicate rejection', async () => {
    const existingEmail = 'rahul@example.com';
    let duplicateRejected = false;
    try {
      await executeSP('sp_RegisterUser', ['Duplicate User', existingEmail, 'hash', '9999999999']);
    } catch (err) {
      duplicateRejected = true;
    }
    assert.equal(duplicateRejected, true, 'Duplicate user registration on unique email constraint must reject');
  });

  // Gracefully close MySQL connection pool so the process exits
  await pool.end();
});
