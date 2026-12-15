import { Truck, Store, Banknote, MapPin, Phone, User } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

const OrderDetails = ({ order }) => {
  if (!order) return null;

  // Backend order structure
  const {
    orderId,
    status,
    orderType,
    paymentMethod,
    customerName,
    items,
    pricing,
    createdAt,
    formSnapshot,
  } = order;

  const isDelivery = orderType === 'delivery';
  const customer = formSnapshot || {};
  const address = formSnapshot?.address || null;

  const paymentLabel =
    paymentMethod === 'cash_on_delivery'
      ? 'Cash on Delivery'
      : paymentMethod === 'cash_at_pickup'
        ? 'Cash at Pickup'
        : paymentMethod;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-soft">
      <h2 className="font-heading font-semibold text-xl mb-5">Order Details</h2>

      {/* Customer & Order Info */}
      <div className="grid sm:grid-cols-2 gap-4 mb-6 pb-6 border-b border-gray-100">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <User className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">Name:</span>
            <span className="font-medium text-dark">{customerName}</span>
          </div>
          {customer.phone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">Phone:</span>
              <span className="font-medium text-dark">{customer.phone}</span>
            </div>
          )}
          {customer.altPhone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">Alt:</span>
              <span className="font-medium text-dark">{customer.altPhone}</span>
            </div>
          )}
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            {isDelivery ? (
              <Truck className="w-4 h-4 text-gray-400" />
            ) : (
              <Store className="w-4 h-4 text-gray-400" />
            )}
            <span className="text-gray-600">Type:</span>
            <span className="font-medium text-dark">
              {isDelivery ? 'Home Delivery' : 'Takeaway / Pickup'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Banknote className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">Payment:</span>
            <span className="font-medium text-dark">{paymentLabel}</span>
          </div>
          {status && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-600">Status:</span>
              <span className="font-medium text-dark">{status}</span>
            </div>
          )}
        </div>
      </div>

      {/* Address */}
      {isDelivery && address && (
        <div className="mb-6 pb-6 border-b border-gray-100">
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-gray-600 mb-1">Delivery Address:</p>
              <p className="font-medium text-dark">
                {address.houseNumber}{address.street ? `, ${address.street}` : ''}
              </p>
              <p className="text-gray-600">
                {address.area}{address.city ? `, ${address.city}` : ''}
              </p>
              {address.landmark && (
                <p className="text-gray-500 text-xs mt-1">Landmark: {address.landmark}</p>
              )}
              {address.deliveryInstructions && (
                <p className="text-gray-500 text-xs mt-1">
                  Instructions: {address.deliveryInstructions}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {!isDelivery && formSnapshot?.pickupInstructions && (
        <div className="mb-6 pb-6 border-b border-gray-100">
          <p className="text-sm text-gray-600">
            <span className="font-medium">Pickup Instructions:</span>{' '}
            {formSnapshot.pickupInstructions}
          </p>
        </div>
      )}

      {/* Order-level instructions */}
      {formSnapshot?.orderInstructions && (
        <div className="mb-6 pb-6 border-b border-gray-100">
          <p className="text-sm text-gray-600">
            <span className="font-medium">Order Instructions:</span>{' '}
            {formSnapshot.orderInstructions}
          </p>
        </div>
      )}

      {/* Items */}
      <div className="mb-6">
        <h3 className="font-semibold text-sm text-gray-700 mb-3">Items Ordered</h3>
        <div className="space-y-3">
          {(items || []).map((item, index) => (
            <div key={item._id || index} className="bg-cream rounded-lg p-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-sm text-dark">
                    {item.quantity}x {item.name}
                  </p>
                  {item.type === 'deal' ? (
                    <p className="text-xs text-gray-500 mt-0.5">
                      Includes: {(item.dealItems || []).join(', ')}
                    </p>
                  ) : (
                    <div className="text-xs text-gray-500 mt-0.5 space-y-0.5">
                      {item.size && <p>Size: {item.size.name}</p>}
                      {item.crust && <p>Crust: {item.crust.name}</p>}
                      {item.addOns?.length > 0 && (
                        <p>Add-ons: {item.addOns.map((a) => a.name).join(', ')}</p>
                      )}
                    </div>
                  )}
                  {item.specialInstructions && (
                    <p className="text-xs text-amber-700 italic mt-1">
                      Note: {item.specialInstructions}
                    </p>
                  )}
                </div>
                <span className="font-semibold text-sm text-dark whitespace-nowrap ml-2">
                  {formatCurrency(item.itemTotal)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pricing */}
      {pricing && (
        <div className="border-t border-gray-200 pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-medium">{formatCurrency(pricing.subtotal)}</span>
          </div>
          {pricing.discount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-green">Deal Savings</span>
              <span className="font-medium text-green">-{formatCurrency(pricing.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Delivery Charges</span>
            <span className="font-medium">
              {pricing.deliveryCharges === 0 ? 'FREE' : formatCurrency(pricing.deliveryCharges)}
            </span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-gray-200">
            <span className="font-heading font-bold">Total Payable</span>
            <span className="font-heading font-bold text-lg text-primary">
              {formatCurrency(pricing.total)}
            </span>
          </div>
          <p className="text-xs text-gray-400 text-center pt-1">
            * Final amount confirmed on {isDelivery ? 'delivery' : 'pickup'}.
          </p>
        </div>
      )}
    </div>
  );
};

export default OrderDetails;
