import { Button, Row, Text } from '@expo/ui';

import type { ChoiceFieldProps } from './ChoiceField';

export function ChoiceField<T extends string>({
  label,
  values,
  labels,
  value,
  onChange,
}: ChoiceFieldProps<T>) {
  const next = values[(values.indexOf(value) + 1) % values.length];

  return (
    <Row alignment="center" spacing={12}>
      <Text>{label}</Text>
      <Button variant="outlined" label={`${labels[value]}  ⟳`} onPress={() => onChange(next)} />
    </Row>
  );
}
