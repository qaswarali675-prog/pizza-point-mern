import { SearchX, RotateCcw } from 'lucide-react';

const EmptyMenuState = ({ onClearFilters }) => {
  return (
    <div className="text-center py-16 lg:py-24">
      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <SearchX className="w-10 h-10 text-gray-400" />
      </div>
      <h3 className="font-heading font-semibold text-xl mb-2">No matching food items</h3>
      <p className="text-gray-600 mb-6 max-w-md mx-auto">
        We couldn't find any items matching your search or filters. Try adjusting your
        search terms or selecting a different category.
      </p>
      <button
        onClick={onClearFilters}
        className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-full transition-all duration-200"
      >
        <RotateCcw className="w-4 h-4" />
        Clear Filters
      </button>
    </div>
  );
};

export default EmptyMenuState;
