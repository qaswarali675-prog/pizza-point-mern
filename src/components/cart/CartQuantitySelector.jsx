import { Minus, Plus } from 'lucide-react';
import { MAX_QUANTITY } from '../../utils/cartUtils';

const CartQuantitySelector = ({ quantity, onChange, sizeVariant = 'md' }) => {
  const isSmall = sizeVariant === 'sm';
  const btnSize = isSmall ? 'w-7 h-7' : 'w-9 h-9';
  const iconSize = isSmall ? 'w-3 h-3' : 'w-4 h-4';
  const textSize = isSmall ? 'text-xs' : 'text-sm';

  const handleDecrement = () => {
    if (quantity > 1) onChange(quantity - 1);
  };

  const handleIncrement = () => {
    if (quantity < MAX_QUANTITY) onChange(quantity + 1);
  };

  return (
    <div className="inline-flex items-center border border-gray-200 rounded-full bg-white">
      <button
        onClick={handleDecrement}
        disabled={quantity <= 1}
        className={`${btnSize} flex items-center justify-center hover:bg-gray-100 rounded-l-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed`}
        aria-label="Decrease quantity"
      >
        <Minus className={iconSize} />
      </button>
      <span className={`${textSize} font-semibold text-dark min-w-[2rem] text-center`}>
        {quantity}
      </span>
      <button
        onClick={handleIncrement}
        disabled={quantity >= MAX_QUANTITY}
        className={`${btnSize} flex items-center justify-center hover:bg-gray-100 rounded-r-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed`}
        aria-label="Increase quantity"
      >
        <Plus className={iconSize} />
      </button>
    </div>
  );
};

export default CartQuantitySelector;
