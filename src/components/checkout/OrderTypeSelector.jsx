import { Truck, Store, Check } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { useCheckout } from '../../context/CheckoutContext';
import { useShopSettings } from '../../context/ShopSettingsContext';
import { formatCurrency } from '../../utils/formatCurrency';

const OrderTypeSelector = () => {
  const { orderType, setOrderType } = useCart();
  const { updateField } = useCheckout();
  const { settings } = useShopSettings();

  const handleSelect = (type) => {
    setOrderType(type);
    // Auto-set payment method based on order type
    updateField('paymentMethod', type === 'delivery' ? 'cash_on_delivery' : 'cash_at_pickup');
  };

  const options = [
    {
      id: 'delivery',
      label: 'Home Delivery',
      description: 'Delivered to your doorstep',
      icon: Truck,
      fee: formatCurrency(settings.deliveryCharges),
      enabled: settings.deliveryEnabled !== false,
    },
    {
      id: 'takeaway',
      label: 'Takeaway / Pickup',
      description: 'Pick up from restaurant',
      icon: Store,
      fee: 'FREE',
      enabled: settings.takeawayEnabled !== false,
    },
  ];

  return (
    <div className="bg-white rounded-2xl p-6 shadow-soft">
      <h2 className="font-heading font-semibold text-xl mb-4">Order Type</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        {options.map((option) => {
          const isSelected = orderType === option.id;
          const Icon = option.icon;
          const disabled = !option.enabled;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => !disabled && handleSelect(option.id)}
              disabled={disabled}
              className={`relative p-4 rounded-xl border-2 text-left transition-all ${isSelected
                ? 'border-primary bg-red-50'
                : 'border-gray-200 hover:border-gray-300 bg-white'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              aria-pressed={isSelected}
            >
              {isSelected && (
                <div className="absolute top-3 right-3 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
              )}
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${isSelected ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-dark">{option.label}</p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {disabled ? 'Currently unavailable' : option.description}
                  </p>
                  <p className={`text-sm font-medium mt-1 ${isSelected ? 'text-primary' : 'text-gray-600'}`}>
                    Fee: {option.fee}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default OrderTypeSelector;
