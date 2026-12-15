import { useEffect, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

const PriceChangeDialog = ({ serverPricing, onAccept, onCancel, isSubmitting }) => {
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    const timer = setTimeout(() => dialogRef.current?.focus(), 50);
    return () => {
      clearTimeout(timer);
      if (previousFocusRef.current) previousFocusRef.current.focus();
    };
  }, []);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onCancel();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onCancel, isSubmitting]);

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/50"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="price-change-title"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="bg-white rounded-2xl p-6 max-w-md w-full shadow-card outline-none"
      >
        <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-7 h-7 text-amber-600" />
        </div>
        <h3 id="price-change-title" className="font-heading font-bold text-xl text-center mb-2">
          Prices Have Changed
        </h3>
        <p className="text-gray-600 text-sm text-center mb-4">
          Some item prices have been updated since you added them to your cart.
          Please review the new total before confirming your order.
        </p>

        {serverPricing && (
          <div className="bg-cream rounded-xl p-4 mb-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-medium">{formatCurrency(serverPricing.subtotal)}</span>
            </div>
            {serverPricing.discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-green">Deal Savings</span>
                <span className="font-medium text-green">-{formatCurrency(serverPricing.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Delivery Charges</span>
              <span className="font-medium">
                {serverPricing.deliveryCharges === 0 ? 'FREE' : formatCurrency(serverPricing.deliveryCharges)}
              </span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-gray-200">
              <span className="font-semibold">New Total</span>
              <span className="font-heading font-bold text-lg text-primary">
                {formatCurrency(serverPricing.total)}
              </span>
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex-1 px-4 py-3 border border-gray-200 rounded-full font-semibold text-dark hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onAccept}
            disabled={isSubmitting}
            className="flex-1 px-4 py-3 bg-primary hover:bg-primary-dark text-white rounded-full font-semibold transition-colors disabled:opacity-50"
          >
            {isSubmitting ? 'Placing Order...' : 'Accept & Place Order'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PriceChangeDialog;
