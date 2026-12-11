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
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [phoneFocused, setPhoneFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const phoneInputRef = useRef<any>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      })
    ]).start();

    const timer = setTimeout(() => {
      phoneInputRef.current?.focus();
    }, 250);
    return () => clearTimeout(timer);
  }, [fadeAnim, slideAnim]);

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
      setErrorMessage(err.message || 'Unable to connect to backend server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          {/* Minimal Top Brand Header */}
          <View style={styles.brandHeader}>
            <View style={styles.logoBadge}>
              <Image
                source={require('../../assets/applogo.png')}
                style={styles.logoImg}
                resizeMode="contain"
              />
            </View>
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>DEALERSHIP OS</Text>
            </View>
          </View>

          <Text style={styles.heading}>Sign in to MVDS</Text>
          <Text style={styles.subheading}>
            Mani Auto Consulting • Prop. M.V. Deena
          </Text>

          {errorMessage && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          )}

          {/* Mobile Number Field */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Mobile number</Text>
            <View style={[styles.inputBox, phoneFocused && styles.inputBoxFocused]}>
              <Text style={styles.prefix}>+91</Text>
              <View style={styles.divider} />
              <TextInput
                ref={phoneInputRef}
                style={styles.input}
                placeholder="Enter 10-digit number"
                placeholderTextColor={colors.textSubtle}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                onFocus={() => setPhoneFocused(true)}
                onBlur={() => setPhoneFocused(false)}
                autoCapitalize="none"
                returnKeyType="next"
              />
            </View>
          </View>

          {/* Password Field */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={[styles.inputBox, passwordFocused && styles.inputBoxFocused]}>
              <TextInput
                style={styles.input}
                placeholder="Enter dealer password"
                placeholderTextColor={colors.textSubtle}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.toggleBtn}
                activeOpacity={0.7}
              >
                <Text style={styles.toggleText}>{showPassword ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Full-Width Uber Black Continue CTA */}
          <TouchableOpacity
            style={[styles.primaryBtn, loading && styles.primaryBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.primaryBtnText}>Continue</Text>
            )}
          </TouchableOpacity>

          <View style={styles.orDivider}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>SHOWROOM SUPPORT</Text>
            <View style={styles.orLine} />
          </View>

          <View style={styles.infoTile}>
            <Text style={styles.infoTitle}>269 Nadu Paiyur, Krishnagiri Main Rd</Text>
            <Text style={styles.infoSub}>Hotlines: 7868882003 • 6383784040 • 9486070567</Text>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF'
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 32
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28
  },
  logoBadge: {
    width: 60,
    height: 44,
    backgroundColor: '#F3F3F3',
    borderRadius: 10,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center'
  },
  logoImg: {
    width: '100%',
    height: '100%'
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF7F0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#05944F',
    marginRight: 6
  },
  liveText: {
    color: '#05944F',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5
  },
  heading: {
    color: '#000000',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginBottom: 6
  },
  subheading: {
    color: '#545454',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 28
  },
  errorBox: {
    backgroundColor: '#FFF0EE',
    borderRadius: 10,
    padding: 12,
    marginBottom: 18
  },
  errorText: {
    color: '#E11900',
    fontSize: 13,
    fontWeight: '600'
  },
  fieldGroup: {
    marginBottom: 18
  },
  label: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F3F3',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 52,
    borderWidth: 2,
    borderColor: 'transparent'
  },
  inputBoxFocused: {
    backgroundColor: '#FFFFFF',
    borderColor: '#000000'
  },
  prefix: {
    color: '#000000',
    fontSize: 15,
    fontWeight: '700',
    marginRight: 10
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: '#D4D4D4',
    marginRight: 10
  },
  input: {
    flex: 1,
    color: '#000000',
    fontSize: 15,
    fontWeight: '600'
  },
  toggleBtn: {
    paddingLeft: 12,
    paddingVertical: 6
  },
  toggleText: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '700'
  },
  primaryBtn: {
    backgroundColor: '#000000',
    height: 54,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8
  },
  primaryBtnDisabled: {
    opacity: 0.7
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700'
  },
  orDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 28
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#EEEEEE'
  },
  orText: {
    color: '#757575',
    fontSize: 11,
    fontWeight: '700',
    marginHorizontal: 12,
    letterSpacing: 0.5
  },
  infoTile: {
    backgroundColor: '#F3F3F3',
    borderRadius: 12,
    padding: 16
  },
  infoTitle: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4
  },
  infoSub: {
    color: '#545454',
    fontSize: 12,
    fontWeight: '500'
  }
});
