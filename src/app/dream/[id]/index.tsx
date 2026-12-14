import { Button, Host } from '@expo/ui';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Card } from '@/components/Card';
import { EDIT_ICON, TONE_ICONS, TYPE_ICONS } from '@/constants/icons';
import { getDream } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import { tapFeedback } from '@/lib/haptics';
import { formatDate, formatLongDate } from '@/lib/text';
import { type Dream, DREAM_TYPE_LABELS, TONE_LABELS } from '@/types/dream';

const CLARITY_LEVELS = [1, 2, 3, 4, 5];

function Chips({ items, emptyMessage }: { items: string[]; emptyMessage: string }) {
  const theme = useTheme();

  if (items.length === 0) {
    return <Text style={[styles.muted, { color: theme.textSecondary }]}>{emptyMessage}</Text>;
  }

  return (
    <View style={styles.chips}>
      {items.map((item) => (
        <View key={item} style={[styles.chip, { backgroundColor: theme.backgroundSelected }]}>
          <Text style={[styles.chipText, { color: theme.text }]}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

export default function DreamDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const theme = useTheme();

  const [dream, setDream] = useState<Dream | null | undefined>(undefined);
  const [loadError, setLoadError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDream(db, id)
        .then((found) => {
          if (!active) return;
          setDream(found);
          setLoadError(false);
        })
        .catch((error: unknown) => {
          console.error(error);
          if (active) setLoadError(true);
        });
      return () => {
        active = false;
      };
    }, [db, id]),
  );

  const openEditor = () => {
    tapFeedback();
    router.push({ pathname: '/dream/[id]/edit', params: { id } });
  };

  const header = (
    <Stack.Screen
      options={{
        headerRight: dream
          ? () => (
              <Pressable
                onPress={openEditor}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel="Modifier le rêve">
                <Icon name={EDIT_ICON} size={22} color={theme.tint} />
              </Pressable>
            )
          : undefined,
      }}
    />
  );

  if (loadError || dream === null) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        {header}
        <Text style={[styles.message, { color: loadError ? theme.error : theme.textSecondary }]}>
          {loadError
            ? 'Impossible de charger ce rêve. Réessaie plus tard.'
            : 'Ce rêve est introuvable. Il a peut-être été supprimé.'}
        </Text>
      </View>
    );
  }

  if (dream === undefined) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        {header}
        <ActivityIndicator />
      </View>
    );
  }

  const edited = dream.updatedAt !== dream.createdAt;

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}>
      {header}

      <View style={styles.hero}>
        <View style={[styles.badge, { backgroundColor: theme.backgroundElement }]}>
          <Icon name={TYPE_ICONS[dream.type]} size={30} color={theme.tint} />
        </View>
        <View style={styles.heroText}>
          <Text style={[styles.type, { color: theme.text }]}>{DREAM_TYPE_LABELS[dream.type]}</Text>
          <Text style={[styles.date, { color: theme.textSecondary }]}>
            {formatLongDate(dream.dreamDate)}
          </Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <View
          style={[styles.info, { backgroundColor: theme.backgroundElement }]}
          accessible
          accessibilityLabel={`Tonalité ${TONE_LABELS[dream.tone]}`}>
          <Icon name={TONE_ICONS[dream.tone]} size={18} color={theme.tint} />
          <Text style={[styles.infoText, { color: theme.text }]}>{TONE_LABELS[dream.tone]}</Text>
        </View>
        <View
          style={[styles.info, { backgroundColor: theme.backgroundElement }]}
          accessible
          accessibilityLabel={`Clarté ${dream.clarity} sur 5`}>
          <Text style={[styles.infoText, { color: theme.text }]}>Clarté</Text>
          <View style={styles.dots}>
            {CLARITY_LEVELS.map((level) => (
              <View
                key={level}
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      level <= dream.clarity ? theme.tint : theme.backgroundSelected,
                  },
                ]}
              />
            ))}
          </View>
        </View>
      </View>

      <Card title="Récit">
        <Text selectable style={[styles.story, { color: theme.text }]}>
          {dream.text}
        </Text>
      </Card>

      <Card title="Personnages">
        <Chips items={dream.characters} emptyMessage="Aucun personnage." />
      </Card>

      <Card title="Tags">
        <Chips items={dream.tags.map((tag) => `#${tag.label}`)} emptyMessage="Aucun tag." />
      </Card>

      <Text style={[styles.meta, { color: theme.textSecondary }]}>
        {edited
          ? `Modifié le ${formatDate(dream.updatedAt)}`
          : `Ajouté le ${formatDate(dream.createdAt)}`}
      </Text>

      <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} style={{ width: '100%' }}>
        <Button label="Modifier" onPress={openEditor} />
      </Host>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  message: { fontSize: 16, textAlign: 'center' },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  badge: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  heroText: { flex: 1, gap: 2 },
  type: { fontSize: 24, fontWeight: '700' },
  date: { fontSize: 15 },
  infoRow: { flexDirection: 'row', gap: 12 },
  info: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
  },
  infoText: { fontSize: 15 },
  dots: { flexDirection: 'row', gap: 4 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  story: { fontSize: 17, lineHeight: 26 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  chipText: { fontSize: 14 },
  muted: { fontSize: 14 },
  meta: { fontSize: 13, textAlign: 'center' },
});
