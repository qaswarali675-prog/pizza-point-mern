import { Link } from 'react-router';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import { useCart } from '../../hooks/useCart';

const CartSummary = ({ showCheckout = true, showOrderType = true }) => {
  const { items, totalItems, subtotal, deliveryFee, dealSavings, total, orderType } = useCart();

  if (items.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl shadow-soft p-5 sm:p-6">
      <h3 className="font-heading font-semibold text-lg mb-4">Order Summary</h3>

      <div className="space-y-2.5 mb-4">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Items ({totalItems})</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        {dealSavings > 0 && (
          <div className="flex justify-between text-sm text-green">
            <span>Deal Savings</span>
            <span>-{formatCurrency(dealSavings)}</span>
          </div>
        )}
        {showOrderType && (
          <div className="flex justify-between text-sm text-gray-600">
            <span>Delivery Fee {orderType === 'takeaway' && '(Takeaway)'}</span>
            <span className={deliveryFee === 0 ? 'text-green font-medium' : ''}>
              {deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}
            </span>
          </div>
        )}
        <div className="border-t border-gray-200 pt-3 flex justify-between font-heading font-bold text-lg">
          <span>Total</span>
          <span className="text-primary">{formatCurrency(total)}</span>
        </div>
        <p className="text-xs text-gray-400">Estimated total. Final price confirmed on checkout.</p>
      </div>

      {showCheckout && (
        <>
          <Link
            to="/checkout"
            className="w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3.5 rounded-full transition-all duration-200 shadow-soft hover:shadow-hover"
          >
            Proceed to Checkout
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to="/menu"
            className="w-full inline-flex items-center justify-center gap-2 mt-3 text-primary font-semibold px-6 py-3 rounded-full hover:bg-red-50 transition-colors text-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            Continue Shopping
          </Link>
        </>
      )}
    </div>
  );
};

export default CartSummary;
