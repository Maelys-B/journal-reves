import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { StyleSheet, Text, View } from 'react-native';

import DreamForm from '@/components/DreamForm';
import { Screen } from '@/components/Screen';
import { createDream } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';

export default function NewDreamScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();

  return (
    <Screen>
      <DreamForm
        header={
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
              Nouveau rêve
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Note-le vite, avant qu’il ne s’efface.
            </Text>
          </View>
        }
        onSubmit={async (input) => {
          await createDream(db, input);
          router.navigate('/journal');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 4 },
  title: { fontSize: 28, fontWeight: '700' },
  subtitle: { fontSize: 15 },
});
