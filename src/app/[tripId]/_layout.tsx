import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, Redirect, useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';
import { Tabs } from 'expo-router/js-tabs';
import { type ComponentProps } from 'react';

import { AppText } from '@/components/ui/AppText';
import { getTrip, trips } from '@/data/trips';
import { TripProvider } from '@/features/trip/TripContext';
import { colors, spacing } from '@/theme/tokens';

type IconName = ComponentProps<typeof Ionicons>['name'];

const tabs: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: '總覽', icon: 'home-outline' },
  { name: 'itinerary', title: '每日行程', icon: 'calendar-outline' },
  { name: 'map', title: '地圖', icon: 'map-outline' },
  { name: 'budget', title: '費用', icon: 'wallet-outline' },
  { name: 'prepare', title: '準備', icon: 'checkbox-outline' },
];

/** Tells the static web export which trip pages to pre-render. */
export function generateStaticParams(): { tripId: string }[] {
  return trips.map(({ trip }) => ({ tripId: trip.id }));
}

export default function TripLayout() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const bundle = getTrip(tripId);
  // Unknown trip ids (stale links, typos) fall back to the trip list.
  if (!bundle) return <Redirect href="/" />;

  return (
    <TripProvider bundle={bundle}>
      <Head>
        <title>{bundle.trip.title}｜旅遊手冊</title>
      </Head>
      <Tabs
        screenOptions={{
          headerTitle: `${bundle.trip.title} · ${bundle.trip.subtitle}`,
          headerTitleStyle: { fontSize: 15 },
          headerStyle: { backgroundColor: colors.panel },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          headerLeft: () => (
            <Link href="/" accessibilityLabel="回到旅行列表" style={{ paddingHorizontal: spacing.lg }}>
              <AppText tone="accent">‹ 旅行</AppText>
            </Link>
          ),
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.faint,
          tabBarStyle: { backgroundColor: colors.panel, borderTopColor: colors.line },
          sceneStyle: { backgroundColor: colors.bg },
        }}>
        {tabs.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              tabBarIcon: ({ color, size }) => <Ionicons name={tab.icon} color={color as string} size={size} />,
            }}
          />
        ))}
      </Tabs>
    </TripProvider>
  );
}
