import { useState, type FormEvent } from 'react';
import { CheckboxField } from '@/components/CheckboxField';
import { Icon } from '@/components/Icon';
import { useSheetField } from '@/components/SheetProvider';
import { useRowIds } from '@/hooks/useRowIds';
import type { FuCustomStatus } from '../../../../../types';
import { withCustomStatus } from '../../../../../utils/statuses';

/** The player's own status effects, switched on and off like the others but leaving the dice alone. */
export function CustomStatuses() {
  const [statuses, setStatuses] = useSheetField<FuCustomStatus[]>('customStatuses');
  const rows = useRowIds(statuses.length);
  const [name, setName] = useState('');

  const add = (event: FormEvent) => {
    event.preventDefault();
    setStatuses(withCustomStatus(statuses, name));
    setName('');
  };
  const remove = (index: number) => {
    rows.remove(index);
    setStatuses(statuses.filter((_, other) => other !== index));
  };

  return (
    <div className="attributes-panel-custom">
      <span className="attributes-panel-head">Other status effects</span>
      {statuses.length > 0 && (
        <ul>
          {statuses.map((status, index) => (
            <li key={rows.ids[index]}>
              <CheckboxField path={`customStatuses.${index}.active`} label={status.name || 'Unnamed'} />
              <button
                type="button"
                className="attributes-panel-remove"
                onClick={() => remove(index)}
                aria-label={`Remove ${status.name || 'unnamed status effect'}`}
                title="Remove"
              >
                <Icon name="delete" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={add}>
        <input
          aria-label="New status effect"
          placeholder="Add a status effect, such as Burning…"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <button type="submit" disabled={!name.trim()}>
          Add
        </button>
      </form>
    </div>
  );
}
