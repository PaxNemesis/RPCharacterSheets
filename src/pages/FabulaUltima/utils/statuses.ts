import type { FuCharacter } from '../types';

/** Every status effect ended, as by resting (p. 90); the player's own keep their names to be used again. */
export const clearedStatuses = ({ customStatuses }: FuCharacter): Pick<FuCharacter, 'statuses' | 'customStatuses'> => ({
  statuses: { slow: false, dazed: false, weak: false, shaken: false, enraged: false, poisoned: false },
  customStatuses: customStatuses.map((status) => ({ ...status, active: false })),
});

/** Adds a status effect of the player's own, switched on; one with the same name is switched on instead. */
export function withCustomStatus(customStatuses: FuCharacter['customStatuses'], name: string) {
  const key = name.trim().toLowerCase();
  if (!key) return customStatuses;
  const existing = customStatuses.findIndex((status) => status.name.trim().toLowerCase() === key);
  return existing >= 0
    ? customStatuses.map((status, index) => (index === existing ? { ...status, active: true } : status))
    : [...customStatuses, { name: name.trim(), active: true }];
}
