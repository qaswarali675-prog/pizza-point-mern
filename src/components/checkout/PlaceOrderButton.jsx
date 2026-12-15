import { ArrowRight, Loader2, Shield } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

const PlaceOrderButton = ({ total, isSubmitting, onClick, disabled }) => {
  return (
    <div>
      <button
        type="submit"
        onClick={onClick}
        disabled={isSubmitting || disabled}
        className="w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold px-6 py-4 rounded-full transition-all duration-200 shadow-soft hover:shadow-hover disabled:shadow-none"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Placing Order...
          </>
        ) : (
          <>
            Place Order — {formatCurrency(total)}
            <ArrowRight className="w-5 h-5" />
          </>
        )}
      </button>
      <div className="flex items-center justify-center gap-1.5 mt-3 text-xs text-gray-500">
        <Shield className="w-3.5 h-3.5" />
        <span>Pay on delivery or pickup — no online payment required</span>
      </div>
    </div>
  );
};

export default PlaceOrderButton;
