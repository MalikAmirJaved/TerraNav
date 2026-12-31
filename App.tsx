import './global.css';

import { useState } from 'react';

import { MapSpikeScreen } from './src/features/map-browse/MapSpikeScreen';
import { SettingsScreen } from './src/features/settings/SettingsScreen';

export default function App() {
  const [screen, setScreen] = useState<'map' | 'settings'>('map');

  if (screen === 'settings') {
    return <SettingsScreen onBack={() => setScreen('map')} />;
  }

  return <MapSpikeScreen onOpenSettings={() => setScreen('settings')} />;
}
