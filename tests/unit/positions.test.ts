import { describe, expect, it } from 'vitest';
import { currentPosition } from '../../src/lib/positions.ts';

describe('currentPosition', () => {
  it('returns the first ongoing work entry', () => {
    const positions = [
      { id: 'club', kind: 'extracurricular' },
      { id: 'job', kind: 'work' },
      { id: 'side', kind: 'work' },
    ];

    expect(currentPosition(positions)?.id).toBe('job');
  });

  it.each([
    ['only past work', [{ kind: 'work', end: '2023' }]],
    ['only ongoing extracurriculars', [{ kind: 'extracurricular' }]],
    ['nothing', []],
  ])('returns nothing with %s', (_case, positions) => {
    expect(currentPosition(positions)).toBeUndefined();
  });
});
