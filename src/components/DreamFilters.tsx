import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { IconChoice, IconMultiChoice } from '@/components/IconChoice';
import {
  CLEAR_TEXT_ICON,
  type IconOption,
  SEARCH_ICON,
  TONE_OPTIONS,
  TYPE_OPTIONS,
} from '@/constants/icons';
import type { DreamFilters as Filters } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import type { DreamType, Tag, Tone } from '@/types/dream';

const ALL = 'all';
type All = typeof ALL;

type Props = {
  value: Filters;
  tags: Tag[];
  onChange: (filters: Filters) => void;
};

function withAll<T extends string>(options: IconOption<T>[]): IconOption<T | All>[] {
  return [{ value: ALL, label: 'Tous' }, ...options];
}

const TYPE_FILTERS = withAll<DreamType>(TYPE_OPTIONS);
const TONE_FILTERS = withAll<Tone>(TONE_OPTIONS);

export default function DreamFilters({ value, tags, onChange }: Props) {
  const theme = useTheme();

  const tagOptions = tags.map((tag) => ({ value: tag.id, label: `#${tag.label}` }));
  const selectedTags = (value.tagIds ?? []).filter((tagId) => tags.some((tag) => tag.id === tagId));

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.search,
          { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected },
        ]}>
        <Icon name={SEARCH_ICON} size={20} color={theme.textSecondary} />
        <TextInput
          value={value.query ?? ''}
          onChangeText={(text) => onChange({ ...value, query: text })}
          placeholder="Rechercher un rêve, un personnage, un tag…"
          placeholderTextColor={theme.textSecondary}
          accessibilityLabel="Rechercher"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          selectionColor={theme.tint}
          style={[styles.input, { color: theme.text }]}
        />
        {value.query ? (
          <Pressable
            onPress={() => onChange({ ...value, query: undefined })}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Effacer la recherche">
            <Icon name={CLEAR_TEXT_ICON} size={18} color={theme.textSecondary} />
          </Pressable>
        ) : null}
      </View>
      <IconChoice<DreamType | All>
        label="Type"
        options={TYPE_FILTERS}
        value={value.type ?? ALL}
        onChange={(type) => onChange({ ...value, type: type === ALL ? undefined : type })}
      />
      <IconChoice<Tone | All>
        label="Tonalité"
        options={TONE_FILTERS}
        value={value.tone ?? ALL}
        onChange={(tone) => onChange({ ...value, tone: tone === ALL ? undefined : tone })}
      />
      {tags.length > 0 ? (
        <IconMultiChoice
          label="Tags"
          allLabel="Tous"
          options={tagOptions}
          values={selectedTags}
          onChange={(tagIds) => onChange({ ...value, tagIds: tagIds.length ? tagIds : undefined })}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingBottom: 8, gap: 10 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 46,
  },
  input: { flex: 1, fontSize: 16, paddingVertical: 10 },
});
