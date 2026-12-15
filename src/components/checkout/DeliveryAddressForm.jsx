import { MapPin, Home, Navigation, Flag } from 'lucide-react';
import { useCheckout } from '../../context/CheckoutContext';

const inputBase =
  'w-full px-4 py-3 pl-11 rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors';

const getInputClass = (hasError) =>
  `${inputBase} ${hasError ? 'border-red-400' : 'border-gray-200'}`;

const FieldError = ({ message }) =>
  message ? (
    <p className="mt-1.5 text-sm text-red-600" role="alert">
      {message}
    </p>
  ) : null;

const DeliveryAddressForm = () => {
  const { formData, errors, updateField } = useCheckout();

  return (
    <div className="bg-white rounded-2xl p-6 shadow-soft">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
          <MapPin className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="font-heading font-semibold text-xl">Delivery Address</h2>
          <p className="text-xs text-gray-500">Please provide your complete delivery address</p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {/* City */}
        <div>
          <label htmlFor="checkout-city" className="block text-sm font-medium text-dark mb-1.5">
            City <span className="text-primary">*</span>
          </label>
          <div className="relative">
            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              id="checkout-city"
              type="text"
              value={formData.city}
              onChange={(e) => updateField('city', e.target.value)}
              placeholder="e.g. Lahore"
              autoComplete="address-level2"
              className={getInputClass(errors.city)}
              aria-invalid={!!errors.city}
            />
          </div>
          <FieldError message={errors.city} />
        </div>

        {/* Area / Locality */}
        <div>
          <label htmlFor="checkout-area" className="block text-sm font-medium text-dark mb-1.5">
            Area / Locality <span className="text-primary">*</span>
          </label>
          <div className="relative">
            <Navigation className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              id="checkout-area"
              type="text"
              value={formData.area}
              onChange={(e) => updateField('area', e.target.value)}
              placeholder="e.g. DHA Phase 5"
              autoComplete="address-level3"
              className={getInputClass(errors.area)}
              aria-invalid={!!errors.area}
            />
          </div>
          <FieldError message={errors.area} />
        </div>

        {/* House / Building Number */}
        <div>
          <label htmlFor="checkout-house" className="block text-sm font-medium text-dark mb-1.5">
            House / Building Number <span className="text-primary">*</span>
          </label>
          <div className="relative">
            <Home className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              id="checkout-house"
              type="text"
              value={formData.houseNumber}
              onChange={(e) => updateField('houseNumber', e.target.value)}
              placeholder="e.g. House 123, Block B"
              autoComplete="street-address"
              className={getInputClass(errors.houseNumber)}
              aria-invalid={!!errors.houseNumber}
            />
          </div>
          <FieldError message={errors.houseNumber} />
        </div>

        {/* Street Address */}
        <div>
          <label htmlFor="checkout-street" className="block text-sm font-medium text-dark mb-1.5">
            Street Address <span className="text-primary">*</span>
          </label>
          <textarea
            id="checkout-street"
            value={formData.street}
            onChange={(e) => updateField('street', e.target.value)}
            placeholder="Street name, sector, or complete address"
            rows={2}
            className={`w-full px-4 py-3 rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors resize-none ${
              errors.street ? 'border-red-400' : 'border-gray-200'
            }`}
            aria-invalid={!!errors.street}
          />
          <FieldError message={errors.street} />
        </div>

        {/* Landmark (Optional) */}
        <div>
          <label htmlFor="checkout-landmark" className="block text-sm font-medium text-dark mb-1.5">
            Nearby Landmark <span className="text-gray-400 font-normal">(Optional)</span>
          </label>
          <div className="relative">
            <Flag className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              id="checkout-landmark"
              type="text"
              value={formData.landmark}
              onChange={(e) => updateField('landmark', e.target.value)}
              placeholder="e.g. Near City Mall, Main Boulevard"
              className={getInputClass(errors.landmark)}
              aria-invalid={!!errors.landmark}
            />
          </div>
          <FieldError message={errors.landmark} />
        </div>

        {/* Delivery Instructions (Optional) */}
        <div>
          <label htmlFor="checkout-delivery-instructions" className="block text-sm font-medium text-dark mb-1.5">
            Delivery Instructions <span className="text-gray-400 font-normal">(Optional)</span>
          </label>
          <textarea
            id="checkout-delivery-instructions"
            value={formData.deliveryInstructions}
            onChange={(e) => updateField('deliveryInstructions', e.target.value)}
            placeholder="e.g. Call before delivery, leave at gate"
            rows={2}
            maxLength={300}
            className={`w-full px-4 py-3 rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors resize-none ${
              errors.deliveryInstructions ? 'border-red-400' : 'border-gray-200'
            }`}
            aria-invalid={!!errors.deliveryInstructions}
          />
          <div className="flex justify-between mt-1">
            <FieldError message={errors.deliveryInstructions} />
            <span className="text-xs text-gray-400 ml-auto">
              {formData.deliveryInstructions.length}/300
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryAddressForm;
