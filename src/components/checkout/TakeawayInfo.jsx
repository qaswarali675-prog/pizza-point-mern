import { Store, MapPin, Clock, MessageSquare } from 'lucide-react';
import { useCheckout } from '../../context/CheckoutContext';
import { useShopSettings } from '../../context/ShopSettingsContext';

const TakeawayInfo = () => {
  const { formData, errors, updateField } = useCheckout();
  const { settings } = useShopSettings();

  return (
    <div className="bg-white rounded-2xl p-6 shadow-soft">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
          <Store className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="font-heading font-semibold text-xl">Pickup Information</h2>
          <p className="text-xs text-gray-500">Collect your order from our restaurant</p>
        </div>
      </div>

      {/* Shop info from admin settings */}
      <div className="bg-cream rounded-xl p-4 mb-5 space-y-2">
        <div className="flex items-start gap-2 text-sm text-gray-700">
          <MapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
          <span>
            <span className="font-medium">{settings.shopName || 'Pizza Point'}</span>
            {settings.address ? (
              <>
                <br />
                <span className="text-gray-500 whitespace-pre-line">{settings.address}</span>
              </>
            ) : null}
          </span>
        </div>
        <div className="flex items-start gap-2 text-sm text-gray-700">
          <Clock className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
          <span>
            <span className="font-medium">Opening Hours</span>
            <br />
            <span className="text-gray-500">{settings.openingHours || 'Please contact us for pickup hours'}</span>
          </span>
        </div>
      </div>

      {/* Pickup Instructions (Optional) */}
      <div>
        <label htmlFor="checkout-pickup-instructions" className="block text-sm font-medium text-dark mb-1.5">
          Pickup Instructions <span className="text-gray-400 font-normal">(Optional)</span>
        </label>
        <div className="relative">
          <MessageSquare className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
          <textarea
            id="checkout-pickup-instructions"
            value={formData.pickupInstructions}
            onChange={(e) => updateField('pickupInstructions', e.target.value)}
            placeholder="e.g. I'll pick it up in 30 minutes, car registration ABC-123"
            rows={2}
            maxLength={300}
            className={`w-full px-4 py-3 pl-11 rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors resize-none ${
              errors.pickupInstructions ? 'border-red-400' : 'border-gray-200'
            }`}
            aria-invalid={!!errors.pickupInstructions}
          />
        </div>
        <div className="flex justify-between mt-1">
          {errors.pickupInstructions ? (
            <p className="text-sm text-red-600" role="alert">{errors.pickupInstructions}</p>
          ) : (
            <span />
          )}
          <span className="text-xs text-gray-400">
            {formData.pickupInstructions.length}/300
          </span>
        </div>
      </div>
    </div>
  );
};

export default TakeawayInfo;
