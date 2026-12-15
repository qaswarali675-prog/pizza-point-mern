import { Link } from 'react-router';
import { ArrowRight, Check } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

const DealCard = ({ deal }) => {
  const savings = deal.originalPrice - deal.dealPrice;

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-card transition-all duration-300 group flex flex-col h-full">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={deal.image}
          alt={deal.alt}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {deal.badge && (
          <span className="absolute top-3 left-3 bg-gold text-dark text-xs font-bold px-3 py-1 rounded-full">
            {deal.badge}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-heading font-semibold text-lg mb-2">{deal.name}</h3>
        <p className="text-gray-600 text-sm mb-4">{deal.description}</p>

        {/* Included items */}
        <ul className="space-y-1.5 mb-4">
          {(deal.items || []).map((item, index) => (
            <li key={index} className="flex items-center gap-2 text-sm text-gray-700">
              <Check className="w-4 h-4 text-green flex-shrink-0" />
              {item}
            </li>
          ))}
        </ul>

        {/* Pricing */}
        <div className="flex items-center gap-3 mb-4">
          <span className="text-gray-400 line-through text-sm">{formatCurrency(deal.originalPrice)}</span>
          <span className="font-heading font-bold text-xl text-primary">{formatCurrency(deal.dealPrice)}</span>
        </div>
        <p className="text-sm text-green font-medium mb-4">Save {formatCurrency(savings)}</p>

        <Link
          to="/deals"
          className="mt-auto inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-full transition-all duration-200"
        >
          Order Deal
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default DealCard;
