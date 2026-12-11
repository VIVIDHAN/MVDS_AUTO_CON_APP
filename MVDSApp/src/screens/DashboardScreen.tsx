import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator
} from 'react-native';
import { colors } from '../theme/colors';
import { api } from '../api/client';
import { DashboardStats, Vehicle, User } from '../types';
import { Base64Image } from '../components/Base64Image';
import { StatusBadge } from '../components/StatusBadge';
import { SoldVehiclesModal } from '../components/SoldVehiclesModal';

interface DashboardScreenProps {
  user: User | null;
  onNavigateToVehicles: () => void;
  onNavigateToAddVehicle: () => void;
  onNavigateToCustomers: () => void;
  onNavigateToReports?: () => void;
  onNavigateToProfile?: () => void;
  onSelectVehicle: (vehicle: Vehicle) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  user,
  onNavigateToVehicles,
  onNavigateToAddVehicle,
  onNavigateToCustomers,
  onNavigateToReports,
  onNavigateToProfile,
  onSelectVehicle
}) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentVehicles, setRecentVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showSoldModal, setShowSoldModal] = useState(false);
  const [activeMode, setActiveMode] = useState<'showroom' | 'workshop'>('showroom');

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.getDashboardStats();
      if (res.success) {
        setStats(res.stats);
        setRecentVehicles(res.recentVehicles || []);
      }
    } catch (err) {
      console.error('Fetch dashboard error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  const formatCurrency = (val?: number | string | null) => {
    if (!val || isNaN(Number(val))) return '₹0';
    return `₹${Number(val).toLocaleString('en-IN')}`;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#000000"
          colors={['#000000']}
        />
      }
    >
      {/* 1. Uber-Style Top Mode Tabs (Showroom | Workshop) */}
      <View style={styles.topTabsRow}>
        <TouchableOpacity
          style={[styles.topTab, activeMode === 'showroom' && styles.topTabActive]}
          onPress={() => setActiveMode('showroom')}
          activeOpacity={0.8}
        >
          <View style={styles.topTabInner}>
            <View style={styles.tabIconDotBlack} />
            <Text style={[styles.topTabText, activeMode === 'showroom' && styles.topTabTextActive]}>
              Showroom
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.topTab, activeMode === 'workshop' && styles.topTabActive]}
          onPress={() => setActiveMode('workshop')}
          activeOpacity={0.8}
        >
          <View style={styles.topTabInner}>
            <View style={styles.tabIconDotGreen} />
            <Text style={[styles.topTabText, activeMode === 'workshop' && styles.topTabTextActive]}>
              Workshop
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* 2. Uber Pill Search Bar + Quick Add Pill */}
      <View style={styles.searchSection}>
        <TouchableOpacity
          style={styles.searchPill}
          onPress={onNavigateToVehicles}
          activeOpacity={0.8}
        >
          <View style={styles.searchIconRing} />
          <Text style={styles.searchPlaceholder}>Search stock or reg no...</Text>
          <TouchableOpacity
            style={styles.quickAddChip}
            onPress={onNavigateToAddVehicle}
            activeOpacity={0.8}
          >
            <Text style={styles.quickAddText}>+ Add New</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </View>

      {/* 3. Recent Activity List (Uber Recent Places Style) */}
      <View style={styles.recentList}>
        {loading && !refreshing ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color="#000000" size="small" />
            <Text style={styles.loadingText}>Loading showroom feed...</Text>
          </View>
        ) : (
          recentVehicles.slice(0, 3).map((v, idx) => (
            <TouchableOpacity
              key={v.id}
              style={[
                styles.recentRow,
                idx === Math.min(recentVehicles.length, 3) - 1 && styles.recentRowLast
              ]}
              onPress={() => onSelectVehicle(v)}
              activeOpacity={0.75}
            >
              <View style={styles.recentThumbWrap}>
                {v.image_base64 ? (
                  <Base64Image
                    base64String={v.image_base64}
                    style={styles.recentThumbImg}
                    vehicleType={v.vehicle_type}
                    brand={v.brand}
                  />
                ) : (
                  <Text style={styles.recentThumbInitial}>
                    {(v.brand || v.vehicle_name || 'V').charAt(0).toUpperCase()}
                  </Text>
                )}
              </View>
              <View style={styles.recentMeta}>
                <Text style={styles.recentTitle} numberOfLines={1}>
                  {v.vehicle_name}
                </Text>
                <Text style={styles.recentSub} numberOfLines={1}>
                  {v.registration_number || 'Unregistered'} • {v.price_code || 'MVDS'}
                </Text>
              </View>
              <View style={styles.recentRight}>
                <Text style={styles.recentPrice}>
                  {formatCurrency(v.selling_price || v.bought_price)}
                </Text>
                <StatusBadge status={v.status} size="sm" />
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>

      {/* 4. Uber "Suggestions" 4-Tile Quick Actions */}
      <View style={styles.sectionBlock}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Suggestions</Text>
          <TouchableOpacity onPress={onNavigateToVehicles} activeOpacity={0.7}>
            <Text style={styles.seeAllText}>See all</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tilesRow}>
          <TouchableOpacity style={styles.tile} onPress={onNavigateToAddVehicle} activeOpacity={0.8}>
            <View style={[styles.tileBadge, { backgroundColor: '#05944F' }]}>
              <Text style={styles.tileBadgeText}>New</Text>
            </View>
            <View style={styles.tileSymbolBox}>
              <Text style={styles.tileSymbol}>+</Text>
            </View>
            <Text style={styles.tileLabel}>Add Stock</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.tile} onPress={onNavigateToVehicles} activeOpacity={0.8}>
            <View style={[styles.tileBadge, { backgroundColor: '#000000' }]}>
              <Text style={styles.tileBadgeText}>{stats?.vehicles?.available || 0}</Text>
            </View>
            <View style={styles.tileSymbolBox}>
              <Text style={styles.tileSymbolSmall}>CAR</Text>
            </View>
            <Text style={styles.tileLabel}>Vehicles</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.tile} onPress={onNavigateToCustomers} activeOpacity={0.8}>
            <View style={styles.tileSymbolBox}>
              <Text style={styles.tileSymbolSmall}>USR</Text>
            </View>
            <Text style={styles.tileLabel}>Customers</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tile}
            onPress={() => (onNavigateToReports ? onNavigateToReports() : setShowSoldModal(true))}
            activeOpacity={0.8}
          >
            <View style={styles.tileSymbolBox}>
              <Text style={styles.tileSymbolSmall}>RPT</Text>
            </View>
            <Text style={styles.tileLabel}>Reports</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 5. Uber High-Contrast Promo/Ledger Banner */}
      <TouchableOpacity
        style={[
          styles.heroBanner,
          activeMode === 'workshop' && { backgroundColor: '#0B2D1F' }
        ]}
        onPress={() => setShowSoldModal(true)}
        activeOpacity={0.9}
      >
        <View style={styles.heroBannerLeft}>
          <Text style={styles.heroBannerEyebrow}>
            {activeMode === 'showroom' ? 'MANI AUTO CONSULTING' : 'WORKSHOP LEDGER'}
          </Text>
          <Text style={styles.heroBannerHeadline}>
            {activeMode === 'showroom'
              ? `${formatCurrency(stats?.financials?.total_profit_realized)} Net Profit`
              : `${stats?.services?.active_services || 0} Active Jobs`}
          </Text>
          <Text style={styles.heroBannerSub}>
            {activeMode === 'showroom'
              ? `${stats?.vehicles?.available || 0} In Stock • ${stats?.vehicles?.sold || 0} Sold`
              : `${formatCurrency(stats?.services?.total_service_revenue)} Service Revenue`}
          </Text>
          <View style={styles.heroBannerCta}>
            <Text style={styles.heroBannerCtaText}>View sold history →</Text>
          </View>
        </View>
        <View style={styles.heroBannerAccent}>
          <Text style={styles.heroBannerBigNum}>
            {activeMode === 'showroom' ? (stats?.vehicles?.total || 0) : (stats?.services?.total_services || 0)}
          </Text>
          <Text style={styles.heroBannerBigLabel}>TOTAL</Text>
        </View>
      </TouchableOpacity>

      {/* 6. Clean 2x2 Summary Metrics */}
      <View style={styles.sectionBlock}>
        <Text style={styles.sectionTitle}>Dealership Snapshot</Text>
        <View style={styles.metricsGrid}>
          <TouchableOpacity style={styles.metricTile} onPress={onNavigateToVehicles} activeOpacity={0.8}>
            <Text style={styles.metricLabel}>Stock Investment</Text>
            <Text style={styles.metricValue}>
              {formatCurrency(stats?.financials?.current_investment)}
            </Text>
            <Text style={styles.metricSub}>{stats?.vehicles?.available || 0} units ready</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.metricTile} onPress={() => setShowSoldModal(true)} activeOpacity={0.8}>
            <Text style={styles.metricLabel}>Sales Revenue</Text>
            <Text style={[styles.metricValue, { color: '#05944F' }]}>
              {formatCurrency(stats?.financials?.total_sales_revenue)}
            </Text>
            <Text style={styles.metricSub}>{stats?.vehicles?.sold || 0} units delivered</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.metricTile} onPress={onNavigateToVehicles} activeOpacity={0.8}>
            <Text style={styles.metricLabel}>In Workshop</Text>
            <Text style={styles.metricValue}>{stats?.vehicles?.in_service || 0}</Text>
            <Text style={styles.metricSub}>{stats?.services?.active_services || 0} active services</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.metricTile} onPress={onNavigateToCustomers} activeOpacity={0.8}>
            <Text style={styles.metricLabel}>Buyer Directory</Text>
            <Text style={styles.metricValue}>{stats?.customers?.total_customers || 0}</Text>
            <Text style={styles.metricSub}>Signed in: {user?.name?.split(' ')[0] || 'Owner'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity style={styles.profileStrip} onPress={onNavigateToProfile} activeOpacity={0.75}>
        <Text style={styles.profileStripText}>Mani Auto Consulting • 269 Nadu Paiyur, Krishnagiri</Text>
        <Text style={styles.profileStripArrow}>→</Text>
      </TouchableOpacity>

      <SoldVehiclesModal
        visible={showSoldModal}
        onClose={() => setShowSoldModal(false)}
        onSelectVehicle={onSelectVehicle}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF'
  },
  content: {
    paddingBottom: 28
  },
  topTabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    backgroundColor: '#FFFFFF'
  },
  topTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent'
  },
  topTabActive: {
    borderBottomColor: '#000000'
  },
  topTabInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  tabIconDotBlack: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#000000'
  },
  tabIconDotGreen: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#05944F'
  },
  topTabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B6B6B'
  },
  topTabTextActive: {
    color: '#000000',
    fontWeight: '800'
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F3F3',
    borderRadius: 999,
    paddingLeft: 18,
    paddingRight: 8,
    height: 54
  },
  searchIconRing: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#000000',
    marginRight: 12
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#545454'
  },
  quickAddChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999
  },
  quickAddText: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '700'
  },
  recentList: {
    paddingHorizontal: 16,
    marginTop: 6
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 10
  },
  loadingText: {
    color: '#6B6B6B',
    fontSize: 13,
    fontWeight: '500'
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE'
  },
  recentRowLast: {
    borderBottomWidth: 0
  },
  recentThumbWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F3F3',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14
  },
  recentThumbImg: {
    width: 40,
    height: 40
  },
  recentThumbInitial: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '800'
  },
  recentMeta: {
    flex: 1,
    marginRight: 10
  },
  recentTitle: {
    color: '#000000',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2
  },
  recentSub: {
    color: '#6B6B6B',
    fontSize: 13,
    fontWeight: '500'
  },
  recentRight: {
    alignItems: 'flex-end',
    gap: 4
  },
  recentPrice: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '700'
  },
  sectionBlock: {
    paddingHorizontal: 16,
    marginTop: 22
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14
  },
  sectionTitle: {
    color: '#000000',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 12
  },
  seeAllText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12
  },
  tilesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10
  },
  tile: {
    flex: 1,
    backgroundColor: '#F3F3F3',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    minHeight: 92
  },
  tileBadge: {
    position: 'absolute',
    top: -8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6
  },
  tileBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700'
  },
  tileSymbolBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8
  },
  tileSymbol: {
    color: '#000000',
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 24
  },
  tileSymbolSmall: {
    color: '#000000',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.3
  },
  tileLabel: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center'
  },
  heroBanner: {
    marginHorizontal: 16,
    marginTop: 22,
    backgroundColor: '#000000',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  heroBannerLeft: {
    flex: 1,
    paddingRight: 12
  },
  heroBannerEyebrow: {
    color: '#A3A3A3',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 6
  },
  heroBannerHeadline: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginBottom: 4
  },
  heroBannerSub: {
    color: '#D4D4D4',
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 14
  },
  heroBannerCta: {
    alignSelf: 'flex-start'
  },
  heroBannerCtaText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700'
  },
  heroBannerAccent: {
    width: 76,
    height: 76,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  heroBannerBigNum: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800'
  },
  heroBannerBigLabel: {
    color: '#A3A3A3',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10
  },
  metricTile: {
    width: '48.5%',
    backgroundColor: '#F3F3F3',
    borderRadius: 14,
    padding: 15
  },
  metricLabel: {
    color: '#545454',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6
  },
  metricValue: {
    color: '#000000',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 4
  },
  metricSub: {
    color: '#757575',
    fontSize: 11.5,
    fontWeight: '500'
  },
  profileStrip: {
    marginHorizontal: 16,
    marginTop: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#F3F3F3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  profileStripText: {
    color: '#545454',
    fontSize: 12,
    fontWeight: '600'
  },
  profileStripArrow: {
    color: '#000000',
    fontSize: 15,
    fontWeight: '700'
  }
});
