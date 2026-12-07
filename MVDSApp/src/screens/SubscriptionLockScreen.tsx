import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { api } from '../api/client';
import { colors } from '../theme/colors';

interface Props {
  initialSubscription?: any;
  onUnlocked: () => void;
  onLogout: () => void;
}

export function SubscriptionLockScreen({ initialSubscription, onUnlocked, onLogout }: Props): React.JSX.Element {
  const [sub, setSub] = useState<any>(initialSubscription || null);
  const [usage, setUsage] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const refreshStatus = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.getBillingStatus();
      setSub(res.subscription);
      setUsage(res.next_usage_estimate);
      if (!res.locked) {
        onUnlocked();
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to verify server subscription.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshStatus();
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        refreshStatus();
      }
    });
    return () => listener.remove();
  }, []);

  const handlePayNow = async () => {
    setPaying(true);
    setErrorMsg('');
    try {
      const order = await api.createBillingOrder();
      await Linking.openURL(order.checkout_url);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not start Razorpay checkout.');
    } finally {
      setPaying(false);
    }
  };

  const amountDue = Number(sub?.amount_due ?? 1).toFixed(2);
  let breakdown: any = null;
  try {
    breakdown = sub?.usage_breakdown_json ? JSON.parse(sub.usage_breakdown_json) : usage?.breakdown;
  } catch {
    breakdown = usage?.breakdown || null;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>ONE-TIME ACTIVATION DUE</Text>
        </View>

        <Text style={styles.title}>Complete One-Time Activation to Use MVDS</Text>
        <Text style={styles.subtitle}>
          One-time lifetime activation fee (₹1,299.00) — no monthly recurring charges. Pay once to unlock full access permanently.
        </Text>

        <View style={styles.amountBox}>
          <Text style={styles.amountLabel}>ONE-TIME AMOUNT DUE</Text>
          <Text style={styles.amountValue}>₹{amountDue}</Text>
          <Text style={styles.periodText}>
            Lifetime Cloud Access • Zero Monthly Fees
          </Text>
        </View>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <TouchableOpacity style={styles.payBtn} onPress={handlePayNow} disabled={paying}>
          {paying ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.payBtnText}>Pay ₹{amountDue} Now (UPI / Card)</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.refreshBtn} onPress={refreshStatus} disabled={loading}>
          <Text style={styles.refreshBtnText}>
            {loading ? 'Checking Payment...' : 'I Have Paid — Refresh & Unlock'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onLogout} style={styles.logoutLink}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 12,
  },
  badgeText: {
    color: '#B91C1C',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13.5,
    color: '#475569',
    lineHeight: 20,
    marginBottom: 18,
  },
  amountBox: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 14,
  },
  amountLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 1,
  },
  amountValue: {
    fontSize: 34,
    fontWeight: '900',
    color: '#047857',
    marginVertical: 4,
  },
  periodText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  breakdownBox: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  breakdownTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#065F46',
    marginBottom: 4,
  },
  breakdownLine: {
    fontSize: 12.5,
    color: '#064E3B',
    lineHeight: 19,
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 13,
    marginBottom: 10,
    textAlign: 'center',
  },
  payBtn: {
    backgroundColor: colors.primary || '#0F172A',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  payBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  refreshBtn: {
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 14,
  },
  refreshBtnText: {
    color: '#0F172A',
    fontSize: 13.5,
    fontWeight: '700',
  },
  logoutLink: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  logoutText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '600',
  },
});
