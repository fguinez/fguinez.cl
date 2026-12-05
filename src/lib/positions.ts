/** The current paid position: the first `work` entry without an end, in the given order. */
export function currentPosition<T extends { kind: string; end?: string | undefined }>(
  positions: readonly T[],
): T | undefined {
  return positions.find((position) => position.kind === 'work' && position.end === undefined);
}
