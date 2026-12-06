import type { FuClass } from '../../../../types';
import { classLevel } from '../../../../utils/rules';
import './ClassOverview.styles.css';

/** A class is mastered at level 10, its highest (p. 227). */
const MAX_LEVEL = 10;
const STEPS = Array.from({ length: MAX_LEVEL }, (_, index) => index + 1);

type ClassOverviewProps = {
  classes: FuClass[];
};

/** Each class's level at a glance, as a track of ten steps. */
export function ClassOverview({ classes }: ClassOverviewProps) {
  if (classes.length === 0) return null;

  return (
    <div className="class-overview-container">
      <ul aria-label="Class levels">
        {classes.map((entry, index) => {
          const name = entry.name.trim() || `Class ${index + 1}`;
          const level = classLevel(entry);
          const state =
            level > MAX_LEVEL ? 'class-overview-over' : level === MAX_LEVEL ? 'class-overview-mastered' : undefined;
          return (
            // Classes are only added or removed at the end here, and the list has no state of its own.
            // oxlint-disable-next-line react/no-array-index-key
            <li key={index} className={state}>
              <span className="class-overview-name">{name}</span>
              <span className="class-overview-track" aria-hidden="true">
                {STEPS.map((step) => (
                  <span key={step} className={step <= level ? 'class-overview-filled' : undefined} />
                ))}
              </span>
              <span className="class-overview-level">
                {level} / {MAX_LEVEL}
                {level === MAX_LEVEL && ' · Mastered'}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
