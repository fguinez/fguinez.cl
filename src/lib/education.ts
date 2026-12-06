/** An education entry's `institution`: one school, or several attended in the same period. */
export type Institution = string | readonly string[];

/** The schools of an entry, one name each. */
export function institutionNames(institution: Institution): readonly string[] {
  return typeof institution === 'string' ? [institution] : institution;
}

/** How a page names the schools of one entry, as the CV writes them: `A / B`. */
export function institutionLabel(institution: Institution): string {
  return institutionNames(institution).join(' / ');
}
