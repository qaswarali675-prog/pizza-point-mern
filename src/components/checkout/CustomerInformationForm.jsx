import { User, Phone, PhoneCall } from 'lucide-react';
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

const CustomerInformationForm = () => {
  const { formData, errors, updateField } = useCheckout();

  return (
    <div className="bg-white rounded-2xl p-6 shadow-soft">
      <h2 className="font-heading font-semibold text-xl mb-1">Contact Information</h2>
      <p className="text-sm text-gray-500 mb-5">We'll use this to contact you about your order.</p>

      <div className="space-y-4">
        {/* Full Name */}
        <div>
          <label htmlFor="checkout-name" className="block text-sm font-medium text-dark mb-1.5">
            Full Name <span className="text-primary">*</span>
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              id="checkout-name"
              type="text"
              value={formData.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="Enter your full name"
              autoComplete="name"
              className={getInputClass(errors.name)}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? 'checkout-name-error' : undefined}
            />
          </div>
          <FieldError message={errors.name} />
        </div>

        {/* Primary Mobile */}
        <div>
          <label htmlFor="checkout-phone" className="block text-sm font-medium text-dark mb-1.5">
            Mobile Number <span className="text-primary">*</span>
          </label>
          <div className="relative">
            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              id="checkout-phone"
              type="tel"
              inputMode="tel"
              value={formData.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="03XXXXXXXXX"
              autoComplete="tel"
              className={getInputClass(errors.phone)}
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? 'checkout-phone-error' : 'checkout-phone-hint'}
            />
          </div>
          {errors.phone ? (
            <FieldError message={errors.phone} />
          ) : (
            <p id="checkout-phone-hint" className="mt-1.5 text-xs text-gray-500">
              Pakistani mobile number (e.g. 03001234567 or +923001234567)
            </p>
          )}
        </div>

        {/* Alternative Mobile (Optional) */}
        <div>
          <label htmlFor="checkout-alt-phone" className="block text-sm font-medium text-dark mb-1.5">
            Alternative Mobile <span className="text-gray-400 font-normal">(Optional)</span>
          </label>
          <div className="relative">
            <PhoneCall className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              id="checkout-alt-phone"
              type="tel"
              inputMode="tel"
              value={formData.altPhone}
              onChange={(e) => updateField('altPhone', e.target.value)}
              placeholder="03XXXXXXXXX"
              autoComplete="tel"
              className={getInputClass(errors.altPhone)}
              aria-invalid={!!errors.altPhone}
              aria-describedby={errors.altPhone ? 'checkout-alt-phone-error' : undefined}
            />
          </div>
          <FieldError message={errors.altPhone} />
        </div>
      </div>
    </div>
  );
};

export default CustomerInformationForm;
