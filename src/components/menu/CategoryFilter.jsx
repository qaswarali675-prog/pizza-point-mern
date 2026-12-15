import { LayoutGrid, Pizza, Beef, Sandwich, WrapText, Drumstick, CupSoda, Tag } from 'lucide-react';

const iconMap = {
  LayoutGrid,
  Pizza,
  Beef,
  Sandwich,
  WrapText,
  Drumstick,
  CupSoda,
  Tag,
};

const slugIconMap = {
  all: 'LayoutGrid',
  pizza: 'Pizza',
  burgers: 'Beef',
  sandwiches: 'Sandwich',
  wraps: 'WrapText',
  'fries-sides': 'Drumstick',
  beverages: 'CupSoda',
  deals: 'Tag',
};

const CategoryFilter = ({ activeCategory, onCategoryChange, productCounts, categories }) => {
  return (
    <div className="mb-8">
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
        {categories.map((cat) => {
          const iconName = cat.icon || slugIconMap[cat.id] || 'LayoutGrid';
          const Icon = iconMap[iconName] || LayoutGrid;
          const count = productCounts[cat.id] || 0;
          const isActive = activeCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => onCategoryChange(cat.id)}
              className={`flex items-center gap-2 px-5 py-3 rounded-full font-medium text-sm whitespace-nowrap transition-all duration-200 flex-shrink-0 ${isActive
                  ? 'bg-primary text-white shadow-soft'
                  : 'bg-white text-dark hover:bg-red-50 border border-gray-200'
                }`}
            >
              <Icon className="w-4 h-4" />
              <span>{cat.name}</span>
              {count > 0 && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryFilter;
