import React from 'react';
import { ArrowUpDown } from 'lucide-react';

interface CategoryFilterProps {
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedSort: string;
  onSelectSort: (sort: string) => void;
  totalFiltered: number;
}

const CATEGORIES = [
  { id: 'ALL', label: 'All Inventory' },
  { id: 'Cars', label: 'Cars & Hatchbacks' },
  { id: 'Pickup', label: 'Pickups & Commercial' },
  { id: 'Tractors', label: 'Tractors & Farm' },
  { id: 'Two Wheelers', label: 'Motorcycles & Bikes' },
];

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedCategory,
  onSelectCategory,
  selectedSort,
  onSelectSort,
  totalFiltered,
}) => {
  return (
    <div className="bg-white border-b border-zinc-200 sticky top-16 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => onSelectCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-zinc-900 text-white shadow-sm'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Right Side: Total Count & Sort */}
          <div className="flex items-center justify-between w-full sm:w-auto gap-4 text-xs">
            <span className="text-zinc-500 font-mono">
              <strong className="text-zinc-900 font-bold">{totalFiltered}</strong> vehicles
            </span>

            <div className="flex items-center gap-1.5 bg-zinc-100 px-3 py-1.5 rounded-lg border border-zinc-200">
              <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
              <select
                value={selectedSort}
                onChange={(e) => onSelectSort(e.target.value)}
                className="bg-transparent text-zinc-700 font-medium outline-none cursor-pointer text-xs"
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
