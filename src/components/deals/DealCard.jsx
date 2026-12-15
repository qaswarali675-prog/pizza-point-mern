import { formatCurrency } from '../../utils/formatCurrency';

const DealCard = ({ deal, onSelect }) => {
  const savings = deal.originalPrice - deal.dealPrice;
  const isUnavailable = deal.available === false;

  return (
    <div
      className={`bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-card transition-all duration-300 group flex flex-col h-full ${isUnavailable ? 'opacity-60' : ''
        }`}
    >
      {/* Image */}
      <div className="relative aspect-[16/9] overflow-hidden">
        <img
          src={deal.image}
          alt={deal.alt}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {deal.badge && (
          <span className="absolute top-4 left-4 bg-gold text-dark text-xs font-bold px-3 py-1.5 rounded-full">
            {deal.badge}
          </span>
        )}
        {isUnavailable && (
          <span className="absolute top-4 right-4 bg-dark text-white text-xs font-semibold px-3 py-1.5 rounded-full">
            Unavailable
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-1">
        <h3 className="font-heading font-semibold text-xl mb-2">{deal.name}</h3>
        <p className="text-gray-600 text-sm mb-4">{deal.description}</p>

        {/* Included items */}
        <ul className="space-y-1.5 mb-4">
          {(deal.items || []).map((item, index) => (
            <li key={index} className="flex items-center gap-2 text-sm text-gray-700">
              <span className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0" />
              {item}
            </li>
          ))}
        </ul>

        {/* Pricing */}
        <div className="flex items-center gap-3 mb-2">
          <span className="text-gray-400 line-through text-sm">{formatCurrency(deal.originalPrice)}</span>
          <span className="font-heading font-bold text-2xl text-primary">{formatCurrency(deal.dealPrice)}</span>
        </div>
        <p className="text-sm text-green font-medium mb-4">
          You save {formatCurrency(savings)}
        </p>

        <button
          onClick={() => onSelect(deal)}
          disabled={isUnavailable}
          className={`mt-auto w-full inline-flex items-center justify-center gap-2 font-semibold px-6 py-3 rounded-full transition-all duration-200 text-sm ${isUnavailable
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : 'bg-primary hover:bg-primary-dark text-white'
            }`}
        >
          {isUnavailable ? 'Currently Unavailable' : 'Select Deal'}
        </button>
      </div>
    </div>
  );
};

export default DealCard;
