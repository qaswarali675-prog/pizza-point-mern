// Seed data mirroring the original frontend static data.
// This is SAMPLE/demo data - replace with real restaurant menu when available.

const PIZZA_IMAGE = 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop';
const PIZZA_HERO_IMAGE = 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&h=600&fit=crop';
const BURGER_IMAGE = 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=400&fit=crop';
const SANDWICH_IMAGE = 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&h=400&fit=crop';
const FRIES_IMAGE = 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&h=400&fit=crop';
const DRINK_IMAGE = 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&h=400&fit=crop';

export const seedCategories = [
  { name: 'Pizza', slug: 'pizza', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&h=400&fit=crop', alt: 'Freshly baked pizza', displayOrder: 1, isActive: true },
  { name: 'Burgers', slug: 'burgers', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=400&fit=crop', alt: 'Juicy burger', displayOrder: 2, isActive: true },
  { name: 'Sandwiches', slug: 'sandwiches', image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&h=400&fit=crop', alt: 'Delicious sandwich', displayOrder: 3, isActive: true },
  { name: 'Wraps', slug: 'wraps', image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&h=400&fit=crop', alt: 'Wraps', displayOrder: 4, isActive: true },
  { name: 'Fries & Sides', slug: 'fries-sides', image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&h=400&fit=crop', alt: 'Crispy fries', displayOrder: 5, isActive: true },
  { name: 'Beverages', slug: 'beverages', image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&h=400&fit=crop', alt: 'Refreshing drinks', displayOrder: 6, isActive: true },
];

const pizzaCrusts = [
  { id: 'classic', name: 'Classic Crust', price: 0, available: true },
  { id: 'thin', name: 'Thin Crust', price: 0, available: true },
  { id: 'cheese-stuffed', name: 'Cheese Stuffed Crust', price: 100, available: true },
];

const pizzaToppings = [
  { id: 'extra-cheese', name: 'Extra Cheese', price: 150, available: true },
  { id: 'extra-chicken', name: 'Extra Chicken', price: 200, available: true },
  { id: 'olives', name: 'Olives', price: 80, available: true },
  { id: 'jalapenos', name: 'Jalapenos', price: 70, available: true },
  { id: 'mushrooms', name: 'Mushrooms', price: 100, available: true },
  { id: 'extra-sauce', name: 'Extra Sauce', price: 50, available: true },
];

const burgerAddOns = [
  { id: 'extra-cheese', name: 'Extra Cheese', price: 80, available: true },
  { id: 'extra-patty', name: 'Extra Patty', price: 150, available: true },
  { id: 'extra-sauce', name: 'Extra Sauce', price: 30, available: true },
  { id: 'regular-fries', name: 'Regular Fries', price: 120, available: true },
];

const makePizzaSizes = (small, medium, large, xl) => [
  { id: 'small', name: 'Small', inches: 7, price: small, available: true },
  { id: 'medium', name: 'Medium', inches: 10, price: medium, available: true },
  { id: 'large', name: 'Large', inches: 13, price: large, available: true },
  { id: 'xl', name: 'XL', inches: 16, price: xl, available: true },
];

// Products use categorySlug (resolved to ObjectId during seeding)
export const seedProducts = [
  // PIZZA
  { id: 1, slug: 'chicken-fajita-pizza', name: 'Chicken Fajita Pizza', description: 'Grilled chicken, bell peppers, onions, and fajita seasoning on a crispy crust.', categorySlug: 'pizza', image: PIZZA_IMAGE, alt: 'Chicken fajita pizza', badge: 'Best Seller', basePrice: 699, sizes: makePizzaSizes(699, 1099, 1599, 1999), crusts: pizzaCrusts, addOns: pizzaToppings, available: true, popular: true, featured: true, hasCustomization: true, displayOrder: 1 },
  { id: 2, slug: 'chicken-tikka-pizza', name: 'Chicken Tikka Pizza', description: 'Tender chicken tikka, mint chutney, and mozzarella cheese.', categorySlug: 'pizza', image: PIZZA_IMAGE, alt: 'Chicken tikka pizza', badge: 'Popular', basePrice: 749, sizes: makePizzaSizes(749, 1149, 1649, 2049), crusts: pizzaCrusts, addOns: pizzaToppings, available: true, popular: true, hasCustomization: true, displayOrder: 2 },
  { id: 3, slug: 'chicken-supreme-pizza', name: 'Chicken Supreme Pizza', description: 'Loaded with chicken, peppers, mushrooms, olives, and extra cheese.', categorySlug: 'pizza', image: PIZZA_IMAGE, alt: 'Chicken supreme pizza', badge: 'Best Seller', basePrice: 799, sizes: makePizzaSizes(799, 1199, 1699, 2099), crusts: pizzaCrusts, addOns: pizzaToppings, available: true, popular: true, hasCustomization: true, displayOrder: 3 },
  { id: 4, slug: 'chicken-bbq-pizza', name: 'Chicken BBQ Pizza', description: 'Smoky BBQ chicken, red onions, and cilantro on a wood-fired crust.', categorySlug: 'pizza', image: PIZZA_IMAGE, alt: 'Chicken BBQ pizza', badge: 'Popular', basePrice: 749, sizes: makePizzaSizes(749, 1149, 1649, 2049), crusts: pizzaCrusts, addOns: pizzaToppings, available: true, popular: true, hasCustomization: true, displayOrder: 4 },
  { id: 5, slug: 'chicken-malai-boti-pizza', name: 'Chicken Malai Boti Pizza', description: 'Creamy malai boti chicken, charred peppers, and a rich cheese blend.', categorySlug: 'pizza', image: PIZZA_IMAGE, alt: 'Chicken malai boti pizza', badge: null, basePrice: 849, sizes: makePizzaSizes(849, 1249, 1749, 2149), crusts: pizzaCrusts, addOns: pizzaToppings, available: true, popular: false, hasCustomization: true, displayOrder: 5 },
  { id: 6, slug: 'chicken-pepperoni-pizza', name: 'Chicken Pepperoni Pizza', description: 'Spicy pepperoni, grilled chicken, and a double layer of mozzarella.', categorySlug: 'pizza', image: PIZZA_IMAGE, alt: 'Chicken pepperoni pizza', badge: null, basePrice: 849, sizes: makePizzaSizes(849, 1249, 1749, 2149), crusts: pizzaCrusts, addOns: pizzaToppings, available: true, popular: false, hasCustomization: true, displayOrder: 6 },
  { id: 7, slug: 'cheese-lover-pizza', name: 'Cheese Lover Pizza', description: 'A decadent blend of mozzarella, cheddar, and parmesan on every slice.', categorySlug: 'pizza', image: PIZZA_IMAGE, alt: 'Cheese lover pizza', badge: 'Vegetarian', basePrice: 649, sizes: makePizzaSizes(649, 999, 1499, 1899), crusts: pizzaCrusts, addOns: pizzaToppings, available: true, popular: false, hasCustomization: true, displayOrder: 7 },
  { id: 8, slug: 'special-pizza', name: 'Special Pizza', description: 'Our signature pizza with a perfect blend of chicken, peppers, olives, and special sauce.', categorySlug: 'pizza', image: PIZZA_HERO_IMAGE, alt: 'Special pizza', badge: 'Chef Special', basePrice: 899, sizes: makePizzaSizes(899, 1299, 1799, 2199), crusts: pizzaCrusts, addOns: pizzaToppings, available: true, popular: true, featured: true, hasCustomization: true, displayOrder: 8 },

  // BURGERS
  { id: 9, slug: 'zinger-burger', name: 'Zinger Burger', description: 'Crispy zinger fillet with lettuce, tomato, and our signature sauce.', categorySlug: 'burgers', image: BURGER_IMAGE, alt: 'Zinger burger', badge: 'Best Seller', basePrice: 449, sizes: [], crusts: [], addOns: burgerAddOns, available: true, popular: true, hasCustomization: true, displayOrder: 9 },
  { id: 10, slug: 'chicken-burger', name: 'Chicken Burger', description: 'Grilled chicken breast with fresh veggies and garlic aioli in a toasted bun.', categorySlug: 'burgers', image: BURGER_IMAGE, alt: 'Chicken burger', badge: null, basePrice: 399, sizes: [], crusts: [], addOns: burgerAddOns, available: true, popular: false, hasCustomization: true, displayOrder: 10 },
  { id: 11, slug: 'double-zinger-burger', name: 'Double Zinger Burger', description: 'Two crispy zinger fillets stacked high with double cheese and sauce.', categorySlug: 'burgers', image: BURGER_IMAGE, alt: 'Double zinger burger', badge: 'Popular', basePrice: 649, sizes: [], crusts: [], addOns: burgerAddOns, available: true, popular: true, hasCustomization: true, displayOrder: 11 },
  { id: 12, slug: 'grilled-chicken-burger', name: 'Grilled Chicken Burger', description: 'Lean grilled chicken with avocado, lettuce, and a light yogurt sauce.', categorySlug: 'burgers', image: BURGER_IMAGE, alt: 'Grilled chicken burger', badge: 'Healthy', basePrice: 499, sizes: [], crusts: [], addOns: burgerAddOns, available: true, popular: false, hasCustomization: true, displayOrder: 12 },

  // SANDWICHES
  { id: 13, slug: 'club-sandwich', name: 'Club Sandwich', description: 'Triple-decked with grilled chicken, egg, lettuce, tomato, and mayo.', categorySlug: 'sandwiches', image: SANDWICH_IMAGE, alt: 'Club sandwich', badge: null, basePrice: 449, sizes: [], crusts: [], addOns: [], available: true, popular: false, hasCustomization: false, displayOrder: 13 },
  { id: 14, slug: 'chicken-sandwich', name: 'Chicken Sandwich', description: 'Grilled chicken breast with fresh veggies and garlic aioli in a toasted bun.', categorySlug: 'sandwiches', image: SANDWICH_IMAGE, alt: 'Chicken sandwich', badge: null, basePrice: 399, sizes: [], crusts: [], addOns: [], available: true, popular: false, hasCustomization: false, displayOrder: 14 },

  // WRAPS
  { id: 15, slug: 'chicken-fajita-wrap', name: 'Chicken Fajita Wrap', description: 'Grilled chicken fajita wrapped in a warm tortilla with fresh salsa.', categorySlug: 'wraps', image: SANDWICH_IMAGE, alt: 'Chicken fajita wrap', badge: 'New', basePrice: 449, sizes: [], crusts: [], addOns: [], available: true, popular: false, hasCustomization: false, displayOrder: 15 },
  { id: 16, slug: 'crispy-chicken-wrap', name: 'Crispy Chicken Wrap', description: 'Crispy fried chicken, lettuce, and cheese in a soft tortilla wrap.', categorySlug: 'wraps', image: SANDWICH_IMAGE, alt: 'Crispy chicken wrap', badge: null, basePrice: 429, sizes: [], crusts: [], addOns: [], available: true, popular: false, hasCustomization: false, displayOrder: 16 },

  // FRIES & SIDES
  { id: 17, slug: 'regular-fries', name: 'Regular Fries', description: 'Classic golden fries, crispy on the outside and soft on the inside.', categorySlug: 'fries-sides', image: FRIES_IMAGE, alt: 'Regular fries', badge: null, basePrice: 149, sizes: [], crusts: [], addOns: [], available: true, popular: false, hasCustomization: false, displayOrder: 17 },
  { id: 18, slug: 'masala-fries', name: 'Masala Fries', description: 'Fries tossed in our signature masala seasoning with a spicy kick.', categorySlug: 'fries-sides', image: FRIES_IMAGE, alt: 'Masala fries', badge: 'Spicy', basePrice: 199, sizes: [], crusts: [], addOns: [], available: true, popular: false, hasCustomization: false, displayOrder: 18 },
  { id: 19, slug: 'loaded-fries', name: 'Loaded Fries', description: 'Crispy fries topped with cheese sauce, chicken, and special seasoning.', categorySlug: 'fries-sides', image: FRIES_IMAGE, alt: 'Loaded fries', badge: 'Popular', basePrice: 299, sizes: [], crusts: [], addOns: [], available: true, popular: true, hasCustomization: false, displayOrder: 19 },
  { id: 20, slug: 'chicken-wings', name: 'Chicken Wings', description: 'Crispy chicken wings tossed in your choice of buffalo, BBQ, or garlic parmesan.', categorySlug: 'fries-sides', image: FRIES_IMAGE, alt: 'Chicken wings', badge: null, basePrice: 449, sizes: [], crusts: [], addOns: [], available: true, popular: false, hasCustomization: false, displayOrder: 20 },
  { id: 21, slug: 'garlic-bread', name: 'Garlic Bread', description: 'Freshly baked bread with garlic butter and parmesan cheese.', categorySlug: 'fries-sides', image: FRIES_IMAGE, alt: 'Garlic bread', badge: null, basePrice: 199, sizes: [], crusts: [], addOns: [], available: true, popular: false, hasCustomization: false, displayOrder: 21 },
  { id: 22, slug: 'chicken-nuggets', name: 'Chicken Nuggets', description: 'Crispy breaded chicken nuggets served with your choice of dipping sauce.', categorySlug: 'fries-sides', image: FRIES_IMAGE, alt: 'Chicken nuggets', badge: null, basePrice: 349, sizes: [], crusts: [], addOns: [], available: true, popular: false, hasCustomization: false, displayOrder: 22 },

  // BEVERAGES
  { id: 23, slug: 'soft-drink', name: 'Soft Drink', description: 'Ice-cold Coca-Cola, Sprite, or your favourite soft drink.', categorySlug: 'beverages', image: DRINK_IMAGE, alt: 'Soft drink', badge: null, basePrice: 99, sizes: [], crusts: [], addOns: [], available: true, popular: false, hasCustomization: false, displayOrder: 23 },
  { id: 24, slug: 'mineral-water', name: 'Mineral Water', description: 'Pure, refreshing mineral water.', categorySlug: 'beverages', image: DRINK_IMAGE, alt: 'Mineral water', badge: null, basePrice: 60, sizes: [], crusts: [], addOns: [], available: true, popular: false, hasCustomization: false, displayOrder: 24 },
  { id: 25, slug: 'fresh-lime', name: 'Fresh Lime', description: 'Freshly squeezed lime drink with a hint of mint.', categorySlug: 'beverages', image: DRINK_IMAGE, alt: 'Fresh lime', badge: 'Fresh', basePrice: 149, sizes: [], crusts: [], addOns: [], available: true, popular: false, hasCustomization: false, displayOrder: 25 },
];

export const seedDeals = [
  { id: 1, slug: 'family-pizza-deal', name: 'Family Pizza Deal', description: 'Perfect for family gatherings with multiple pizzas and sides.', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&h=400&fit=crop', alt: 'Family pizza deal', badge: 'Most Popular', originalPrice: 3499, dealPrice: 2799, available: true, featured: true, includedItems: [{ name: '2 Large Pizzas', quantity: 2 }, { name: '1 Garlic Bread', quantity: 1 }, { name: '2 Cold Drinks', quantity: 2 }] },
  { id: 2, slug: 'friends-combo-deal', name: 'Friends Combo Deal', description: 'Share the fun with this combo perfect for friends.', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=400&fit=crop', alt: 'Friends combo', badge: 'Great Value', originalPrice: 2499, dealPrice: 1999, available: true, featured: true, includedItems: [{ name: '1 Large Pizza', quantity: 1 }, { name: '2 Burgers', quantity: 2 }, { name: '1 Fries', quantity: 1 }, { name: '2 Drinks', quantity: 2 }] },
  { id: 3, slug: 'burger-combo-deal', name: 'Burger Combo Deal', description: 'A hearty meal with burger, fries, and a refreshing drink.', image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&h=400&fit=crop', alt: 'Burger combo', badge: 'Best Value', originalPrice: 999, dealPrice: 749, available: true, featured: false, includedItems: [{ name: '1 Zinger Burger', quantity: 1 }, { name: '1 Loaded Fries', quantity: 1 }, { name: '1 Drink', quantity: 1 }] },
  { id: 4, slug: 'large-pizza-deal', name: 'Large Pizza Deal', description: 'Enjoy a large pizza with your choice of toppings.', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop', alt: 'Large pizza deal', badge: 'Save Rs. 500', originalPrice: 1999, dealPrice: 1499, available: true, featured: true, includedItems: [{ name: '1 Large Pizza', quantity: 1 }, { name: '1 Garlic Bread', quantity: 1 }, { name: '1 Drink', quantity: 1 }] },
  { id: 5, slug: 'party-deal', name: 'Party Deal', description: 'The ultimate party pack with pizzas, burgers, sides, and drinks for the whole crew.', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop', alt: 'Party deal', badge: 'Ultimate Value', originalPrice: 5999, dealPrice: 4499, available: true, featured: true, includedItems: [{ name: '3 Large Pizzas', quantity: 3 }, { name: '4 Burgers', quantity: 4 }, { name: '2 Loaded Fries', quantity: 2 }, { name: '4 Drinks', quantity: 4 }] },
];

export const seedSettings = {
  shopName: 'Pizza Point',
  contactPhone: '',
  email: '',
  address: '',
  openingHours: '',
  deliveryEnabled: true,
  takeawayEnabled: true,
  deliveryCharges: 150,
  minimumOrderAmount: 0,
  currency: 'PKR',
  orderingEnabled: true,
  deliveryAreas: [],
};
