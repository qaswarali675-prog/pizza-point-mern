import { Link } from 'react-router';
import { ShoppingCart, ArrowRight, Tag } from 'lucide-react';

const EmptyCart = ({ compact = false }) => {
  return (
    <div className={`text-center ${compact ? 'py-10' : 'py-16 lg:py-24'}`}>
      <div className={`bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 ${compact ? 'w-16 h-16' : 'w-24 h-24'}`}>
        <ShoppingCart className={`${compact ? 'w-8 h-8' : 'w-12 h-12'} text-gray-400`} />
      </div>
      <h2 className={`font-heading font-bold text-dark mb-2 ${compact ? 'text-xl' : 'text-3xl'}`}>
        Your Cart Is Empty
      </h2>
      <p className={`text-gray-600 mb-8 ${compact ? 'text-sm' : 'text-lg'} max-w-md mx-auto`}>
        Add your favourite food and enjoy a delicious meal.
      </p>
      <div className={`flex flex-col sm:flex-row gap-3 justify-center ${compact ? '' : ''}`}>
        <Link
          to="/menu"
          className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-full transition-all duration-200 text-sm"
        >
          Explore Menu
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          to="/deals"
          className="inline-flex items-center justify-center gap-2 bg-gold hover:bg-gold-light text-dark font-semibold px-6 py-3 rounded-full transition-all duration-200 text-sm"
        >
          <Tag className="w-4 h-4" />
          View Special Deals
        </Link>
      </div>
    </div>
  );
};

export default EmptyCart;
