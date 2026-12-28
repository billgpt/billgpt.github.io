import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { promptForDates, releaseFiles } from '../scripts/routine.mjs';
import { easternToday, shiftDate } from '../dates.mjs';

const source = new URL('../', import.meta.url);
const row = (date, text = '100 easy\n\nPull\n    4x50\n') => ({ date, totalDistance: '300 yards', pool: 'Short course yards', text });
test('static prompt fills only missing contiguous ranges; no workout descriptions escape', () => {
    const template = readFileSync(new URL('WORKOUT_EXPORT_PROMPT.md', source), 'utf8');
    const rows = [row('2026-12-01', 'PRIVATE DESCRIPTION'), row('2026-12-03')];
    const output = promptForDates(rows, template, '2026-12-05');
    const body = template.match(/```text\n([\s\S]*?)\n```/)[1];
    assert.equal(output, body.replace('[START DATE]', '2026-12-02').replace('[END DATE]', '2026-12-02') + '\n\n' + body.replace('[START DATE]', '2026-12-04').replace('[END DATE]', '2026-12-05') + '\n');
    assert.doesNotMatch(output, /PRIVATE DESCRIPTION/);
    assert.match(promptForDates([row('2026-12-01')], template, '2026-12-01'), /No missing/);
    assert.throws(() => promptForDates([], template, '2026-12-01'), /--from/);
    assert.match(promptForDates([], template, '2026-12-01', '2026-12-01'), /2026-12-01–2026-12-01/);
});
test('release references advance together and mismatches fail', () => {
    const html = '<link href="styles.css?v=0.9"><script src="app.js?v=0.9"></script><script src="freestyle.js?v=0.9"></script><span class="version">v0.9</span>';
    const [next, readme] = releaseFiles(html, 'version (v0.9)');
    assert.equal((next.match(/0\.10/g) || []).length, 4);
    assert.equal(readme, 'version (v0.10)');
    const [majorHtml, majorReadme] = releaseFiles(html.replaceAll('0.9', '1.0'), 'version (v1.0)');
    assert.equal(majorHtml, html.replaceAll('0.9', '1.1'));
    assert.equal(majorReadme, 'version (v1.1)');
    assert.throws(() => releaseFiles(html, 'version (v0.8)'), /disagree/);
});
function fixture(t, failing = false) {
    const dir = mkdtempSync(resolve(tmpdir(), 'workout-routine-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    for (const name of ['scripts', 'dates.mjs', 'data-management.mjs', 'workout-format.mjs', 'app.js', 'freestyle.js', 'styles.css', 'index.html', 'README.md', 'WORKOUT_EXPORT_PROMPT.md', 'robots.txt', '.nojekyll', '.gitignore']) cpSync(new URL(name, source), resolve(dir, name), { recursive: true });
    mkdirSync(resolve(dir, 'data'));
    mkdirSync(resolve(dir, 'tests'));
    writeFileSync(resolve(dir, 'tests/check.test.mjs'), failing ? 'throw new Error("test failure");' : 'import test from "node:test"; test("fixture", () => {});');
    cpSync(new URL('tests/publication.test.mjs', source), resolve(dir, 'tests/publication.test.mjs'));
    const today = easternToday();
    const original = [row(today)];
    writeFileSync(resolve(dir, 'data/workouts.json'), JSON.stringify(original, null, 2) + '\n');
    const input = resolve(dir, '../', `${dir.split('/').at(-1)}-batch.json`);
    t.after(() => rmSync(input, { force: true }));
    writeFileSync(input, JSON.stringify([row(shiftDate(today, 1))]));
    const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    git('init', '-b', 'main');
    git('config', 'user.name', 'Test');
    git('config', 'user.email', 'test@example.invalid');
    git('add', '.'); git('commit', '-m', 'Baseline');
    git('remote', 'add', 'origin', 'https://github.com/billgpt/billgpt.github.io.git');
    git('update-ref', 'refs/remotes/origin/main', 'HEAD');
    // Only fetch/push are stubbed; all staging, diff and commits use real local Git.
    const bin = resolve(dir, '.git', 'test-bin'); mkdirSync(bin);
    const realGit = execFileSync('which', ['git'], { encoding: 'utf8' }).trim();
    writeFileSync(resolve(bin, 'git'), `#!/bin/sh\ncase "$1" in fetch) exit 0;; push) exit 1;; esac\nexec '${realGit}' "$@"\n`, { mode: 0o755 });
    const cli = (...args) => spawnSync(process.execPath, ['scripts/routine.mjs', ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } });
    return { dir, input, cli, git, original, today };
}
test('dry run is read-only, rejects conflicts, gaps and malformed input without text dumps', t => {
    const f = fixture(t);
    assert.equal(f.cli('import', f.input).status, 0);
    assert.equal(f.git('status', '--porcelain'), '');
    for (const batch of [[row(f.today)], [row(shiftDate(f.today, 2))], [row(shiftDate(f.today, 1), 'Sources: SECRET')]]) {
        writeFileSync(f.input, JSON.stringify(batch));
        const result = f.cli('import', f.input);
        assert.equal(result.status, 1);
        assert.doesNotMatch(result.stderr, /SECRET/);
    }
    writeFileSync(f.input, '{ SECRET BAD JSON');
    assert.doesNotMatch(f.cli('import', f.input).stderr, /SECRET/);
    assert.equal(f.git('status', '--porcelain'), '');
});
test('publication refuses unrelated files and unpublished commits', t => {
    const f = fixture(t);
    writeFileSync(resolve(f.dir, 'unrelated.txt'), 'private');
    assert.match(f.cli('import', f.input, '--publish').stderr, /pending changes/);
    f.git('add', '.'); f.git('commit', '-m', 'Unpublished work');
    assert.match(f.cli('import', f.input, '--publish').stderr, /differs from/);
});
test('routine accepts an LCM-only batch for an existing SCY date', t => {
    const f = fixture(t);
    const lcm = { ...f.original[0], pool: 'Long course meters', totalDistance: '300 meters', text: 'LCM fixture' };
    writeFileSync(f.input, JSON.stringify([lcm]));
    const result = f.cli('import', f.input);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Archive: 2; no gaps/);
    assert.equal(f.git('status', '--porcelain'), '');
});
test('failed checks restore release files and index without changing HEAD', t => {
    const f = fixture(t, true);
    const before = f.git('rev-parse', 'HEAD');
    assert.match(f.cli('import', f.input, '--publish').stderr, /failed/);
    assert.equal(f.git('rev-parse', 'HEAD'), before);
    assert.equal(f.git('status', '--porcelain'), '');
});
test('successful checks commit only intended files, preserving exact historical and incoming text', t => {
    const f = fixture(t);
    // The stubbed push fails after a real local commit; no network/gh operations run.
    const result = f.cli('import', f.input, '--publish');
    assert.match(result.stderr, /Local commit .* retained/);
    assert.equal(f.git('status', '--porcelain'), '');
    assert.deepEqual(f.git('diff-tree', '--no-commit-id', '--name-only', '-r', 'HEAD').split('\n'), ['README.md', 'data/workouts.json', 'index.html']);
    const archive = JSON.parse(readFileSync(resolve(f.dir, 'data/workouts.json'), 'utf8'));
    assert.deepEqual(archive[0], f.original[0]);
    assert.deepEqual(archive[1], JSON.parse(readFileSync(f.input, 'utf8'))[0]);
});

test('publication refuses wrong branch, wrong remote and staged unrelated changes', t => {
    const f = fixture(t);
    f.git('switch', '-c', 'development');
    assert.match(f.cli('import', f.input, '--publish').stderr, /requires main/);
    f.git('switch', 'main');
    f.git('remote', 'set-url', 'origin', 'https://example.invalid/other.git');
    assert.match(f.cli('import', f.input, '--publish').stderr, /Unexpected production remote/);
    f.git('remote', 'set-url', 'origin', 'https://github.com/billgpt/billgpt.github.io.git');
    writeFileSync(resolve(f.dir, 'styles.css'), 'unrelated edit');
    f.git('add', 'styles.css');
    assert.match(f.cli('import', f.input, '--publish').stderr, /pending changes/);
    assert.equal(f.git('diff', '--cached', '--name-only'), 'styles.css');
});
