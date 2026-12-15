import { formatCurrency } from '../../utils/formatCurrency';

const PriceSummary = ({ unitPrice, totalPrice, quantity }) => {
  return (
    <div className="bg-cream rounded-xl p-4 space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">Unit Price</span>
        <span className="font-semibold text-dark">{formatCurrency(unitPrice)}</span>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">Quantity</span>
        <span className="font-semibold text-dark">{quantity}</span>
      </div>
      <div className="border-t border-gray-200 pt-2 flex items-center justify-between">
        <span className="font-heading font-semibold text-dark">Total</span>
        <span className="font-heading font-bold text-xl text-primary">
          {formatCurrency(totalPrice)}
        </span>
      </div>
    </div>
  );
};

export default PriceSummary;
