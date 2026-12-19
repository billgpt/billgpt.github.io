import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
test('deployment includes only intended static files and no preview label', () => {
  const root=fileURLToPath(new URL('../',import.meta.url));
  execFileSync(process.execPath,['scripts/build-site.mjs'],{cwd:root});
  const files=readdirSync(new URL('../dist/',import.meta.url),{recursive:true}).sort();
  assert.deepEqual(files,['.nojekyll','app.js','data','data/workouts.json','dates.mjs','freestyle.js','index.html','robots.txt','styles.css','workout-format.mjs']);
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
  assert.doesNotMatch(html,/local preview|development preview|sample workouts/i);
  assert.match(html,/noindex, nofollow, noarchive/);
});
