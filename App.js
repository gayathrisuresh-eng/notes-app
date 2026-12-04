import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NotesProvider } from './context/NotesContext';
import HomeScreen from './screens/HomeScreen';
import EditorScreen from './screens/EditorScreen';
import { useTheme } from './theme';

const Stack = createNativeStackNavigator();

export default function App() {
  const colors = useTheme();

  return (
    <SafeAreaProvider>
      <NotesProvider>
        <NavigationContainer>
          <StatusBar style="auto" />
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Editor" component={EditorScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </NotesProvider>
    </SafeAreaProvider>
  );
}