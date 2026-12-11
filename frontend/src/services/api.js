const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  const config = {
    ...options,
    headers,
    credentials: 'include'
  };

  const response = await fetch(url, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.message || `Request failed with status ${response.status}`;
    const error = new Error(errorMsg);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  auth: {
    adminLogin: (email, password) =>
      request('/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      }),

    userRegister: (userData) =>
      request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
      }),

    userLogin: (email, password) =>
      request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      }),

    getUserProfile: () =>
      request('/auth/me', {
        method: 'GET',
        useUserToken: true
      }),

    getAdminProfile: () => request('/admin/auth/me'),

    logoutUser: () => request('/auth/logout', { method: 'POST' }),

    logoutAdmin: () => request('/admin/auth/logout', { method: 'POST' }),

    forgotPassword: (email) =>
      request('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email })
      }),

    resetPassword: (token, new_password) =>
      request('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, new_password })
      })
  },

  categories: {
    getAll: () => request('/categories'),
    create: (data) =>
      request('/admin/categories', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    update: (id, data) =>
      request(`/admin/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      }),
    delete: (id) =>
      request(`/admin/categories/${id}`, {
        method: 'DELETE'
      })
  },

  products: {
    getAll: () => request('/products'),
    getById: (id) => request(`/products/${id}`),
    getReviews: (id) => request(`/products/${id}/reviews`),
    addReview: (id, data) =>
      request(`/products/${id}/reviews`, {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    create: (data) =>
      request('/admin/products', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    update: (id, data) =>
      request(`/admin/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      }),
    delete: (id) =>
      request(`/admin/products/${id}`, {
        method: 'DELETE'
      })
  },

  blogs: {
    getAll: () => request('/blogs'),
    getBySlug: (slug) => request(`/blogs/${slug}`),
    create: (data) =>
      request('/admin/blogs', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    update: (id, data) =>
      request(`/admin/blogs/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      }),
    delete: (id) =>
      request(`/admin/blogs/${id}`, {
        method: 'DELETE'
      })
  },

  orders: {
    createRazorpayOrder: (items, receipt) =>
      request('/orders/razorpay-create', {
        method: 'POST',
        body: JSON.stringify({ items, receipt }),
        useUserToken: true
      }),

    verifyPayment: (razorpay_order_id, razorpay_payment_id, razorpay_signature, checkout_token) =>
      request('/orders/verify-payment', {
        method: 'POST',
        body: JSON.stringify({ razorpay_order_id, razorpay_payment_id, razorpay_signature, checkout_token }),
        useUserToken: true
      }),

    create: (orderData) =>
      request('/orders/create', {
        method: 'POST',
        body: JSON.stringify(orderData),
        useUserToken: true
      }),

    getMyOrders: () =>
      request('/orders/my-orders', {
        method: 'GET',
        useUserToken: true
      }),

    getAllAdmin: () => request('/admin/orders'),
    getByIdAdmin: (id) => request(`/admin/orders/${id}`),
    updateStatus: (id, order_status) =>
      request(`/admin/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ order_status })
      })
  },

  users: {
    getAllAdmin: () => request('/admin/users'),
    updateStatus: (id, status) =>
      request(`/admin/users/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      }),
    deleteAdmin: (id) =>
      request(`/admin/users/${id}`, {
        method: 'DELETE'
      })
  },

  subAdmins: {
    getAllAdmin: () => request('/admin/sub-admins'),
    create: (data) =>
      request('/admin/sub-admins', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    update: (id, data) =>
      request(`/admin/sub-admins/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      }),
    delete: (id) =>
      request(`/admin/sub-admins/${id}`, {
        method: 'DELETE'
      }),
    updatePermissions: (id, permissions) =>
      request(`/admin/sub-admins/${id}/permissions`, {
        method: 'PUT',
        body: JSON.stringify({ permissions })
      })
  },

  dashboard: {
    getStats: () => request('/admin/dashboard/stats')
  }
};

export default api;
