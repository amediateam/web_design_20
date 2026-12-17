import test from 'node:test';import assert from 'node:assert/strict';import {frames,inspectHTML} from './flight.mjs';
const wrap=s=>'<script>self.__next_f.push([1,'+JSON.stringify(s)+'])</script>';
test('anonymous hint does not terminate stream',()=>{const b=Buffer.from('1:I[1,[],"default"]\n:HL["x","style"]\n2:I[2,[],"default"]\n');assert.equal(frames(b,{allowEmptyId:false}).error.emptyIdColon,true);assert.equal(frames(b).rows.length,3);assert.equal(inspectHTML(wrap(b.toString())).imports.length,2)});
test('UTF8 length counts bytes and embedded newlines',()=>{const b=Buffer.from('1:T5,é\nxx2:I[2,[],"default"]\n');assert.equal(frames(b).rows.length,2);assert.equal(frames(b).error,null)});
test('binary length frame',()=>{const b=Buffer.concat([Buffer.from('1:o3,'),Buffer.from([255,10,0]),Buffer.from('2:I[3,[],"default"]\n')]);assert.equal(frames(b).rows.length,2)});
test('truncated frame rejected',()=>assert.equal(frames(Buffer.from('1:T9,abc')).error.kind,'truncated-length'));
test('root tree from f path',()=>{const s='0:'+JSON.stringify({f:[[['',{children:['privacy',{children:['__PAGE__',{}]}]}],null]]})+'\n';assert.equal(inspectHTML(wrap(s)).trees[0].tree.slots.children.segment,'privacy')});
test('multiple script parts',()=>{const s=wrap('1:I[1,')+wrap('[],"default"]\n');assert.equal(inspectHTML(s).imports.length,1)});
test('missing terminator rejected',()=>assert.equal(frames(Buffer.from('1:I[]')).error.kind,'missing-newline'));
