import { useState, useEffect, useRef, useCallback } from 'react';
import { X, ShoppingCart, AlertCircle, Check } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import {
  calculateUnitPrice,
  calculateTotalPrice,
  validateProductSelection,
} from '../../utils/priceCalculator';
import { useCart } from '../../hooks/useCart';
import { useToast } from '../../context/ToastContext';
import SizeSelector from './SizeSelector';
import CrustSelector from './CrustSelector';
import ToppingSelector from './ToppingSelector';
import QuantitySelector from './QuantitySelector';
import PriceSummary from './PriceSummary';

const MAX_INSTRUCTIONS = 200;

const ProductDetailsModal = ({ product, editingItem = null, onClose }) => {
  const { addProductToCart, updateCartItem } = useCart();
  const { success, error } = useToast();

  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedCrust, setSelectedCrust] = useState(null);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [errors, setErrors] = useState([]);
  const [justAdded, setJustAdded] = useState(false);

  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);

  const isEditing = !!editingItem;

  // Initialize selections when product or editing item changes
  useEffect(() => {
    if (product) {
      setErrors([]);
      setJustAdded(false);

      if (editingItem) {
        // Pre-fill from existing cart item
        setSelectedSize(editingItem.size?.id || (product.sizes?.[0]?.id ?? null));
        setSelectedCrust(editingItem.crust?.id || (product.crusts?.[0]?.id ?? null));
        setSelectedAddOns(editingItem.addOns?.map((a) => a.id) || []);
        setQuantity(editingItem.quantity || 1);
        setSpecialInstructions(editingItem.specialInstructions || '');
      } else {
        // Defaults for new item
        setSelectedSize(product.sizes?.[0]?.id ?? null);
        setSelectedCrust(product.crusts?.[0]?.id ?? null);
        setSelectedAddOns([]);
        setQuantity(1);
        setSpecialInstructions('');
      }
    }
  }, [product, editingItem]);

  // Focus management and scroll locking
  useEffect(() => {
    if (product) {
      previousFocusRef.current = document.activeElement;
      document.body.style.overflow = 'hidden';
      const timer = setTimeout(() => {
        if (modalRef.current) modalRef.current.focus();
      }, 100);
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = '';
        if (previousFocusRef.current) previousFocusRef.current.focus();
      };
    }
  }, [product]);

  // Escape key handler
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (product) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [product, onClose]);

  // Calculate prices
  const unitPrice = product
    ? calculateUnitPrice(product, selectedSize, selectedCrust, selectedAddOns)
    : 0;
  const totalPrice = calculateTotalPrice(unitPrice, quantity);

  const handleToggleAddOn = useCallback((addOnId) => {
    setSelectedAddOns((prev) =>
      prev.includes(addOnId)
        ? prev.filter((id) => id !== addOnId)
        : [...prev, addOnId]
    );
  }, []);

  const handleAddToCart = () => {
    const config = {
      selectedSize,
      selectedCrust,
      selectedAddOns,
      quantity,
      specialInstructions,
    };

    const validation = validateProductSelection(product, config);
    if (!validation.valid) {
      setErrors(validation.errors);
      error(validation.errors[0]);
      return;
    }

    setErrors([]);

    if (isEditing) {
      updateCartItem(editingItem.cartItemId, product, config);
      success(`${product.name} updated in cart`);
    } else {
      addProductToCart(product, config);
      success(`${product.name} added to cart`);
    }

    setJustAdded(true);
    setTimeout(() => {
      onClose();
    }, 600);
  };

  if (!product) return null;

  const isUnavailable = product.available === false;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        ref={modalRef}
        tabIndex={-1}
        className="relative bg-white w-full sm:max-w-4xl max-h-[90vh] sm:max-h-[85vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl shadow-card outline-none"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-soft hover:bg-white transition-colors"
          aria-label="Close product details"
        >
          <X className="w-5 h-5 text-dark" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {/* Left: Image */}
          <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[400px]">
            <img
              src={product.image}
              alt={product.alt}
              className="w-full h-full object-cover"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 bg-primary text-white text-xs font-semibold px-3 py-1 rounded-full">
                {product.badge}
              </span>
            )}
            {isUnavailable && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <span className="bg-dark text-white font-semibold px-6 py-3 rounded-full text-lg">
                  Currently Unavailable
                </span>
              </div>
            )}
          </div>

          {/* Right: Customization */}
          <div className="p-6 sm:p-8 flex flex-col">
            {/* Header */}
            <div className="mb-6">
              <span className="text-xs font-medium text-primary bg-red-50 px-2.5 py-1 rounded-full capitalize mb-2 inline-block">
                {product.category.replace('-', ' ')}
              </span>
              <h2 id="product-modal-title" className="font-heading font-bold text-2xl mb-2">
                {product.name}
              </h2>
              <p className="text-gray-600 text-sm leading-relaxed">{product.description}</p>
            </div>

            {/* Errors */}
            {errors.length > 0 && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  {errors.map((err, i) => (
                    <p key={i} className="text-sm text-primary">{err}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Customization Options */}
            <div className="space-y-6 flex-1">
              {/* Size Selector (Pizza only) */}
              {product.sizes && product.sizes.length > 0 && (
                <SizeSelector
                  sizes={product.sizes}
                  selectedSize={selectedSize}
                  onSelect={setSelectedSize}
                />
              )}

              {/* Crust Selector (Pizza only) */}
              {product.crusts && product.crusts.length > 0 && (
                <CrustSelector
                  crusts={product.crusts}
                  selectedCrust={selectedCrust}
                  onSelect={setSelectedCrust}
                />
              )}

              {/* Toppings / Add-ons */}
              {product.addOns && product.addOns.length > 0 && (
                <ToppingSelector
                  addOns={product.addOns}
                  selectedAddOns={selectedAddOns}
                  onToggle={handleToggleAddOn}
                />
              )}

              {/* Quantity */}
              <QuantitySelector
                quantity={quantity}
                onChange={setQuantity}
              />

              {/* Special Instructions */}
              <div>
                <label htmlFor="special-instructions" className="font-heading font-semibold text-base mb-2 block">
                  Special Instructions
                </label>
                <textarea
                  id="special-instructions"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value.slice(0, MAX_INSTRUCTIONS))}
                  placeholder="Any special instructions? Less spicy, no onions, extra sauce, etc."
                  rows={3}
                  maxLength={MAX_INSTRUCTIONS}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none text-sm"
                />
                <p className="text-xs text-gray-500 mt-1 text-right">
                  {specialInstructions.length}/{MAX_INSTRUCTIONS} characters
                </p>
              </div>
            </div>

            {/* Price Summary & Actions */}
            <div className="mt-6 space-y-4">
              <PriceSummary
                unitPrice={unitPrice}
                totalPrice={totalPrice}
                quantity={quantity}
              />

              <button
                onClick={handleAddToCart}
                disabled={isUnavailable || justAdded}
                className={`w-full inline-flex items-center justify-center gap-2 font-semibold px-6 py-4 rounded-full transition-all duration-200 ${
                  isUnavailable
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
                        ? 'Update Item'
                        : 'Add to Cart'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsModal;
