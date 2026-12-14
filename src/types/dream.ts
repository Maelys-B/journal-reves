export const DREAM_TYPES = ['ordinaire', 'lucide', 'cauchemar', 'recurrent'] as const;

export type DreamType = (typeof DREAM_TYPES)[number];

export const DREAM_TYPE_LABELS: Record<DreamType, string> = {
  ordinaire: 'Ordinaire',
  lucide: 'Lucide',
  cauchemar: 'Cauchemar',
  recurrent: 'Récurrent',
};

export const TONES = ['positive', 'neutre', 'negative'] as const;
export type Tone = (typeof TONES)[number];

export const TONE_LABELS: Record<Tone, string> = {
  positive: 'Positive',
  neutre: 'Neutre',
  negative: 'Négative',
};

export type Tag = {
  id: string;
  label: string;
};

export type Dream = {
  id: string;
  text: string;
  dreamDate: string;
  type: DreamType;
  tone: Tone;
  clarity: number;
  characters: string[];
  tags: Tag[];
  createdAt: string;
  updatedAt: string;
};

export type DreamInput = Omit<Dream, 'id' | 'tags' | 'createdAt' | 'updatedAt'> & {
  tags: string[];
};

export function emptyDreamInput(): DreamInput {
  return {
    text: '',
    dreamDate: new Date().toISOString(),
    type: 'ordinaire',
    tone: 'neutre',
    clarity: 3,
    characters: [],
    tags: [],
  };
}
