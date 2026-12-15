import { Link } from 'react-router';
import { ShoppingCart, ArrowRight, Tag } from 'lucide-react';

const CheckoutEmptyState = () => {
  return (
    <div className="py-16 text-center">
      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <ShoppingCart className="w-10 h-10 text-gray-400" />
      </div>
      <h1 className="text-2xl font-heading font-bold mb-2">Your cart is empty</h1>
      <p className="text-gray-600 mb-8 max-w-md mx-auto">
        You need to add items to your cart before you can checkout.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-full transition-all shadow-soft hover:shadow-hover"
        >
          <Tag className="w-4 h-4" />
          Browse Menu
        </Link>
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-dark font-semibold px-6 py-3 rounded-full border border-gray-200 transition-all"
        >
          View Cart
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default CheckoutEmptyState;
