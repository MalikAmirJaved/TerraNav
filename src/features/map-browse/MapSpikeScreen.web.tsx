import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';

export function MapSpikeScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Text className="text-center text-2xl font-bold text-slate-900">
        TerraNav map spike
      </Text>
      <Text className="mt-3 text-center text-base text-slate-600">
        MapLibre requires an Android or iOS development build. Expo web cannot
        load the native map or the local MBTiles package.
      </Text>
      <StatusBar style="auto" />
    </View>
  );
}
