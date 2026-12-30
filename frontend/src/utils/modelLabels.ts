/**
 * Maps raw local LLM identifiers to user-friendly, capability-focused labels
 * so internal model names are not exposed in the UI.
 */
export function describeChatModel(rawName: string, index = 0): string {
  const name = rawName.toLowerCase();

  if (name.includes('magnum') || name.includes('magma')) return 'Unrestricted';
  if (name.includes('coder') || name.includes('code')) return 'Code Specialist';
  if (name.includes('r1') || name.includes('think') || name.includes('reason')) return 'Deep Reasoning';
  if (name.includes('vision') || name.includes('llava') || name.includes('vl')) return 'Visual Understanding';
  if (name.includes('embed')) return 'Search & Embeddings';
  if (name.includes('qwen')) return 'General Assistant';
  if (/(70b|72b|32b|34b|27b)/.test(name)) return 'Ultra Quality';
  if (/(14b|13b|12b|11b|9b|8b|7b)/.test(name)) return 'Balanced';
  if (/(3b|2b|1b|mini|tiny|nano|flash)/.test(name)) return 'Fast & Lightweight';

  return index === 0 ? 'General Assistant' : `General Assistant ${index + 1}`;
}

export function buildModelOptions(rawNames: string[]): { value: string; label: string }[] {
  const counts = new Map<string, number>();

  return rawNames.map((raw, index) => {
    const base = describeChatModel(raw, index);
    const seen = (counts.get(base) ?? 0) + 1;
    counts.set(base, seen);
    return {
      value: raw,
      label: seen === 1 ? base : `${base} ${seen}`,
    };
  });
}
