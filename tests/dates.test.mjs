import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { easternToday, validDate, shiftDate, validateWorkouts, workoutText } from '../dates.mjs';
test('Eastern dates around midnight and DST boundaries', () => {
  for (const [instant, expected] of [
    ['2026-12-17T04:59:59Z','2026-12-16'], ['2026-12-17T05:00:00Z','2026-12-17'],
    ['2026-07-01T03:59:59Z','2026-06-30'], ['2026-07-01T04:00:00Z','2026-07-01'],
    ['2026-03-08T06:59:59Z','2026-03-08'], ['2026-03-08T07:00:00Z','2026-03-08'],
    ['2026-11-01T05:59:59Z','2026-11-01'], ['2026-11-01T06:00:00Z','2026-11-01']
  ]) assert.equal(easternToday(new Date(instant)), expected);
});
test('calendar validation and navigation', () => {
  for (const invalid of ['2026-02-29','2026-04-31','2026-13-01','bad','2026-1-01','0000-01-01']) assert.equal(validDate(invalid), false);
  assert.equal(validDate('2024-02-29'),true);
  assert.equal(shiftDate('2024-03-01',-1),'2024-02-29');
  assert.equal(shiftDate('2026-01-01',-1),'2025-12-31');
  assert.equal(shiftDate('2026-03-08',1),'2026-03-09');
});
const rows = JSON.parse(readFileSync(new URL('../data/workouts.json',import.meta.url),'utf8'));
test('workout archive is valid and nonempty', () => {
  assert.equal(validateWorkouts(rows),rows);
  assert.ok(rows.length > 0);
  assert.ok(rows.every(row => row.pool === 'Short course yards'));
});
test('validator rejects duplicate dates and missing fields', () => {
  assert.throws(()=>validateWorkouts([...rows,rows[0]]));
  assert.throws(()=>validateWorkouts([{date:'2026-12-17'}]));
});
test('copy includes metadata and preserves exact workout whitespace', () => {
  for (const row of rows) {
    const text = workoutText(row);
    assert.ok(text.startsWith('Masters Workouts\n'));
    assert.ok(text.includes(row.totalDistance));
    assert.ok(text.includes(row.pool));
    assert.equal(text.slice(text.indexOf('\n\n')+2),row.text);
  }
});

test('published archive has exactly four fields and no internal source footers', () => {
  for (const row of rows) {
    assert.deepEqual(Object.keys(row).sort(), ['date','pool','text','totalDistance']);
    assert.doesNotMatch(row.text, /(?:^|\n)\s*(?:Sources?|Adapted|Validation(?: notes?)?|Generation(?: notes?)?):|strava[- :/]*\d+/i);
  }
});
