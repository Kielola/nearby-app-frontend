/**
 * Guards the map centre against taking the Radar screen down.
 *
 * ## What was wrong
 *
 * Radar threw, inside google.maps, before anything could paint:
 *
 *   InvalidValueError: setCenter: not a LatLng or LatLngLiteral with finite
 *   coordinates
 *
 * The centre was `userCoords || selectedPreset.coords`, and both sides of that
 * expression were read straight out of `localStorage` with `JSON.parse` and no
 * shape check. Anything that is not an object with two finite numbers is enough
 * to throw — `{}`, a partial object, `{"lat":null}`, `{"lat":"6.5"}`, or a
 * preset saved by an older build before its coordinates were resolved. Because
 * the failure happens in the map constructor, one bad stored value means the
 * user never sees Radar again, on every load, until they clear site data.
 *
 * The same class of value also reached marker positions and `panTo`, so a
 * single API row with `latitude` as a string could throw in the same way.
 *
 * The fix validates at every boundary: storage read, preset read, the value
 * passed into the map, and each neighbour's coordinates. Bad values are dropped
 * (and the bad storage key removed) instead of being painted.
 *
 * Run: npx tsx tests/map-coords.test.ts
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { toLatLng, isValidLatLng } from '../src/features/maps/coords';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');

/** Strip comments: a test that matches its own explanatory comment is a false pass. */
function code(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

const map = code(read('src/features/maps/components/GoogleMapIntegration.tsx'));
const profileState = code(read('src/features/profile/hooks/useProfileState.ts'));
const controller = code(read('src/app/hooks/useNearbyController.ts'));

const results: { name: string; pass: boolean; detail: string }[] = [];
const check = (name: string, pass: boolean, detail = '') =>
  results.push({ name, pass, detail });

// ── 1. the guard itself ─────────────────────────────────────────────────────
const good = { lat: 6.5244, lng: 3.3792 };
check(
  'accepts a real coordinate pair',
  isValidLatLng(good) && toLatLng(good)!.lat === 6.5244,
  'the ordinary case must keep working',
);

const badValues: Array<[string, unknown]> = [
  ['null', null],
  ['undefined', undefined],
  ['an empty object', {}],
  ['lat only', { lat: 6.5 }],
  ['lng only', { lng: 3.3 }],
  ['NaN lat', { lat: NaN, lng: 3.3 }],
  ['Infinity lng', { lat: 6.5, lng: Infinity }],
  ['null lat', { lat: null, lng: 3.3 }],
  ['blank string lat', { lat: '', lng: 3.3 }],
  ['non-numeric string', { lat: 'abc', lng: 3.3 }],
  ['a bare string', '6.5244,3.3792'],
  ['a number', 42],
  ['lat out of range', { lat: 91, lng: 3.3 }],
  ['lng out of range', { lat: 6.5, lng: 181 }],
];
for (const [label, value] of badValues) {
  check(
    `rejects ${label}`,
    toLatLng(value) === null,
    'google.maps throws on all of these, and the throw happens before first paint',
  );
}

check(
  'accepts numeric strings, because JSON round-trips can produce them',
  toLatLng({ lat: '6.5244', lng: '3.3792' }) !== null,
  'a stored coordinate written as a string is still a usable coordinate',
);

check(
  'accepts latitude/longitude naming from API payloads',
  toLatLng({ latitude: 6.5244, longitude: 3.3792 }) !== null,
  'the backend row names these fields latitude/longitude',
);

// ── 2. storage reads are validated ──────────────────────────────────────────
check(
  'stored user coordinates are validated before they become state',
  /localStorage\.getItem\('nearby_last_user_coords'\)[\s\S]{0,400}toLatLng\(/.test(profileState),
  'raw JSON.parse output was going straight into state',
);

check(
  'a bad stored coordinate pair is removed',
  profileState.includes("removeItem('nearby_last_user_coords')"),
  'otherwise the same bad value crashes every load and the user cannot self-recover',
);

check(
  'a stored location preset is checked for usable coordinates',
  /parsed && !parsed\.isPlaceholder && toLatLng\(parsed\.coords\)/.test(controller),
  'a preset without coordinates was used as the map centre',
);

check(
  'a preset with no usable coordinates is discarded',
  controller.includes("removeItem('nearby_selected_preset')"),
  'keeping it would mean the placeholder rule never gets a chance to apply',
);

// ── 3. the map only ever receives a validated centre ────────────────────────
check(
  'the component derives one validated centre from the prop',
  /const activeCoords = useMemo<LatLng>\(\s*\(\) => toLatLng\(rawActiveCoords\) \?\? UNKNOWN_LOCATION\.coords/.test(
    map,
  ),
  'every consumer downstream — map, markers, routes, panTo — reads this value',
);

check(
  'the raw prop is not used anywhere else',
  (map.match(/rawActiveCoords/g) || []).length === 3,
  'it should appear only in the destructuring, the validated memo and its dependency list',
);

check(
  'neighbour coordinates are validated and can be skipped',
  /getNeighborCoords = \(nb: Neighbor\): LatLng \| null/.test(map) &&
    map.includes('return toLatLng({ lat, lng });'),
  'a string latitude on one API row should drop that pin, not the whole map',
);

check(
  'every marker layer skips a neighbour with no usable position',
  (map.match(/if \(!pos\) (return;|return null;)/g) || []).length >= 2,
  'the Leaflet pin loop and the Google pin loop both render positions',
);

check(
  'the search result is validated before it is panned to and stored',
  map.includes('const searched = toLatLng({ lat: latitude, lng: longitude });') &&
    map.includes('map.panTo(searched);'),
  'parseFloat of a missing Nominatim field is NaN, which throws in panTo',
);

check(
  'no unvalidated literal coordinate object is passed to panTo',
  !/map\.panTo\(\{ lat:/.test(map),
  'panTo has the same finite-number requirement as setCenter',
);

// ── Report ──────────────────────────────────────────────────────────────────
const failed = results.filter((r) => !r.pass);
for (const r of results) {
  if (r.pass) console.log(`  \x1b[32m✓\x1b[0m ${r.name}`);
  else console.log(`  \x1b[31m✗\x1b[0m ${r.name}${r.detail ? `\n      ${r.detail}` : ''}`);
}
const passed = results.length - failed.length;
console.log(`\nRESULT: ${passed} passed, ${failed.length} failed`);
process.exit(failed.length === 0 ? 0 : 1);
