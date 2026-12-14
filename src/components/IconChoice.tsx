import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import type { IconOption } from '@/constants/icons';
import { useTheme } from '@/hooks/use-theme';
import { tapFeedback } from '@/lib/haptics';

type Props<T extends string> = {
  label: string;
  options: readonly IconOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function IconChoice<T extends string>({ label, options, value, onChange }: Props<T>) {
  const theme = useTheme();

  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        contentContainerStyle={styles.chips}>
        {options.map((option) => {
          const selected = option.value === value;
          const color = selected ? theme.onTint : theme.text;
          return (
            <Pressable
              key={option.value}
              onPress={() => {
                if (selected) return;
                tapFeedback();
                onChange(option.value);
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${label} : ${option.label}`}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: selected ? theme.tint : theme.backgroundSelected,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}>
              {option.icon ? <Icon name={option.icon} size={16} color={color} /> : null}
              <Text style={[styles.chipText, { color }]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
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
