import { createContext, useContext, useReducer, useEffect, useCallback, useState } from 'react';
import { useShopSettings } from './ShopSettingsContext';
import {
  STORAGE_KEY,
  MAX_QUANTITY,
  DELIVERY_FEE,
  generateConfigKey,
  generateCartItemId,
  calculateItemTotal,
  calculateSubtotal,
  calculateTotalItems,
  calculateDeliveryFee,
  calculateDealSavings,
  calculateFinalTotal,
  validateCartState,
} from '../utils/cartUtils';

const CartContext = createContext(null);

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { item } = action.payload;
      const existingIndex = state.items.findIndex(
        (i) => i.configKey === item.configKey
      );

      if (existingIndex >= 0) {
        const existing = state.items[existingIndex];
        const newQuantity = Math.min(existing.quantity + item.quantity, MAX_QUANTITY);
        const updatedItems = [...state.items];
        updatedItems[existingIndex] = {
          ...existing,
          quantity: newQuantity,
          totalPrice: calculateItemTotal(existing.unitPrice, newQuantity),
        };
        return { ...state, items: updatedItems };
      }

      return { ...state, items: [...state.items, item] };
    }

    case 'UPDATE_ITEM': {
      const { cartItemId, updates } = action.payload;
      return {
        ...state,
        items: state.items.map((item) => {
          if (item.cartItemId !== cartItemId) return item;
          const merged = { ...item, ...updates };
          merged.totalPrice = calculateItemTotal(merged.unitPrice, merged.quantity);
          return merged;
        }),
      };
    }

    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((item) => item.cartItemId !== action.payload),
      };

    case 'UPDATE_QUANTITY': {
      const { cartItemId, quantity } = action.payload;
      if (quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.cartItemId !== cartItemId),
        };
      }
      const clamped = Math.min(quantity, MAX_QUANTITY);
      return {
        ...state,
        items: state.items.map((item) =>
          item.cartItemId === cartItemId
            ? {
              ...item,
              quantity: clamped,
              totalPrice: calculateItemTotal(item.unitPrice, clamped),
            }
            : item
        ),
      };
    }

    case 'CLEAR_CART':
      return { ...state, items: [] };

    case 'SET_ORDER_TYPE':
      return { ...state, orderType: action.payload };

    default:
      return state;
  }
};

const getInitialState = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return validateCartState(parsed);
    }
  } catch (error) {
    console.error('Failed to load cart from localStorage:', error);
    localStorage.removeItem(STORAGE_KEY);
  }
  return { items: [], orderType: 'delivery' };
};

// Helper: calculate unit price for a product config
const calculateUnitPriceForCart = (product, config) => {
  let price = 0;

  if (config.selectedSize && product.sizes) {
    const sizeVariant = product.sizes.find((s) => s.id === config.selectedSize);
    price += sizeVariant ? sizeVariant.price : product.basePrice;
  } else {
    price += product.basePrice;
  }

  if (config.selectedCrust && product.crusts) {
    const crust = product.crusts.find((c) => c.id === config.selectedCrust);
    if (crust) price += crust.price;
  }

  if (config.selectedAddOns && config.selectedAddOns.length > 0 && product.addOns) {
    price += config.selectedAddOns.reduce((sum, addOnId) => {
      const addOn = product.addOns.find((a) => a.id === addOnId);
      return sum + (addOn ? addOn.price : 0);
    }, 0);
  }

  return price;
};

export const CartProvider = ({ children }) => {
  const { settings } = useShopSettings();
  const [state, dispatch] = useReducer(cartReducer, getInitialState());
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Failed to save cart to localStorage:', error);
    }
  }, [state]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => setIsDrawerOpen((prev) => !prev), []);

  /**
   * Add a product selection (from ProductDetailsModal) to the cart.
   * config comes from the modal's selection state.
   */
  const addProductToCart = useCallback((product, config) => {
    const configKey = generateConfigKey({
      type: 'product',
      productId: product.id,
      selectedSize: config.selectedSize,
      selectedCrust: config.selectedCrust,
      selectedAddOns: config.selectedAddOns,
      specialInstructions: config.specialInstructions,
    });

    const cartItemId = generateCartItemId(configKey);

    const sizeDetails = config.selectedSize && product.sizes
      ? product.sizes.find((s) => s.id === config.selectedSize)
      : null;
    const crustDetails = config.selectedCrust && product.crusts
      ? product.crusts.find((c) => c.id === config.selectedCrust)
      : null;
    const addOnDetails = (config.selectedAddOns || [])
      .map((id) => product.addOns?.find((a) => a.id === id))
      .filter(Boolean);

    const unitPrice = calculateUnitPriceForCart(product, config);
    const quantity = config.quantity || 1;

    const item = {
      cartItemId,
      configKey,
      type: 'product',
      productId: product.id,
      dealId: null,
      name: product.name,
      image: product.image,
      slug: product.slug,
      category: product.category,
      size: sizeDetails ? { id: sizeDetails.id, name: sizeDetails.name, inches: sizeDetails.inches, price: sizeDetails.price } : null,
      crust: crustDetails ? { id: crustDetails.id, name: crustDetails.name, price: crustDetails.price } : null,
      addOns: addOnDetails.map((a) => ({ id: a.id, name: a.name, price: a.price })),
      quantity,
      unitPrice,
      totalPrice: calculateItemTotal(unitPrice, quantity),
      specialInstructions: (config.specialInstructions || '').trim(),
      originalPrice: null,
    };

    dispatch({ type: 'ADD_ITEM', payload: { item } });
    return item;
  }, []);

  /**
   * Add a deal to the cart.
   */
  const addDealToCart = useCallback((deal, quantity = 1) => {
    const configKey = generateConfigKey({ type: 'deal', dealId: deal.id });
    const cartItemId = generateCartItemId(configKey);
    const unitPrice = deal.dealPrice;

    const item = {
      cartItemId,
      configKey,
      type: 'deal',
      productId: null,
      dealId: deal.id,
      name: deal.name,
      image: deal.image,
      slug: deal.slug,
      category: 'deals',
      size: null,
      crust: null,
      addOns: (deal.items || []).map((itemName, i) => ({ id: `deal-item-${i}`, name: itemName, price: 0 })),
      quantity,
      unitPrice,
      totalPrice: calculateItemTotal(unitPrice, quantity),
      specialInstructions: '',
      originalPrice: deal.originalPrice,
    };

    dispatch({ type: 'ADD_ITEM', payload: { item } });
    return item;
  }, []);

  /**
   * Update an existing cart item (edit customization).
   * If the new configuration matches another existing item, merges quantities.
   */
  const updateCartItem = useCallback((cartItemId, product, config) => {
    const configKey = generateConfigKey({
      type: 'product',
      productId: product.id,
      selectedSize: config.selectedSize,
      selectedCrust: config.selectedCrust,
      selectedAddOns: config.selectedAddOns,
      specialInstructions: config.specialInstructions,
    });

    // If the new config matches a DIFFERENT existing item, merge into it
    const conflict = state.items.find(
      (i) => i.configKey === configKey && i.cartItemId !== cartItemId
    );

    if (conflict) {
      dispatch({ type: 'REMOVE_ITEM', payload: cartItemId });
      dispatch({
        type: 'UPDATE_QUANTITY',
        payload: { cartItemId: conflict.cartItemId, quantity: conflict.quantity + (config.quantity || 1) },
      });
      return;
    }

    const sizeDetails = config.selectedSize && product.sizes
      ? product.sizes.find((s) => s.id === config.selectedSize)
      : null;
    const crustDetails = config.selectedCrust && product.crusts
      ? product.crusts.find((c) => c.id === config.selectedCrust)
      : null;
    const addOnDetails = (config.selectedAddOns || [])
      .map((id) => product.addOns?.find((a) => a.id === id))
      .filter(Boolean);

    const unitPrice = calculateUnitPriceForCart(product, config);
    const quantity = config.quantity || 1;

    dispatch({
      type: 'UPDATE_ITEM',
      payload: {
        cartItemId,
        updates: {
          configKey,
          size: sizeDetails ? { id: sizeDetails.id, name: sizeDetails.name, inches: sizeDetails.inches, price: sizeDetails.price } : null,
          crust: crustDetails ? { id: crustDetails.id, name: crustDetails.name, price: crustDetails.price } : null,
          addOns: addOnDetails.map((a) => ({ id: a.id, name: a.name, price: a.price })),
          quantity,
          unitPrice,
          specialInstructions: (config.specialInstructions || '').trim(),
        },
      },
    });
  }, [state.items]);

  const removeItem = useCallback((cartItemId) => {
    dispatch({ type: 'REMOVE_ITEM', payload: cartItemId });
  }, []);

  const updateQuantity = useCallback((cartItemId, quantity) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { cartItemId, quantity } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  const setOrderType = useCallback((orderType) => {
    dispatch({ type: 'SET_ORDER_TYPE', payload: orderType });
  }, []);

  // Computed values
  const totalItems = calculateTotalItems(state.items);
  const subtotal = calculateSubtotal(state.items);
  const deliveryCharges = settings.deliveryCharges ?? DELIVERY_FEE;
  const deliveryFee = calculateDeliveryFee(state.items, state.orderType, deliveryCharges);
  const dealSavings = calculateDealSavings(state.items);
  const total = calculateFinalTotal(state.items, state.orderType, deliveryCharges);

  const value = {
    items: state.items,
    orderType: state.orderType,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    toggleDrawer,
    addProductToCart,
    addDealToCart,
    updateCartItem,
    removeItem,
    updateQuantity,
    clearCart,
    setOrderType,
    totalItems,
    subtotal,
    deliveryFee,
    dealSavings,
    total,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCartContext = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCartContext must be used within a CartProvider');
  }
  return context;
};
