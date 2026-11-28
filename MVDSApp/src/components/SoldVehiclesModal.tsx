import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image
} from 'react-native';
import { colors } from '../theme/colors';
import { api } from '../api/client';
import { Vehicle } from '../types';
import { Base64Image } from './Base64Image';

interface SoldVehiclesModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectVehicle: (vehicle: Vehicle) => void;
}

export const SoldVehiclesModal: React.FC<SoldVehiclesModalProps> = ({
  visible,
  onClose,
  onSelectVehicle
}) => {
  const [soldVehicles, setSoldVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      loadSoldVehicles();
    }
  }, [visible]);

  const loadSoldVehicles = async () => {
    setLoading(true);
    try {
      const res = await api.getVehicles({ status: 'SOLD' });
      if (res.success) {
        setSoldVehicles(res.vehicles);
      }
    } catch (e) {
      console.error('Failed to load sold vehicles in modal:', e);
    } finally {
      setLoading(false);
    }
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

  const totalTurnover = soldVehicles.reduce((acc, v) => acc + Number(v.selling_price || 0), 0);
  const totalProfit = soldVehicles.reduce(
    (acc, v) => acc + (Number(v.selling_price || 0) - Number(v.bought_price || 0) - Number(v.commission_amount || 0)),
    0
  );

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.sheetHeader}>
            <View>
              <Text style={styles.sheetSubtitle}>DEALERSHIP RECORD</Text>
              <Text style={styles.sheetTitle}>Total Sold Inventory ({soldVehicles.length})</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Quick Realized Profit Header Strip */}
          <View style={styles.summaryStrip}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Total Sales Revenue</Text>
              <Text style={styles.summaryVal}>{formatCurrency(totalTurnover)}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Net Realized Margin</Text>
              <Text style={[styles.summaryVal, { color: '#059669' }]}>{formatCurrency(totalProfit)}</Text>
            </View>
          </View>

          {/* Sold List Body */}
          {loading ? (
            <View style={styles.loaderWrap}>
              <ActivityIndicator color={colors.primary} size="large" />
              <Text style={styles.loaderText}>Fetching sold vehicles from database...</Text>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
              {soldVehicles.length === 0 ? (
                <View style={styles.emptyWrap}>
                  <Text style={styles.emptyTitle}>No Sold Vehicles Yet</Text>
                  <Text style={styles.emptySub}>
                    Vehicles marked as 'SOLD' in Showroom Inventory will appear here.
                  </Text>
                </View>
              ) : (
                soldVehicles.map(v => {
                  const buy = Number(v.bought_price || 0);
                  const sell = Number(v.selling_price || 0);
                  const comm = Number(v.commission_amount || 0);
                  const margin = sell - buy - comm;

                  return (
                    <View key={v.id} style={styles.soldCard}>
                      <View style={styles.cardTopRow}>
                        <View style={styles.cardThumb}>
                          <Base64Image
                            base64String={v.image_base64}
                            style={styles.thumbImage}
                            vehicleType={v.vehicle_type}
                            brand={v.brand}
                            compact
                          />
                        </View>

                        <View style={styles.cardHeaderInfo}>
                          <View style={styles.soldBadgeRow}>
                            <View style={styles.soldBadge}>
                              <Text style={styles.soldBadgeText}>SOLD</Text>
                            </View>
                            <Text style={styles.soldDateText}>{formatDate(v.date_sold)}</Text>
                          </View>
                          <Text style={styles.vehicleName} numberOfLines={1}>
                            {v.vehicle_name}
                          </Text>
                          <Text style={styles.vehicleMeta}>
                            {v.brand || 'Vehicle'} • Reg: {v.registration_number || 'UNREGISTERED'}
                          </Text>
                        </View>
                      </View>

                      {/* Pricing Breakdown Row */}
                      <View style={styles.pricingRow}>
                        <View style={styles.priceBox}>
                          <Text style={styles.priceLabel}>Bought</Text>
                          <Text style={styles.priceVal}>{formatCurrency(v.bought_price)}</Text>
                        </View>
                        <View style={styles.priceBox}>
                          <Text style={styles.priceLabel}>Sold Quote</Text>
                          <Text style={[styles.priceVal, { color: '#0F172A' }]}>
                            {formatCurrency(v.selling_price)}
                          </Text>
                        </View>
                        {comm > 0 && (
                          <View style={styles.priceBox}>
                            <Text style={styles.priceLabel}>Commission</Text>
                            <Text style={[styles.priceVal, { color: '#B45309' }]}>
                              -{formatCurrency(comm)}
                            </Text>
                          </View>
                        )}
                        <View style={styles.priceBox}>
                          <Text style={styles.priceLabel}>Dealer Margin</Text>
                          <Text style={[styles.priceVal, { color: margin >= 0 ? '#059669' : '#DC2626' }]}>
                            {formatCurrency(margin)}
                          </Text>
                        </View>
                      </View>

                      {/* Buyer Details & Action */}
                      <View style={styles.cardFooter}>
                        <View style={styles.buyerWrap}>
                          {v.customer_name ? (
                            <Text style={styles.buyerText}>
                              Buyer: <Text style={styles.buyerBold}>{v.customer_name}</Text>{' '}
                              {v.customer_phone ? `(${v.customer_phone})` : ''}
                            </Text>
                          ) : (
                            <Text style={styles.buyerText}>Buyer: Walk-in / Direct Deal</Text>
                          )}
                          {v.commission_agent_name && (
                            <Text style={styles.agentText}>
                              Agent: <Text style={styles.buyerBold}>{v.commission_agent_name}</Text>
                            </Text>
                          )}
                        </View>

                        <TouchableOpacity
                          style={styles.inspectBtn}
                          onPress={() => {
                            onClose();
                            onSelectVehicle(v);
                          }}
                        >
                          <Text style={styles.inspectBtnText}>Details →</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              )}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end'
  },
  sheetContainer: {
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    maxHeight: '85%',
    paddingBottom: 24
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0'
  },
  sheetSubtitle: {
    color: '#64748B',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.8
  },
  sheetTitle: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '900',
    marginTop: 1
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center'
  },
  closeBtnText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '900'
  },
  summaryStrip: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: 'space-around',
    alignItems: 'center'
  },
  summaryItem: {
    alignItems: 'center'
  },
  summaryLabel: {
    color: '#93C5FD',
    fontSize: 10,
    fontWeight: '700'
  },
  summaryVal: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    marginTop: 2
  },
  summaryDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.15)'
  },
  loaderWrap: {
    paddingVertical: 40,
    alignItems: 'center',
    gap: 8
  },
  loaderText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '700'
  },
  listContent: {
    padding: 16,
    gap: 12
  },
  emptyWrap: {
    paddingVertical: 36,
    alignItems: 'center',
    gap: 6
  },
  emptyTitle: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800'
  },
  emptySub: {
    color: '#94A3B8',
    fontSize: 11,
    textAlign: 'center'
  },
  soldCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2
  },
  cardTopRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginBottom: 10
  },
  cardThumb: {
    width: 64,
    height: 64,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9'
  },
  thumbImage: {
    width: '100%',
    height: '100%'
  },
  cardHeaderInfo: {
    flex: 1
  },
  soldBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3
  },
  soldBadge: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4
  },
  soldBadgeText: {
    color: '#FFFFFF',
    fontSize: 8.5,
    fontWeight: '900'
  },
  soldDateText: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700'
  },
  vehicleName: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '900'
  },
  vehicleMeta: {
    color: '#94A3B8',
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 1
  },
  pricingRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 8,
    justifyContent: 'space-between',
    marginBottom: 8
  },
  priceBox: {
    alignItems: 'center'
  },
  priceLabel: {
    color: '#94A3B8',
    fontSize: 8.5,
    fontWeight: '700'
  },
  priceVal: {
    color: '#0F172A',
    fontSize: 11.5,
    fontWeight: '900',
    marginTop: 2
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8
  },
  buyerWrap: {
    flex: 1,
    gap: 2
  },
  buyerText: {
    color: '#64748B',
    fontSize: 10.5
  },
  buyerBold: {
    color: '#0F172A',
    fontWeight: '800'
  },
  agentText: {
    color: '#B45309',
    fontSize: 10
  },
  inspectBtn: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6
  },
  inspectBtnText: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: '800'
  }
});
