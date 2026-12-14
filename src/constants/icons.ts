import type { SymbolViewProps } from 'expo-symbols';

import {
  DREAM_TYPE_LABELS,
  DREAM_TYPES,
  type DreamType,
  TONE_LABELS,
  TONES,
  type Tone,
} from '@/types/dream';

export type IconName = SymbolViewProps['name'];

export const TYPE_ICONS: Record<DreamType, IconName> = {
  ordinaire: { ios: 'moon.zzz', android: 'bedtime', web: 'bedtime' },
  lucide: { ios: 'eye', android: 'visibility', web: 'visibility' },
  cauchemar: { ios: 'cloud.bolt', android: 'thunderstorm', web: 'thunderstorm' },
  recurrent: { ios: 'arrow.triangle.2.circlepath', android: 'repeat', web: 'repeat' },
};

export const TONE_ICONS: Record<Tone, IconName> = {
  positive: { ios: 'sun.max', android: 'sentiment_satisfied', web: 'sentiment_satisfied' },
  neutre: { ios: 'cloud', android: 'sentiment_neutral', web: 'sentiment_neutral' },
  negative: { ios: 'cloud.rain', android: 'sentiment_dissatisfied', web: 'sentiment_dissatisfied' },
};

export const CHEVRON_ICON: IconName = {
  ios: 'chevron.right',
  android: 'chevron_right',
  web: 'chevron_right',
};

export const EDIT_ICON: IconName = { ios: 'pencil', android: 'edit', web: 'edit' };

export const EMPTY_ICON: IconName = { ios: 'moon.stars', android: 'nights_stay', web: 'nights_stay' };

export const CLEAR_ICON: IconName = { ios: 'xmark', android: 'close', web: 'close' };

export type IconOption<T extends string> = {
  value: T;
  label: string;
  icon?: IconName;
};

export const TYPE_OPTIONS: IconOption<DreamType>[] = DREAM_TYPES.map((type) => ({
  value: type,
  label: DREAM_TYPE_LABELS[type],
  icon: TYPE_ICONS[type],
}));

export const TONE_OPTIONS: IconOption<Tone>[] = TONES.map((tone) => ({
  value: tone,
  label: TONE_LABELS[tone],
  icon: TONE_ICONS[tone],
}));

export const SEARCH_ICON: IconName = { ios: 'magnifyingglass', android: 'search', web: 'search' };

export const CLEAR_TEXT_ICON: IconName = {
  ios: 'xmark.circle.fill',
  android: 'cancel',
  web: 'cancel',
};
