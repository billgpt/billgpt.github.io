import { readFileSync, writeFileSync, readdirSync, existsSync, renameSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { easternToday, validDate, shiftDate, validateWorkouts } from '../dates.mjs';
import { prepareBatch, missingDates } from '../data-management.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const intended = ['README.md', 'data/workouts.json', 'index.html'];
const repository = 'billgpt/billgpt.github.io';
const read = name => readFileSync(resolve(root, name), 'utf8');
const json = name => {
    try { return JSON.parse(read(name)); }
    catch { throw new Error('Cannot read valid JSON input (contents suppressed).'); }
};
function run(command, args) {
    const env = { ...process.env };
    delete env.NODE_TEST_CONTEXT;
    try { return execFileSync(command, args, { cwd: root, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000 }).trim(); }
    catch { throw new Error(`${command === process.execPath ? 'node' : command.split('/').at(-1)} ${args.slice(0, 2).join(' ')} failed (output suppressed); investigate this check.`); }
}
const git = (...args) => run('git', args);
const gh = (...args) => run(existsSync(resolve(homedir(), '.local/bin/gh')) ? resolve(homedir(), '.local/bin/gh') : 'gh', args);
function atomic(name, text) {
    const target = resolve(root, name);
    const temporary = `${target}.${process.pid}.tmp`;
    try {
        writeFileSync(temporary, text, { flag: 'wx' });
        renameSync(temporary, target);
    } finally { if (existsSync(temporary)) unlinkSync(temporary); }
}
export function promptForDates(rows, template, through, from = rows.map(row => row.date).sort()[0]) {
    if (!from) throw new Error('Empty archive: supply --from YYYY-MM-DD.');
    const missing = missingDates(rows, from, through);
    if (!missing.length) return 'No missing dates in the requested range.\n';
    const body = template.match(/```text\n([\s\S]*?)\n```/)?.[1];
    if (!body || !body.includes('[START DATE]') || !body.includes('[END DATE]')) throw new Error('Prompt template placeholders missing.');
    const ranges = [];
    for (const date of missing) {
        const last = ranges.at(-1);
        if (last && shiftDate(last[1], 1) === date) last[1] = date;
        else ranges.push([date, date]);
    }
    return ranges.map(([start, end]) => body.replaceAll('[START DATE]', start).replaceAll('[END DATE]', end)).join('\n\n') + '\n';
}
export function releaseFiles(html, readme) {
    const version = html.match(/class="version">v(\d+\.\d+)</)?.[1];
    if (!version) throw new Error('Visible release version not found.');
    const [major, minor] = version.split('.');
    const next = `${major}.${Number(minor) + 1}`;
    if (html.split(`?v=${version}"`).length !== 4 || readme.split(`(v${version})`).length !== 2) throw new Error('Release version references disagree.');
    return [html.replaceAll(`?v=${version}"`, `?v=${next}"`).replace(`>v${version}<`, `>v${next}<`), readme.replace(`(v${version})`, `(v${next})`)];
}
function cleanCheckout() {
    if (git('branch', '--show-current') !== 'main') throw new Error('Routine publication requires main.');
    if (git('status', '--porcelain', '--untracked-files=all')) throw new Error('Repository has unrelated or pending changes; commit/review them separately. Keep input files outside the repository.');
    const allowed = new Set([`https://github.com/${repository}.git`, `https://github.com/${repository}`, `git@github.com:${repository}.git`]);
    for (const direction of [[], ['--push']]) {
        if (!allowed.has(git('remote', 'get-url', ...direction, '--all', 'origin'))) throw new Error('Unexpected production remote.');
    }
}
async function deployment(commit) {
    if (!/^[a-f0-9]{40}$/.test(commit)) throw new Error('Status requires a full commit SHA.');
    const runs = JSON.parse(gh('run', 'list', '--repo', repository, '--workflow', 'pages.yml', '--commit', commit, '--json', 'databaseId,status,conclusion', '--limit', '1'));
    const job = runs[0];
    if (!job || job.status !== 'completed') { console.log(`Commit: ${commit}. Deployment: pending; rerun status with this SHA.`); return; }
    if (job.conclusion !== 'success') throw new Error(`Deployment ${job.databaseId}: ${job.conclusion}. Commit: ${commit}; do not reimport.`);
    // Compare the entire public archive and versioned HTML, without printing either.
    for (const name of ['data/workouts.json', 'index.html']) {
        const response = await fetch(`https://billgpt.github.io/${name}?release=${commit}`, { signal: AbortSignal.timeout(20000), cache: 'no-store' });
        const expected = execFileSync('git', ['show', `${commit}:${name}`], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
        if (!response.ok || !Buffer.from(await response.arrayBuffer()).equals(expected)) throw new Error(`Deployment succeeded but live ${name} does not yet match commit ${commit}; retry status.`);
    }
    console.log(`Commit: ${commit}. Deployment: successful; live archive and version verified.`);
}
async function main() {
    const [command, ...args] = process.argv.slice(2);
    if (command === 'status' && args.length === 1) return deployment(args[0]);
    if (command === 'prompt') {
        const [through, flag, from] = args;
        if (!validDate(through) || (args.length !== 1 && (args.length !== 3 || flag !== '--from' || !validDate(from)))) throw new Error('Use prompt YYYY-MM-DD [--from YYYY-MM-DD].');
        // Read descriptions only in process memory; emit solely the substituted static template.
        const rows = validateWorkouts(json('data/workouts.json')).map(({ date }) => ({ date }));
        process.stdout.write(promptForDates(rows, read('WORKOUT_EXPORT_PROMPT.md'), through, from));
        return;
    }
    if (command !== 'import' || !args[0]) throw new Error('Use prompt THROUGH, import FILE [--replace-dates] [--through DATE] [--publish], or status COMMIT.');
    const input = resolve(args.shift());
    let publish = false, mode = 'append', through;
    const seen = new Set();
    while (args.length) {
        const flag = args.shift();
        if (seen.has(flag)) throw new Error('Duplicate option.');
        seen.add(flag);
        if (flag === '--publish') publish = true;
        else if (flag === '--replace-dates') mode = 'replace-dates';
        else if (flag === '--through' && validDate(args[0])) through = args.shift();
        else throw new Error('Invalid import option.');
    }
    const existing = validateWorkouts(json('data/workouts.json'));
    const incoming = validateWorkouts(json(input));
    if (!incoming.length) throw new Error('Empty batch.');
    const result = prepareBatch(existing, incoming, mode);
    const start = result[0].date;
    const end = [easternToday(), result.at(-1).date, through].filter(Boolean).sort().at(-1);
    const gaps = missingDates(result, start, end);
    if (gaps.length) throw new Error(`Coverage failed: ${gaps.length} missing dates; first ${gaps.slice(0, 5).join(', ')}.`);
    if (JSON.stringify(existing) === JSON.stringify(result)) throw new Error('No archive changes.');
    const dates = incoming.map(row => row.date).sort();
    console.log(`Imported coverage: ${dates[0]} to ${dates.at(-1)}; ${incoming.length} workouts. Archive: ${result.length}; no gaps ${start} to ${end}.`);
    if (!publish) { console.log('Validation: passed. Dry run only. Commit: none. Deployment: not requested.'); return; }
    cleanCheckout();
    git('fetch', 'origin', 'main');
    const head = git('rev-parse', 'HEAD');
    if (head !== git('rev-parse', 'refs/remotes/origin/main')) throw new Error('Local main differs from origin/main; review/sync pending commits separately.');
    const originals = new Map(intended.map(name => [name, read(name)]));
    const [html, readme] = releaseFiles(originals.get('index.html'), originals.get('README.md'));
    let committed = false;
    try {
        atomic('data/workouts.json', JSON.stringify(result, null, 2) + '\n');
        atomic('index.html', html);
        atomic('README.md', readme);
        run(process.execPath, ['--test', ...readdirSync(resolve(root, 'tests')).filter(name => name.endsWith('.test.mjs')).map(name => `tests/${name}`)]);
        run(process.execPath, ['scripts/workouts.mjs', 'check']);
        for (const name of ['app.js', 'freestyle.js', 'dates.mjs', 'data-management.mjs', 'workout-format.mjs', ...readdirSync(resolve(root, 'scripts')).filter(name => name.endsWith('.mjs')).map(name => `scripts/${name}`)]) run(process.execPath, ['--check', name]);
        // The publication test already builds and verifies the public-file allowlist.
        if (git('rev-parse', 'HEAD') !== head) throw new Error('HEAD changed during validation.');
        const changed = git('diff', '--name-only').split('\n').sort();
        if (JSON.stringify(changed) !== JSON.stringify(intended) || git('diff', '--cached', '--name-only') || git('ls-files', '--others', '--exclude-standard')) throw new Error('Unexpected repository changes during validation.');
        git('diff', '--check');
        git('add', '--', ...intended);
        git('commit', '-m', `Publish workouts ${dates[0]} through ${dates.at(-1)}`);
        committed = true;
    } catch (error) {
        if (!committed && git('rev-parse', 'HEAD') === head) {
            git('reset', '--quiet', 'HEAD', '--', ...intended);
            for (const [name, value] of originals) atomic(name, value);
        }
        throw error;
    }
    const commit = git('rev-parse', 'HEAD');
    console.log(`Validation: passed (tests, archive, syntax, public files). Commit: ${commit}.`);
    try { git('push', 'origin', 'HEAD:refs/heads/main'); }
    catch { throw new Error(`Push failed or uncertain. Local commit ${commit} retained; inspect remote before retrying push, do not reimport.`); }
    console.log('Deployment: push accepted.');
    await deployment(commit);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main().catch(error => {
        // Never echo JSON parser excerpts or full validator output.
        console.error(`Error: ${error.message.split('\n').slice(0, 5).join('\n').slice(0, 1200)}`);
        process.exitCode = 1;
    });
}
