import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from './src/theme/colors';
import { User, Vehicle } from './src/types';
import { setAuthToken, loadStoredSession, api, setSubscriptionLockListener } from './src/api/client';
import { SplashScreen } from './src/screens/SplashScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { SubscriptionLockScreen } from './src/screens/SubscriptionLockScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { VehiclesScreen } from './src/screens/VehiclesScreen';
import { VehicleDetailScreen } from './src/screens/VehicleDetailScreen';
import { AddVehicleScreen } from './src/screens/AddVehicleScreen';
import { CustomersScreen } from './src/screens/CustomersScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { ReportsScreen } from './src/screens/ReportsScreen';
import { TeamsNavBar, NavTabType } from './src/components/TeamsNavBar';

type TabKey = NavTabType;

function MainApp(): React.JSX.Element {
  const insets = useSafeAreaInsets();

  // Splash & Auth states
  const [showSplash, setShowSplash] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [subscriptionLocked, setSubscriptionLocked] = useState(false);
  const [lockedSubInfo, setLockedSubInfo] = useState<any>(null);

  // Tab & Sub-screen navigation states
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [vehicleToEdit, setVehicleToEdit] = useState<Vehicle | null>(null);
  const [inventoryRefreshKey, setInventoryRefreshKey] = useState(0);

  // Check persistent session from AsyncStorage on startup
  useEffect(() => {
    setSubscriptionLockListener((sub) => {
      setLockedSubInfo(sub);
      setSubscriptionLocked(true);
    });
    async function restoreAuth() {
      try {
        const stored = await loadStoredSession();
        if (stored.token && stored.user) {
          setCurrentUser(stored.user);
          try {
            const b = await api.getBillingStatus();
            if (b.locked) {
              setLockedSubInfo(b.subscription);
              setSubscriptionLocked(true);
            }
          } catch {}
        }
      } catch (err) {
        console.warn('Session check failed:', err);
      } finally {
        setCheckingSession(false);
      }
    }
    restoreAuth();
    return () => setSubscriptionLockListener(null);
  }, []);

  // 1. Splash Screen
  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  // Session restoring indicator
  if (checkingSession) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  // 2. Login Screen (if user not authenticated)
  if (!currentUser) {
    return (
      <LoginScreen
        onLoginSuccess={async (user) => {
          setCurrentUser(user);
          setActiveTab('dashboard');
          try {
            const b = await api.getBillingStatus();
            if (b.locked) {
              setLockedSubInfo(b.subscription);
              setSubscriptionLocked(true);
            } else {
              setSubscriptionLocked(false);
            }
          } catch {}
        }}
      />
    );
  }

  // 2b. Subscription Paywall Gate (Only for Play Store v2+ build)
  if (subscriptionLocked) {
    return (
      <SubscriptionLockScreen
        initialSubscription={lockedSubInfo}
        onUnlocked={() => setSubscriptionLocked(false)}
        onLogout={async () => {
          await setAuthToken(null, null);
          setCurrentUser(null);
          setSubscriptionLocked(false);
        }}
      />
    );
  }

  const handleLogout = async () => {
    await setAuthToken(null, null);
    setCurrentUser(null);
    setSelectedVehicleId(null);
    setShowAddVehicle(false);
  };

  const handleOpenVehicleDetail = (vehicle: Vehicle) => {
    setSelectedVehicleId(vehicle.id);
  };

  const handleOpenAddVehicle = () => {
    setVehicleToEdit(null);
    setShowAddVehicle(true);
  };

  const handleOpenEditVehicle = (vehicle: Vehicle) => {
    setVehicleToEdit(vehicle);
    setShowAddVehicle(true);
  };

  const handleVehicleSaved = () => {
    setShowAddVehicle(false);
    setVehicleToEdit(null);
    setInventoryRefreshKey((prev) => prev + 1);
  };

  // Sub-screens
  let currentContent: React.ReactNode = null;

  if (showAddVehicle) {
    currentContent = (
      <AddVehicleScreen
        vehicleToEdit={vehicleToEdit}
        onBack={() => setShowAddVehicle(false)}
        onSuccess={handleVehicleSaved}
      />
    );
  } else if (selectedVehicleId) {
    currentContent = (
      <VehicleDetailScreen
        vehicleId={selectedVehicleId}
        onBack={() => setSelectedVehicleId(null)}
        onEdit={(v) => {
          setSelectedVehicleId(null);
          handleOpenEditVehicle(v);
        }}
        onVehicleUpdated={() => {
          setInventoryRefreshKey((prev) => prev + 1);
        }}
      />
    );
  } else {
    // Main Tab Screens
    switch (activeTab) {
      case 'dashboard':
        currentContent = (
          <DashboardScreen
            user={currentUser}
            onNavigateToVehicles={() => setActiveTab('vehicles')}
            onNavigateToAddVehicle={handleOpenAddVehicle}
            onNavigateToCustomers={() => setActiveTab('customers')}
            onNavigateToReports={() => setActiveTab('reports')}
            onNavigateToProfile={() => setActiveTab('profile')}
            onSelectVehicle={handleOpenVehicleDetail}
          />
        );
        break;
      case 'vehicles':
        currentContent = (
          <VehiclesScreen
            key={`vehicles-${inventoryRefreshKey}`}
            onSelectVehicle={handleOpenVehicleDetail}
            onNavigateToAddVehicle={handleOpenAddVehicle}
            onMarkSold={handleOpenVehicleDetail}
          />
        );
        break;
      case 'reports':
        currentContent = (
          <ReportsScreen
            onNavigateToVehicles={() => setActiveTab('vehicles')}
            onSelectVehicle={handleOpenVehicleDetail}
          />
        );
        break;
      case 'customers':
        currentContent = (
          <CustomersScreen
            onNavigateToProfile={() => setActiveTab('profile')}
          />
        );
        break;
      case 'profile':
        currentContent = (
          <ProfileScreen
            user={currentUser}
            onLogout={handleLogout}
            onNavigateToCustomers={() => setActiveTab('customers')}
          />
        );
        break;
    }
  }

  const isSubScreenOpen = showAddVehicle || Boolean(selectedVehicleId);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />

      {/* Main Screen Content Body */}
      <View style={styles.body}>{currentContent}</View>

      {/* Microsoft Teams Style Bottom Navigation Bar */}
      {!isSubScreenOpen && (
        <TeamsNavBar
          activeTab={activeTab}
          onTabChange={(tab) => {
            setSelectedVehicleId(null);
            setShowAddVehicle(false);
            setActiveTab(tab);
          }}
          bottomInset={insets.bottom}
          inStockVehicleCount={3}
        />
      )}
    </View>
  );
}

export default function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background
  },
  body: {
    flex: 1
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center'
  }
});
