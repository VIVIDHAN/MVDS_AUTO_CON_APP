import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export type NavTabType = 'dashboard' | 'vehicles' | 'reports' | 'customers' | 'profile';

interface TeamsNavBarProps {
  activeTab: NavTabType;
  onTabChange: (tab: NavTabType) => void;
  bottomInset: number;
  inStockVehicleCount?: number;
}

// 1. Uber Home Icon
const HomeNavIcon = ({ active }: { active: boolean }) => {
  const c = active ? '#000000' : '#757575';
  return (
    <View style={iconStyles.box}>
      {/* Roof triangle simulated with rotated square + clip, or crisp house silhouette */}
      <View
        style={{
          width: 14,
          height: 14,
          borderTopWidth: 2,
          borderLeftWidth: 2,
          borderColor: c,
          transform: [{ rotate: '45deg' }],
          position: 'absolute',
          top: 4
        }}
      />
      <View
        style={{
          width: 16,
          height: 11,
          backgroundColor: active ? c : 'transparent',
          borderWidth: active ? 0 : 1.8,
          borderTopWidth: 0,
          borderColor: c,
          position: 'absolute',
          bottom: 2,
          borderBottomLeftRadius: 2,
          borderBottomRightRadius: 2,
          alignItems: 'center',
          justifyContent: 'flex-end'
        }}
      >
        <View
          style={{
            width: 5,
            height: 6,
            backgroundColor: active ? '#FFFFFF' : 'transparent',
            borderTopLeftRadius: 1,
            borderTopRightRadius: 1
          }}
        />
      </View>
    </View>
  );
};

// 2. Uber Services / Vehicles 3x3 or 2x2 Grid Icon
const VehiclesGridNavIcon = ({ active }: { active: boolean }) => {
  const c = active ? '#000000' : '#757575';
  const dot = { width: 4, height: 4, borderRadius: 1, backgroundColor: c };
  return (
    <View style={[iconStyles.box, { padding: 3, justifyContent: 'space-between' }]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: 16 }}>
        <View style={dot} />
        <View style={dot} />
        <View style={dot} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: 16 }}>
        <View style={dot} />
        <View style={dot} />
        <View style={dot} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: 16 }}>
        <View style={dot} />
        <View style={dot} />
        <View style={dot} />
      </View>
    </View>
  );
};

// 3. Uber Activity / Receipt Ledger Icon
const ActivityNavIcon = ({ active }: { active: boolean }) => {
  const c = active ? '#000000' : '#757575';
  return (
    <View style={iconStyles.box}>
      <View
        style={{
          width: 15,
          height: 18,
          borderRadius: 2.5,
          backgroundColor: active ? c : 'transparent',
          borderWidth: active ? 0 : 1.8,
          borderColor: c,
          paddingHorizontal: 3,
          justifyContent: 'space-evenly',
          paddingVertical: 4
        }}
      >
        <View style={{ height: 1.8, borderRadius: 1, backgroundColor: active ? '#FFFFFF' : c }} />
        <View style={{ height: 1.8, borderRadius: 1, width: '75%', backgroundColor: active ? '#FFFFFF' : c }} />
        <View style={{ height: 1.8, borderRadius: 1, width: '55%', backgroundColor: active ? '#FFFFFF' : c }} />
      </View>
    </View>
  );
};

// 4. Uber Account / Person Icon
const AccountNavIcon = ({ active }: { active: boolean }) => {
  const c = active ? '#000000' : '#757575';
  return (
    <View style={iconStyles.box}>
      <View
        style={{
          width: 7,
          height: 7,
          borderRadius: 3.5,
          backgroundColor: c,
          marginBottom: 2
        }}
      />
      <View
        style={{
          width: 14,
          height: 7,
          borderTopLeftRadius: 7,
          borderTopRightRadius: 7,
          backgroundColor: c
        }}
      />
    </View>
  );
};

export const TeamsNavBar: React.FC<TeamsNavBarProps> = ({
  activeTab,
  onTabChange,
  bottomInset,
  inStockVehicleCount = 0
}) => {
  const tabs = [
    {
      id: 'dashboard' as NavTabType,
      label: 'Home',
      icon: <HomeNavIcon active={activeTab === 'dashboard'} />
    },
    {
      id: 'vehicles' as NavTabType,
      label: 'Vehicles',
      icon: <VehiclesGridNavIcon active={activeTab === 'vehicles'} />,
      badge: inStockVehicleCount > 0 ? `${inStockVehicleCount}` : undefined
    },
    {
      id: 'reports' as NavTabType,
      label: 'Activity',
      icon: <ActivityNavIcon active={activeTab === 'reports' || activeTab === 'customers'} />
    },
    {
      id: 'profile' as NavTabType,
      label: 'Account',
      icon: <AccountNavIcon active={activeTab === 'profile'} />,
      showDot: true
    }
  ];

  return (
    <View style={[styles.container, { paddingBottom: Math.max(bottomInset, 10) }]}>
      {tabs.map((tab) => {
        const isActive =
          activeTab === tab.id ||
          (tab.id === 'reports' && activeTab === 'customers');
        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.tabButton}
            onPress={() => onTabChange(tab.id)}
            activeOpacity={0.7}
          >
            <View style={styles.iconContainer}>
              {tab.icon}
              {tab.badge && (
                <View style={styles.badgePill}>
                  <Text style={styles.badgeText}>{tab.badge}</Text>
                </View>
              )}
              {tab.showDot && !isActive && <View style={styles.accountDot} />}
            </View>
            <Text
              style={[
                styles.tabLabel,
                isActive ? styles.tabLabelActive : styles.tabLabelInactive
              ]}
              numberOfLines={1}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
    paddingHorizontal: 8,
    justifyContent: 'space-around',
    alignItems: 'center'
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    minHeight: 48
  },
  iconContainer: {
    width: 28,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative'
  },
  badgePill: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 15,
    height: 15,
    borderRadius: 7.5,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentGreen,
    borderWidth: 1.5,
    borderColor: '#FFFFFF'
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 8.5,
    fontWeight: '800',
    lineHeight: 10
  },
  accountDot: {
    position: 'absolute',
    top: 0,
    right: -1,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#276EF1',
    borderWidth: 1.5,
    borderColor: '#FFFFFF'
  },
  tabLabel: {
    fontSize: 11,
    marginTop: 4,
    letterSpacing: 0
  },
  tabLabelActive: {
    color: '#000000',
    fontWeight: '700'
  },
  tabLabelInactive: {
    color: '#757575',
    fontWeight: '500'
  }
});

const iconStyles = StyleSheet.create({
  box: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative'
  }
});
