import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import newArrivals from '../data/newArrivals.js';
import api from '../services/api.js';

const AdminContext = createContext();

export function AdminProvider({ children }) {
  // Loading and error states
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Admin Auth State
  const [adminUser, setAdminUser] = useState(null);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  // Current Storefront User
  const [currentUser, setCurrentUser] = useState(null);

  // Fallback initial categories
  const fallbackCategories = [
    { id: 'cat-1', name: 'Keyboards', slug: 'keyboards', image: '/images/img-1-3_580x.webp', productCount: 4, status: 'Active' },
    { id: 'cat-2', name: 'Gaming Mouse', slug: 'mouse', image: '/images/img-1-4_580x.webp', productCount: 4, status: 'Active' },
    { id: 'cat-3', name: 'Headphones', slug: 'headphones', image: '/images/img-1-5_580x.webp', productCount: 4, status: 'Active' },
    { id: 'cat-4', name: 'Gaming Controllers', slug: 'controllers', image: '/images/img-1-6_580x.webp', productCount: 4, status: 'Active' },
  ];

  // Fallback initial products
  const fallbackProducts = [
    ...newArrivals.headphone.map((p, i) => ({
      id: `prod-hp-${i + 1}`,
      title: p.title,
      category: 'Headphones',
      categorySlug: 'headphones',
      price: parseFloat(p.price.replace('$', '')),
      comparePrice: p.comparePrice ? parseFloat(p.comparePrice.replace('$', '')) : null,
      image: p.image,
      stock: 35 - i * 5,
      catalogBacked: false,
      status: 'In Stock',
      rating: 4.8,
      createdAt: '2026-09-15'
    })),
    ...newArrivals.keyboard.map((p, i) => ({
      id: `prod-kb-${i + 1}`,
      title: p.title,
      category: 'Keyboards',
      categorySlug: 'keyboards',
      price: parseFloat(p.price.replace('$', '')),
      comparePrice: p.comparePrice ? parseFloat(p.comparePrice.replace('$', '')) : null,
      image: p.image,
      stock: 22 - i * 4,
      catalogBacked: false,
      status: 'In Stock',
      rating: 4.9,
      createdAt: '2026-09-18'
    })),
    ...newArrivals.mouse.map((p, i) => ({
      id: `prod-ms-${i + 1}`,
      title: p.title,
      category: 'Gaming Mouse',
      categorySlug: 'mouse',
      price: parseFloat(p.price.replace('$', '')),
      comparePrice: p.comparePrice ? parseFloat(p.comparePrice.replace('$', '')) : null,
      image: p.image,
      stock: 45 - i * 8,
      catalogBacked: false,
      status: 'In Stock',
      rating: 4.7,
      createdAt: '2026-09-20'
    })),
    ...newArrivals.controller.map((p, i) => ({
      id: `prod-ct-${i + 1}`,
      title: p.title,
      category: 'Gaming Controllers',
      categorySlug: 'controllers',
      price: parseFloat(p.price.replace('$', '')),
      comparePrice: p.comparePrice ? parseFloat(p.comparePrice.replace('$', '')) : null,
      image: p.image,
      stock: 18 - i * 3,
      catalogBacked: false,
      status: i === 3 ? 'Low Stock' : 'In Stock',
      rating: 4.6,
      createdAt: '2026-09-22'
    }))
  ];

  // Fallback initial blogs
  const defaultBlogs = [
    {
      id: 'blog-1',
      title: 'Top 5 Mechanical Keyboards for Esports in 2026',
      author: 'Admin Vance',
      category: 'Hardware',
      date: '2026-09-24',
      views: 3420,
      status: 'Published',
      image: '/images/IMG_9-min_802x604_crop_center.webp',
      content: 'Choosing the right mechanical switches and polling rate gives you a distinct advantage in ultra-competitive FPS titles.'
    },
    {
      id: 'blog-2',
      title: 'Wireless vs Wired Gaming Mice: Has Latency Finally Died?',
      author: 'Liam Connor',
      category: 'Analysis',
      date: '2026-09-20',
      views: 2850,
      status: 'Published',
      image: '/images/IMG_8-min_802x604_crop_center.webp',
      content: 'Modern 8000Hz hyper-polling wireless sensors now outperform traditional USB cables in response benchmarks.'
    },
    {
      id: 'blog-3',
      title: 'Ergonomics & Spatial Audio: How Pro Gamers Train',
      author: 'Dr. Evelyn Reed',
      category: 'Guides',
      date: '2026-09-15',
      views: 1980,
      status: 'Published',
      image: '/images/IMG_7-min_802x604_crop_center.webp',
      content: 'Spatial 7.1 audio soundstages and ergonomic setups prevent fatigue during intense marathon tournament play.'
    }
  ];

  // States
  const [categories, setCategories] = useState(fallbackCategories);
  const [products, setProducts] = useState(fallbackProducts);
  const [blogs, setBlogs] = useState(defaultBlogs);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [subAdmins, setSubAdmins] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);

  // Helper mappers for MySQL shapes -> Frontend shapes
  const mapCategory = (c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    image: c.image || '/images/img-1-3_580x.webp',
    status: c.status || 'Active',
    productCount: parseInt(c.product_count ?? c.productCount ?? 0)
  });

  const resolveCategorySlug = (catName, rawSlug) => {
    if (rawSlug) {
      const s = String(rawSlug).toLowerCase().trim();
      if (['keyboards', 'mouse', 'headphones', 'controllers'].includes(s)) return s;
      if (s.includes('mouse') || s.includes('mice')) return 'mouse';
      if (s.includes('headphone')) return 'headphones';
      if (s.includes('controller')) return 'controllers';
      if (s.includes('keyboard')) return 'keyboards';
    }
    const nameLower = String(catName || '').toLowerCase().trim();
    if (nameLower.includes('mouse') || nameLower.includes('mice')) return 'mouse';
    if (nameLower.includes('headphone')) return 'headphones';
    if (nameLower.includes('controller')) return 'controllers';
    if (nameLower.includes('keyboard')) return 'keyboards';
    return nameLower.replace(/[^a-z0-9]+/g, '-') || 'keyboards';
  };

  const mapProduct = (p, currentCategories = categories) => {
    const category = currentCategories.find(item => 
      String(item.id) === String(p.category_id) || 
      item.slug === p.category_slug || 
      item.name?.toLowerCase() === (p.category_name || p.category || '').toLowerCase()
    );
    const categoryName = p.category_name || p.category || category?.name || 'Gaming Gear';
    const rawSlug = category?.slug || p.category_slug || p.categorySlug;
    const categorySlug = resolveCategorySlug(categoryName, rawSlug);

    const stock = Number.isFinite(Number(p.stock)) ? Number(p.stock) : 10;

    return {
      id: p.id,
      title: p.title,
      category: categoryName,
      categorySlug,
      price: parseFloat(p.price) || 0,
      comparePrice: p.compare_price ? parseFloat(p.compare_price) : (p.comparePrice ? parseFloat(p.comparePrice) : null),
      image: p.image || '/images/img-1-3_580x.webp',
      stock,
      stockStatus: stock === 0 ? 'Out of Stock' : stock < 5 ? 'Low Stock' : 'In Stock',
      status: p.status || 'Active',
      catalogBacked: true,
      rating: parseFloat(p.rating) || 4.8,
      reviewsCount: parseInt(p.reviews_count || 12),
      description: p.description || '',
      specs: p.specs
    };
  };

  const mapOrder = (o) => ({
    id: o.order_number || o.id,
    dbId: o.id,
    customer: o.customer_name || o.customer || 'Customer',
    email: o.customer_email || o.email || '',
    phone: o.customer_phone || o.phone || '',
    date: o.created_at ? new Date(o.created_at).toISOString().replace('T', ' ').substring(0, 16) : (o.date || ''),
    total: parseFloat(o.total) || 0,
    itemsCount: parseInt(o.items_count) || (Array.isArray(o.items) ? o.items.length : 1),
    paymentMethod: o.payment_method || o.paymentMethod || 'Razorpay (Online)',
    paymentStatus: o.payment_status || o.paymentStatus || 'Paid',
    orderStatus: o.order_status || o.orderStatus || 'Processing',
    shippingAddress: o.shipping_address || o.shippingAddress || '',
    items: Array.isArray(o.items) ? o.items : []
  });

  const mapUser = (u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone || '',
    ordersCount: parseInt(u.total_orders ?? u.orders_count ?? u.ordersCount ?? 0),
    totalSpent: parseFloat(u.total_spent ?? u.totalSpent ?? 0),
    joined: u.created_at ? new Date(u.created_at).toISOString().split('T')[0] : (u.joined || '2026-09-01'),
    status: u.status || 'Active'
  });

  const mapSubAdmin = (s) => ({
    id: s.id,
    name: s.name,
    email: s.email,
    role: s.role,
    status: s.status || 'Active',
    lastLogin: s.last_login ? new Date(s.last_login).toISOString().replace('T', ' ').substring(0, 16) : (s.lastLogin || 'Never'),
    permissions: s.permissions || {
      dashboard: { view: true, create: false, edit: false, delete: false },
      categories: { view: true, create: false, edit: false, delete: false },
      products: { view: true, create: true, edit: true, delete: false },
      orders: { view: true, create: false, edit: false, delete: false },
      users: { view: false, create: false, edit: false, delete: false },
      blogs: { view: true, create: true, edit: true, delete: false },
      subadmins: { view: false, create: false, edit: false, delete: false }
    }
  });

  const mapBlog = (b) => ({
    id: b.id,
    title: b.title,
    slug: b.slug,
    excerpt: b.excerpt || '',
    content: b.content || '',
    author: b.author || 'Gearnix Team',
    category: b.category || 'Gaming Gear',
    image: b.image || '/images/img-1-3_580x.webp',
    date: b.date || (b.created_at ? new Date(b.created_at).toISOString().split('T')[0] : '2026-10-20'),
    views: parseInt(b.views) || 1250,
    status: b.status || 'Published'
  });

  // Public data fetching (Categories, Products, Blogs)
  const fetchPublicData = useCallback(async () => {
    try {
      const [catsRes, prodsRes, blogsRes] = await Promise.allSettled([
        api.categories.getAll(),
        api.products.getAll(),
        api.blogs.getAll()
      ]);

      let loadedCategories = categories;
      if (catsRes.status === 'fulfilled' && catsRes.value?.success && Array.isArray(catsRes.value.data)) {
        loadedCategories = catsRes.value.data.map(mapCategory);
        setCategories(loadedCategories);
      }

      if (prodsRes.status === 'fulfilled' && prodsRes.value?.success && Array.isArray(prodsRes.value.data)) {
        setProducts(prodsRes.value.data.map(p => mapProduct(p, loadedCategories)));
      }

      if (blogsRes.status === 'fulfilled' && blogsRes.value?.success && Array.isArray(blogsRes.value.data)) {
        if (blogsRes.value.data.length > 0) {
          setBlogs(blogsRes.value.data.map(mapBlog));
        }
      }
    } catch (err) {
      console.warn('[AdminContext] Could not fetch public data from API:', err.message);
    }
  }, []);

  // Admin protected data fetching (Orders, Users, SubAdmins, Stats)
  const fetchAdminData = useCallback(async () => {
    try {
      const [ordersRes, usersRes, subAdminsRes, statsRes] = await Promise.allSettled([
        api.orders.getAllAdmin(),
        api.users.getAllAdmin(),
        api.subAdmins.getAllAdmin(),
        api.dashboard.getStats()
      ]);

      if (ordersRes.status === 'fulfilled' && ordersRes.value?.success && Array.isArray(ordersRes.value.data)) {
        setOrders(ordersRes.value.data.map(mapOrder));
      }

      if (usersRes.status === 'fulfilled' && usersRes.value?.success && Array.isArray(usersRes.value.data)) {
        setUsers(usersRes.value.data.map(mapUser));
      }

      if (subAdminsRes.status === 'fulfilled' && subAdminsRes.value?.success && Array.isArray(subAdminsRes.value.data)) {
        setSubAdmins(subAdminsRes.value.data.map(mapSubAdmin));
      }

      if (statsRes.status === 'fulfilled' && statsRes.value?.success && statsRes.value.data) {
        setDashboardStats(statsRes.value.data);
      }
    } catch (err) {
      console.warn('[AdminContext] Could not fetch protected admin data:', err.message);
    }
  }, []);

  // Initial load on mount
  useEffect(() => {
    fetchPublicData();
    if (isAdminLoggedIn) {
      fetchAdminData();
    }
  }, [fetchPublicData, fetchAdminData, isAdminLoggedIn]);

  // Restore server-validated sessions; tokens are HttpOnly cookies and never accessible to JavaScript.
  useEffect(() => {
    let active = true;
    Promise.allSettled([api.auth.getAdminProfile(), api.auth.getUserProfile()]).then(([adminResult, userResult]) => {
      if (!active) return;
      if (adminResult.status === 'fulfilled' && adminResult.value?.success) {
        setAdminUser(adminResult.value.admin);
        setIsAdminLoggedIn(true);
      }
      if (userResult.status === 'fulfilled' && userResult.value?.success) {
        setCurrentUser(userResult.value.user);
      }
    });
    return () => { active = false; };
  }, []);

  // Refresh all data
  const refreshData = useCallback(async () => {
    setIsLoading(true);
    await fetchPublicData();
    if (isAdminLoggedIn) {
      await fetchAdminData();
    }
    setIsLoading(false);
  }, [fetchPublicData, fetchAdminData, isAdminLoggedIn]);

  // Permissions checker
  const hasPermission = (moduleId, action = 'view') => {
    if (!adminUser) return false;
    if (adminUser.role === 'Super Admin') return true;
    if (!adminUser.permissions) return true;
    const modulePerms = adminUser.permissions[moduleId];
    if (!modulePerms) return false;
    return Boolean(modulePerms[action]);
  };

  // Switch Active Admin Account (e.g., test sub-admin roles)
  const switchAdminUser = (targetUser) => {
    setAdminUser(targetUser);
  };

  // Admin authentication
  const loginAdmin = async (email, password) => {
    setIsLoading(true);
    setApiError(null);
    try {
      const resp = await api.auth.adminLogin(email, password);
      if (resp.success && resp.admin) {
        setAdminUser(resp.admin);
        setIsAdminLoggedIn(true);

        // Fetch freshly authenticated admin data
        await fetchAdminData();
        setIsLoading(false);
        return { success: true, admin: resp.admin };
      } else {
        throw new Error(resp.message || 'Login failed.');
      }
    } catch (err) {
      setIsLoading(false);
      setApiError(err.message);
      throw err;
    }
  };

  const logoutAdmin = async () => {
    await api.auth.logoutAdmin();
    setAdminUser(null);
    setIsAdminLoggedIn(false);
  };

  // Storefront customer authentication
  const loginUser = async (email, password) => {
    const resp = await api.auth.userLogin(email, password);
    if (resp.success && resp.user) {
      setCurrentUser(resp.user);
      return resp;
    }
    throw new Error(resp.message || 'Login failed.');
  };

  const registerUser = async (userData) => {
    const resp = await api.auth.userRegister(userData);
    if (resp.success && resp.user) {
      setCurrentUser(resp.user);
      // Also update local users list
      if (resp.user) {
        setUsers(prev => [mapUser(resp.user), ...prev]);
      }
      return resp;
    }
    throw new Error(resp.message || 'Registration failed.');
  };

  const logoutUser = async () => {
    await api.auth.logoutUser();
    setCurrentUser(null);
  };

  // Categories management
  const addCategory = async (category) => {
    const tempId = `cat-${Date.now()}`;
    const newCat = {
      ...category,
      id: tempId,
      productCount: 0,
      status: category.status || 'Active'
    };
    setCategories(prev => [newCat, ...prev]);

    try {
      const resp = await api.categories.create(category);
      if (resp.success && resp.data) {
        setCategories(prev => prev.map(c => c.id === tempId ? mapCategory(resp.data) : c));
      }
    } catch (err) {
      console.error('[addCategory API Error]', err.message);
    }
  };

  const updateCategory = async (id, updatedData) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updatedData } : c));
    try {
      await api.categories.update(id, updatedData);
    } catch (err) {
      console.error('[updateCategory API Error]', err.message);
    }
  };

  const deleteCategory = async (id) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    try {
      await api.categories.delete(id);
    } catch (err) {
      console.error('[deleteCategory API Error]', err.message);
    }
  };

  // Products management
  const addProduct = async (product) => {
    const tempId = `prod-${Date.now()}`;
    const newProd = {
      ...product,
      id: tempId,
      status: 'Active',
      stockStatus: product.stock > 0 ? (product.stock < 5 ? 'Low Stock' : 'In Stock') : 'Out of Stock',
      createdAt: new Date().toISOString().split('T')[0]
    };
    setProducts(prev => [newProd, ...prev]);

    try {
      const matchedCat = categories.find(c => 
        c.name.toLowerCase() === (product.category || '').toLowerCase() ||
        c.slug === product.categorySlug ||
        c.id === product.category_id
      );
      const payload = {
        title: product.title,
        handle: product.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
        category_id: matchedCat ? matchedCat.id : (categories[0]?.id || 'cat-1'),
        price: parseFloat(product.price) || 0,
        compare_price: product.comparePrice ? parseFloat(product.comparePrice) : null,
        image: product.image || '/images/img-1-3_580x.webp',
        stock: Number.isFinite(Number(product.stock)) ? Number(product.stock) : 10,
        status: 'Active',
        description: product.description || ''
      };
      const resp = await api.products.create(payload);
      if (resp.success && resp.data) {
        setProducts(prev => prev.map(p => p.id === tempId ? mapProduct(resp.data, categories) : p));
      }
    } catch (err) {
      console.error('[addProduct API Error]', err.message);
    }
  };

  const updateProduct = async (id, updatedData) => {
    setProducts(prev => prev.map(p => {
      if (p.id === id) {
        const stock = updatedData.stock !== undefined ? updatedData.stock : p.stock;
        const stockStatus = stock > 0 ? (stock < 5 ? 'Low Stock' : 'In Stock') : 'Out of Stock';
        return { ...p, ...updatedData, stockStatus };
      }
      return p;
    }));

    try {
      const matchedCat = updatedData.category ? categories.find(c => 
        c.name.toLowerCase() === updatedData.category.toLowerCase() ||
        c.slug === updatedData.categorySlug ||
        c.id === updatedData.category_id
      ) : null;
      const payload = {
        title: updatedData.title,
        category_id: matchedCat ? matchedCat.id : undefined,
        price: updatedData.price,
        compare_price: updatedData.comparePrice,
        image: updatedData.image,
        stock: updatedData.stock,
        status: updatedData.status,
        description: updatedData.description
      };
      await api.products.update(id, payload);
    } catch (err) {
      console.error('[updateProduct API Error]', err.message);
    }
  };

  const deleteProduct = async (id) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    try {
      await api.products.delete(id);
    } catch (err) {
      console.error('[deleteProduct API Error]', err.message);
    }
  };

  // Orders & checkout
  const createOrder = async (orderData) => {
    try {
      const payload = {
        customer_name: orderData.customer || orderData.name,
        customer_email: orderData.email,
        customer_phone: orderData.phone,
        shipping_address: orderData.shippingAddress,
        payment_method: orderData.paymentMethod || 'Razorpay',
        payment_token: orderData.paymentToken,
        items: (orderData.items || []).map(it => ({
          id: it.id || it.product_id,
          title: it.title || it.name,
          price: parseFloat(it.price) || 0,
          quantity: parseInt(it.qty || it.quantity) || 1,
          image: it.image || ''
        }))
      };

      const resp = await api.orders.create(payload);
      if (resp.success && resp.data) {
        const savedOrder = mapOrder(resp.data);
        setOrders(prev => [savedOrder, ...prev]);
        // Refresh admin dashboard stats
        if (isAdminLoggedIn) fetchAdminData();
        return savedOrder;
      }
      throw new Error(resp.message || 'Failed to place order.');
    } catch (err) {
      console.error('[createOrder API Error]', err.message);
      throw err;
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, orderStatus: newStatus } : o));
    try {
      const order = orders.find(o => o.id === orderId);
      const targetId = order?.dbId || orderId;
      await api.orders.updateStatus(targetId, newStatus);
    } catch (err) {
      console.error('[updateOrderStatus API Error]', err.message);
    }
  };

  // Blogs management
  const addBlog = async (blog) => {
    const tempId = `blog-${Date.now()}`;
    const newB = {
      ...blog,
      id: tempId,
      views: 0,
      date: new Date().toISOString().split('T')[0],
      status: blog.status || 'Published'
    };
    setBlogs(prev => [newB, ...prev]);

    try {
      const resp = await api.blogs.create(blog);
      if (resp.success && resp.data) {
        setBlogs(prev => prev.map(b => b.id === tempId ? resp.data : b));
      }
    } catch (err) {
      console.error('[addBlog API Error]', err.message);
    }
  };

  const updateBlog = async (id, updatedData) => {
    setBlogs(prev => prev.map(b => b.id === id ? { ...b, ...updatedData } : b));
    try {
      await api.blogs.update(id, updatedData);
    } catch (err) {
      console.error('[updateBlog API Error]', err.message);
    }
  };

  const deleteBlog = async (id) => {
    setBlogs(prev => prev.filter(b => b.id !== id));
    try {
      await api.blogs.delete(id);
    } catch (err) {
      console.error('[deleteBlog API Error]', err.message);
    }
  };

  // Sub-admins management
  const addSubAdmin = async (subAdminData) => {
    const tempId = `sub-${Date.now()}`;
    const newSub = {
      ...subAdminData,
      id: tempId,
      status: 'Active',
      lastLogin: 'Never'
    };
    setSubAdmins(prev => [newSub, ...prev]);

    try {
      const resp = await api.subAdmins.create(subAdminData);
      if (resp.success && resp.data) {
        setSubAdmins(prev => prev.map(s => s.id === tempId ? mapSubAdmin(resp.data) : s));
        return resp;
      }
      throw new Error(resp.message || 'Failed to create sub-admin.');
    } catch (err) {
      setSubAdmins(prev => prev.filter(s => s.id !== tempId));
      console.error('[addSubAdmin API Error]', err.message);
      throw err;
    }
  };

  const updateSubAdmin = async (id, updatedData) => {
    setSubAdmins(prev => prev.map(s => s.id === id ? { ...s, ...updatedData } : s));
    try {
      await api.subAdmins.update(id, updatedData);
      if (updatedData.permissions) {
        await api.subAdmins.updatePermissions(id, updatedData.permissions);
      }
    } catch (err) {
      console.error('[updateSubAdmin API Error]', err.message);
    }
  };

  const deleteSubAdmin = async (id) => {
    setSubAdmins(prev => prev.filter(s => s.id !== id));
    try {
      await api.subAdmins.delete(id);
    } catch (err) {
      console.error('[deleteSubAdmin API Error]', err.message);
    }
  };

  // User management
  const updateUserStatus = async (id, status) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status } : u));
    try {
      await api.users.updateStatus(id, status);
    } catch (err) {
      console.error('[updateUserStatus API Error]', err.message);
    }
  };

  const addUser = (userData) => {
    const newUser = {
      id: `usr-${Date.now()}`,
      name: `${userData.firstName || ''} ${userData.lastName || ''}`.trim() || userData.name || 'New Customer',
      email: userData.email,
      phone: userData.phone || '',
      ordersCount: 0,
      totalSpent: 0.00,
      joined: new Date().toISOString().split('T')[0],
      status: 'Active'
    };
    setUsers(prev => [newUser, ...prev]);
    return newUser;
  };

  // Computed stats and metrics
  const totalRevenue = useMemo(() => {
    if (dashboardStats?.total_revenue) {
      return parseFloat(dashboardStats.total_revenue);
    }
    return orders.reduce((sum, o) => sum + (o.paymentStatus === 'Paid' ? (parseFloat(o.total) || 0) : 0), 0);
  }, [orders, dashboardStats]);

  const totalOrders = useMemo(() => {
    return dashboardStats?.total_orders ?? orders.length;
  }, [orders, dashboardStats]);

  const totalProductsCount = useMemo(() => {
    return dashboardStats?.total_products ?? products.length;
  }, [products, dashboardStats]);

  const totalUsersCount = useMemo(() => {
    return dashboardStats?.total_users ?? users.length;
  }, [users, dashboardStats]);

  return (
    <AdminContext.Provider value={{
      // Auth & State
      adminUser,
      setAdminUser,
      switchAdminUser,
      hasPermission,
      isAdminLoggedIn,
      loginAdmin,
      logoutAdmin,
      currentUser,
      loginUser,
      registerUser,
      logoutUser,
      // Status & Refresh
      isLoading,
      apiError,
      refreshData,
      // Metrics
      totalRevenue,
      totalOrders,
      totalProductsCount,
      totalUsersCount,
      // Entities & Handlers
      categories,
      addCategory,
      updateCategory,
      deleteCategory,
      products,
      addProduct,
      updateProduct,
      deleteProduct,
      orders,
      createOrder,
      updateOrderStatus,
      users,
      setUsers,
      updateUserStatus,
      addUser,
      blogs,
      addBlog,
      updateBlog,
      deleteBlog,
      subAdmins,
      addSubAdmin,
      updateSubAdmin,
      deleteSubAdmin
    }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}

export default AdminContext;
