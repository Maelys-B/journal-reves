import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { CHEVRON_ICON, EMPTY_ICON, TYPE_ICONS } from '@/constants/icons';
import { useTheme } from '@/hooks/use-theme';
import { tapFeedback } from '@/lib/haptics';
import { formatDate } from '@/lib/text';
import { DREAM_TYPE_LABELS, type Dream, TONE_LABELS } from '@/types/dream';

type Props = {
  dreams: Dream[];
  onPressDream?: (dream: Dream) => void;
  refreshing?: boolean;
  onRefresh?: () => void;
  emptyMessage?: string;
};

function summary(dream: Dream): string {
  return `${formatDate(dream.dreamDate)} · ${DREAM_TYPE_LABELS[dream.type]} · ${TONE_LABELS[dream.tone]}`;
}

function tagLine(dream: Dream): string {
  return dream.tags.map((tag) => `#${tag.label}`).join(' ');
}

export default function DreamList({
  dreams,
  onPressDream,
  refreshing = false,
  onRefresh,
  emptyMessage = 'Aucun rêve pour le moment.',
}: Props) {
  const theme = useTheme();

  return (
    <FlatList
      data={dreams}
      keyExtractor={(dream) => dream.id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      contentContainerStyle={styles.content}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Icon name={EMPTY_ICON} size={48} color={theme.textSecondary} />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>{emptyMessage}</Text>
        </View>
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={
            onPressDream
              ? () => {
                  tapFeedback();
                  onPressDream(item);
                }
              : undefined
          }
          accessibilityRole="button"
          accessibilityLabel={`${summary(item)}. ${item.text}`}
          accessibilityHint="Ouvre le rêve"
          style={({ pressed }) => [
            styles.row,
            { backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement },
          ]}>
          <View style={[styles.badge, { backgroundColor: theme.backgroundSelected }]}>
            <Icon name={TYPE_ICONS[item.type]} size={20} color={theme.tint} />
          </View>
          <View style={styles.body}>
            <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
              {item.text}
            </Text>
            <Text style={[styles.summary, { color: theme.textSecondary }]}>{summary(item)}</Text>
            <Text style={[styles.tags, { color: theme.tint }]} numberOfLines={1}>
              {tagLine(item)}
            </Text>
          </View>
          {onPressDream ? (
            <Icon name={CHEVRON_ICON} size={16} color={theme.textSecondary} />
          ) : null}
        </Pressable>
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingTop: 8, flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, gap: 12 },
  badge: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 4 },
  title: { fontSize: 16, fontWeight: '500' },
  summary: { fontSize: 13 },
  tags: { fontSize: 13 },
  separator: { height: 8 },
  empty: { alignItems: 'center', gap: 12, marginTop: 48, paddingHorizontal: 24 },
  emptyText: { fontSize: 16, textAlign: 'center' },
});
