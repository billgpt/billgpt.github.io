import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { validateWorkouts } from '../dates.mjs';
import { contentIssues } from '../data-management.mjs';

const root = new URL('../',import.meta.url);
const output = new URL('dist/',root);
export const publicFiles = ['index.html','styles.css','app.js', 'freestyle.js','dates.mjs','workout-format.mjs','data/workouts.json','robots.txt','.nojekyll'];
const rows = validateWorkouts(JSON.parse(await readFile(new URL('data/workouts.json',root),'utf8')));
const issues=contentIssues(rows);
if(issues.length) throw new Error(issues.join('\n'));
await rm(output,{recursive:true,force:true});
for(const name of publicFiles) {
  const target=new URL(name,output);
  await mkdir(new URL('./',target),{recursive:true});
  await writeFile(target,await readFile(new URL(name,root)));
}
console.log(`Prepared ${publicFiles.length} public files in ${fileURLToPath(output)}`);
