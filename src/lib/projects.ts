export interface SortableProject {
  name: string;
  year: number;
  order?: number | undefined;
}

/** Explicit `order` first, then newest year, then name. Does not mutate. */
export function sortProjects<T>(items: readonly T[], project: (item: T) => SortableProject): T[] {
  return [...items].sort((left, right) => {
    const a = project(left);
    const b = project(right);
    return (
      (a.order ?? Number.POSITIVE_INFINITY) - (b.order ?? Number.POSITIVE_INFINITY) ||
      b.year - a.year ||
      a.name.localeCompare(b.name)
    );
  });
}

/** Public URL of a project's live site, from a full URL or a subdomain label. */
export function liveUrl(
  live: { url: string } | { subdomain: string } | undefined,
  apexHost: string,
): string | undefined {
  if (live === undefined) return undefined;
  return 'url' in live ? live.url : `https://${live.subdomain}.${apexHost}/`;
}

/**
 * Every project must exist in every locale so the language switcher always
 * lands on the same project. Returns the slugs missing per locale.
 */
export function missingTranslations<L extends string>(
  slugsByLocale: Record<L, readonly string[]>,
): Partial<Record<L, string[]>> {
  const all = new Set(Object.values<readonly string[]>(slugsByLocale).flat());
  const missing: Partial<Record<L, string[]>> = {};
  for (const locale of Object.keys(slugsByLocale) as L[]) {
    const present = new Set(slugsByLocale[locale]);
    const absent = [...all].filter((slug) => !present.has(slug)).sort();
    if (absent.length > 0) missing[locale] = absent;
  }
  return missing;
}
