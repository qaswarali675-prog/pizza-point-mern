import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import { getStartingPrice } from '../../utils/priceCalculator';

const ProductCard = ({ product }) => {
  const startingPrice = getStartingPrice(product);
  const isUnavailable = product.available === false;

  return (
    <div className={`bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-card transition-all duration-300 group flex flex-col h-full ${isUnavailable ? 'opacity-60' : ''}`}>
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={product.image}
          alt={product.alt}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {product.badge && (
          <span className="absolute top-3 left-3 bg-primary text-white text-xs font-semibold px-3 py-1 rounded-full">
            {product.badge}
          </span>
        )}
        {isUnavailable && (
          <span className="absolute top-3 right-3 bg-dark text-white text-xs font-semibold px-3 py-1 rounded-full">
            Unavailable
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-medium text-primary bg-red-50 px-2.5 py-1 rounded-full capitalize">
            {product.category.replace('-', ' ')}
          </span>
        </div>
        <h3 className="font-heading font-semibold text-lg mb-2">{product.name}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-1">
          {product.description}
        </p>
        <div className="flex items-center justify-between mt-auto">
          <div>
            <span className="font-heading font-bold text-xl text-primary">
              {formatCurrency(startingPrice)}
            </span>
            {product.sizes && (
              <span className="text-xs text-gray-500 ml-1">starting</span>
            )}
          </div>
          <Link
            to={`/menu?product=${product.id}`}
            className={`inline-flex items-center gap-1.5 font-semibold px-4 py-2 rounded-full transition-all duration-200 text-sm ${isUnavailable
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed pointer-events-none'
                : 'bg-primary hover:bg-primary-dark text-white'
              }`}
          >
            {isUnavailable ? 'Unavailable' : 'Order Now'}
            {!isUnavailable && <ArrowRight className="w-4 h-4" />}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
