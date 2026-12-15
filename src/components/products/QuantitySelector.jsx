import { Minus, Plus } from 'lucide-react';

const MAX_QUANTITY = 20;

const QuantitySelector = ({ quantity, onChange }) => {
  const handleDecrement = () => {
    if (quantity > 1) onChange(quantity - 1);
  };

  const handleIncrement = () => {
    if (quantity < MAX_QUANTITY) onChange(quantity + 1);
  };

  return (
    <div>
      <h4 className="font-heading font-semibold text-base mb-3">Quantity</h4>
      <div className="inline-flex items-center border border-gray-200 rounded-full">
        <button
          onClick={handleDecrement}
          disabled={quantity <= 1}
          className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-l-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Decrease quantity"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="w-12 text-center font-semibold text-dark">{quantity}</span>
        <button
          onClick={handleIncrement}
          disabled={quantity >= MAX_QUANTITY}
          className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-r-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Increase quantity"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default QuantitySelector;
