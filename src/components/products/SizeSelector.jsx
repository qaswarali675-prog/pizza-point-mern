import { formatCurrency } from '../../utils/formatCurrency';

const SizeSelector = ({ sizes, selectedSize, onSelect }) => {
  if (!sizes || sizes.length === 0) return null;

  return (
    <div>
      <h4 className="font-heading font-semibold text-base mb-3">Select Size</h4>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {sizes.map((size) => {
          const isSelected = selectedSize === size.id;
          return (
            <button
              key={size.id}
              onClick={() => onSelect(size.id)}
              className={`p-3 rounded-xl border-2 transition-all duration-200 text-center ${
                isSelected
                  ? 'border-primary bg-red-50'
                  : 'border-gray-200 hover:border-primary/50 bg-white'
              }`}
            >
              <p className={`font-heading font-semibold text-sm ${isSelected ? 'text-primary' : 'text-dark'}`}>
                {size.name}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">{size.inches}&quot;</p>
              <p className={`font-bold text-sm mt-1 ${isSelected ? 'text-primary' : 'text-dark'}`}>
                {formatCurrency(size.price)}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SizeSelector;
