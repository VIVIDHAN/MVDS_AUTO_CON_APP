import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Image
} from 'react-native';
import { colors } from '../theme/colors';
import { api } from '../api/client';
import { ReportAnalytics, Vehicle } from '../types';

interface ReportsScreenProps {
  onNavigateToVehicles: () => void;
  onSelectVehicle?: (vehicle: Vehicle) => void;
}

export const ReportsScreen: React.FC<ReportsScreenProps> = ({
  onNavigateToVehicles,
  onSelectVehicle
}) => {
  const [selectedRange, setSelectedRange] = useState<'today' | 'week' | 'month' | 'all'>('month');
  const [data, setData] = useState<ReportAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeLedgerTab, setActiveLedgerTab] = useState<'sold' | 'bought'>('sold');

  const fetchReports = useCallback(async () => {
    try {
      const res = await api.getReportAnalytics(selectedRange);
      if (res.success) {
        setData(res);
      }
    } catch (err) {
      console.error('Fetch reports error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedRange]);

  useEffect(() => {
    setLoading(true);
    fetchReports();
  }, [fetchReports]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchReports();
  };

  const formatCurrency = (val?: number | string | null) => {
    if (val === undefined || val === null) return '₹ 0';
    return `₹ ${Number(val).toLocaleString('en-IN')}`;
  };

  const formatDate = (isoString?: string | null) => {
    if (!isoString) return '-';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch (e) {
      return isoString;
    }
  };

  const filterOptions = [
    { key: 'today', label: 'Today' },
    { key: 'week', label: 'This Week (7D)' },
    { key: 'month', label: 'This Month (30D)' },
    { key: 'all', label: 'All Time' }
  ];

  const summary = data?.summary;
  const soldVehicles = data?.soldVehicles || [];
  const boughtVehicles = data?.boughtVehicles || [];

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerSub}>MANI AUTO COUNSALTING</Text>
          <Text style={styles.headerTitle}>Dealership Financial Reports</Text>
          <Text style={styles.headerLocation}>Prop. M.V. Deena • Krishnagiri Main Road</Text>
        </View>

        <TouchableOpacity onPress={onRefresh} style={styles.refreshBtn} activeOpacity={0.7}>
          <Text style={styles.refreshBtnText}>↻</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Date Filter Range Pills */}
        <View style={styles.filterSection}>
          <Text style={styles.sectionLabel}>ACCOUNTING PERIOD</Text>
          <View style={styles.filterRow}>
            {filterOptions.map(opt => {
              const isSelected = selectedRange === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  style={[styles.filterPill, isSelected && styles.filterPillActive]}
                  onPress={() => setSelectedRange(opt.key as any)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.filterPillText, isSelected && styles.filterPillTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {loading && !refreshing ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.loaderText}>Compiling financial statements...</Text>
          </View>
        ) : (
          <>
            {/* Net Realized Profit Hero Card */}
            <View style={styles.profitHeroCard}>
              <View style={styles.profitHeroTop}>
                <Text style={styles.profitHeroSub}>NET REALIZED DEALERSHIP PROFIT</Text>
                <View style={styles.profitBadge}>
                  <Text style={styles.profitBadgeText}>Realized</Text>
                </View>
              </View>

              <Text style={styles.profitHeroVal}>{formatCurrency(summary?.net_profit)}</Text>
              <Text style={styles.profitHeroFoot}>
                Calculated as (Sold Price - Bought Price - Agent Commissions)
              </Text>

              <View style={styles.heroMetricsGrid}>
                <View style={styles.heroMetricItem}>
                  <Text style={styles.heroMetricLabel}>Gross Revenue</Text>
                  <Text style={styles.heroMetricVal}>{formatCurrency(summary?.total_revenue)}</Text>
                </View>
                <View style={styles.heroMetricItem}>
                  <Text style={styles.heroMetricLabel}>Commissions Paid</Text>
                  <Text style={[styles.heroMetricVal, { color: '#B45309' }]}>
                    {formatCurrency(summary?.total_commissions)}
                  </Text>
                </View>
                <View style={styles.heroMetricItem}>
                  <Text style={styles.heroMetricLabel}>Sold Units</Text>
                  <Text style={styles.heroMetricVal}>{summary?.sold_count || 0} Units</Text>
                </View>
              </View>
            </View>

            {/* Current Active Inventory Snapshot Card */}
            <View style={styles.summaryCard}>
              <Text style={styles.cardHeader}>CURRENT SHOWROOM INVENTORY SNAPSHOT</Text>

              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Available Stock</Text>
                  <Text style={styles.statValue}>{summary?.current_stock_count || 0} Units</Text>
                  <Text style={styles.statSub}>In showroom</Text>
                </View>

                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Stock Invested</Text>
                  <Text style={styles.statValue}>{formatCurrency(summary?.current_stock_capital)}</Text>
                  <Text style={styles.statSub}>Acquisition cost</Text>
                </View>

                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Expected Quote</Text>
                  <Text style={[styles.statValue, { color: '#059669' }]}>
                    {formatCurrency(summary?.current_stock_quoted_value)}
                  </Text>
                  <Text style={styles.statSub}>Selling price</Text>
                </View>
              </View>
            </View>

            {/* Ledger Transactions Section */}
            <View style={styles.ledgerSection}>
              <View style={styles.ledgerTabHeader}>
                <TouchableOpacity
                  style={[styles.ledgerTab, activeLedgerTab === 'sold' && styles.ledgerTabActive]}
                  onPress={() => setActiveLedgerTab('sold')}
                >
                  <Text style={[styles.ledgerTabText, activeLedgerTab === 'sold' && styles.ledgerTabTextActive]}>
                    Sold Deals ({soldVehicles.length})
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.ledgerTab, activeLedgerTab === 'bought' && styles.ledgerTabActive]}
                  onPress={() => setActiveLedgerTab('bought')}
                >
                  <Text style={[styles.ledgerTabText, activeLedgerTab === 'bought' && styles.ledgerTabTextActive]}>
                    Acquisitions ({boughtVehicles.length})
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Sold Vehicles List */}
              {activeLedgerTab === 'sold' ? (
                soldVehicles.length === 0 ? (
                  <View style={styles.emptyCard}>
                    <Text style={styles.emptyTitle}>No Sales in Selected Period</Text>
                    <Text style={styles.emptySub}>
                      Try selecting "This Month" or "All Time" to view past closed sales.
                    </Text>
                  </View>
                ) : (
                  soldVehicles.map(v => {
                    const profit = Number(v.net_profit || 0);
                    return (
                      <View key={v.id} style={styles.dealCard}>
                        <View style={styles.dealCardTop}>
                          <View>
                            <Text style={styles.dealVehicleName}>{v.vehicle_name}</Text>
                            <Text style={styles.dealVehicleMeta}>
                              {v.brand || 'Vehicle'} • {v.vehicle_type} • Reg: {v.registration_number || 'N/A'}
                            </Text>
                          </View>
                          <View style={styles.dateBadge}>
                            <Text style={styles.dateBadgeText}>{formatDate(v.date_sold)}</Text>
                          </View>
                        </View>

                        {/* Financial Flow Details */}
                        <View style={styles.dealFinanceRow}>
                          <View style={styles.dealFinanceItem}>
                            <Text style={styles.financeLabel}>Bought For</Text>
                            <Text style={styles.financeVal}>{formatCurrency(v.bought_price)}</Text>
                          </View>
                          <View style={styles.dealFinanceItem}>
                            <Text style={styles.financeLabel}>Sold For</Text>
                            <Text style={styles.financeVal}>{formatCurrency(v.selling_price)}</Text>
                          </View>
                          {Number(v.commission_amount || 0) > 0 && (
                            <View style={styles.dealFinanceItem}>
                              <Text style={styles.financeLabel}>Commission</Text>
                              <Text style={[styles.financeVal, { color: '#B45309' }]}>
                                -{formatCurrency(v.commission_amount)}
                              </Text>
                              {v.commission_agent_name && (
                                <Text style={styles.agentTag}>({v.commission_agent_name})</Text>
                              )}
                            </View>
                          )}
                          <View style={styles.dealFinanceItem}>
                            <Text style={styles.financeLabel}>Net Profit</Text>
                            <Text style={[styles.financeVal, { color: profit >= 0 ? '#059669' : '#DC2626' }]}>
                              {formatCurrency(profit)}
                            </Text>
                          </View>
                        </View>

                        {/* Buyer & Seller Info */}
                        <View style={styles.partyRow}>
                          {v.customer_name && (
                            <Text style={styles.partyText}>
                              Buyer: <Text style={styles.partyBold}>{v.customer_name}</Text>{' '}
                              {v.customer_phone ? `(${v.customer_phone})` : ''}
                            </Text>
                          )}
                          {v.seller_name && (
                            <Text style={styles.partyText}>
                              Acquired From: <Text style={styles.partyBold}>{v.seller_name}</Text>
                            </Text>
                          )}
                        </View>
                      </View>
                    );
                  })
                )
              ) : (
                /* Acquisitions / Bought Vehicles List */
                boughtVehicles.length === 0 ? (
                  <View style={styles.emptyCard}>
                    <Text style={styles.emptyTitle}>No Stock Acquired in Period</Text>
                    <Text style={styles.emptySub}>No vehicle acquisitions recorded in this date range.</Text>
                  </View>
                ) : (
                  boughtVehicles.map(v => (
                    <View key={v.id} style={styles.dealCard}>
                      <View style={styles.dealCardTop}>
                        <View>
                          <Text style={styles.dealVehicleName}>{v.vehicle_name}</Text>
                          <Text style={styles.dealVehicleMeta}>
                            {v.brand || 'Vehicle'} • {v.vehicle_type} • Reg: {v.registration_number || 'N/A'}
                          </Text>
                        </View>
                        <View style={[styles.dateBadge, { backgroundColor: '#EFF6FF' }]}>
                          <Text style={[styles.dateBadgeText, { color: '#2563EB' }]}>
                            {formatDate(v.date_bought)}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.dealFinanceRow}>
                        <View style={styles.dealFinanceItem}>
                          <Text style={styles.financeLabel}>Acquisition Cost</Text>
                          <Text style={[styles.financeVal, { color: '#0F172A' }]}>
                            {formatCurrency(v.bought_price)}
                          </Text>
                        </View>
                        <View style={styles.dealFinanceItem}>
                          <Text style={styles.financeLabel}>Price Code</Text>
                          <Text style={[styles.financeVal, { color: '#059669' }]}>
                            {v.price_code || 'MV-0K'}
                          </Text>
                        </View>
                        <View style={styles.dealFinanceItem}>
                          <Text style={styles.financeLabel}>Current Status</Text>
                          <Text style={[styles.financeVal, { color: v.status === 'SOLD' ? '#059669' : '#2563EB' }]}>
                            {v.status}
                          </Text>
                        </View>
                      </View>

                      {v.seller_name && (
                        <View style={styles.partyRow}>
                          <Text style={styles.partyText}>
                            Purchased From: <Text style={styles.partyBold}>{v.seller_name}</Text>{' '}
                            {v.seller_phone ? `(${v.seller_phone})` : ''}
                          </Text>
                        </View>
                      )}
                    </View>
                  ))
                )
              )}
            </View>

            {/* A Product of LYTIC High-Tech Branding Footer */}
            <View style={styles.lyticFooterCard}>
              <View style={styles.lyticBrandBadge}>
                <View style={styles.lyticPulseDot} />
                <Text style={styles.lyticBrandText}>
                  A Product of <Text style={styles.lyticBrandHighlight}>LYTIC</Text>
                </Text>
              </View>
              <Text style={styles.lyticTagline}>
                Enterprise Dealership Cloud Infrastructure • Secure Accounting
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    elevation: 2
  },
  headerTitleWrap: {
    flex: 1
  },
  headerSub: {
    color: '#64748B',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.8
  },
  headerTitle: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '900'
  },
  headerLocation: {
    color: '#94A3B8',
    fontSize: 9.5,
    marginTop: 1
  },
  refreshBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1'
  },
  refreshBtnText: {
    fontSize: 16,
    color: '#2563EB',
    fontWeight: '900'
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40
  },
  filterSection: {
    marginBottom: 14
  },
  sectionLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 8
  },
  filterRow: {
    flexDirection: 'row',
    gap: 6
  },
  filterPill: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  filterPillActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB'
  },
  filterPillText: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800'
  },
  filterPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '900'
  },
  loaderWrap: {
    paddingVertical: 40,
    alignItems: 'center',
    gap: 10
  },
  loaderText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '700'
  },
  profitHeroCard: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4
  },
  profitHeroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6
  },
  profitHeroSub: {
    color: '#93C5FD',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8
  },
  profitBadge: {
    backgroundColor: '#059669',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6
  },
  profitBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900'
  },
  profitHeroVal: {
    color: '#34D399',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.5
  },
  profitHeroFoot: {
    color: '#94A3B8',
    fontSize: 9.5,
    marginTop: 4,
    marginBottom: 14
  },
  heroMetricsGrid: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.12)',
    paddingTop: 12,
    justifyContent: 'space-between'
  },
  heroMetricItem: {
    flex: 1
  },
  heroMetricLabel: {
    color: '#94A3B8',
    fontSize: 9.5,
    fontWeight: '700'
  },
  heroMetricVal: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14
  },
  cardHeader: {
    color: '#2563EB',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
    marginBottom: 10
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8
  },
  statBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  statLabel: {
    color: '#64748B',
    fontSize: 9.5,
    fontWeight: '700'
  },
  statValue: {
    color: '#0F172A',
    fontSize: 13.5,
    fontWeight: '900',
    marginTop: 2
  },
  statSub: {
    color: '#94A3B8',
    fontSize: 9,
    marginTop: 2
  },
  ledgerSection: {
    marginBottom: 14
  },
  ledgerTabHeader: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 3,
    marginBottom: 12
  },
  ledgerTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8
  },
  ledgerTabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2
  },
  ledgerTabText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '700'
  },
  ledgerTabTextActive: {
    color: '#2563EB',
    fontWeight: '900'
  },
  dealCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1
  },
  dealCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10
  },
  dealVehicleName: {
    color: '#0F172A',
    fontSize: 13.5,
    fontWeight: '900'
  },
  dealVehicleMeta: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 2
  },
  dateBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6
  },
  dateBadgeText: {
    color: '#059669',
    fontSize: 9.5,
    fontWeight: '800'
  },
  dealFinanceRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 8,
    justifyContent: 'space-between',
    marginBottom: 8
  },
  dealFinanceItem: {
    alignItems: 'center'
  },
  financeLabel: {
    color: '#94A3B8',
    fontSize: 8.5,
    fontWeight: '700'
  },
  financeVal: {
    color: '#0F172A',
    fontSize: 11.5,
    fontWeight: '900',
    marginTop: 2
  },
  agentTag: {
    color: '#B45309',
    fontSize: 8,
    fontWeight: '700'
  },
  partyRow: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 6,
    gap: 2
  },
  partyText: {
    color: '#64748B',
    fontSize: 10
  },
  partyBold: {
    color: '#0F172A',
    fontWeight: '800'
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6
  },
  emptyTitle: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '800'
  },
  emptySub: {
    color: '#94A3B8',
    fontSize: 11,
    textAlign: 'center'
  },
  lyticFooterCard: {
    alignItems: 'center',
    paddingVertical: 14,
    gap: 6
  },
  lyticBrandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1
  },
  lyticPulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3B82F6'
  },
  lyticBrandText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569'
  },
  lyticBrandHighlight: {
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: 0.5
  },
  lyticTagline: {
    fontSize: 9.5,
    color: '#94A3B8',
    fontWeight: '600'
  }
});
