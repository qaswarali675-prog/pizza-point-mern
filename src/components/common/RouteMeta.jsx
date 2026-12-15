import { useEffect } from 'react';
import { useLocation } from 'react-router';

const ROUTE_META = {
  '/': {
    title: 'Pizza Point | Fresh Pizzas Delivered',
    description: 'Pizza Point - Freshly baked pizzas, burgers, and deals delivered to your door. Order online for delivery or takeaway.',
  },
  '/menu': {
    title: 'Menu | Pizza Point',
    description: 'Browse the Pizza Point menu, customize pizzas, burgers, wraps, sides, and beverages, then order for delivery or pickup.',
  },
  '/deals': {
    title: 'Special Deals | Pizza Point',
    description: 'Save more with Pizza Point special combo deals and limited-time offers for delivery and takeaway.',
  },
  '/about': {
    title: 'About | Pizza Point',
    description: 'Learn about Pizza Point and our passion for fresh pizza, quality ingredients, and great food.',
  },
  '/contact': {
    title: 'Contact | Pizza Point',
    description: 'Contact Pizza Point for questions, feedback, delivery information, and takeaway orders.',
  },
  '/cart': {
    title: 'Cart | Pizza Point',
    description: 'Review your Pizza Point cart before checkout.',
    noindex: true,
  },
  '/checkout': {
    title: 'Checkout | Pizza Point',
    description: 'Complete your Pizza Point order for delivery or takeaway.',
    noindex: true,
  },
  '/order-confirmation': {
    title: 'Order Confirmation | Pizza Point',
    description: 'Your Pizza Point order has been received.',
    noindex: true,
  },
};

const NOINDEX_PREFIXES = ['/admin'];

const upsertMeta = (selector, attributes) => {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
};

const RouteMeta = () => {
  const location = useLocation();

  useEffect(() => {
    const pathname = location.pathname;
    const isAdmin = NOINDEX_PREFIXES.some((prefix) => pathname.startsWith(prefix));
    const meta = ROUTE_META[pathname] || {
      title: 'Pizza Point | Fresh Pizzas Delivered',
      description: 'Pizza Point - Freshly baked pizzas delivered to your door.',
    };

    document.title = meta.title;
    upsertMeta('meta[name="description"]', { name: 'description', content: meta.description });
    upsertMeta('meta[name="robots"]', {
      name: 'robots',
      content: isAdmin || meta.noindex ? 'noindex,nofollow' : 'index,follow',
    });

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${window.location.origin}${pathname}`);
  }, [location.pathname]);

  return null;
};

export default RouteMeta;
