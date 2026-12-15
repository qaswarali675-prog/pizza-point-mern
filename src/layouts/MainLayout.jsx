import { Outlet } from 'react-router';
import AnnouncementBar from '../components/common/AnnouncementBar';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ScrollToTop from '../components/common/ScrollToTop';
import ToastNotification from '../components/common/ToastNotification';
import CartDrawer from '../components/cart/CartDrawer';

const MainLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <ScrollToTop />
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <ToastNotification />
    </div>
  );
};

export default MainLayout;
