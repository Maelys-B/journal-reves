import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import type { IconName } from '@/constants/icons';
import { useTheme } from '@/hooks/use-theme';

export type StatBar = {
  key: string;
  label: string;
  count: number;
  icon?: IconName;
};

type Props = {
  title: string;
  bars: StatBar[];
  emptyMessage?: string;
};

export function StatBars({ title, bars, emptyMessage = 'Aucune donnée.' }: Props) {
  const theme = useTheme();
  const max = Math.max(1, ...bars.map((bar) => bar.count));

  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      {bars.length === 0 ? (
        <Text style={[styles.empty, { color: theme.textSecondary }]}>{emptyMessage}</Text>
      ) : (
        bars.map((bar) => (
          <View
            key={bar.key}
            style={styles.row}
            accessible
            accessibilityLabel={`${bar.label} : ${bar.count}`}>
            {bar.icon ? <Icon name={bar.icon} size={16} color={theme.tint} /> : null}
            <Text style={[styles.label, { color: theme.text }]} numberOfLines={1}>
              {bar.label}
            </Text>
            <View style={[styles.track, { backgroundColor: theme.backgroundSelected }]}>
              <View
                style={[
                  styles.fill,
                  { backgroundColor: theme.tint, width: `${(bar.count / max) * 100}%` },
                ]}
              />
            </View>
            <Text style={[styles.count, { color: theme.textSecondary }]}>{bar.count}</Text>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: 12, gap: 10 },
  title: { fontSize: 17, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { width: 96, fontSize: 14 },
  track: { flex: 1, height: 12, borderRadius: 6, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 6 },
  count: { width: 28, fontSize: 14, textAlign: 'right' },
  empty: { fontSize: 14 },
});
