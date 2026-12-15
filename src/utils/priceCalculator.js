/**
 * Calculate the unit price for a product configuration.
 * Unit Price = Selected Variant Price + Selected Crust Charge + Total Add-on Charges
 */
export const calculateUnitPrice = (product, selectedSize, selectedCrust, selectedAddOns) => {
  let price = 0;

  // Base price from selected size variant, or product base price
  if (selectedSize && product.sizes) {
    const sizeVariant = product.sizes.find((s) => s.id === selectedSize);
    price += sizeVariant ? sizeVariant.price : product.basePrice;
  } else {
    price += product.basePrice;
  }

  // Crust charge
  if (selectedCrust && product.crusts) {
    const crust = product.crusts.find((c) => c.id === selectedCrust);
    if (crust) price += crust.price;
  }

  // Add-on charges
  if (selectedAddOns && selectedAddOns.length > 0 && product.addOns) {
    const totalAddOnPrice = selectedAddOns.reduce((sum, addOnId) => {
      const addOn = product.addOns.find((a) => a.id === addOnId);
      return sum + (addOn ? addOn.price : 0);
    }, 0);
    price += totalAddOnPrice;
  }

  return price;
};

/**
 * Calculate total price = Unit Price × Quantity
 */
export const calculateTotalPrice = (unitPrice, quantity) => {
  return unitPrice * quantity;
};

/**
 * Get the starting (minimum) price for a product for sorting/display.
 */
export const getStartingPrice = (product) => {
  if (product.sizes && product.sizes.length > 0) {
    return Math.min(...product.sizes.map((s) => s.price));
  }
  return product.basePrice;
};

/**
 * Prepare a standardized customized product object for future cart integration.
 */
export const prepareProductSelection = (product, config) => {
  const {
    selectedSize,
    selectedCrust,
    selectedAddOns = [],
    quantity = 1,
    specialInstructions = '',
  } = config;

  const unitPrice = calculateUnitPrice(product, selectedSize, selectedCrust, selectedAddOns);
  const totalPrice = calculateTotalPrice(unitPrice, quantity);

  // Resolve size details
  let sizeDetails = null;
  if (selectedSize && product.sizes) {
    sizeDetails = product.sizes.find((s) => s.id === selectedSize) || null;
  }

  // Resolve crust details
  let crustDetails = null;
  if (selectedCrust && product.crusts) {
    crustDetails = product.crusts.find((c) => c.id === selectedCrust) || null;
  }

  // Resolve add-on details
  const addOnDetails = selectedAddOns
    .map((id) => product.addOns?.find((a) => a.id === id))
    .filter(Boolean);

  return {
    productId: product.id,
    productName: product.name,
    productImage: product.image,
    productSlug: product.slug,
    category: product.category,
    selectedSize: sizeDetails ? { id: sizeDetails.id, name: sizeDetails.name, inches: sizeDetails.inches, price: sizeDetails.price } : null,
    selectedCrust: crustDetails ? { id: crustDetails.id, name: crustDetails.name, price: crustDetails.price } : null,
    selectedAddOns: addOnDetails.map((a) => ({ id: a.id, name: a.name, price: a.price })),
    quantity,
    specialInstructions: specialInstructions.trim(),
    unitPrice,
    totalPrice,
  };
};

/**
 * Validate a product configuration before adding to cart.
 * Returns { valid: boolean, errors: string[] }
 */
export const validateProductSelection = (product, config) => {
  const errors = [];

  if (!product) {
    errors.push('Product is required');
    return { valid: false, errors };
  }

  if (product.available === false) {
    errors.push('This product is currently unavailable');
  }

  // Validate size selection for products with sizes
  if (product.sizes && product.sizes.length > 0) {
    if (!config.selectedSize) {
      errors.push('Please select a size');
    } else {
      const sizeExists = product.sizes.some((s) => s.id === config.selectedSize);
      if (!sizeExists) {
        errors.push('Invalid size selection');
      }
    }
  }

  // Validate crust selection
  if (config.selectedCrust && product.crusts) {
    const crustExists = product.crusts.some((c) => c.id === config.selectedCrust);
    if (!crustExists) {
      errors.push('Invalid crust selection');
    }
  }

  // Validate add-ons
  if (config.selectedAddOns && config.selectedAddOns.length > 0 && product.addOns) {
    const validAddOnIds = product.addOns.map((a) => a.id);
    const invalidAddOns = config.selectedAddOns.filter((id) => !validAddOnIds.includes(id));
    if (invalidAddOns.length > 0) {
      errors.push('Invalid add-on selection');
    }
  }

  // Validate quantity
  if (config.quantity < 1 || config.quantity > 20) {
    errors.push('Quantity must be between 1 and 20');
  }

  // Validate special instructions length
  if (config.specialInstructions && config.specialInstructions.length > 200) {
    errors.push('Special instructions must be 200 characters or less');
  }

  return { valid: errors.length === 0, errors };
};
