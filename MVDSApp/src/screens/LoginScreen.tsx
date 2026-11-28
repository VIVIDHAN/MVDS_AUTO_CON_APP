import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Animated,
  Easing,
  Image
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { api } from '../api/client';
import { User } from '../types';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState('7868882003');
  const [password, setPassword] = useState('MVDS@123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Focus tracking for interactive UI states
  const [phoneFocused, setPhoneFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const phoneInputRef = useRef<any>(null);

  // Smooth Entrance Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      })
    ]).start();

    // Subtle pulse for live status dot
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        })
      ])
    ).start();

    // Auto-focus phone input on screen render so keyboard opens immediately
    const timer = setTimeout(() => {
      phoneInputRef.current?.focus();
    }, 250);
    return () => clearTimeout(timer);
  }, [fadeAnim, slideAnim, pulseAnim]);

  const handlePressIn = () => {
    Animated.spring(btnScale, {
      toValue: 0.98,
      useNativeDriver: true
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(btnScale, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true
    }).start();
  };

  const fillDealerCredentials = () => {
    setPhone('7868882003');
    setPassword('MVDS@123');
    setErrorMessage(null);
  };

  const handleLogin = async () => {
    if (!phone.trim() || !password.trim()) {
      setErrorMessage('Please enter both mobile number and password.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const response = await api.login(phone.trim(), password.trim());
      if (response.success && response.user) {
        onLoginSuccess(response.user);
      } else {
        setErrorMessage(response.message || 'Login failed. Please verify credentials.');
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setErrorMessage(err.message || 'Unable to connect to backend server. Ensure server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" />

      {/* Deep Midnight Blue Brand Header with Sleek Automotive Styling */}
      <View style={styles.topBackdrop}>
        {/* Decorative Modern Headlight / Grille Ambient Glow */}
        <View style={styles.ambientGlow} />

        {/* Official Brand Logo Card */}
        <View style={styles.logoCardWrapper}>
          <Image
            source={require('../../assets/applogo.png')}
            style={styles.officialLogoImage}
            resizeMode="contain"
          />
        </View>

        {/* Proprietor & Fleet Taglines */}
        <Text style={styles.proprietorText}>Prop. M.V. Deena</Text>
        <Text style={styles.brandTagline}>Buy & Sell • All Types of Vehicles A to Z • Krishnagiri</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.animatedContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          {/* Main Floating Dealer Card */}
          <View style={styles.loginCard}>
            {/* Card Header & Security Badge */}
            <View style={styles.cardHeaderRow}>
              <View>
                <Text style={styles.cardTitle}>Dealer Portal Sign In</Text>
                <Text style={styles.cardSubtitle}>
                  Manage your vehicle inventory, pricing and customer records.
                </Text>
              </View>
              <View style={styles.securityBadge}>
                <Text style={styles.securityText}>🔒 256-Bit SSL</Text>
              </View>
            </View>

            {/* Error Message Box */}
            {errorMessage ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            {/* Phone Input with +91 Prefix & AutoFocus */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>REGISTERED MOBILE NUMBER</Text>
              <View
                style={[
                  styles.inputWrapper,
                  phoneFocused && styles.inputWrapperFocused
                ]}
              >
                <View style={styles.prefixPill}>
                  <Text style={styles.prefixText}>+91</Text>
                </View>
                <TextInput
                  ref={phoneInputRef}
                  style={styles.textInput}
                  placeholder="Enter 10-digit mobile number"
                  placeholderTextColor="#94A3B8"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  maxLength={14}
                  autoFocus={true}
                  onFocus={() => setPhoneFocused(true)}
                  onBlur={() => setPhoneFocused(false)}
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>DEALER SECURITY PASSWORD</Text>
              <View
                style={[
                  styles.inputWrapper,
                  passwordFocused && styles.inputWrapperFocused
                ]}
              >
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter password"
                  placeholderTextColor="#94A3B8"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                />
                <TouchableOpacity
                  style={styles.toggleBtn}
                  onPress={() => setShowPassword(!showPassword)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Text style={styles.toggleBtnText}>
                    {showPassword ? 'HIDE' : 'SHOW'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Submit Sign In Button */}
            <Animated.View style={{ transform: [{ scale: btnScale }] }}>
              <TouchableOpacity
                style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                onPress={handleLogin}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={loading}
                activeOpacity={0.9}
              >
                {loading ? (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator color="#FFFFFF" size="small" />
                    <Text style={styles.loadingText}>Authenticating with Showroom Server...</Text>
                  </View>
                ) : (
                  <Text style={styles.submitButtonText}>Sign In to Showroom Portal →</Text>
                )}
              </TouchableOpacity>
            </Animated.View>

            {/* Auto-Fill Credentials Chip */}
            <TouchableOpacity
              style={styles.demoFillChip}
              onPress={fillDealerCredentials}
              activeOpacity={0.7}
            >
              <View style={styles.demoDot} />
              <Text style={styles.demoFillText}>
                Official Login:{' '}
                <Text style={styles.demoFillBold}>7868882003</Text> /{' '}
                <Text style={styles.demoFillBold}>MVDS@123</Text> (Tap to Fill)
              </Text>
            </TouchableOpacity>

            {/* Trust and Verification Ribbon */}
            <View style={styles.trustRibbon}>
              <View style={styles.trustItem}>
                <View style={styles.trustBullet} />
                <Text style={styles.trustText}>Tamil Nadu RTO Standards</Text>
              </View>
              <View style={styles.trustDivider} />
              <View style={styles.trustItem}>
                <View style={styles.trustBullet} />
                <Text style={styles.trustText}>Encrypted Deal Records</Text>
              </View>
            </View>
          </View>

          {/* Dealership Physical Address & Hotlines */}
          <View style={styles.footerWrap}>
            <Text style={styles.footerLocation}>
              📍 269 Nadu Paiyur, Krishnagiri Main Road • Pin 635112
            </Text>
            <Text style={styles.footerHotlines}>
              📞 Hotlines: 7868882003 • 6383784040 • 9486070567
            </Text>
            <Text style={styles.footerMotto}>
              Your Dream Vehicle, Our Priority • Safe & Transparent Dealings
            </Text>

            {/* A Product of LYTIC High-Tech Branding Badge */}
            <View style={styles.lyticBrandBadge}>
              <View style={styles.lyticPulseDot} />
              <Text style={styles.lyticBrandText}>A Product of <Text style={styles.lyticBrandHighlight}>LYTIC</Text></Text>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#071228'
  },
  topBackdrop: {
    backgroundColor: '#071228',
    paddingTop: 16,
    paddingBottom: 24,
    alignItems: 'center',
    paddingHorizontal: 20,
    position: 'relative'
  },
  ambientGlow: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 180,
    height: 140,
    backgroundColor: 'rgba(37, 99, 235, 0.12)',
    borderBottomLeftRadius: 100
  },
  logoCardWrapper: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
    marginBottom: 10
  },
  officialLogoImage: {
    width: 260,
    height: 64
  },
  proprietorText: {
    color: '#93C5FD',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginTop: 2
  },
  brandTagline: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center'
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: '#F1F5F9',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 24
  },
  animatedContainer: {
    width: '100%'
  },
  loginCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.2
  },
  cardSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 3,
    maxWidth: 220,
    lineHeight: 15
  },
  securityBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#A7F3D0'
  },
  securityText: {
    color: '#059669',
    fontSize: 9.5,
    fontWeight: '800'
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 14
  },
  errorText: {
    color: '#DC2626',
    fontSize: 11.5,
    fontWeight: '700',
    lineHeight: 16
  },
  inputGroup: {
    marginBottom: 14
  },
  inputLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 6
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 10,
    height: 48
  },
  inputWrapperFocused: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF'
  },
  prefixPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  prefixText: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '900'
  },
  textInput: {
    flex: 1,
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '700',
    paddingVertical: 0
  },
  toggleBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4
  },
  toggleBtnText: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5
  },
  submitButton: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3
  },
  submitButtonDisabled: {
    opacity: 0.6
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.3
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800'
  },
  demoFillChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6
  },
  demoDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2563EB'
  },
  demoFillText: {
    fontSize: 11,
    color: '#475569'
  },
  demoFillBold: {
    fontWeight: '800',
    color: '#2563EB'
  },
  trustRibbon: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  trustBullet: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#10B981'
  },
  trustText: {
    color: '#64748B',
    fontSize: 9.5,
    fontWeight: '700'
  },
  trustDivider: {
    width: 1,
    height: 12,
    backgroundColor: '#CBD5E1'
  },
  footerWrap: {
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 8,
    gap: 4
  },
  footerLocation: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    textAlign: 'center'
  },
  footerHotlines: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2563EB',
    marginTop: 1
  },
  footerMotto: {
    fontSize: 10,
    fontStyle: 'italic',
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center'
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
    marginTop: 12,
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
  }
});
