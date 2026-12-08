/**
 * Guards that Explore opens on discovery, not on a control panel.
 *
 * ## Why
 *
 * Explore defaulted to the `'Proximity filter search'` category AND rendered the
 * advanced filter panel unconditionally for that category. Those two facts
 * together meant the app's discovery screen, on first open, spent its entire
 * first viewport on selects and a distance slider. The people you came to
 * discover started below the fold.
 *
 * The panel is a drawer now: closed by default, opened from one row that also
 * says how many filters are on. A drawer that hides its own state would be
 * worse than an open panel, because you would have no way to tell why your
 * results changed — so the summary is part of the guard too.
 *
 * Run: npx tsx tests/explore-filters.test.ts
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Strip comments before asserting — a test that matches its own comment is a
 *  false pass, and that has bitten this repo before. */
function code(relativePath: string): string {
  return readFileSync(join(root, relativePath), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

const src = code('src/features/explore/components/ExploreTab.tsx');
// The advanced filter panel has its own file since ExploreTab was split.
const exploreFilterPanel = code('src/features/explore/components/sections/ExploreFilterPanel.tsx');

const results: { name: string; pass: boolean; detail: string }[] = [];
const check = (name: string, pass: boolean, detail = '') =>
  results.push({ name, pass, detail });

check(
  'the filter drawer starts closed',
  /const \[filtersOpen, setFiltersOpen\] = useState\(false\)/.test(src),
  'if this flips to true, Explore opens on a filter panel again',
);

check(
  'the advanced filter panel is gated on the drawer being open',
  exploreFilterPanel.includes("activeCategory === 'Proximity filter search' && filtersOpen &&") &&
    src.includes('<ExploreFilterPanel'),
  'the panel must not render just because the Proximity tab is selected',
);

check(
  'there is a control that opens the drawer',
  src.includes('setFiltersOpen(v => !v)') && src.includes('aria-expanded={filtersOpen}'),
);

check(
  'the closed drawer still reports how many filters are on',
  src.includes('activeFilterCount') && src.includes('filterSummary'),
  'a hidden filter you cannot see is a bug report waiting to happen',
);

check(
  'the search-bar slider icon opens filters instead of duplicating the Safety chip',
  /title="Filters"/.test(src),
  'Safety already has its own chip; the slider icon means "narrow this search"',
);

{
  // Both anchors must be real code, not comments — this file strips comments
  // before asserting, and an anchor inside a comment would compare -1 to -1
  // and pass for the wrong reason.
  const handleAt = src.indexOf('filterSummary');
  // The panel now lives in its own component, so the ordering that matters
  // is where that component is mounted relative to the handle.
  const panelAt = src.indexOf('<ExploreFilterPanel');
  check(
    'the filter row is above the results, not inside them',
    handleAt > -1 && panelAt > -1 && handleAt < panelAt,
    'the handle has to be reachable before the list begins',
  );
}

const failed = results.filter((r) => !r.pass);
for (const r of results) {
  if (r.pass) console.log(`  \x1b[32m✓\x1b[0m ${r.name}`);
  else console.log(`  \x1b[31m✗\x1b[0m ${r.name}${r.detail ? `\n      ${r.detail}` : ''}`);
}
const passed = results.length - failed.length;
console.log(`\nRESULT: ${passed} passed, ${failed.length} failed`);
process.exit(failed.length === 0 ? 0 : 1);
