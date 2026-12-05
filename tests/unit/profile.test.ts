import { describe, expect, it } from 'vitest';
import {
  currentPosition,
  describeProfile,
  fillTemplate,
  type Position,
  workSince,
} from '../../src/lib/profile.ts';

const job = (role: string, end?: string, kind: Position['kind'] = 'work'): Position => ({
  kind,
  role,
  organization: `${role} Org`,
  end,
});

describe('currentPosition', () => {
  it('returns the first ongoing job, ignoring ongoing activities', () => {
    const positions = [job('Volunteer', undefined, 'extracurricular'), job('Old', '2020'), job('Now')];

    expect(currentPosition(positions)?.role).toBe('Now');
  });

  it('is undefined when every job has ended', () => {
    expect(currentPosition([job('Old', '2020')])).toBeUndefined();
  });
});

describe('workSince', () => {
  const positions = [
    job('Now'),
    job('Recent', '2023-06'),
    job('Old', '2019-12'),
    job('Club', '2024', 'extracurricular'),
  ];

  it.each([
    ['2022', ['Now', 'Recent']],
    [undefined, ['Now', 'Recent', 'Old']],
  ])('since %j keeps %j', (since, roles) => {
    expect(workSince(positions, since).map((position) => position.role)).toEqual(roles);
  });
});

describe('fillTemplate', () => {
  it('fills every placeholder', () => {
    expect(fillTemplate('{a} at {b}.', { a: 'X', b: 'Y' })).toBe('X at Y.');
  });

  it('fails on a missing value', () => {
    expect(() => fillTemplate('{a} {c}', { a: 'X' })).toThrow('Missing template value: c');
  });
});

describe('describeProfile', () => {
  const degree = { program: 'Computer Engineering', institution: 'UC' };

  it('names the current job and the degree', () => {
    const text = describeProfile(
      job('Engineer'),
      degree,
      '{role} at {organization}. {program}, {institution}.',
    );

    expect(text).toBe('Engineer at Engineer Org. Computer Engineering, UC.');
  });

  it.each([
    [undefined, degree],
    [job('Engineer'), undefined],
  ])('is undefined without a job or a degree', (position, studies) => {
    expect(describeProfile(position, studies, '{role}')).toBeUndefined();
  });
});
