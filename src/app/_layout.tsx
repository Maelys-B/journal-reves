import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { useColorScheme } from 'react-native';

import { DATABASE_NAME, migrateDatabase } from '@/data/database';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDatabase}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="dream/[id]/index" options={{ title: 'Rêve' }} />
          <Stack.Screen name="dream/[id]/edit" options={{ title: 'Modifier le rêve' }} />
        </Stack>
      </ThemeProvider>
    </SQLiteProvider>
  );
}
