import { readFile, writeFile, rename, unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { easternToday, validateWorkouts, workoutKey, SCY } from '../dates.mjs';
import { contentIssues, prepareBatch, missingDates } from '../data-management.mjs';

const archive = fileURLToPath(new URL('../data/workouts.json', import.meta.url));
const [mode = 'check', ...args] = process.argv.slice(2);
try {
  const flags = new Map();
  let input;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--write') flags.set(arg,true);
    else if (['--from','--through'].includes(arg) && args[i+1] && !args[i+1].startsWith('--')) flags.set(arg,args[++i]);
    else if (!arg.startsWith('--') && !input) input = arg;
    else throw new Error(`Invalid argument: ${arg}`);
  }
  if (!['check','append','replace-dates','replace-all'].includes(mode)) throw new Error('Use check, append, replace-dates, or replace-all.');
  if (mode === 'check' && (input || flags.has('--write'))) throw new Error('check takes no input file or --write.');
  if (mode !== 'check' && !input) throw new Error('An input JSON file is required.');
  const existing = validateWorkouts(JSON.parse(await readFile(archive,'utf8')));
  const incoming = input ? JSON.parse(await readFile(resolve(input),'utf8')) : null;
  const result = incoming ? prepareBatch(existing,incoming,mode) : existing;
  const issues = contentIssues(result);
  if (issues.length) throw new Error(issues.join('\n'));
  const sorted = result.filter(row => row.pool === SCY).map(row => row.date).sort();
  const from = flags.get('--from') || sorted[0];
  const through = flags.get('--through') || [easternToday(),sorted.at(-1)].filter(Boolean).sort().at(-1);
  const missing = from ? missingDates(result,from,through) : [];
  console.log(`${result.length} valid workouts (${sorted.length} SCY, ${result.length - sorted.length} LCM). Range: ${sorted[0] || 'empty'} to ${sorted.at(-1) || 'empty'}.`);
  console.log(`Missing dates (${from || 'no start'} to ${through}): ${missing.join(', ') || 'none'}`);
  if (incoming) {
    const oldKeys = new Set(existing.map(workoutKey));
    const matches = incoming.filter(row => oldKeys.has(workoutKey(row))).length;
    console.log(`Batch: ${incoming.length} workouts; ${incoming.length - matches} new, ${matches} matching date and pool. Mode: ${mode}.`);
    console.log('Content strings are preserved exactly; review the batch for titles, jokes and invented labels before applying.');
    if (flags.has('--write')) {
      const temporary = `${archive}.${process.pid}.tmp`;
      try {
        await writeFile(temporary,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
        await rename(temporary,archive);
      } finally { await unlink(temporary).catch(()=>{}); }
      console.log('Archive updated.');
    } else console.log('Dry run only. Use --write to apply this reviewed batch.');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
