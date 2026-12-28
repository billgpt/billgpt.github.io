import test from 'node:test';
import assert from 'node:assert/strict';
import { validateWorkouts } from '../dates.mjs';
import { prepareBatch, contentIssues, missingDates } from '../data-management.mjs';
const row = (date,text='300 easy\n\n3 rounds\n    4x50 @ 1:00\n') => ({date,totalDistance:'900 yards',pool:'Short course yards',text});
test('append rejects collisions; replace-dates preserves archive; replace-all removes omitted dates', () => {
  const existing=[row('2026-12-01'),row('2026-12-02')];
  assert.throws(()=>prepareBatch(existing,[row('2026-12-01')],'append'),/Duplicate/);
  assert.throws(()=>prepareBatch(existing,[row('2026-12-03'),row('2026-12-03')],'append'));
  const text='400 easy\n\nPull\n    2x100 @ 2:00\n';
  const result=prepareBatch(existing,[row('2026-12-02',text),row('2026-12-03')],'replace-dates');
  assert.equal(result.length,3);
  assert.equal(result[0].text,existing[0].text);
  assert.equal(result[1].text,text);
  assert.equal(existing[1].text,existing[0].text);
  assert.equal(prepareBatch(existing,[row('2026-12-03')],'replace-all').length,1);
});
test('strict fields, types, pool and calendar validation', () => {
  for (const invalid of [ {...row('2026-12-01'),notes:'private'}, {...row('2026-12-01'),text:3}, {...row('2026-12-01'),pool:'meters'}, row('2026-02-30') ]) assert.throws(()=>validateWorkouts([invalid]));
});
test('optional LCM imports preserve SCY and replace only the matching pool', () => {
  const scy = row('2026-12-20');
  const lcm = { ...scy, pool: 'Long course meters', totalDistance: '1,000 meters', text: 'LCM fixture' };
  const both = prepareBatch([scy], [lcm], 'append');
  assert.deepEqual(both, [scy, lcm]);
  assert.deepEqual(prepareBatch([], [lcm, scy], 'replace-all'), both);
  assert.deepEqual(missingDates(both, scy.date, scy.date), []);
  const replacement = { ...lcm, text: 'New fixture' };
  assert.deepEqual(prepareBatch(both, [replacement], 'replace-dates'), [scy, replacement]);
  assert.throws(() => prepareBatch(both, [lcm], 'append'), /Duplicate/);
  assert.throws(() => prepareBatch([scy], [lcm, lcm], 'replace-dates'), /duplicate/);
  assert.throws(() => prepareBatch([], [lcm], 'append'), /requires an SCY/);
  assert.throws(() => prepareBatch(both, [lcm], 'replace-all'), /requires an SCY/);
  assert.throws(() => validateWorkouts([scy, { ...lcm, totalDistance: scy.totalDistance }]));
  assert.throws(() => validateWorkouts([{ ...scy, totalDistance: lcm.totalDistance }]));
});
test('internal metadata and bad indentation are rejected without rewriting', () => {
  for (const text of ['300 easy\nSources: example','300 easy\nValidation notes: passed','300 easy\n    https://example.com','300 easy\n  4x50']) {
    const input=row('2026-12-01',text);
    assert.ok(contentIssues([input]).length);
    assert.throws(()=>prepareBatch([], [input],'append'));
    assert.equal(input.text,text);
  }
});
test('gaps include both endpoints and leap dates', () => {
  assert.deepEqual(missingDates([row('2024-02-28')],'2024-02-28','2024-03-01'),['2024-02-29','2024-03-01']);
  assert.deepEqual(missingDates([row('2026-12-01')],'2026-12-01','2026-12-01'),[]);
});
