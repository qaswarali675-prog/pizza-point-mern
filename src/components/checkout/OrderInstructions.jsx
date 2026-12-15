import { MessageSquare } from 'lucide-react';
import { useCheckout } from '../../context/CheckoutContext';
import { MAX_ORDER_INSTRUCTIONS_LENGTH } from '../../utils/validation';

const OrderInstructions = () => {
  const { formData, errors, updateField } = useCheckout();
  const length = formData.orderInstructions.length;
  const remaining = MAX_ORDER_INSTRUCTIONS_LENGTH - length;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-soft">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
          <MessageSquare className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="font-heading font-semibold text-xl">Order Instructions</h2>
          <p className="text-xs text-gray-500">Optional notes for your entire order</p>
        </div>
      </div>

      <div className="mt-4">
        <textarea
          id="checkout-order-instructions"
          value={formData.orderInstructions}
          onChange={(e) => updateField('orderInstructions', e.target.value)}
          placeholder="Any special instructions for your order? Please mention delivery instructions or food-related requests."
          rows={3}
          maxLength={MAX_ORDER_INSTRUCTIONS_LENGTH}
          className={`w-full px-4 py-3 rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors resize-none ${
            errors.orderInstructions ? 'border-red-400' : 'border-gray-200'
          }`}
          aria-invalid={!!errors.orderInstructions}
          aria-describedby="checkout-order-instructions-count"
        />
        <div className="flex justify-between mt-1">
          {errors.orderInstructions ? (
            <p className="text-sm text-red-600" role="alert">{errors.orderInstructions}</p>
          ) : (
            <span />
          )}
          <span
            id="checkout-order-instructions-count"
            className={`text-xs ${remaining <= 20 ? 'text-amber-600' : 'text-gray-400'}`}
          >
            {remaining} characters remaining
          </span>
        </div>
      </div>
    </div>
  );
};

export default OrderInstructions;
