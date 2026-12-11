import { executeSP } from '../config/db.js';

/**
 * GET /api/blogs
 * Public: All published blogs
 */
export const getBlogs = async (_req, res) => {
  try {
    const rows = await executeSP('sp_GetBlogs');
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('[getBlogs]', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch blogs.' });
  }
};

/**
 * GET /api/blogs/:slug
 * Public: Single blog by slug
 */
export const getBlogBySlug = async (req, res) => {
  try {
    const rows = await executeSP('sp_GetBlogBySlug', [req.params.slug]);
    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Blog not found.' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('[getBlogBySlug]', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch blog.' });
  }
};

/**
 * POST /api/admin/blogs
 * Admin: Add blog
 */
export const addBlog = async (req, res) => {
  try {
    const { title, slug, excerpt, content, author, category, image, date } = req.body;

    if (!title || !content || !image) {
      return res.status(400).json({ success: false, message: 'Title, content, and image are required.' });
    }

    const id = `blog-${Date.now()}`;
    const blogSlug = slug || title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const blogDate = date || new Date().toISOString().split('T')[0];

    const rows = await executeSP('sp_AddBlog', [
      id,
      title,
      blogSlug,
      excerpt || null,
      content,
      author || 'Gearnix Team',
      category || 'Gaming Gear',
      image,
      blogDate
    ]);

    res.status(201).json({ success: true, message: 'Blog published successfully.', data: rows[0] });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'A blog with this slug already exists.' });
    }
    console.error('[addBlog]', error.message);
    res.status(500).json({ success: false, message: 'Failed to add blog.' });
  }
};

/**
 * PUT /api/admin/blogs/:id
 * Admin: Update blog
 */
export const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, slug, excerpt, content, author, category, image } = req.body;

    const rows = await executeSP('sp_UpdateBlog', [
      id,
      title || null,
      slug || null,
      excerpt || null,
      content || null,
      author || null,
      category || null,
      image || null
    ]);

    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Blog not found.' });
    }

    res.json({ success: true, message: 'Blog updated successfully.', data: rows[0] });
  } catch (error) {
    console.error('[updateBlog]', error.message);
    res.status(500).json({ success: false, message: 'Failed to update blog.' });
  }
};

/**
 * DELETE /api/admin/blogs/:id
 * Admin: Delete blog
 */
export const deleteBlog = async (req, res) => {
  try {
    await executeSP('sp_DeleteBlog', [req.params.id]);
    res.json({ success: true, message: 'Blog deleted successfully.' });
  } catch (error) {
    console.error('[deleteBlog]', error.message);
    res.status(500).json({ success: false, message: 'Failed to delete blog.' });
  }
};
