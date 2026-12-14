import {
  Button,
  Column,
  Host,
  Slider,
  Text,
  TextInput,
  useNativeState,
} from '@expo/ui';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { ChoiceField } from '@/components/ChoiceField';
import { DateField } from '@/components/DateField';
import { useTheme } from '@/hooks/use-theme';
import { splitList } from '@/lib/text';
import {
  DREAM_TYPE_LABELS,
  DREAM_TYPES,
  type DreamInput,
  type DreamType,
  emptyDreamInput,
  TONE_LABELS,
  TONES,
  type Tone,
} from '@/types/dream';

type Props = {
  initialValue?: DreamInput;
  submitLabel?: string;
  onSubmit: (input: DreamInput) => Promise<void>;
};

export default function DreamForm({
  initialValue = emptyDreamInput(),
  submitLabel = 'Enregistrer',
  onSubmit,
}: Props) {
  const theme = useTheme();

  const text = useNativeState(initialValue.text);
  const characters = useNativeState(initialValue.characters.join(', '));
  const tags = useNativeState(initialValue.tags.join(', '));

  const [dreamDate, setDreamDate] = useState(initialValue.dreamDate);
  const [type, setType] = useState<DreamType>(initialValue.type);
  const [tone, setTone] = useState<Tone>(initialValue.tone);
  const [clarity, setClarity] = useState(initialValue.clarity);

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    const empty = emptyDreamInput();
    text.set(empty.text);
    characters.set('');
    tags.set('');
    setDreamDate(empty.dreamDate);
    setType(empty.type);
    setTone(empty.tone);
    setClarity(empty.clarity);
  };

  const handleSubmit = async () => {
    const input: DreamInput = {
      text: text.get().trim(),
      dreamDate,
      type,
      tone,
      clarity,
      characters: splitList(characters.get()),
      tags: splitList(tags.get()),
    };

    if (!input.text) return setError('Décris ton rêve avant de l’enregistrer.');
    if (input.tags.length < 2) return setError('Ajoute au moins 2 tags, séparés par des virgules.');

    setError(null);
    setSaving(true);
    try {
      await onSubmit(input);
      if (!initialValue.text) reset();
    } catch (e) {
      console.error(e);
      setError('L’enregistrement a échoué. Réessaie.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} style={{ width: '100%' }}>
        <Column spacing={12} style={{ width: '100%' }}>
          <Text textStyle={{ fontWeight: 'bold' }}>Récit</Text>
          <TextInput
            value={text}
            placeholder="Je me trouvais dans…"
            accessibilityLabel="Récit du rêve"
            multiline
            numberOfLines={5}
            style={{ width: '100%' }}
          />
        </Column>
      </Host>

      <DateField value={dreamDate} onChange={setDreamDate} />

      <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} style={{ width: '100%' }}>
        <Column spacing={16} style={{ width: '100%' }}>
          <ChoiceField
            label="Type"
            values={DREAM_TYPES}
            labels={DREAM_TYPE_LABELS}
            value={type}
            onChange={setType}
          />

          <ChoiceField
            label="Tonalité"
            values={TONES}
            labels={TONE_LABELS}
            value={tone}
            onChange={setTone}
          />

          <Column spacing={4}>
            <Text>{`Clarté : ${clarity} / 5`}</Text>
            <Slider
              value={clarity}
              min={1}
              max={5}
              step={1}
              onValueChange={(value) => setClarity(Math.round(value))}
            />
          </Column>

          <TextInput
            value={characters}
            placeholder="Personnages (séparés par des virgules)"
            accessibilityLabel="Personnages"
            style={{ width: '100%' }}
          />
          <TextInput
            value={tags}
            placeholder="Tags : vol, océan, école… (au moins 2)"
            accessibilityLabel="Tags"
            autoCapitalize="none"
            style={{ width: '100%' }}
          />

          {error ? <Text textStyle={{ color: theme.error }}>{error}</Text> : null}

          <Button
            label={saving ? 'Enregistrement…' : submitLabel}
            onPress={handleSubmit}
            disabled={saving}
          />
        </Column>
      </Host>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
});
