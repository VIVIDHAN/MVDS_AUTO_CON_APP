import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { CategoryFilter } from './components/CategoryFilter';
import { VehicleCard } from './components/VehicleCard';
import { VehicleDetailModal } from './components/VehicleDetailModal';
import { ShowroomLocation } from './components/ShowroomLocation';
import { Footer } from './components/Footer';
import { publicClient } from './api/publicClient';
import { PublicVehicle } from './types/vehicle';
import { AlertCircle, RefreshCw } from 'lucide-react';

export const App: React.FC = () => {
  const [vehicles, setVehicles] = useState<PublicVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSort, setSelectedSort] = useState<string>('featured');

  const [selectedVehicle, setSelectedVehicle] = useState<PublicVehicle | null>(null);

  // Load vehicles from public API
  const fetchVehicles = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await publicClient.getVehicles({
        category: selectedCategory,
        search: searchQuery,
        sort: selectedSort,
      });
      setVehicles(data);
    } catch (err) {
      console.error('Failed to load inventory:', err);
      setError('Unable to load latest inventory. Displaying verified showroom stock.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, [selectedCategory, selectedSort]);

  // Client-side instant filter for search
  const filteredVehicles = useMemo(() => {
    let list = [...vehicles];

    if (selectedCategory && selectedCategory !== 'ALL') {
      const match = selectedCategory.toLowerCase();
      list = list.filter((v) => {
        const vt = (v.vehicle_type || '').toLowerCase();
        if (match.startsWith('car')) return vt.includes('car');
        if (match.startsWith('pick') || match.startsWith('comm')) return vt.includes('pick') || vt.includes('comm');
        if (match.startsWith('tract')) return vt.includes('tract');
        if (match.startsWith('two') || match.startsWith('bike')) return vt.includes('two') || vt.includes('bike');
        return vt === match;
      });
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (v) =>
          v.vehicle_name.toLowerCase().includes(q) ||
          v.brand.toLowerCase().includes(q) ||
          v.registration_number.toLowerCase().includes(q)
      );
    }

    if (selectedSort === 'price_asc') {
      list.sort((a, b) => Number(a.selling_price) - Number(b.selling_price));
    } else if (selectedSort === 'price_desc') {
      list.sort((a, b) => Number(b.selling_price) - Number(a.selling_price));
    } else if (selectedSort === 'year_desc') {
      list.sort((a, b) => b.model_year - a.model_year);
    }

    return list;
  }, [vehicles, selectedCategory, searchQuery, selectedSort]);

  const scrollToVehicles = () => {
    const el = document.getElementById('inventory-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToLocation = () => {
    const el = document.getElementById('location-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900 font-sans">
      {/* Navigation */}
      <Navbar
        onScrollToVehicles={scrollToVehicles}
        onScrollToLocation={scrollToLocation}
      />

      {/* Hero Header */}
      <HeroBanner
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalAvailable={vehicles.length}
        onScrollToVehicles={scrollToVehicles}
      />

      {/* Interactive Category Filter Bar */}
      <div id="inventory-section">
        <CategoryFilter
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          selectedSort={selectedSort}
          onSelectSort={setSelectedSort}
          totalFiltered={filteredVehicles.length}
        />
      </div>

      {/* Vehicle Grid Main Section */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={fetchVehicles}
              className="inline-flex items-center gap-1 font-bold text-amber-900 hover:underline"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center">
            <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-500 text-sm font-medium">Fetching verified showroom inventory...</p>
          </div>
        ) : filteredVehicles.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fade-in">
            {filteredVehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                onOpenDetails={setSelectedVehicle}
              />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center bg-white rounded-3xl border border-slate-200 p-8 max-w-md mx-auto">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4 text-2xl">
              🔍
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">No Vehicles Found</h3>
            <p className="text-slate-500 text-xs mb-6 leading-relaxed">
              We couldn’t find any vehicles matching &ldquo;{searchQuery}&rdquo;. Try clearing your search or switching categories.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('ALL');
              }}
              className="px-5 py-2.5 bg-slate-900 text-amber-400 rounded-xl font-bold text-xs hover:bg-slate-800 transition"
            >
              Reset Filters
            </button>
          </div>
        )}
      </main>

      {/* Showroom Physical Location & Directions */}
      <ShowroomLocation />

      {/* Footer */}
      <Footer />

      {/* Detail Modal */}
      <VehicleDetailModal
        vehicle={selectedVehicle}
        onClose={() => setSelectedVehicle(null)}
      />
    </div>
  );
};

export default App;
