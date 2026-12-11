import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Alert
} from 'react-native';
import { colors } from '../theme/colors';
import { api } from '../api/client';
import { Vehicle } from '../types';
import { VehicleCard } from '../components/VehicleCard';

interface VehiclesScreenProps {
  onSelectVehicle: (vehicle: Vehicle) => void;
  onNavigateToAddVehicle: () => void;
  onMarkSold: (vehicle: Vehicle) => void;
  initialCustomerMode?: boolean;
}

export const VehiclesScreen: React.FC<VehiclesScreenProps> = ({
  onSelectVehicle,
  onNavigateToAddVehicle,
  onMarkSold,
  initialCustomerMode = false
}) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [isCustomerMode, setIsCustomerMode] = useState(initialCustomerMode);

  // All 10 Categories from Visiting Card (A to Z)
  const categoryOptions = [
    { key: 'ALL', label: 'All A-to-Z' },
    { key: 'Cars', label: 'Cars' },
    { key: 'Two Wheelers', label: 'Two Wheelers' },
    { key: 'JCB / Earth Movers', label: 'JCB / Earth Movers' },
    { key: 'Tractors', label: 'Tractors' },
    { key: 'Pickup', label: 'Pickup' },
    { key: 'Tippers', label: 'Tippers' },
    { key: 'Trucks', label: 'Trucks' },
    { key: 'Buses', label: 'Buses' },
    { key: 'Vans', label: 'Vans' },
    { key: 'Special Vehicles', label: 'Special Vehicles' }
  ];

  const statusOptions = [
    { key: 'ALL', label: 'All Stock' },
    { key: 'AVAILABLE', label: 'In Showroom' },
    { key: 'SOLD', label: 'Sold Deals' },
    { key: 'BOOKED', label: 'Booked' }
  ];

  const fetchVehicles = useCallback(async () => {
    try {
      const res = await api.getVehicles();
      if (res.success) {
        setVehicles(res.vehicles);
      }
    } catch (err) {
      console.error('Fetch vehicles error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchVehicles();
  };

  // Comprehensive multi-filter engine for Status, Category, and Search
  const filteredVehicles = vehicles.filter((v) => {
    // 1. Status Filter (All Stock, In Showroom, Sold Deals, Booked)
    if (selectedStatus !== 'ALL') {
      if (v.status !== selectedStatus) return false;
    }

    // 2. Category Filter (Cars, Two Wheelers, Tractors, JCB, etc.)
    if (selectedCategory !== 'ALL') {
      const cat = (v.vehicle_type || '').toLowerCase();
      const sel = selectedCategory.toLowerCase();
      if (sel.includes('jcb')) {
        if (!cat.includes('jcb') && !cat.includes('earth')) return false;
      } else if (sel.includes('special')) {
        if (!cat.includes('special') && !cat.includes('crane')) return false;
      } else if (!cat.includes(sel)) {
        return false;
      }
    }

    // 3. Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const name = (v.vehicle_name || '').toLowerCase();
      const brand = (v.brand || '').toLowerCase();
      const reg = (v.registration_number || '').toLowerCase();
      const code = (v.price_code || '').toLowerCase();
      const seller = (v.seller_name || '').toLowerCase();
      const buyer = (v.customer_name || '').toLowerCase();

      if (
        !name.includes(q) &&
        !brand.includes(q) &&
        !reg.includes(q) &&
        !code.includes(q) &&
        !seller.includes(q) &&
        !buyer.includes(q)
      ) {
        return false;
      }
    }

    return true;
  });

  const toggleCustomerMode = () => {
    if (isCustomerMode) {
      setIsCustomerMode(false);
      Alert.alert('Dealer Mode Activated', 'Full dealer margins, bought prices and price codes are now visible.');
    } else {
      setIsCustomerMode(true);
      Alert.alert(
        'Customer Showcase Mode',
        'Confidential acquisition costs and profit ciphers are now hidden. Safe for customer viewing.'
      );
    }
  };

  return (
    <View style={styles.container}>
      {/* 1. Showroom Top Header */}
      <View style={[styles.header, isCustomerMode && styles.headerCustomer]}>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerSub}>
            {isCustomerMode ? 'CUSTOMER SHOWCASE VIEW' : 'MANI AUTO COUNSALTING'}
          </Text>
          <Text style={styles.headerTitle}>
            {isCustomerMode ? 'Vehicle Collection' : 'Showroom Inventory'}
          </Text>
          <Text style={styles.headerLocation}>
            Prop. M.V. Deena • Krishnagiri Main Road
          </Text>
        </View>

        <View style={styles.headerActions}>
          {/* Mode Switcher Button */}
          <TouchableOpacity
            style={[styles.modeToggleBtn, isCustomerMode && styles.modeToggleBtnActive]}
            onPress={toggleCustomerMode}
            activeOpacity={0.8}
          >
            <Text style={[styles.modeToggleText, isCustomerMode && styles.modeToggleTextActive]}>
              {isCustomerMode ? 'Exit Customer Mode' : 'Customer Mode'}
            </Text>
          </TouchableOpacity>

          {!isCustomerMode && (
            <TouchableOpacity
              style={styles.addButton}
              onPress={onNavigateToAddVehicle}
              activeOpacity={0.8}
            >
              <Text style={styles.addButtonText}>+ Add Vehicle</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Customer Mode Notice Banner */}
      {isCustomerMode && (
        <View style={styles.customerNoticeBanner}>
          <View style={styles.shieldDot} />
          <Text style={styles.customerNoticeText}>
            Customer Safe View Active: Confidential dealer costs and price codes are hidden. Call: 7868882003
          </Text>
        </View>
      )}

      {/* 2. Quick Search Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Text style={styles.searchPrefix}>SEARCH</Text>
          <TextInput
            style={styles.searchInput}
            placeholder={isCustomerMode ? "Search cars, tractors, JCB, bikes..." : "Search by name, reg number, price code..."}
            placeholderTextColor={colors.textSubtle}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearBtn}>
              <Text style={styles.clearSearch}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 3. All 10 Visiting Card Categories (Horizontal Scrolling Chips) */}
      <View style={styles.categoryChipsSection}>
        <Text style={styles.categorySectionLabel}>ALL TYPES OF VEHICLES - A TO Z</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {categoryOptions.map((cat) => {
            const isSelected = selectedCategory === cat.key;
            return (
              <TouchableOpacity
                key={cat.key}
                style={[styles.categoryChip, isSelected && styles.categoryChipSelected]}
                onPress={() => setSelectedCategory(cat.key)}
                activeOpacity={0.7}
              >
                <Text style={[styles.categoryChipText, isSelected && styles.categoryChipTextSelected]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 4. Status Filter Pills (In Stock, Sold) */}
      {!isCustomerMode && (
        <View style={styles.statusChipsSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statusScroll}>
            {statusOptions.map((st) => {
              const isSelected = selectedStatus === st.key;
              return (
                <TouchableOpacity
                  key={st.key}
                  style={[styles.statusChip, isSelected && styles.statusChipSelected]}
                  onPress={() => setSelectedStatus(st.key)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.statusChipText, isSelected && styles.statusChipTextSelected]}>
                    {st.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Showroom Vehicle Grid */}
      {loading && !refreshing ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={styles.loaderText}>Syncing vehicle fleet with MySQL...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredVehicles}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <VehicleCard
              vehicle={item}
              onPress={onSelectVehicle}
              onMarkSold={onMarkSold}
              isCustomerMode={isCustomerMode}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>No Vehicles Found</Text>
              <Text style={styles.emptySub}>
                {searchQuery || selectedCategory !== 'ALL'
                  ? 'Try selecting another category or clear your search query.'
                  : 'No vehicles registered in this category yet.'}
              </Text>
              {!isCustomerMode && (
                <TouchableOpacity style={styles.emptyButton} onPress={onNavigateToAddVehicle}>
                  <Text style={styles.emptyButtonText}>Add New Vehicle</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF'
  },
  headerCustomer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE'
  },
  headerTitleWrap: {
    flex: 1,
    marginRight: 10
  },
  headerSub: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#6B6B6B',
    letterSpacing: 0.4
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#000000',
    letterSpacing: -0.6,
    marginTop: 1
  },
  headerLocation: {
    fontSize: 12,
    color: '#545454',
    marginTop: 2
  },
  headerActions: {
    alignItems: 'flex-end',
    gap: 8
  },
  modeToggleBtn: {
    backgroundColor: '#F3F3F3',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999
  },
  modeToggleBtnActive: {
    backgroundColor: '#05944F'
  },
  modeToggleText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#000000'
  },
  modeToggleTextActive: {
    color: '#FFFFFF'
  },
  addButton: {
    backgroundColor: '#000000',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700'
  },
  customerNoticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF7F0',
    paddingHorizontal: 16,
    paddingVertical: 10
  },
  shieldDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#05944F',
    marginRight: 8
  },
  customerNoticeText: {
    fontSize: 11.5,
    color: '#05944F',
    fontWeight: '700',
    flex: 1
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F3F3',
    borderRadius: 999,
    paddingHorizontal: 16,
    height: 48
  },
  searchPrefix: {
    fontSize: 10,
    fontWeight: '800',
    color: '#000000',
    marginRight: 10,
    letterSpacing: 0.4
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#000000',
    paddingVertical: 0
  },
  clearBtn: {
    padding: 4
  },
  clearSearch: {
    fontSize: 12,
    color: '#545454',
    fontWeight: '600'
  },
  categoryChipsSection: {
    paddingTop: 6,
    paddingBottom: 4
  },
  categorySectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#545454',
    letterSpacing: 0.3,
    paddingHorizontal: 16,
    marginBottom: 8
  },
  categoryScroll: {
    paddingHorizontal: 16,
    gap: 8
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F3F3F3'
  },
  categoryChipSelected: {
    backgroundColor: '#000000',
    borderColor: colors.primary
  },
  categoryChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.text
  },
  categoryChipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '900'
  },
  statusChipsSection: {
    paddingHorizontal: 16,
    paddingVertical: 4
  },
  statusScroll: {
    gap: 6
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#F1F5F9'
  },
  statusChipSelected: {
    backgroundColor: 'rgba(37,99,235,0.12)',
    borderWidth: 1,
    borderColor: colors.primary
  },
  statusChipText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: colors.textMuted
  },
  statusChipTextSelected: {
    color: colors.primary,
    fontWeight: '800'
  },
  listContent: {
    padding: 16,
    paddingBottom: 90
  },
  loaderWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60
  },
  loaderText: {
    marginTop: 12,
    fontSize: 12,
    color: colors.textMuted
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.text
  },
  emptySub: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18
  },
  emptyButton: {
    marginTop: 18,
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8
  },
  emptyButtonText: {
    color: colors.textInverse,
    fontSize: 12,
    fontWeight: '800'
  }
});
