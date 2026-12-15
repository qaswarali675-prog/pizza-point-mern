import { Link } from 'react-router';
import { Home, ShoppingBag, RotateCcw } from 'lucide-react';
import { useCheckout } from '../context/CheckoutContext';
import { useCart } from '../hooks/useCart';
import CheckoutProgress from '../components/checkout/CheckoutProgress';
import OrderConfirmationCard from '../components/orders/OrderConfirmationCard';
import OrderDetails from '../components/orders/OrderDetails';

const OrderConfirmation = () => {
  const { placedOrder, clearCheckout } = useCheckout();
  const { clearCart } = useCart();

  const handleStartNewOrder = () => {
    // Clear checkout form state but preserve cart (per spec: don't auto-clear cart)
    clearCheckout();
  };

  const handleClearCartAndShop = () => {
    // Explicit user action to clear cart and start fresh
    clearCart();
    clearCheckout();
  };

  // Empty state — no valid order (e.g., page refreshed)
  if (!placedOrder) {
    return (
      <div className="py-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-10 h-10 text-gray-400" />
          </div>
          <h1 className="text-2xl font-heading font-bold mb-2">No Order Found</h1>
          <p className="text-gray-600 mb-8">
            We couldn't find your order. This may happen if the page was refreshed
            or the order session expired.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-full transition-all shadow-soft hover:shadow-hover"
            >
              Go to Cart
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-dark font-semibold px-6 py-3 rounded-full border border-gray-200 transition-all"
            >
              <Home className="w-4 h-4" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <CheckoutProgress currentStep="confirmation" />

        <div className="space-y-6">
          <OrderConfirmationCard
            orderId={placedOrder.orderId}
            submittedAt={placedOrder.createdAt}
            customerName={placedOrder.customerName}
          />

          <OrderDetails order={placedOrder} />

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/menu"
              onClick={handleStartNewOrder}
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-full transition-all shadow-soft hover:shadow-hover"
            >
              <ShoppingBag className="w-4 h-4" />
              Continue Shopping
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-dark font-semibold px-6 py-3 rounded-full border border-gray-200 transition-all"
            >
              <Home className="w-4 h-4" />
              Back to Home
            </Link>
            <button
              onClick={handleClearCartAndShop}
              className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors px-4 py-2"
            >
              <RotateCcw className="w-4 h-4" />
              Clear Cart & Start Over
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
