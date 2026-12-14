import { router, useFocusEffect } from 'expo-router';
import { type SQLiteDatabase, useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import DreamFilters from '@/components/DreamFilters';
import DreamList from '@/components/DreamList';
import { Screen } from '@/components/Screen';
import {
  type DreamFilters as Filters,
  listTags,
  searchDreams,
} from '@/data/dream-repository';
import type { Dream, Tag } from '@/types/dream';

function fetchJournal(db: SQLiteDatabase, filters: Filters): Promise<[Dream[], Tag[]]> {
  return Promise.all([searchDreams(db, filters), listTags(db)]);
}

function hasActiveFilters(filters: Filters): boolean {
  return Boolean(filters.query?.trim() || filters.type || filters.tone || filters.tagId);
}

export default function JournalScreen() {
  const db = useSQLiteContext();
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
      if (filters.tagId && !used.some((tag) => tag.id === filters.tagId)) {
        setFilters({ ...filters, tagId: undefined });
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
      : 'Aucun rêve pour le moment.';

  return (
    <Screen>
      <DreamFilters value={filters} tags={tags} onChange={setFilters} />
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
