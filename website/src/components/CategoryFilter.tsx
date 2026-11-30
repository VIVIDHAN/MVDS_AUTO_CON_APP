import React from 'react';
import { Car, Truck, Wrench, Bike, Layers, ArrowUpDown } from 'lucide-react';

interface CategoryFilterProps {
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedSort: string;
  onSelectSort: (sort: string) => void;
  totalFiltered: number;
}

const CATEGORIES = [
  { id: 'ALL', label: 'All Inventory', icon: Layers },
  { id: 'Cars', label: 'Cars & Hatchbacks', icon: Car },
  { id: 'Pickup', label: 'Commercial & Pickups', icon: Truck },
  { id: 'Tractors', label: 'Tractors & Agriculture', icon: Wrench },
  { id: 'Two Wheelers', label: 'Bikes & Two-Wheelers', icon: Bike },
];

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedCategory,
  onSelectCategory,
  selectedSort,
  onSelectSort,
  totalFiltered,
}) => {
  return (
    <div className="bg-white border-b border-slate-200 sticky top-16 sm:top-20 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => onSelectCategory(cat.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-slate-900 text-amber-400 shadow-md shadow-slate-900/10 scale-[1.02]'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-400' : 'text-slate-500'}`} />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Sort & Count Header */}
          <div className="flex items-center justify-between w-full sm:w-auto gap-4 text-xs">
            <span className="text-slate-500 font-medium">
              Showing <strong className="text-slate-900 font-bold">{totalFiltered}</strong> vehicle{totalFiltered !== 1 ? 's' : ''}
            </span>

            <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={selectedSort}
                onChange={(e) => onSelectSort(e.target.value)}
                className="bg-transparent text-slate-700 font-semibold outline-none cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="year_desc">Year: Newest First</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
