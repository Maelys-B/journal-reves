import Storage from 'expo-sqlite/kv-store';
import { randomUUID } from 'expo-crypto';

import { normalizeLabel } from '@/lib/text';
import type { Dream, DreamInput, Tag } from '@/types/dream';

const DREAMS_KEY = 'dreams';
const TAGS_KEY = 'tags';

type TagIndex = Record<string, Tag>;

async function readJson<T>(key: string, fallback: T): Promise<T> {
  const raw = await Storage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : fallback;
}

async function writeJson(key: string, value: unknown): Promise<void> {
  await Storage.setItem(key, JSON.stringify(value));
}

export async function findOrCreateTags(labels: string[]): Promise<Tag[]> {
  const index = await readJson<TagIndex>(TAGS_KEY, {});
  const result: Tag[] = [];
  let changed = false;

  for (const label of labels) {
    const key = normalizeLabel(label);
    if (!key) continue;
    if (result.some((tag) => normalizeLabel(tag.label) === key)) continue;

    let tag = index[key];
    if (!tag) {
      tag = { id: randomUUID(), label: label.trim().replace(/^#+/, '') };
      index[key] = tag;
      changed = true;
    }
    result.push(tag);
  }

  if (changed) await writeJson(TAGS_KEY, index);
  return result;
}

export async function listDreams(): Promise<Dream[]> {
  const dreams = await readJson<Dream[]>(DREAMS_KEY, []);
  return dreams.sort((a, b) => b.dreamDate.localeCompare(a.dreamDate));
}

export async function addDream(input: DreamInput): Promise<Dream> {
  const now = new Date().toISOString();
  const dream: Dream = {
    ...input,
    id: randomUUID(),
    tags: await findOrCreateTags(input.tags),
    createdAt: now,
    updatedAt: now,
  };
  const dreams = await readJson<Dream[]>(DREAMS_KEY, []);
  await writeJson(DREAMS_KEY, [...dreams, dream]);
  return dream;
}
