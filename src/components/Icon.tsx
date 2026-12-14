import { SymbolView } from 'expo-symbols';
import type { ColorValue } from 'react-native';
import { Platform, useWindowDimensions } from 'react-native';

import type { IconName } from '@/constants/icons';

type Props = {
  name: IconName;
  size: number;
  color: ColorValue;
};

export function Icon({ name, size, color }: Props) {
  const { fontScale } = useWindowDimensions();
  const box = Platform.OS === 'ios' ? size : Math.ceil(size * Math.max(1, fontScale) * 1.1);

  return (
    <SymbolView
      name={name}
      size={size}
      tintColor={color}
      style={{
        width: box,
        height: box,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'visible',
      }}
    />
  );
}
