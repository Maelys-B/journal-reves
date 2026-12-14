import { Picker, Row, Text } from '@expo/ui';

export type ChoiceFieldProps<T extends string> = {
  label: string;
  values: readonly T[];
  labels: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
};

export function ChoiceField<T extends string>({
  label,
  values,
  labels,
  value,
  onChange,
}: ChoiceFieldProps<T>) {
  return (
    <Row alignment="center" spacing={12}>
      <Text>{label}</Text>
      <Picker selectedValue={value} onValueChange={onChange} accessibilityLabel={label}>
        {values.map((v) => (
          <Picker.Item key={v} label={labels[v]} value={v} />
        ))}
      </Picker>
    </Row>
  );
}
