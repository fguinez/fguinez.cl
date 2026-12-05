/** The first ongoing paid position, from entries sorted newest first. */
export function currentPosition<T extends { kind: string; end?: string | undefined }>(
  entries: readonly T[],
): T | undefined {
  return entries.find((entry) => entry.kind === 'work' && entry.end === undefined);
}
