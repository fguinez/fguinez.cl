import type { YearMonth } from './dates.ts';

export interface Position {
  kind: 'work' | 'extracurricular';
  role: string;
  organization: string;
  end?: YearMonth | undefined;
}

export interface Degree {
  program: string;
  institution: string;
  end?: YearMonth | undefined;
}

/** The ongoing job, as the CV lists it first. */
export function currentPosition<T extends Position>(positions: readonly T[]): T | undefined {
  return positions.find((position) => position.kind === 'work' && position.end === undefined);
}

/** Jobs still running at or after `since` (`YYYY`); every job when `since` is unknown. */
export function workSince<T extends Position>(positions: readonly T[], since: YearMonth | undefined): T[] {
  return positions.filter(
    (position) =>
      position.kind === 'work' &&
      (since === undefined || position.end === undefined || position.end >= since),
  );
}

/** Replaces each `{key}` in `template` with its value; unknown keys fail loudly. */
export function fillTemplate(template: string, values: Readonly<Record<string, string>>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = values[key];
    if (value === undefined) throw new Error(`Missing template value: ${key}`);
    return value;
  });
}

/**
 * A factual one-line description from the CV: current job and degree.
 * Undefined when either is missing, so callers fall back instead of guessing.
 */
export function describeProfile(
  position: Position | undefined,
  degree: Degree | undefined,
  template: string,
): string | undefined {
  if (position === undefined || degree === undefined) return undefined;
  return fillTemplate(template, {
    role: position.role,
    organization: position.organization,
    program: degree.program,
    institution: degree.institution,
  });
}
