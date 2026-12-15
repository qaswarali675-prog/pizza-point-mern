import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { X, ShoppingCart, ArrowRight } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { formatCurrency } from '../../utils/formatCurrency';
import CartItemList from './CartItemList';
import EmptyCart from './EmptyCart';

const CartDrawer = () => {
  const {
    items,
    totalItems,
    subtotal,
    deliveryFee,
    total,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  const drawerRef = useRef(null);
  const previousFocusRef = useRef(null);

  // Scroll locking and focus management
  useEffect(() => {
    if (isDrawerOpen) {
      previousFocusRef.current = document.activeElement;
      document.body.style.overflow = 'hidden';
      const timer = setTimeout(() => drawerRef.current?.focus(), 100);
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = '';
        if (previousFocusRef.current) previousFocusRef.current.focus();
      };
    }
  }, [isDrawerOpen]);

  // Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isDrawerOpen) closeDrawer();
    };
    if (isDrawerOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isDrawerOpen, closeDrawer]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[80] bg-black/50 transition-opacity duration-300 ${
          isDrawerOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        ref={drawerRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className={`fixed top-0 right-0 z-[85] h-full w-full sm:w-[420px] bg-cream shadow-card flex flex-col transform transition-transform duration-300 ease-in-out ${
          isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary" />
            <h2 id="cart-drawer-title" className="font-heading font-bold text-lg">
              Shopping Cart
            </h2>
            {totalItems > 0 && (
              <span className="bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {totalItems}
              </span>
            )}
          </div>
          <button
            onClick={closeDrawer}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5 text-dark" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <EmptyCart compact />
          ) : (
            <CartItemList
              items={items}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
              compact
            />
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && (
          <div className="border-t border-gray-200 bg-white p-4 space-y-3">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Delivery Fee</span>
              <span className={deliveryFee === 0 ? 'text-green font-medium' : ''}>
                {deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between font-heading font-bold text-lg pt-2 border-t border-gray-200">
              <span>Total</span>
              <span className="text-primary">{formatCurrency(total)}</span>
            </div>
            <div className="flex gap-2 pt-1">
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="flex-1 inline-flex items-center justify-center gap-1.5 border border-primary text-primary font-semibold px-4 py-3 rounded-full hover:bg-red-50 transition-colors text-sm"
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="flex-1 inline-flex items-center justify-center gap-1.5 bg-primary hover:bg-primary-dark text-white font-semibold px-4 py-3 rounded-full transition-colors text-sm"
              >
                Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default CartDrawer;
