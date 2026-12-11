import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import useStorefrontInteractions from './hooks/useStorefrontInteractions.js';
import { WishlistProvider } from './context/WishlistContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { AdminProvider } from './admin/AdminContext.jsx';
import CartOverlay from './components/CartOverlay.jsx';
import UtilityOverlay from './components/UtilityOverlay.jsx';

const HomePage = lazy(() => import('./pages/HomePage.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'));
const WishlistPage = lazy(() => import('./pages/WishlistPage.jsx'));
const CartPage = lazy(() => import('./pages/CartPage.jsx'));
const MyOrdersPage = lazy(() => import('./pages/MyOrdersPage.jsx'));
const ShopPage = lazy(() => import('./pages/ShopPage.jsx'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage.jsx'));
const BlogsPage = lazy(() => import('./pages/BlogsPage.jsx'));
const BlogDetailPage = lazy(() => import('./pages/BlogDetailPage.jsx'));
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'));
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));
const AdminLayout = lazy(() => import('./admin/AdminLayout.jsx'));
const AdminLoginPage = lazy(() => import('./admin/pages/AdminLoginPage.jsx'));
const AdminDashboard = lazy(() => import('./admin/pages/AdminDashboard.jsx'));
const AdminCategories = lazy(() => import('./admin/pages/AdminCategories.jsx'));
const AdminProducts = lazy(() => import('./admin/pages/AdminProducts.jsx'));
const AdminOrders = lazy(() => import('./admin/pages/AdminOrders.jsx'));
const AdminUsers = lazy(() => import('./admin/pages/AdminUsers.jsx'));
const AdminBlogs = lazy(() => import('./admin/pages/AdminBlogs.jsx'));
const AdminSubAdmins = lazy(() => import('./admin/pages/AdminSubAdmins.jsx'));

function StorefrontOverlays() {
  const location = useLocation();
  if (location.pathname.startsWith('/admin')) {
    return null;
  }
  return (
    <>
      <CartOverlay />
      <UtilityOverlay />
    </>
  );
}

function App() {
  useStorefrontInteractions();
  return (
    <AdminProvider>
      <CartProvider>
        <WishlistProvider>
          <BrowserRouter>
            <Suspense fallback={<main className="page-loading" aria-live="polite">Loading…</main>}>
              <Routes>
              {/* Storefront Main Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/pages/page-wishlist" element={<WishlistPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/my-orders" element={<MyOrdersPage />} />
              <Route path="/orders" element={<MyOrdersPage />} />

              {/* Collections & Catalog */}
              <Route path="/collections" element={<ShopPage />} />
              <Route path="/collections/all" element={<ShopPage />} />
              <Route path="/collections/:category" element={<ShopPage />} />

              {/* Product Detail Page (PDP) */}
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/products/:id" element={<ProductDetailPage />} />
              <Route path="/collections/:category/products/:id" element={<ProductDetailPage />} />

              {/* News & Blogs */}
              <Route path="/blogs" element={<BlogsPage />} />
              <Route path="/blogs/news" element={<BlogsPage />} />
              <Route path="/blogs/:id" element={<BlogDetailPage />} />
              <Route path="/blogs/news/:id" element={<BlogDetailPage />} />

              {/* Information Pages */}
              <Route path="/about" element={<AboutPage />} />
              <Route path="/pages/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/pages/contact" element={<ContactPage />} />

              {/* Admin Portal Routes */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="categories" element={<AdminCategories />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="blogs" element={<AdminBlogs />} />
                <Route path="sub-admins" element={<AdminSubAdmins />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
            <StorefrontOverlays />
          </BrowserRouter>
        </WishlistProvider>
      </CartProvider>
    </AdminProvider>
  );
}

export default App;
