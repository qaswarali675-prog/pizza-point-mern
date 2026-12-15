import { Trash2, Pencil } from 'lucide-react';
import { Link } from 'react-router';
import { formatCurrency } from '../../utils/formatCurrency';
import CartQuantitySelector from './CartQuantitySelector';

const CartItem = ({ item, onUpdateQuantity, onRemove, onEdit, compact = false }) => {
  const isDeal = item.type === 'deal';

  const customizationSummary = [];
  if (item.size) customizationSummary.push(`${item.size.name} (${item.size.inches}")`);
  if (item.crust) customizationSummary.push(item.crust.name);
  if (item.addOns && item.addOns.length > 0 && !isDeal) {
    customizationSummary.push(item.addOns.map((a) => a.name).join(', '));
  }

  return (
    <div className={`bg-white rounded-2xl shadow-soft flex gap-4 ${compact ? 'p-3' : 'p-4 sm:p-5'}`}>
      {/* Image */}
      <div className={`relative flex-shrink-0 overflow-hidden rounded-xl ${compact ? 'w-16 h-16' : 'w-20 h-20 sm:w-24 sm:h-24'}`}>
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        {isDeal && (
          <span className="absolute top-1 left-1 bg-gold text-dark text-[10px] font-bold px-1.5 py-0.5 rounded-full">
            DEAL
          </span>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className={`font-heading font-semibold text-dark truncate ${compact ? 'text-sm' : 'text-base'}`}>
              {item.name}
            </h4>
            {customizationSummary.length > 0 && (
              <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                {customizationSummary.join(' • ')}
              </p>
            )}
            {isDeal && item.addOns && item.addOns.length > 0 && (
              <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                {item.addOns.map((a) => a.name).join(', ')}
              </p>
            )}
            {item.specialInstructions && (
              <p className="text-xs text-gray-400 mt-0.5 italic line-clamp-1">
                &quot;{item.specialInstructions}&quot;
              </p>
            )}
          </div>
          {!compact && (
            <button
              onClick={() => onRemove(item.cartItemId)}
              className="p-1.5 text-gray-400 hover:text-primary hover:bg-red-50 rounded-full transition-colors flex-shrink-0"
              aria-label={`Remove ${item.name}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between mt-auto pt-2">
          <div className="flex items-center gap-3">
            <CartQuantitySelector
              quantity={item.quantity}
              onChange={(qty) => onUpdateQuantity(item.cartItemId, qty)}
              sizeVariant={compact ? 'sm' : 'md'}
            />
            {!compact && onEdit && (
              <Link
                to={isDeal
                  ? `/deals?deal=${item.dealId}&edit=${item.cartItemId}`
                  : `/menu?product=${item.productId}&edit=${item.cartItemId}`
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-dark transition-colors"
              >
                <Pencil className="w-3 h-3" />
                Edit
              </Link>
            )}
          </div>
          <div className="text-right">
            {isDeal && item.originalPrice && (
              <p className="text-xs text-gray-400 line-through">
                {formatCurrency(item.originalPrice * item.quantity)}
              </p>
            )}
            <p className={`font-heading font-bold text-primary ${compact ? 'text-sm' : 'text-base'}`}>
              {formatCurrency(item.totalPrice)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
