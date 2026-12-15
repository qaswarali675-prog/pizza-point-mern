import { formatCurrency } from '../../utils/formatCurrency';

const ToppingSelector = ({ addOns, selectedAddOns, onToggle }) => {
  if (!addOns || addOns.length === 0) return null;

  return (
    <div>
      <h4 className="font-heading font-semibold text-base mb-3">Extra Toppings & Add-ons</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {addOns.map((addOn) => {
          const isSelected = selectedAddOns.includes(addOn.id);
          const isUnavailable = addOn.available === false;
          return (
            <label
              key={addOn.id}
              className={`flex items-center justify-between p-3 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                isSelected
                  ? 'border-primary bg-red-50'
                  : 'border-gray-200 hover:border-primary/50 bg-white'
              } ${isUnavailable ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => !isUnavailable && onToggle(addOn.id)}
                  disabled={isUnavailable}
                  className="w-4 h-4 accent-primary"
                />
                <span className={`text-sm font-medium ${isSelected ? 'text-primary' : 'text-dark'}`}>
                  {addOn.name}
                </span>
              </div>
              <span className={`text-sm font-semibold ${isSelected ? 'text-primary' : 'text-gray-600'}`}>
                +{formatCurrency(addOn.price)}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
};

export default ToppingSelector;
