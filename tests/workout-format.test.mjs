import test from 'node:test';
import assert from 'node:assert/strict';
import { workoutBlocks } from '../workout-format.mjs';
test('blank lines separate sets and nested lines retain indent and punctuation', () => {
  const blocks = workoutBlocks('300 easy\n\nexchange one\n    75 free @ 1:20\n    4 × 150 steady\n        Rest :20\n\n175 easy\n');
  assert.equal(blocks.length,3);
  assert.equal(blocks[1][0].heading,true);
  assert.equal(blocks[1][1].heading,false);
  assert.equal(blocks[1][2].heading,true);
  assert.equal(blocks[1][3].indent,8);
  assert.equal(blocks[1][2].text,'4 × 150 steady');
});
test('plain lines including HTML-like text stay literal', () => {
  assert.deepEqual(workoutBlocks('4x50 <smooth>\n50 easy'),[[
    {indent:0,text:'4x50 <smooth>',heading:false},
    {indent:0,text:'50 easy',heading:false}
  ]]);
});
