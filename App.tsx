import './global.css';

import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { MapSpikeScreen } from './src/features/map-browse/MapSpikeScreen';
import { SettingsScreen } from './src/features/settings/SettingsScreen';
import {
  hasInstalledStreetMap,
  readRegistry,
} from './src/services/packages/packageRegistry';

export default function App() {
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState<'map' | 'settings'>('settings');

  useEffect(() => {
    let cancelled = false;

    readRegistry()
      .then((registry) => {
        if (cancelled) {
          return;
        }
        setScreen(hasInstalledStreetMap(registry) ? 'map' : 'settings');
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) {
          setScreen('settings');
          setReady(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-900">
        <Text className="text-base text-white">Loading TerraNav…</Text>
      </View>
    );
  }

  if (screen === 'settings') {
    return <SettingsScreen onBack={() => setScreen('map')} />;
  }

  return <MapSpikeScreen onOpenSettings={() => setScreen('settings')} />;
}
