import { formatCurrency } from '../../utils/formatCurrency';

const CrustSelector = ({ crusts, selectedCrust, onSelect }) => {
  if (!crusts || crusts.length === 0) return null;

  return (
    <div>
      <h4 className="font-heading font-semibold text-base mb-3">Select Crust</h4>
      <div className="space-y-2">
        {crusts.map((crust) => {
          const isSelected = selectedCrust === crust.id;
          return (
            <button
              key={crust.id}
              onClick={() => onSelect(crust.id)}
              className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all duration-200 ${
                isSelected
                  ? 'border-primary bg-red-50'
                  : 'border-gray-200 hover:border-primary/50 bg-white'
              }`}
            >
              <span className={`font-medium text-sm ${isSelected ? 'text-primary' : 'text-dark'}`}>
                {crust.name}
              </span>
              <span className={`text-sm font-semibold ${isSelected ? 'text-primary' : 'text-gray-600'}`}>
                {crust.price > 0 ? `+${formatCurrency(crust.price)}` : 'Free'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CrustSelector;
