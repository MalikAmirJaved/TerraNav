import './global.css';

import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';

export default function App() {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Text className="text-3xl font-bold text-slate-900">Hello World</Text>
      <Text className="mt-3 text-center text-base text-slate-600">
        TerraNav is ready for the next build step.
      </Text>
      <StatusBar style="auto" />
    </View>
  );
}
