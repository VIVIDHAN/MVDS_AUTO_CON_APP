/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { colors } from '../src/theme/colors';
import { SplashScreen } from '../src/screens/SplashScreen';
import { LoginScreen } from '../src/screens/LoginScreen';
import { TeamsNavBar } from '../src/components/TeamsNavBar';
import { StatusBadge } from '../src/components/StatusBadge';
import { StatCard } from '../src/components/StatCard';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.runOnlyPendingTimers();
  jest.useRealTimers();
});

test('App renders root without crashing', async () => {
  let tree: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(<App />);
  });
  expect(tree!.toJSON()).toBeTruthy();
});

test('Uber Base theme tokens are configured', () => {
  expect(colors.background).toBe('#FFFFFF');
  expect(colors.surfaceSubtle).toBe('#F3F3F3');
  expect(colors.primary).toBe('#000000');
  expect(colors.accentGreen).toBe('#05944F');
});

test('SplashScreen renders MVDS wordmark and fires onFinish', async () => {
  const onFinish = jest.fn();
  let tree: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(<SplashScreen onFinish={onFinish} />);
  });
  expect(JSON.stringify(tree!.toJSON())).toContain('MVDS');
  jest.advanceTimersByTime(1700);
  expect(onFinish).toHaveBeenCalledTimes(1);
});

test('LoginScreen renders sign-in form', async () => {
  const onLoginSuccess = jest.fn();
  let tree: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(<LoginScreen onLoginSuccess={onLoginSuccess} />);
  });
  const text = JSON.stringify(tree!.toJSON());
  expect(text).toContain('Sign in to MVDS');
  expect(text).toContain('Continue');
});

test('TeamsNavBar renders 4 Uber-style tabs (Home, Vehicles, Activity, Account)', async () => {
  const onTabChange = jest.fn();
  let tree: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(
      <TeamsNavBar activeTab="dashboard" onTabChange={onTabChange} bottomInset={0} inStockVehicleCount={4} />
    );
  });
  const text = JSON.stringify(tree!.toJSON());
  expect(text).toContain('Home');
  expect(text).toContain('Vehicles');
  expect(text).toContain('Activity');
  expect(text).toContain('Account');
});

test('StatusBadge and StatCard render cleanly', async () => {
  let badgeTree: ReactTestRenderer.ReactTestRenderer;
  let statTree: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    badgeTree = ReactTestRenderer.create(<StatusBadge status="AVAILABLE" />);
    statTree = ReactTestRenderer.create(<StatCard title="In Stock" value={12} />);
  });
  expect(JSON.stringify(badgeTree!.toJSON())).toContain('IN STOCK');
  expect(JSON.stringify(statTree!.toJSON())).toContain('12');
});
