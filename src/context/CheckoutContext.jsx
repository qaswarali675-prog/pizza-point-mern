import { createContext, useContext, useState, useCallback } from 'react';

const CheckoutContext = createContext(null);

const initialFormData = {
  name: '',
  phone: '',
  altPhone: '',
  // Delivery address
  city: '',
  area: '',
  houseNumber: '',
  street: '',
  landmark: '',
  deliveryInstructions: '',
  // Takeaway
  pickupInstructions: '',
  // Order-level
  orderInstructions: '',
  // Payment
  paymentMethod: '',
};

export const CheckoutProvider = ({ children }) => {
  // In-memory only — never persisted to LocalStorage (privacy requirement)
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [placedOrder, setPlacedOrderState] = useState(null);

  const updateField = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear field error on change
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const updateFields = useCallback((fields) => {
    setFormData((prev) => ({ ...prev, ...fields }));
  }, []);

  const setFieldErrors = useCallback((newErrors) => {
    setErrors(newErrors);
  }, []);

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  const setPlacedOrder = useCallback((order) => {
    setPlacedOrderState(order);
  }, []);

  const clearCheckout = useCallback(() => {
    setFormData(initialFormData);
    setErrors({});
    setPlacedOrder(null);
  }, []);

  const value = {
    formData,
    errors,
    placedOrder,
    updateField,
    updateFields,
    setFieldErrors,
    clearErrors,
    setPlacedOrder,
    clearCheckout,
  };

  return <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>;
};

export const useCheckout = () => {
  const context = useContext(CheckoutContext);
  if (!context) {
    throw new Error('useCheckout must be used within a CheckoutProvider');
  }
  return context;
};
