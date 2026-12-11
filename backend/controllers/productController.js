import { executeSP } from '../config/db.js';
import { validateProduct } from '../validators/productValidator.js';

/**
 * GET /api/products
 * Public: All products with category name
 */
export const getProducts = async (_req, res) => {
  try {
    const rows = await executeSP('sp_GetProducts');
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('[getProducts]', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch products.' });
  }
};

/**
 * GET /api/products/:id
 * Public: Single product details
 */
export const getProductById = async (req, res) => {
  try {
    const rows = await executeSP('sp_GetProductById', [req.params.id]);
    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('[getProductById]', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch product.' });
  }
};

/**
 * POST /api/admin/products
 * Admin: Add product
 */
export const addProduct = async (req, res) => {
  try {
    const { title, handle, category_id, price, compare_price, image, stock, status, description, specs } = req.body;

    const validation = validateProduct(req.body);
    if (!validation.valid) return res.status(400).json({ success: false, message: validation.message });
    const parsedStock = stock === undefined || stock === '' ? 10 : Number.parseInt(stock, 10);
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      return res.status(400).json({ success: false, message: 'Stock must be a non-negative whole number.' });
    }

    const id = `prod-${Date.now()}`;
    const productHandle = handle || title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const specsJson = specs ? JSON.stringify(specs) : null;

    const rows = await executeSP('sp_AddProduct', [
      id,
      title,
      productHandle,
      category_id || null,
      parseFloat(price),
      compare_price ? parseFloat(compare_price) : null,
      image,
      parsedStock,
      status || 'Active',
      description || null,
      specsJson
    ]);

    res.status(201).json({ success: true, message: 'Product added successfully.', data: rows[0] });
  } catch (error) {
    console.error('[addProduct]', error.message);
    res.status(500).json({ success: false, message: 'Failed to add product.' });
  }
};

/**
 * PUT /api/admin/products/:id
 * Admin: Update product
 */
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, category_id, price, compare_price, image, stock, status, description } = req.body;

    if (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
      return res.status(400).json({ success: false, message: 'Price must be a non-negative number.' });
    }
    if (stock !== undefined && (!Number.isInteger(Number(stock)) || Number(stock) < 0)) {
      return res.status(400).json({ success: false, message: 'Stock must be a non-negative whole number.' });
    }

    const rows = await executeSP('sp_UpdateProduct', [
      id,
      title || null,
      category_id || null,
      price !== undefined ? parseFloat(price) : null,
      compare_price !== undefined ? (compare_price ? parseFloat(compare_price) : null) : null,
      image || null,
      stock !== undefined ? parseInt(stock) : null,
      status || null,
      description || null
    ]);

    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    res.json({ success: true, message: 'Product updated successfully.', data: rows[0] });
  } catch (error) {
    console.error('[updateProduct]', error.message);
    res.status(500).json({ success: false, message: 'Failed to update product.' });
  }
};

/**
 * DELETE /api/admin/products/:id
 * Admin: Delete product
 */
export const deleteProduct = async (req, res) => {
  try {
    await executeSP('sp_DeleteProduct', [req.params.id]);
    res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error) {
    console.error('[deleteProduct]', error.message);
    res.status(500).json({ success: false, message: 'Failed to delete product.' });
  }
};

/**
 * GET /api/products/:id/reviews
 * Public: Get reviews for a product
 */
export const getProductReviews = async (req, res) => {
  try {
    const rows = await executeSP('sp_GetProductReviews', [req.params.id]);
    res.json({ success: true, data: rows || [] });
  } catch (error) {
    console.error('[getProductReviews]', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch reviews.' });
  }
};

/**
 * POST /api/products/:id/reviews
 * Public/User: Submit a review for a product
 */
export const addProductReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    if (!comment || !comment.trim()) {
      return res.status(400).json({ success: false, message: 'A review comment is required.' });
    }

    const numericRating = Math.max(1, Math.min(5, parseInt(rating, 10) || 5));
    const rows = await executeSP('sp_AddProductReview', [
      id,
      req.user.name,
      req.user.email,
      numericRating,
      comment.trim()
    ]);

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully!',
      data: rows[0]
    });
  } catch (error) {
    console.error('[addProductReview]', error.message);
    res.status(500).json({ success: false, message: 'Failed to submit review.' });
  }
};
