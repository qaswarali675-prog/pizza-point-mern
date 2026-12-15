// Reusable client-side validation utilities for checkout forms.

export const MAX_ORDER_INSTRUCTIONS_LENGTH = 300;

/**
 * Validate a required text field.
 * Returns an error message string or null if valid.
 */
export const validateRequired = (value, fieldName) => {
  if (!value || !value.trim()) {
    return `${fieldName} is required`;
  }
  return null;
};

/**
 * Validate a person's full name.
 * Allows letters (including international), spaces, hyphens, apostrophes.
 */
export const validateFullName = (value) => {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Full name is required';
  if (trimmed.length < 2) return 'Name must be at least 2 characters';
  if (trimmed.length > 100) return 'Name must be 100 characters or less';
  // Allow unicode letters, spaces, hyphens, apostrophes, periods
  if (!/^[\p{L}\p{M}\s'\-.]+$/u.test(trimmed)) {
    return 'Name contains invalid characters';
  }
  return null;
};

/**
 * Normalize a Pakistani mobile number to local format 03XXXXXXXXX.
 * Accepts: 03XXXXXXXXX, 3XXXXXXXXX, +923XXXXXXXXX, 923XXXXXXXXX
 * Returns normalized string or null if invalid.
 */
export const normalizePakistaniPhone = (value) => {
  if (!value) return null;
  let digits = value.replace(/[^\d+]/g, '');
  // Remove leading + for processing
  const hasPlus = digits.startsWith('+');
  digits = digits.replace(/\D/g, '');

  if (hasPlus && digits.startsWith('92')) {
    digits = '0' + digits.slice(2);
  } else if (!hasPlus && digits.startsWith('92') && digits.length === 12) {
    digits = '0' + digits.slice(2);
  } else if (digits.startsWith('3') && digits.length === 10) {
    digits = '0' + digits;
  }

  // Must be 11 digits starting with 03
  if (/^03\d{9}$/.test(digits)) {
    return digits;
  }
  return null;
};

/**
 * Validate a Pakistani mobile number (required).
 * Returns { valid, normalized, error }
 */
export const validatePhone = (value) => {
  const normalized = normalizePakistaniPhone(value);
  if (!normalized) {
    return {
      valid: false,
      normalized: null,
      error: 'Enter a valid Pakistani mobile number (e.g. 03001234567 or +923001234567)',
    };
  }
  return { valid: true, normalized, error: null };
};

/**
 * Validate an optional Pakistani mobile number.
 * Empty is valid; non-empty must be a valid PK mobile.
 */
export const validateOptionalPhone = (value) => {
  if (!value || !value.trim()) {
    return { valid: true, normalized: null, error: null };
  }
  return validatePhone(value);
};

/**
 * Validate order-level special instructions (max 300 chars).
 */
export const validateOrderInstructions = (value) => {
  if (!value) return null;
  if (value.length > MAX_ORDER_INSTRUCTIONS_LENGTH) {
    return `Instructions must be ${MAX_ORDER_INSTRUCTIONS_LENGTH} characters or less`;
  }
  return null;
};

/**
 * Validate a generic required address text field.
 */
export const validateAddressField = (value, fieldName) => {
  const trimmed = (value || '').trim();
  if (!trimmed) return `${fieldName} is required`;
  if (trimmed.length > 200) return `${fieldName} must be 200 characters or less`;
  return null;
};

/**
 * Validate the entire checkout form.
 * formData shape:
 * {
 *   name, phone, altPhone,
 *   city, area, houseNumber, street, landmark, deliveryInstructions,
 *   orderInstructions, paymentMethod
 * }
 * orderType: 'delivery' | 'takeaway'
 * Returns { valid, errors: { field: message }, firstErrorField }
 */
export const validateCheckoutForm = (formData, orderType) => {
  const errors = {};

  // Customer info
  const nameError = validateFullName(formData.name);
  if (nameError) errors.name = nameError;

  const phoneResult = validatePhone(formData.phone);
  if (!phoneResult.valid) errors.phone = phoneResult.error;

  const altPhoneResult = validateOptionalPhone(formData.altPhone);
  if (!altPhoneResult.valid) errors.altPhone = altPhoneResult.error;

  // Order instructions (order-level)
  const instrError = validateOrderInstructions(formData.orderInstructions);
  if (instrError) errors.orderInstructions = instrError;

  // Delivery address fields (only for delivery)
  if (orderType === 'delivery') {
    const cityError = validateAddressField(formData.city, 'City');
    if (cityError) errors.city = cityError;

    const areaError = validateAddressField(formData.area, 'Area / locality');
    if (areaError) errors.area = areaError;

    const houseError = validateAddressField(formData.houseNumber, 'House / building number');
    if (houseError) errors.houseNumber = houseError;

    const streetError = validateAddressField(formData.street, 'Street address');
    if (streetError) errors.street = streetError;

    // Optional fields - length check only
    if (formData.landmark && formData.landmark.length > 200) {
      errors.landmark = 'Landmark must be 200 characters or less';
    }
    if (formData.deliveryInstructions && formData.deliveryInstructions.length > 300) {
      errors.deliveryInstructions = 'Delivery instructions must be 300 characters or less';
    }
  } else {
    // Takeaway: optional pickup instructions length check
    if (formData.pickupInstructions && formData.pickupInstructions.length > 300) {
      errors.pickupInstructions = 'Pickup instructions must be 300 characters or less';
    }
  }

  // Payment method
  if (!formData.paymentMethod) {
    errors.paymentMethod = 'Please select a payment method';
  }

  const errorKeys = Object.keys(errors);
  const valid = errorKeys.length === 0;

  // Determine first error field for focus management
  const fieldOrder = [
    'name', 'phone', 'altPhone',
    'city', 'area', 'houseNumber', 'street', 'landmark', 'deliveryInstructions',
    'pickupInstructions', 'orderInstructions', 'paymentMethod',
  ];
  const firstErrorField = fieldOrder.find((f) => errors[f]) || null;

  return { valid, errors, firstErrorField };
};
