// Product input validation helpers

/**
 * Validate add/update product input
 * @param {object} body - req.body
 * @returns {{ valid: boolean, message: string }}
 */
export const validateProduct = (body) => {
  const { title, price, image } = body;

  if (!title || !title.trim()) {
    return { valid: false, message: 'Product title is required.' };
  }
  if (price === undefined || price === null || isNaN(parseFloat(price))) {
    return { valid: false, message: 'A valid product price is required.' };
  }
  if (parseFloat(price) < 0) {
    return { valid: false, message: 'Price cannot be negative.' };
  }
  if (!image || !image.trim()) {
    return { valid: false, message: 'Product image URL is required.' };
  }

  return { valid: true, message: '' };
};
