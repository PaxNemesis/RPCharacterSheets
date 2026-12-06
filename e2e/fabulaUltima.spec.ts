/* oxlint-disable max-lines -- One spec file per page (see AGENTS.md); the Fabula Ultima page has many tabs to cover. */
import { expect, test, type Page } from '@playwright/test';

const storageKey = 'rpcharactersheets:fabula-ultima';

const monk = {
  identity: { name: 'Test Monk' },
  classes: [{ name: 'Monk', skills: [{ name: 'Clarity', level: 1, notes: '' }] }],
};

/** Opens the sheet with only the given character saved in the browser, on the given tab. */
async function openWith(page: Page, data: unknown, panel = 'character') {
  await page.goto('fabula-ultima');
  const state = { version: 3, savedAt: Date.now(), activeId: 'e2e', characters: [{ id: 'e2e', data }] };
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [storageKey, JSON.stringify(state)]);
  await page.goto(`fabula-ultima/e2e?panel=${panel}`);
  await expect(page.locator('.conflict-bar-container')).toBeVisible();
}

const bar = (page: Page) => page.locator('.conflict-bar-container');

test('the conflict bar meets the bottom of the screen on a short tab and at the end of a long one', async ({
  page,
}) => {
  const height = page.viewportSize()?.height ?? 0;
  const bottom = async () => {
    const box = await bar(page).boundingBox();
    return box && Math.round(box.y + box.height);
  };

  await openWith(page, monk, 'notes');
  expect(await bottom()).toBe(height);

  await openWith(page, monk, 'character');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  expect(await bottom()).toBe(height);
});

test('the conflict bar never covers the end of a long tab', async ({ page }) => {
  await openWith(page, monk, 'character');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const last = page.locator('.fu-sheet-body .panel-container').last();
  const panel = await last.boundingBox();
  const barBox = await bar(page).boundingBox();
  expect(panel && barBox && panel.y + panel.height).toBeLessThanOrEqual(barBox?.y ?? 0);
});

test('a conflict and its turn survive a reload, and the Monk gains Resolve Beads', async ({ page }) => {
  await openWith(page, monk, 'soul-beads');
  await page.getByRole('button', { name: 'Start conflict' }).click();
  await page.getByRole('button', { name: 'Start turn' }).click();
  await expect(page.getByRole('group', { name: 'Core Beads: 3 of 4 marked' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Resolve Beads: 2 of 4 marked' })).toBeVisible();

  await page.reload();
  await expect(page.locator('.bar-row-state')).toHaveText(/Turn 1$/);
  await expect(page.getByRole('button', { name: 'End turn' })).toBeVisible();
});

test('the drawer opens under the bar, and damage is typed into a popup', async ({ page }) => {
  await openWith(page, monk);
  const drawer = page.getByRole('region', { name: 'Conflict details' });
  await expect(drawer).toBeHidden();
  await page.getByRole('button', { name: 'Show conflict details' }).click();
  await expect(drawer).toBeVisible();

  await drawer.getByRole('button', { name: 'Damage' }).click();
  await page.getByRole('dialog', { name: 'Damage to HP' }).getByRole('spinbutton').fill('5');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('img', { name: 'HP 36 of 41' }).first()).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);

  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
});

test('opening the drawer covers the page without moving it', async ({ page }) => {
  await openWith(page, monk, 'character');
  const panel = page.getByRole('heading', { name: 'Attributes & status effects' });
  const before = await panel.boundingBox();
  await page.getByRole('button', { name: 'Show conflict details' }).click();
  await expect(page.getByRole('region', { name: 'Conflict details' })).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect((await panel.boundingBox())?.y).toBe(before?.y);
});

test('the HP, MP and IP panel takes damage and healing from its − and + buttons', async ({ page }) => {
  await openWith(page, monk, 'character');
  const panel = page.locator('.points-panel-container');
  await panel.getByRole('button', { name: 'Damage' }).click();
  await page.getByRole('dialog', { name: 'Damage to HP' }).getByRole('spinbutton').fill('5');
  await page.keyboard.press('Enter');
  await expect(panel.getByLabel('Current HP')).toHaveValue('36');

  await panel.getByRole('button', { name: 'Use' }).click();
  await page.keyboard.press('Enter');
  await expect(panel.getByLabel('Current IP')).toHaveValue('3');
});

test('a tab’s menu duplicates the character and closes it, and opens on screen even at the largest text size', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('rpcs-display-settings', JSON.stringify({ theme: 'auto', scale: 1.3 })),
  );
  await openWith(page, monk);
  const tabs = page.getByRole('tablist', { name: 'Open characters' });

  await page.getByRole('button', { name: 'Options for Test Monk' }).click();
  const duplicate = page.getByRole('button', { name: 'Duplicate' });
  const box = await duplicate.boundingBox();
  const width = page.viewportSize()?.width ?? 0;
  expect(box && box.x >= 0 && box.x + box.width <= width).toBe(true);
  await duplicate.click();
  await expect(tabs.getByRole('tab', { name: 'Test Monk (copy)', selected: true })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Name', exact: true })).toHaveValue('Test Monk (copy)');

  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Options for Test Monk (copy)' }).click();
  await page.getByRole('button', { name: 'Close…' }).click();
  await expect(tabs.getByRole('tab')).toHaveText(['Test Monk']);
});

test('text boxes grow with their text, shrink back, and scroll past their largest size', async ({ page }) => {
  await openWith(page, monk, 'classes');
  const notes = page.getByRole('textbox', { name: /^Notes, / });
  const height = async () => (await notes.boundingBox())?.height ?? 0;
  const empty = await height();

  await notes.fill(Array.from({ length: 6 }, (_, i) => `Line ${i + 1}`).join('\n'));
  const six = await height();
  expect(six).toBeGreaterThan(empty * 2);
  expect(await notes.evaluate((el) => el.scrollHeight <= el.clientHeight)).toBe(true);

  await notes.fill(Array.from({ length: 80 }, (_, i) => `Line ${i + 1}`).join('\n'));
  const full = await height();
  expect(full).toBeGreaterThan(six);
  expect(full).toBeLessThanOrEqual((page.viewportSize()?.height ?? 0) * 0.6 + 1);
  expect(await notes.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);

  await notes.fill('');
  expect(await height()).toBe(empty);
});

test('picking a Heroic Skill fills in its page, with its notes on a line of their own', async ({ page }) => {
  await openWith(page, monk, 'classes');
  await page.getByRole('button', { name: 'Add Heroic Skill' }).click();
  await page.getByRole('combobox', { name: 'Heroic Skill, Heroic Skill 1' }).fill('Extra H');
  await page.getByRole('listbox').getByRole('option', { name: 'Extra HP' }).click();
  await expect(page.getByRole('textbox', { name: 'Page, Heroic Skill 1' })).toHaveValue('p. 235');

  const name = await page.getByRole('combobox', { name: 'Heroic Skill, Heroic Skill 1' }).boundingBox();
  const notes = await page.getByRole('textbox', { name: 'Notes, Heroic Skill 1' }).boundingBox();
  expect(notes && name && notes.y).toBeGreaterThan((name?.y ?? 0) + (name?.height ?? 0) - 1);
});

// Firefox scrolled the page when a growing text box shrank for a moment to measure its text.
test(
  'pressing Enter in a text box at the bottom of the page keeps the page where it is',
  { tag: '@firefox' },
  async ({ page }) => {
    const notes = `Choose a damage type.\n\n${'A long line of rules text, in your own words. '.repeat(8)}`;
    await openWith(
      page,
      { ...monk, heroicSkills: [{ name: 'Extra HP', source: ':other', page: '', notes }] },
      'classes',
    );
    const box = page.getByRole('textbox', { name: 'Notes, Heroic Skill 1' });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const { x, y, width } = (await box.boundingBox())!;
    // The end of the first line.
    await page.mouse.click(x + width - 8, y + 12);
    const before = await page.evaluate(() => window.scrollY);

    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
  },
);

test('your own status effects leave the dice alone, show in the drawer and end with a rest', async ({ page }) => {
  await openWith(page, monk, 'character');
  const panel = page.locator('.attributes-panel-container');
  await panel.getByRole('textbox', { name: 'New status effect' }).fill('Burning');
  await panel.getByRole('textbox', { name: 'New status effect' }).press('Enter');
  await expect(panel.getByRole('checkbox', { name: 'Burning' })).toBeChecked();
  await expect(panel.getByRole('textbox', { name: 'Dexterity current die' })).toHaveValue('d8');

  await bar(page).getByRole('button', { name: 'Show conflict details' }).click();
  const toggle = page.getByRole('region', { name: 'Conflict details' }).getByRole('button', { name: 'Burning' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(panel.getByRole('checkbox', { name: 'Burning' })).not.toBeChecked();
  await toggle.click();

  await bar(page).getByRole('button', { name: 'Rest' }).first().click();
  await expect(panel.getByRole('checkbox', { name: 'Burning' })).not.toBeChecked();
  await page.reload();
  await expect(panel.getByRole('checkbox', { name: 'Burning' })).toBeVisible();
});

test('the Classes panel lists each class with its level, and marks mastered ones', async ({ page }) => {
  const classes = [
    {
      name: 'Darkblade',
      skills: [
        { name: 'Agony', level: 3, notes: '' },
        { name: 'Dark Blade', level: 7, notes: '' },
      ],
    },
    { name: 'Spiritist', skills: [{ name: 'Ritual Spiritism', level: 4, notes: '' }] },
  ];
  await openWith(page, { identity: { name: 'Test' }, classes }, 'classes');
  const overview = page.getByRole('list', { name: 'Class levels' });
  await expect(overview.getByRole('listitem')).toHaveText([/Darkblade.*10 \/ 10 · Mastered/, /Spiritist.*4 \/ 10/]);
  // On a narrow screen the level tracks go, rather than the names being cut short.
  const cut = await overview.evaluate((list) =>
    [...list.querySelectorAll('li > span:first-child')].some((name) => name.scrollWidth > name.clientWidth),
  );
  expect(cut).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
