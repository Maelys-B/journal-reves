import {
  Button,
  Column,
  Host,
  Slider,
  Text,
  TextInput,
  useNativeState,
} from '@expo/ui';
import { type ReactNode, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { Card } from '@/components/Card';
import { DateField } from '@/components/DateField';
import { IconChoice } from '@/components/IconChoice';
import { TONE_OPTIONS, TYPE_OPTIONS } from '@/constants/icons';
import { useTheme } from '@/hooks/use-theme';
import { errorFeedback, successFeedback } from '@/lib/haptics';
import { splitList } from '@/lib/text';
import { type DreamInput, type DreamType, emptyDreamInput, type Tone } from '@/types/dream';

const CLARITY_LABELS = ['', 'très floue', 'floue', 'moyenne', 'nette', 'très nette'];

type Props = {
  initialValue?: DreamInput;
  submitLabel?: string;
  header?: ReactNode;
  onSubmit: (input: DreamInput) => Promise<void>;
};

export default function DreamForm({
  initialValue = emptyDreamInput(),
  submitLabel = 'Enregistrer',
  header,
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

    const invalid = !input.text
      ? 'Décris ton rêve avant de l’enregistrer.'
      : input.tags.length < 2
        ? 'Ajoute au moins 2 tags, séparés par des virgules.'
        : null;
    if (invalid) {
      errorFeedback();
      return setError(invalid);
    }

    setError(null);
    setSaving(true);
    try {
      await onSubmit(input);
      successFeedback();
      if (!initialValue.text) reset();
    } catch (e) {
      console.error(e);
      errorFeedback();
      setError('L’enregistrement a échoué. Réessaie.');
    } finally {
      setSaving(false);
    }
  };

  const host = { matchContents: { vertical: true }, colorScheme: theme.scheme, style: { width: '100%' } } as const;

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {header}

      <Card title="Récit">
        <Host {...host}>
          <TextInput
            value={text}
            placeholder="Je me trouvais dans…"
            accessibilityLabel="Récit du rêve"
            multiline
            numberOfLines={5}
            style={{ width: '100%' }}
          />
        </Host>
      </Card>

      <Card title="Date">
        <DateField value={dreamDate} onChange={setDreamDate} />
      </Card>

      <Card title="Ambiance">
        <IconChoice label="Type" options={TYPE_OPTIONS} value={type} onChange={setType} />
        <IconChoice label="Tonalité" options={TONE_OPTIONS} value={tone} onChange={setTone} />
        <Host {...host}>
          <Column spacing={4} style={{ width: '100%' }}>
            <Text>{`Clarté : ${clarity} / 5 · ${CLARITY_LABELS[clarity]}`}</Text>
            <Slider
              value={clarity}
              min={1}
              max={5}
              step={1}
              onValueChange={(value) => setClarity(Math.round(value))}
            />
          </Column>
        </Host>
      </Card>

      <Card title="Personnages">
        <Host {...host}>
          <TextInput
            value={characters}
            placeholder="Marie, Paul, un chat… (séparés par des virgules)"
            accessibilityLabel="Personnages"
            style={{ width: '100%' }}
          />
        </Host>
      </Card>

      <Card title="Tags">
        <Host {...host}>
          <TextInput
            value={tags}
            placeholder="vol, océan, école… (au moins 2)"
            accessibilityLabel="Tags"
            autoCapitalize="none"
            style={{ width: '100%' }}
          />
        </Host>
      </Card>

      <Host {...host}>
        <Column spacing={8} style={{ width: '100%' }}>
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
