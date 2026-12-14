import { Column, Host, TextInput, useNativeState } from '@expo/ui';

import { ChoiceField } from '@/components/ChoiceField';
import type { DreamFilters as Filters } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import {
  DREAM_TYPE_LABELS,
  DREAM_TYPES,
  type DreamType,
  type Tag,
  TONE_LABELS,
  TONES,
  type Tone,
} from '@/types/dream';

const ALL = 'all';
type All = typeof ALL;

type Props = {
  value: Filters;
  tags: Tag[];
  onChange: (filters: Filters) => void;
};

function withAll<T extends string>(
  values: readonly T[],
  labels: Record<T, string>,
): { values: (T | All)[]; labels: Record<T | All, string> } {
  return {
    values: [ALL, ...values],
    labels: { ...labels, [ALL]: 'Tous' } as Record<T | All, string>,
  };
}

const TYPE_CHOICES = withAll(DREAM_TYPES, DREAM_TYPE_LABELS);
const TONE_CHOICES = withAll(TONES, TONE_LABELS);

export default function DreamFilters({ value, tags, onChange }: Props) {
  const theme = useTheme();
  const query = useNativeState(value.query ?? '');

  const tagChoices = withAll(
    tags.map((tag) => tag.id),
    Object.fromEntries(tags.map((tag) => [tag.id, tag.label])) as Record<string, string>,
  );
  const selectedTag = value.tagId && tags.some((tag) => tag.id === value.tagId) ? value.tagId : ALL;

  return (
    <Host
      matchContents={{ vertical: true }}
      colorScheme={theme.scheme}
      style={{ width: '100%', padding: 16 }}>
      <Column spacing={8} style={{ width: '100%' }}>
        <TextInput
          value={query}
          onChangeText={(text) => onChange({ ...value, query: text })}
          placeholder="Rechercher : mot-clé, personnage, tag…"
          accessibilityLabel="Rechercher"
          autoCapitalize="none"
          style={{ width: '100%' }}
        />
        <ChoiceField<DreamType | All>
          label="Type"
          values={TYPE_CHOICES.values}
          labels={TYPE_CHOICES.labels}
          value={value.type ?? ALL}
          onChange={(type) => onChange({ ...value, type: type === ALL ? undefined : type })}
        />
        <ChoiceField<Tone | All>
          label="Tonalité"
          values={TONE_CHOICES.values}
          labels={TONE_CHOICES.labels}
          value={value.tone ?? ALL}
          onChange={(tone) => onChange({ ...value, tone: tone === ALL ? undefined : tone })}
        />
        <ChoiceField<string>
          label="Tag"
          values={tagChoices.values}
          labels={tagChoices.labels}
          value={selectedTag}
          onChange={(tagId) => onChange({ ...value, tagId: tagId === ALL ? undefined : tagId })}
        />
      </Column>
    </Host>
  );
}
