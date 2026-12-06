import type { ListItems } from '@/components/CharacterWorkspace';
import { createBond, createClass, createItem } from './createCharacter';

/** Blank entries for each list, so entries loaded from a file or the browser can be checked and completed. */
export const LIST_ITEMS: ListItems = {
  bonds: createBond(),
  customStatuses: { name: '', active: false },
  classes: createClass(),
  'classes.skills': { name: '', level: null, notes: '' },
  heroicSkills: { name: '', source: '', page: '', notes: '' },
  backpack: { name: '', quantity: null, notes: '' },
  stored: createItem(),
  spells: { name: '', offensive: '', mp: '', targets: '', duration: '', page: '', notes: '' },
  arcana: { name: '', notes: '' },
  'floralist.discovered': '',
  'gourmet.ingredients': { name: '', taste: '', quantity: 1 },
  'monk.clarity': { kind: '', choice: '', shared: false },
  'dancer.learned': '',
  'symbolist.learned': '',
  'symbolist.active': { name: '', bearer: '', choice: '' },
  'chanter.keys': '',
  'chanter.tones': '',
  'hunter.traps': '',
  effects: { name: '', lasts: '', notes: '' },
  uses: { name: '', used: 0, max: 1, resets: '' },
};
