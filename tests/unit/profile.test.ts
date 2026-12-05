import { describe, expect, it } from 'vitest';
import { currentPosition } from '../../src/lib/profile.ts';

describe('currentPosition', () => {
  it('picks the first ongoing paid position', () => {
    const entries = [
      { id: 'club', kind: 'extracurricular' },
      { id: 'job', kind: 'work' },
      { id: 'old', kind: 'work', end: '2020' },
    ];

    expect(currentPosition(entries)?.id).toBe('job');
  });

  it('finds nothing when every paid position has ended', () => {
    expect(currentPosition([{ kind: 'work', end: '2020' }])).toBeUndefined();
  });
});
