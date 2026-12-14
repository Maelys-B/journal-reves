import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { type StatBar, StatBars } from '@/components/StatBars';
import { TONE_ICONS, TYPE_ICONS } from '@/constants/icons';
import { type DreamStats, getDreamStats } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import { DREAM_TYPE_LABELS, TONE_LABELS } from '@/types/dream';

function formatMonth(month: string): string {
  const [year, monthIndex] = month.split('-').map(Number);
  return new Date(year, monthIndex - 1, 1).toLocaleDateString('fr-FR', {
    month: 'short',
    year: 'numeric',
  });
}

function toBars(stats: DreamStats) {
  return {
    byType: stats.byType.map<StatBar>((item) => ({
      key: item.key,
      label: DREAM_TYPE_LABELS[item.key],
      count: item.count,
      icon: TYPE_ICONS[item.key],
    })),
    byTone: stats.byTone.map<StatBar>((item) => ({
      key: item.key,
      label: TONE_LABELS[item.key],
      count: item.count,
      icon: TONE_ICONS[item.key],
    })),
    topTags: stats.topTags.map<StatBar>((tag) => ({
      key: tag.id,
      label: `#${tag.label}`,
      count: tag.count,
    })),
    topCharacters: stats.topCharacters,
    lucidByMonth: stats.lucidByMonth.map<StatBar>((item) => ({
      key: item.month,
      label: formatMonth(item.month),
      count: item.count,
    })),
  };
}

export default function StatsScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [stats, setStats] = useState<DreamStats | null>(null);
  const [loadError, setLoadError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDreamStats(db)
        .then((result) => {
          if (!active) return;
          setStats(result);
          setLoadError(false);
        })
        .catch((error: unknown) => {
          console.error(error);
          if (active) setLoadError(true);
        });
      return () => {
        active = false;
      };
    }, [db]),
  );

  if (loadError) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={[styles.message, { color: theme.error }]}>
            Impossible de charger les statistiques.
          </Text>
        </View>
      </Screen>
    );
  }

  if (!stats) {
    return (
      <Screen>
        <View style={styles.center}>
          <ActivityIndicator />
        </View>
      </Screen>
    );
  }

  if (stats.total === 0) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={[styles.message, { color: theme.textSecondary }]}>
            Pas encore de statistiques : enregistre ton premier rêve.
          </Text>
        </View>
      </Screen>
    );
  }

  const bars = toBars(stats);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.total, { color: theme.text }]}>
          {stats.total} rêve{stats.total > 1 ? 's' : ''} enregistré{stats.total > 1 ? 's' : ''}
        </Text>
        <StatBars title="Par type" bars={bars.byType} />
        <StatBars title="Par tonalité" bars={bars.byTone} />
        <StatBars title="Tags les plus fréquents" bars={bars.topTags} />
        <StatBars
          title="Personnages les plus présents"
          bars={bars.topCharacters}
          emptyMessage="Aucun personnage pour le moment."
        />
        <StatBars
          title="Rêves lucides par mois"
          bars={bars.lucidByMonth}
          emptyMessage="Aucun rêve lucide pour le moment."
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  message: { fontSize: 16, textAlign: 'center' },
  total: { fontSize: 22, fontWeight: '700' },
});
