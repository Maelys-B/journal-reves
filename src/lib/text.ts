export function normalizeLabel(label: string): string {
  return (
    label
      .trim()
      .replace(/^#+/, '')
      .replace(/\s+/g, ' ')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
  );
}

export function splitList(input: string): string[] {
  const result: string[] = [];
  const seen = new Set<string>();

  for (const raw of input.split(',')) {
    const label = raw.trim().replace(/^#+/, '');
    const key = normalizeLabel(label);
    if (key && !seen.has(key)) {
      seen.add(key);
      result.push(label);
    }
  }
  return result;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatLongDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
