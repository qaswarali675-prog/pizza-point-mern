import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useToast } from '../context/ToastContext';
import CartItemList from '../components/cart/CartItemList';
import CartSummary from '../components/cart/CartSummary';
import OrderTypeSelector from '../components/cart/OrderTypeSelector';
import EmptyCart from '../components/cart/EmptyCart';
import ClearCartDialog from '../components/cart/ClearCartDialog';

const Cart = () => {
  const {
    items,
    totalItems,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { success, warning } = useToast();
  const [showClearDialog, setShowClearDialog] = useState(false);

  const handleUpdateQuantity = (cartItemId, quantity) => {
    const item = items.find((i) => i.cartItemId === cartItemId);
    updateQuantity(cartItemId, quantity);
    if (item && quantity >= 20) {
      warning('Maximum quantity reached');
    }
  };

  const handleRemoveItem = (cartItemId) => {
    const item = items.find((i) => i.cartItemId === cartItemId);
    removeItem(cartItemId);
    if (item) {
      success(`${item.name} removed from cart`);
    }
  };

  const handleClearCart = () => {
    clearCart();
    setShowClearDialog(false);
    success('Cart cleared');
  };

  if (items.length === 0) {
    return (
      <div className="py-12 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <EmptyCart />
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl lg:text-4xl font-heading font-bold">
            Your Cart{' '}
            <span className="text-primary">({totalItems} {totalItems === 1 ? 'item' : 'items'})</span>
          </h1>
          <button
            onClick={() => setShowClearDialog(true)}
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-primary transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear Cart
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Items + Order Type */}
          <div className="lg:col-span-2 space-y-6">
            <CartItemList
              items={items}
              onUpdateQuantity={handleUpdateQuantity}
              onRemove={handleRemoveItem}
              onEdit={() => { }}
            />
            <OrderTypeSelector />
          </div>

          {/* Right: Summary */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-24">
              <CartSummary />
            </div>
          </div>
        </div>
      </div>

      <ClearCartDialog
        isOpen={showClearDialog}
        onConfirm={handleClearCart}
        onCancel={() => setShowClearDialog(false)}
      />
    </div>
  );
};

export default Cart;
