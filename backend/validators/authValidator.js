// Auth input validation helpers

/**
 * Validate user registration input
 * @param {object} body - req.body
 * @returns {{ valid: boolean, message: string }}
 */
export const validateRegister = (body) => {
  const { name, email, password } = body;

  if (!name || !name.trim()) {
    return { valid: false, message: 'Name is required.' };
  }
  if (!email || !email.trim()) {
    return { valid: false, message: 'Email is required.' };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Please provide a valid email address.' };
  }
  if (!password || password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters.' };
  }

  return { valid: true, message: '' };
};

/**
 * Validate user login input
 * @param {object} body - req.body
 * @returns {{ valid: boolean, message: string }}
 */
export const validateLogin = (body) => {
  const { email, password } = body;

  if (!email || !email.trim()) {
    return { valid: false, message: 'Email is required.' };
  }
  if (!password) {
    return { valid: false, message: 'Password is required.' };
  }

  return { valid: true, message: '' };
};
