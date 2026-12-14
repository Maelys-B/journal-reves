import { router, useFocusEffect } from 'expo-router';
import { type SQLiteDatabase, useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import DreamFilters from '@/components/DreamFilters';
import DreamList from '@/components/DreamList';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { CLEAR_ICON } from '@/constants/icons';
import {
  type DreamFilters as Filters,
  listTags,
  searchDreams,
} from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import { tapFeedback } from '@/lib/haptics';
import type { Dream, Tag } from '@/types/dream';

function fetchJournal(db: SQLiteDatabase, filters: Filters): Promise<[Dream[], Tag[]]> {
  return Promise.all([searchDreams(db, filters), listTags(db)]);
}

function hasActiveFilters(filters: Filters): boolean {
  return Boolean(filters.query?.trim() || filters.type || filters.tone || filters.tagIds?.length);
}

export default function JournalScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [filtersKey, setFiltersKey] = useState(0);
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [filters, setFilters] = useState<Filters>({});
  const [loadError, setLoadError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const apply = useCallback(
    ([found, used]: [Dream[], Tag[]]) => {
      setDreams(found);
      setTags(used);
      setLoadError(false);
      const selected = filters.tagIds ?? [];
      const kept = selected.filter((tagId) => used.some((tag) => tag.id === tagId));
      if (kept.length !== selected.length) {
        setFilters({ ...filters, tagIds: kept.length ? kept : undefined });
      }
    },
    [filters],
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;
      fetchJournal(db, filters)
        .then((result) => {
          if (active) apply(result);
        })
        .catch((error: unknown) => {
          console.error(error);
          if (active) setLoadError(true);
        });
      return () => {
        active = false;
      };
    }, [db, filters, apply]),
  );

  const emptyMessage = loadError
    ? 'Impossible de charger le journal. Tire vers le bas pour réessayer.'
    : hasActiveFilters(filters)
      ? 'Aucun rêve ne correspond à ta recherche.'
      : 'Aucun rêve pour le moment. Note ton premier rêve dans l’onglet « Nouveau rêve ».';

  const filtering = hasActiveFilters(filters);
  const count = `${dreams.length} rêve${dreams.length > 1 ? 's' : ''}${filtering ? ` trouvé${dreams.length > 1 ? 's' : ''}` : ''}`;

  const clearFilters = () => {
    tapFeedback();
    setFilters({});
    setFiltersKey((key) => key + 1);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.heading}>
          <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
            Journal
          </Text>
          <Text style={[styles.count, { color: theme.textSecondary }]}>{count}</Text>
        </View>
        {filtering ? (
          <Pressable
            onPress={clearFilters}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Effacer les filtres"
            style={({ pressed }) => [
              styles.clear,
              { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.7 : 1 },
            ]}>
            <Icon name={CLEAR_ICON} size={14} color={theme.tint} />
            <Text style={[styles.clearText, { color: theme.tint }]}>Effacer</Text>
          </Pressable>
        ) : null}
      </View>
      <DreamFilters key={filtersKey} value={filters} tags={tags} onChange={setFilters} />
      <DreamList
        dreams={dreams}
        emptyMessage={emptyMessage}
        onPressDream={(dream) =>
          router.push({ pathname: '/dream/[id]', params: { id: dream.id } })
        }
        refreshing={refreshing}
        onRefresh={async () => {
          setRefreshing(true);
          try {
            apply(await fetchJournal(db, filters));
          } catch (error) {
            console.error(error);
            setLoadError(true);
          } finally {
            setRefreshing(false);
          }
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  heading: { gap: 2 },
  title: { fontSize: 28, fontWeight: '700' },
  count: { fontSize: 15 },
  clear: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  clearText: { fontSize: 14, fontWeight: '500' },
});
