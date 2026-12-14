import { Host, TextInput, useNativeState } from '@expo/ui';
import { StyleSheet, View } from 'react-native';

import { IconChoice } from '@/components/IconChoice';
import { type IconOption, TONE_OPTIONS, TYPE_OPTIONS } from '@/constants/icons';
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
  const query = useNativeState(value.query ?? '');

  const tagFilters = withAll(tags.map((tag) => ({ value: tag.id, label: `#${tag.label}` })));
  const selectedTag = value.tagId && tags.some((tag) => tag.id === value.tagId) ? value.tagId : ALL;

  return (
    <View style={styles.container}>
      <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} style={{ width: '100%' }}>
        <TextInput
          value={query}
          onChangeText={(text) => onChange({ ...value, query: text })}
          placeholder="Rechercher : mot-clé, personnage, tag…"
          accessibilityLabel="Rechercher"
          autoCapitalize="none"
          style={{ width: '100%' }}
        />
      </Host>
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
        <IconChoice<string>
          label="Tag"
          options={tagFilters}
          value={selectedTag}
          onChange={(tagId) => onChange({ ...value, tagId: tagId === ALL ? undefined : tagId })}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingBottom: 8, gap: 10 },
});
