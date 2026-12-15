import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import { CheckoutProvider } from './context/CheckoutContext';
import { ShopSettingsProvider } from './context/ShopSettingsContext';
import { AdminAuthProvider } from './admin/context/AdminAuthContext';
import ErrorBoundary from './components/common/ErrorBoundary';
import RouteMeta from './components/common/RouteMeta';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Menu from './pages/Menu';
import About from './pages/About';
import Contact from './pages/Contact';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import Deals from './pages/Deals';
import NotFound from './pages/NotFound';
import AdminProtectedRoute from './admin/components/AdminProtectedRoute';

const AdminLayout = lazy(() => import('./admin/layouts/AdminLayout'));
const AdminLogin = lazy(() => import('./admin/pages/AdminLogin'));
const Dashboard = lazy(() => import('./admin/pages/Dashboard'));
const LiveOrders = lazy(() => import('./admin/pages/LiveOrders'));
const Orders = lazy(() => import('./admin/pages/Orders'));
const OrderDetails = lazy(() => import('./admin/pages/OrderDetails'));
const Products = lazy(() => import('./admin/pages/Products'));
const ProductForm = lazy(() => import('./admin/pages/ProductForm'));
const Categories = lazy(() => import('./admin/pages/Categories'));
const DealsAdmin = lazy(() => import('./admin/pages/Deals'));
const Reports = lazy(() => import('./admin/pages/Reports'));
const Settings = lazy(() => import('./admin/pages/Settings'));
const AdminProfile = lazy(() => import('./admin/pages/AdminProfile'));

const PageLoader = () => (
  <div className="min-h-[50vh] flex items-center justify-center">
    <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <ShopSettingsProvider>
        <CartProvider>
          <ToastProvider>
            <CheckoutProvider>
              <AdminAuthProvider>
                <BrowserRouter>
                  <RouteMeta />
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      {/* Customer routes */}
                      <Route element={<MainLayout />}>
                        <Route path="/" element={<Home />} />
                        <Route path="/menu" element={<Menu />} />
                        <Route path="/about" element={<About />} />
                        <Route path="/contact" element={<Contact />} />
                        <Route path="/cart" element={<Cart />} />
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/order-confirmation" element={<OrderConfirmation />} />
                        <Route path="/deals" element={<Deals />} />
                      </Route>

                      {/* Admin routes */}
                      <Route path="/admin/login" element={<AdminLogin />} />
                      <Route
                        path="/admin"
                        element={
                          <AdminProtectedRoute>
                            <AdminLayout />
                          </AdminProtectedRoute>
                        }
                      >
                        <Route index element={<Dashboard />} />
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="live-orders" element={<LiveOrders />} />
                        <Route path="orders" element={<Orders />} />
                        <Route path="orders/:id" element={<OrderDetails />} />
                        <Route path="products" element={<Products />} />
                        <Route path="products/new" element={<ProductForm />} />
                        <Route path="products/:id/edit" element={<ProductForm />} />
                        <Route path="categories" element={<Categories />} />
                        <Route path="deals" element={<DealsAdmin />} />
                        <Route path="reports" element={<Reports />} />
                        <Route path="settings" element={<Settings />} />
                        <Route path="profile" element={<AdminProfile />} />
                      </Route>

                      {/* 404 */}
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Suspense>
                </BrowserRouter>
              </AdminAuthProvider>
            </CheckoutProvider>
          </ToastProvider>
        </CartProvider>
      </ShopSettingsProvider>
    </ErrorBoundary>
  );
}

export default App;
