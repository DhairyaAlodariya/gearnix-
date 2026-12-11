import { executeSP } from '../config/db.js';

/**
 * GET /api/categories
 * Public: All categories with product count
 */
export const getCategories = async (_req, res) => {
  try {
    const rows = await executeSP('sp_GetCategories');
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('[getCategories]', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch categories.' });
  }
};

/**
 * POST /api/admin/categories
 * Admin: Add category
 */
export const addCategory = async (req, res) => {
  try {
    const { name, slug, image, status } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }

    const id = `cat-${Date.now()}`;
    const categorySlug = slug || name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    const rows = await executeSP('sp_AddCategory', [
      id,
      name,
      categorySlug,
      image || '/images/img-1-3_580x.webp',
      status || 'Active'
    ]);

    res.status(201).json({ success: true, message: 'Category added successfully.', data: rows[0] });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'A category with this slug already exists.' });
    }
    console.error('[addCategory]', error.message);
    res.status(500).json({ success: false, message: 'Failed to add category.' });
  }
};

/**
 * PUT /api/admin/categories/:id
 * Admin: Update category
 */
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, image, status } = req.body;

    const rows = await executeSP('sp_UpdateCategory', [
      id,
      name || null,
      slug || null,
      image || null,
      status || null
    ]);

    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    res.json({ success: true, message: 'Category updated successfully.', data: rows[0] });
  } catch (error) {
    console.error('[updateCategory]', error.message);
    res.status(500).json({ success: false, message: 'Failed to update category.' });
  }
};

/**
 * DELETE /api/admin/categories/:id
 * Admin: Delete category
 */
export const deleteCategory = async (req, res) => {
  try {
    await executeSP('sp_DeleteCategory', [req.params.id]);
    res.json({ success: true, message: 'Category deleted successfully.' });
  } catch (error) {
    console.error('[deleteCategory]', error.message);
    res.status(500).json({ success: false, message: 'Failed to delete category.' });
  }
};
