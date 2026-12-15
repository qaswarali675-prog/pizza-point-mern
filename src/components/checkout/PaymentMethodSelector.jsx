import { Banknote, Check } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { useCheckout } from '../../context/CheckoutContext';

const PaymentMethodSelector = () => {
  const { orderType } = useCart();
  const { formData, errors, updateField } = useCheckout();

  const isDelivery = orderType === 'delivery';

  const methods = [
    {
      id: isDelivery ? 'cash_on_delivery' : 'cash_at_pickup',
      label: isDelivery ? 'Cash on Delivery' : 'Cash at Pickup',
      description: isDelivery
        ? 'Pay in cash when your order arrives'
        : 'Pay in cash when you collect your order',
      icon: Banknote,
    },
    // Future payment methods will be added here (JazzCash, Easypaisa, card, etc.)
  ];

  // Auto-select the single available method when order type changes
  const selectedMethod = formData.paymentMethod || methods[0]?.id || '';

  return (
    <div className="bg-white rounded-2xl p-6 shadow-soft">
      <h2 className="font-heading font-semibold text-xl mb-1">Payment Method</h2>
      <p className="text-sm text-gray-500 mb-5">Cash payment only for now.</p>

      <div className="space-y-3">
        {methods.map((method) => {
          const isSelected = selectedMethod === method.id;
          const Icon = method.icon;
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => updateField('paymentMethod', method.id)}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all ${
                isSelected
                  ? 'border-primary bg-red-50'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
              aria-pressed={isSelected}
            >
              <div
                className={`w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  isSelected ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-dark">{method.label}</p>
                <p className="text-sm text-gray-500 mt-0.5">{method.description}</p>
              </div>
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                  isSelected ? 'border-primary bg-primary' : 'border-gray-300'
                }`}
              >
                {isSelected && <Check className="w-3 h-3 text-white" />}
              </div>
            </button>
          );
        })}
      </div>

      {errors.paymentMethod && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {errors.paymentMethod}
        </p>
      )}

      <p className="mt-4 text-xs text-gray-400">
        * Online payment options coming soon. No card or bank details required.
      </p>
    </div>
  );
};

export default PaymentMethodSelector;
