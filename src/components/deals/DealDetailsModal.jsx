import { useState, useEffect, useRef } from 'react';
import { X, ShoppingCart, Check } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import { useCart } from '../../hooks/useCart';
import { useToast } from '../../context/ToastContext';
import QuantitySelector from '../products/QuantitySelector';

const DealDetailsModal = ({ deal, editingItem = null, onClose }) => {
  const { addDealToCart, updateQuantity: updateCartQuantity } = useCart();
  const { success } = useToast();

  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);

  const isEditing = !!editingItem;

  useEffect(() => {
    if (deal) {
      previousFocusRef.current = document.activeElement;
      document.body.style.overflow = 'hidden';
      setQuantity(editingItem?.quantity || 1);
      setJustAdded(false);

      const timer = setTimeout(() => {
        if (modalRef.current) modalRef.current.focus();
      }, 100);

      return () => {
        clearTimeout(timer);
        document.body.style.overflow = '';
        if (previousFocusRef.current) previousFocusRef.current.focus();
      };
    }
  }, [deal, editingItem]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (deal) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [deal, onClose]);

  if (!deal) return null;

  const totalPrice = deal.dealPrice * quantity;
  const savings = (deal.originalPrice - deal.dealPrice) * quantity;
  const isUnavailable = deal.available === false;

  const handleAddToCart = () => {
    if (isEditing) {
      // For deals, editing = updating quantity of existing cart item
      updateCartQuantity(editingItem.cartItemId, quantity);
      success(`${deal.name} quantity updated`);
    } else {
      addDealToCart(deal, quantity);
      success(`${deal.name} added to cart`);
    }
    setJustAdded(true);
    setTimeout(() => onClose(), 600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deal-modal-title"
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <div
        ref={modalRef}
        tabIndex={-1}
        className="relative bg-white w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl shadow-card outline-none"
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-soft hover:bg-white transition-colors"
          aria-label="Close deal details"
        >
          <X className="w-5 h-5 text-dark" />
        </button>

        {/* Image */}
        <div className="relative aspect-[16/9]">
          <img src={deal.image} alt={deal.alt} className="w-full h-full object-cover" />
          {deal.badge && (
            <span className="absolute top-4 left-4 bg-gold text-dark text-xs font-bold px-3 py-1.5 rounded-full">
              {deal.badge}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          <h2 id="deal-modal-title" className="font-heading font-bold text-2xl mb-2">{deal.name}</h2>
          <p className="text-gray-600 text-sm mb-6">{deal.description}</p>

          {/* Included items */}
          <div className="mb-6">
            <h4 className="font-heading font-semibold text-sm mb-3">What's Included</h4>
            <ul className="space-y-2">
              {(deal.items || []).map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                  <Check className="w-4 h-4 text-green flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Pricing */}
          <div className="bg-cream rounded-xl p-4 mb-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Original Price</span>
              <span className="line-through text-gray-400">{formatCurrency(deal.originalPrice)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Deal Price (each)</span>
              <span className="font-semibold text-primary">{formatCurrency(deal.dealPrice)}</span>
            </div>
            <div className="border-t border-gray-200 pt-2 flex justify-between">
              <span className="font-heading font-semibold">Total ({quantity}x)</span>
              <span className="font-heading font-bold text-xl text-primary">{formatCurrency(totalPrice)}</span>
            </div>
            <p className="text-sm text-green font-medium">You save {formatCurrency(savings)}</p>
          </div>

          {/* Quantity */}
          <div className="mb-6">
            <QuantitySelector quantity={quantity} onChange={setQuantity} />
          </div>

          {/* Actions */}
          <button
            onClick={handleAddToCart}
            disabled={isUnavailable || justAdded}
            className={`w-full inline-flex items-center justify-center gap-2 font-semibold px-6 py-4 rounded-full transition-all duration-200 ${isUnavailable
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : justAdded
                ? 'bg-green text-white'
                : 'bg-primary hover:bg-primary-dark text-white shadow-soft hover:shadow-hover'
              }`}
          >
            {justAdded ? (
              <>
                <Check className="w-5 h-5" />
                {isEditing ? 'Updated!' : 'Added to Cart!'}
              </>
            ) : (
              <>
                <ShoppingCart className="w-5 h-5" />
                {isUnavailable
                  ? 'Currently Unavailable'
                  : isEditing
                    ? 'Update Deal'
                    : 'Add Deal to Cart'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DealDetailsModal;
