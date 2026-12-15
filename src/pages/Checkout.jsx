import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useCart } from '../hooks/useCart';
import { useCheckout } from '../context/CheckoutContext';
import { useToast } from '../context/ToastContext';
import { validateCheckoutForm } from '../utils/validation';
import {
  buildOrderRequest,
  submitOrder,
  validateCart,
  generateIdempotencyKey,
} from '../services/orderService';
import { ApiError } from '../services/apiClient';
import CheckoutProgress from '../components/checkout/CheckoutProgress';
import CheckoutEmptyState from '../components/checkout/CheckoutEmptyState';
import OrderTypeSelector from '../components/checkout/OrderTypeSelector';
import CustomerInformationForm from '../components/checkout/CustomerInformationForm';
import DeliveryAddressForm from '../components/checkout/DeliveryAddressForm';
import TakeawayInfo from '../components/checkout/TakeawayInfo';
import OrderInstructions from '../components/checkout/OrderInstructions';
import PaymentMethodSelector from '../components/checkout/PaymentMethodSelector';
import CheckoutOrderSummary from '../components/checkout/CheckoutOrderSummary';
import PlaceOrderButton from '../components/checkout/PlaceOrderButton';
import PriceChangeDialog from '../components/checkout/PriceChangeDialog';

const Checkout = () => {
  const {
    items,
    subtotal,
    deliveryFee,
    total,
    orderType,
  } = useCart();

  const {
    formData,
    updateField,
    setFieldErrors,
    setPlacedOrder,
  } = useCheckout();

  const { error: toastError, success: toastSuccess } = useToast();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(null);
  const [priceChange, setPriceChange] = useState(null); // { serverPricing, orderRequest }

  // Initialize payment method based on current order type
  useEffect(() => {
    const expectedMethod = orderType === 'delivery' ? 'cash_on_delivery' : 'cash_at_pickup';
    if (!formData.paymentMethod || formData.paymentMethod !== expectedMethod) {
      updateField('paymentMethod', expectedMethod);
    }
  }, [orderType]); // eslint-disable-line react-hooks/exhaustive-deps

  // Generate idempotency key once per checkout session
  useEffect(() => {
    if (!idempotencyKey) {
      setIdempotencyKey(generateIdempotencyKey());
    }
  }, [idempotencyKey]);

  // Empty cart guard
  if (items.length === 0) {
    return (
      <div className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CheckoutProgress currentStep="checkout" />
          <CheckoutEmptyState />
        </div>
      </div>
    );
  }

  const performSubmit = async (orderRequest) => {
    setIsSubmitting(true);
    try {
      const orderData = await submitOrder(orderRequest);

      // Store the real order for confirmation page
      setPlacedOrder({
        ...orderData,
        // Keep cart snapshot for OrderDetails display
        cartSnapshot: items,
        formSnapshot: { ...formData },
        orderType,
      });

      toastSuccess('Order placed successfully!');
      navigate('/order-confirmation');
    } catch (err) {
      if (err instanceof ApiError && err.code === 'PRICE_CHANGED') {
        // Show price change dialog
        setPriceChange({
          serverPricing: err.data?.serverPricing || null,
          orderRequest,
        });
      } else if (err instanceof ApiError && err.status === 409) {
        toastError(err.message || 'Order conflict. Please try again.');
      } else if (err instanceof ApiError && err.errors && err.errors.length > 0) {
        // Show specific validation errors
        const errorMsg = err.errors.join('. ');
        toastError(errorMsg || err.message || 'Validation failed. Please check your input.');
      } else {
        toastError(err.message || 'Failed to place order. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    // 1. Validate form
    const formValidation = validateCheckoutForm(formData, orderType);
    if (!formValidation.valid) {
      setFieldErrors(formValidation.errors);
      // Focus first invalid field
      setTimeout(() => {
        const el = document.getElementById(`checkout-${formValidation.firstErrorField}`);
        if (el) el.focus();
      }, 100);
      return;
    }

    // 2. Validate order type & payment method
    if (!orderType || !['delivery', 'takeaway'].includes(orderType)) {
      toastError('Please select a valid order type');
      return;
    }
    if (!formData.paymentMethod) {
      setFieldErrors({ paymentMethod: 'Please select a payment method' });
      return;
    }

    // 3. Validate cart items against backend
    setIsSubmitting(true);
    try {
      const cartValidation = await validateCart(items);
      if (!cartValidation.allAvailable) {
        const unavailableNames = cartValidation.items
          .filter((i) => i.status === 'unavailable')
          .map((i) => i.name)
          .join(', ');
        toastError(`Some items are no longer available: ${unavailableNames}. Please update your cart.`);
        setIsSubmitting(false);
        return;
      }
    } catch (err) {
      if (err instanceof ApiError && err.errors && err.errors.length > 0) {
        toastError(err.errors.join('. '));
      } else {
        toastError(err.message || 'Failed to validate cart. Please try again.');
      }
      setIsSubmitting(false);
      return;
    }
    setIsSubmitting(false);

    // 4. Build order request (no prices - backend calculates)
    const orderRequest = buildOrderRequest({
      items,
      orderType,
      formData,
      paymentMethod: formData.paymentMethod,
      idempotencyKey,
      clientPricing: {
        subtotal,
        deliveryFee,
        total,
      },
    });

    // 5. Submit order
    await performSubmit(orderRequest);
  };

  const handlePriceChangeAccept = async () => {
    if (!priceChange) return;
    setPriceChange(null);
    // Resubmit with priceChangeAccepted flag
    const acceptedRequest = { ...priceChange.orderRequest, priceChangeAccepted: true };
    await performSubmit(acceptedRequest);
  };

  const handlePriceChangeCancel = () => {
    setPriceChange(null);
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CheckoutProgress currentStep="checkout" />

        <h1 className="text-3xl lg:text-4xl font-heading font-bold mb-8">
          Checkout
        </h1>

        <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Forms */}
          <div className="lg:col-span-2 space-y-6">
            <OrderTypeSelector />
            <CustomerInformationForm />

            {/* Conditional: Delivery address or Takeaway info */}
            {orderType === 'delivery' ? (
              <DeliveryAddressForm />
            ) : (
              <TakeawayInfo />
            )}

            <OrderInstructions />
            <PaymentMethodSelector />
          </div>

          {/* Right Column - Order Summary (sticky on desktop) */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-24 space-y-4">
              <CheckoutOrderSummary />
              <PlaceOrderButton
                total={total}
                isSubmitting={isSubmitting}
                disabled={isSubmitting}
              />
            </div>
          </div>
        </form>
      </div>

      {/* Price Change Confirmation Dialog */}
      {priceChange && (
        <PriceChangeDialog
          serverPricing={priceChange.serverPricing}
          onAccept={handlePriceChangeAccept}
          onCancel={handlePriceChangeCancel}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
};

export default Checkout;
