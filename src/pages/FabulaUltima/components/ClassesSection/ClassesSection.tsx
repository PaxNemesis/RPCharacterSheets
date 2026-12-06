import { Panel } from '@/components/Panel';
import { useSheet } from '@/components/SheetProvider';
import { useRowIds } from '@/hooks/useRowIds';
import { bookEnabled } from '../../constants/books';
import { CLASSES, findClass } from '../../constants/classes';
import { useFuCharacter } from '../../hooks/useFuCharacter';
import { createClass } from '../../utils/createCharacter';
import { classIssues } from '../../utils/rules';
import { ClassCard, ClassOverview, HeroicSkillsPanel } from './components';

export function ClassesSection() {
  const { character, derived } = useFuCharacter();
  const { set } = useSheet();
  const { classes, settings } = character;
  const classNames = CLASSES.filter((data) => bookEnabled(settings, data.book)).map((data) => data.name);
  const key = (name: string) => name.trim().toLowerCase();
  // Each card only suggests classes the other cards don't have yet.
  const available = (index: number) => {
    const taken = new Set(classes.filter((_, other) => other !== index).map((entry) => key(entry.name)));
    return classNames.filter((name) => !taken.has(key(name)));
  };

  // Cards keep state of their own, so each needs a key that stays with it when an earlier class is removed.
  const rowIds = useRowIds(classes.length);
  const remove = (index: number) => {
    const name = classes[index].name.trim() || `class ${index + 1}`;
    if (!window.confirm(`Remove ${name} and its Skills?`)) return;
    rowIds.remove(index);
    set(
      'classes',
      classes.filter((_, other) => other !== index),
    );
  };

  return (
    <div className="fu-section">
      <Panel title="Classes">
        <p className="fu-note">
          Level {derived.level}. A new character puts 5 levels into two or three classes (p. 154). A class&apos;s level
          is the total of its Skill Levels, a class reaches at most level 10, and you can never have more than three
          non-mastered classes (p. 227). Free benefits count toward HP, MP, IP and martial equipment automatically.
        </p>
        <ClassOverview classes={classes} />
        {derived.tooManyClasses && <p className="fu-warning">You have more than three non-mastered classes.</p>}
        <button type="button" className="fu-start" onClick={() => set('classes', [...classes, createClass()])}>
          + Add class
        </button>
      </Panel>
      {classes.map((entry, index) => (
        <ClassCard
          key={rowIds.ids[index]}
          index={index}
          entry={entry}
          data={findClass(settings, entry.name)}
          classNames={available(index)}
          issues={classIssues(character, entry)}
          onRemove={() => remove(index)}
        />
      ))}
      <HeroicSkillsPanel character={character} />
    </div>
  );
}
