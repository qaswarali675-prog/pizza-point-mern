import { Bike, ShoppingBag } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { useShopSettings } from '../../context/ShopSettingsContext';
import { formatCurrency } from '../../utils/formatCurrency';

const OrderTypeSelector = () => {
  const { orderType, setOrderType, items } = useCart();
  const { settings } = useShopSettings();

  const options = [
    {
      id: 'delivery',
      name: 'Home Delivery',
      description: `Delivered to your doorstep • ${formatCurrency(settings.deliveryCharges)} fee`,
      icon: Bike,
      enabled: settings.deliveryEnabled !== false,
    },
    {
      id: 'takeaway',
      name: 'Takeaway',
      description: 'Collect from our pizza shop • Free',
      icon: ShoppingBag,
      enabled: settings.takeawayEnabled !== false,
    },
  ];

  return (
    <div>
      <h3 className="font-heading font-semibold text-lg mb-3">Order Type</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map((option) => {
          const isSelected = orderType === option.id;
          const isDisabled = items.length === 0 || !option.enabled;
          return (
            <button
              key={option.id}
              onClick={() => !isDisabled && setOrderType(option.id)}
              disabled={isDisabled}
              className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                isSelected
                  ? 'border-primary bg-red-50'
                  : 'border-gray-200 hover:border-primary/50 bg-white'
              } ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                isSelected ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'
              }`}>
                <option.icon className="w-5 h-5" />
              </div>
              <div>
                <p className={`font-semibold text-sm ${isSelected ? 'text-primary' : 'text-dark'}`}>
                  {option.name}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {option.enabled ? option.description : 'Currently unavailable'}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default OrderTypeSelector;
