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
    backgroundColor: '#000000',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF0EE',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 14,
  },
  badgeText: {
    color: '#E11900',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 6,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13.5,
    color: '#545454',
    lineHeight: 20,
    marginBottom: 18,
  },
  amountBox: {
    backgroundColor: '#F3F3F3',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 14,
  },
  amountLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#545454',
    letterSpacing: 0.8,
  },
  amountValue: {
    fontSize: 34,
    fontWeight: '800',
    color: '#05944F',
    marginVertical: 4,
    letterSpacing: -0.6,
  },
  periodText: {
    fontSize: 12,
    color: '#545454',
    fontWeight: '500',
  },
  breakdownBox: {
    backgroundColor: '#EAF7F0',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  breakdownTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#05944F',
    marginBottom: 4,
  },
  breakdownLine: {
    fontSize: 12.5,
    color: '#064E3B',
    lineHeight: 19,
  },
  errorText: {
    color: '#E11900',
    fontSize: 13,
    marginBottom: 10,
    textAlign: 'center',
  },
  payBtn: {
    backgroundColor: '#000000',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  payBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  refreshBtn: {
    backgroundColor: '#F3F3F3',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    marginBottom: 14,
  },
  refreshBtnText: {
    color: '#000000',
    fontSize: 13.5,
    fontWeight: '700',
  },
  logoutLink: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  logoutText: {
    color: '#6B6B6B',
    fontSize: 13,
    fontWeight: '600',
  },
});
