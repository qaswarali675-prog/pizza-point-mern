import { Link } from 'react-router';
import { Pencil, Tag, Truck, Store } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { formatCurrency } from '../../utils/formatCurrency';

const CheckoutOrderSummary = () => {
  const {
    items,
    totalItems,
    subtotal,
    deliveryFee,
    dealSavings,
    total,
    orderType,
  } = useCart();

  const isDelivery = orderType === 'delivery';

  return (
    <div className="bg-white rounded-2xl p-6 shadow-soft">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-heading font-semibold text-xl">Order Summary</h2>
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit Cart
        </Link>
      </div>

      {/* Order type badge */}
      <div className="flex items-center gap-2 bg-cream rounded-lg px-3 py-2 mb-4">
        {isDelivery ? (
          <Truck className="w-4 h-4 text-primary" />
        ) : (
          <Store className="w-4 h-4 text-primary" />
        )}
        <span className="text-sm font-medium text-dark">
          {isDelivery ? 'Home Delivery' : 'Takeaway / Pickup'}
        </span>
      </div>

      {/* Items */}
      <div className="space-y-4 mb-5 max-h-80 overflow-y-auto pr-1">
        {items.map((item) => (
          <div key={item.cartItemId} className="flex gap-3 pb-4 border-b border-gray-100 last:border-0 last:pb-0">
            {/* Thumbnail */}
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300">
                  <Tag className="w-6 h-6" />
                </div>
              )}
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-dark truncate">{item.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Qty: {item.quantity} × {formatCurrency(item.unitPrice)}
                  </p>
                </div>
                <span className="font-semibold text-sm text-dark whitespace-nowrap">
                  {formatCurrency(item.totalPrice)}
                </span>
              </div>

              {/* Customization details */}
              <div className="mt-1.5 space-y-0.5">
                {item.type === 'deal' ? (
                  <p className="text-xs text-gray-500">
                    Deal includes: {(item.addOns || []).map((a) => a.name).join(', ')}
                  </p>
                ) : (
                  <>
                    {item.size && (
                      <p className="text-xs text-gray-500">
                        Size: {item.size.name}
                        {item.size.inches ? ` (${item.size.inches})` : ''}
                      </p>
                    )}
                    {item.crust && (
                      <p className="text-xs text-gray-500">Crust: {item.crust.name}</p>
                    )}
                    {item.addOns && item.addOns.length > 0 && (
                      <p className="text-xs text-gray-500">
                        Add-ons: {item.addOns.map((a) => a.name).join(', ')}
                      </p>
                    )}
                  </>
                )}
                {item.specialInstructions && (
                  <p className="text-xs text-amber-700 italic">
                    Note: {item.specialInstructions}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Price breakdown */}
      <div className="border-t border-gray-200 pt-4 space-y-2.5">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Total Items</span>
          <span className="font-medium text-dark">{totalItems}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Subtotal</span>
          <span className="font-medium text-dark">{formatCurrency(subtotal)}</span>
        </div>
        {dealSavings > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-green">Deal Savings</span>
            <span className="font-medium text-green">-{formatCurrency(dealSavings)}</span>
          </div>
        )}
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Delivery Charges</span>
          <span className="font-medium text-dark">
            {deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}
          </span>
        </div>
        <div className="flex justify-between items-center pt-3 border-t border-gray-200">
          <span className="font-heading font-bold text-lg">Total Payable</span>
          <span className="font-heading font-bold text-xl text-primary">
            {formatCurrency(total)}
          </span>
        </div>
        <p className="text-xs text-gray-400 text-center pt-1">
          * Prices are estimated. Final amount confirmed on delivery/pickup.
        </p>
      </div>
    </div>
  );
};

export default CheckoutOrderSummary;
