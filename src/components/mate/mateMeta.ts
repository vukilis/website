// Shared display metadata for yerbamate cards and review pages.

export interface MateLevel {
  name: string;
  color: string;
}

const LEVELS: Record<string, MateLevel> = {
  '1': { name: 'Beginner', color: '#8db600' },
  '2': { name: 'Intermediate', color: '#fbbf24' },
  '3': { name: 'Advanced', color: '#f97316' },
  '4': { name: 'Expert', color: '#ef4444' },
  '5': { name: 'Master', color: '#a855f7' },
};

export function getLevel(level?: string): MateLevel | null {
  if (!level) return null;
  return LEVELS[level] ?? { name: level, color: '#94a3b8' };
}

const VERDICTS = ['Skip it', 'Meh', 'Solid', 'Great', 'Legendary'];

export function getVerdict(rating: number): string {
  return VERDICTS[Math.min(Math.max(Math.round(rating), 1), 5) - 1] ?? 'Solid';
}

export interface MateStat {
  key: string;
  value: number;
}

/** Numeric 1-5 stats that are present on the entry (yerba only). */
export function getStats(data: {
  complexity?: string | undefined;
  body?: string | undefined;
  durability?: string | undefined;
  effect?: string | undefined;
}): MateStat[] {
  return [
    { key: 'Complexity', value: data.complexity },
    { key: 'Body', value: data.body },
    { key: 'Durability', value: data.durability },
    { key: 'Effect', value: data.effect },
  ]
    .filter((s): s is { key: string; value: string } => s.value != null && s.value !== '')
    .map((s) => ({ key: s.key, value: Math.min(Math.max(Number(s.value) || 0, 0), 5) }));
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
