import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import type { IconName, IconOption } from '@/constants/icons';
import { useTheme } from '@/hooks/use-theme';
import { tapFeedback } from '@/lib/haptics';

type ChipProps = {
  label: string;
  icon?: IconName;
  selected: boolean;
  role: 'radio' | 'checkbox';
  accessibilityLabel: string;
  onPress: () => void;
};

function Chip({ label, icon, selected, role, accessibilityLabel, onPress }: ChipProps) {
  const theme = useTheme();
  const color = selected ? theme.onTint : theme.text;

  return (
    <Pressable
      onPress={() => {
        tapFeedback();
        onPress();
      }}
      accessibilityRole={role}
      accessibilityState={role === 'radio' ? { selected } : { checked: selected }}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? theme.tint : theme.backgroundSelected,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      {icon ? <Icon name={icon} size={16} color={color} /> : null}
      <Text style={[styles.chipText, { color }]}>{label}</Text>
    </Pressable>
  );
}

function ChipRow({ label, children }: { label: string; children: ReactNode }) {
  const theme = useTheme();

  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityLabel={label}
        contentContainerStyle={styles.chips}>
        {children}
      </ScrollView>
    </View>
  );
}

type Props<T extends string> = {
  label: string;
  options: readonly IconOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function IconChoice<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <ChipRow label={label}>
      {options.map((option) => (
        <Chip
          key={option.value}
          label={option.label}
          icon={option.icon}
          selected={option.value === value}
          role="radio"
          accessibilityLabel={`${label} : ${option.label}`}
          onPress={() => {
            if (option.value !== value) onChange(option.value);
          }}
        />
      ))}
    </ChipRow>
  );
}

type MultiProps<T extends string> = {
  label: string;
  allLabel: string;
  options: readonly IconOption<T>[];
  values: readonly T[];
  onChange: (values: T[]) => void;
};

export function IconMultiChoice<T extends string>({
  label,
  allLabel,
  options,
  values,
  onChange,
}: MultiProps<T>) {
  return (
    <ChipRow label={label}>
      <Chip
        label={allLabel}
        selected={values.length === 0}
        role="checkbox"
        accessibilityLabel={`${label} : ${allLabel}`}
        onPress={() => {
          if (values.length) onChange([]);
        }}
      />
      {options.map((option) => {
        const selected = values.includes(option.value);
        return (
          <Chip
            key={option.value}
            label={option.label}
            icon={option.icon}
            selected={selected}
            role="checkbox"
            accessibilityLabel={`${label} : ${option.label}`}
            onPress={() =>
              onChange(
                selected
                  ? values.filter((value) => value !== option.value)
                  : [...values, option.value],
              )
            }
          />
        );
      })}
    </ChipRow>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { width: 72, fontSize: 14 },
  chips: { gap: 8, paddingRight: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
  },
  chipText: { fontSize: 14, fontWeight: '500' },
});
