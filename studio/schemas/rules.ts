/** Rejects a list that has the same entry twice, naming it. */
export function noRepeats(key: string, noun: string) {
  return (items: unknown) => {
    const seen = new Set<unknown>();
    for (const item of (items as Record<string, unknown>[] | undefined) ?? []) {
      const value = item[key];
      if (value && seen.has(value)) return `This ${noun} is listed twice: ${value}`;
      seen.add(value);
    }
    return true as const;
  };
}
