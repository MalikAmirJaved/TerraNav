import { StatusBar } from 'expo-status-bar';
import { Pressable, Text, View } from 'react-native';

type MapSpikeScreenProps = {
  onOpenSettings: () => void;
};

export function MapSpikeScreen({ onOpenSettings }: MapSpikeScreenProps) {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Text className="text-center text-2xl font-bold text-slate-900">
        TerraNav map spike
      </Text>
      <Text className="mt-3 text-center text-base text-slate-600">
        MapLibre requires an Android or iOS development build. Expo web cannot
        load the native map or the local MBTiles package.
      </Text>
      <Pressable
        className="mt-6 rounded-full bg-slate-900 px-4 py-3"
        onPress={onOpenSettings}
      >
        <Text className="text-sm font-semibold text-white">Open settings</Text>
      </Pressable>
      <StatusBar style="auto" />
    </View>
  );
}
