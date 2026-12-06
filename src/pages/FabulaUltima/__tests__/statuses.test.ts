import { describe, expect, it } from 'vitest';
import { calculate } from '../utils/calculate';
import { runConflictEvent } from '../utils/conflict';
import { clearedStatuses, withCustomStatus } from '../utils/statuses';
import { character } from './character';

const burning = { name: 'Burning', active: true };

describe('custom status effects', () => {
  it('adds one switched on, or switches on the one with that name', () => {
    expect(withCustomStatus([], ' Burning ')).toEqual([burning]);
    expect(withCustomStatus([{ name: 'Burning', active: false }], 'burning')).toEqual([burning]);
    expect(withCustomStatus([burning], '  ')).toEqual([burning]);
  });

  it('leaves the dice alone', () => {
    const sheet = character({ customStatuses: [burning] });
    expect(calculate(sheet).current('dex')).toBe(calculate(character()).current('dex'));
  });

  it('switches every status effect off, keeping the names of your own', () => {
    const sheet = character({ customStatuses: [burning] });
    const cleared = clearedStatuses({ ...sheet, statuses: { ...sheet.statuses, weak: true } });
    expect(cleared.statuses.weak).toBe(false);
    expect(cleared.customStatuses).toEqual([{ name: 'Burning', active: false }]);
  });

  it('ends with a rest', () => {
    expect(runConflictEvent(character({ customStatuses: [burning] }), 'rest').customStatuses).toEqual([
      { name: 'Burning', active: false },
    ]);
  });
});
