import test from 'node:test';import assert from 'node:assert/strict';import {pixelBounds,deviceBox,gate} from './raster.mjs';import {fieldEvidence} from './fields.mjs';
test('bounds detect changed RGB pixels',()=>{const a={width:2,height:1,data:Buffer.from([0,0,0,255,0,0,0,255])},b={...a,data:Buffer.from([0,0,0,0,1,0,0,255])};assert.deepEqual(pixelBounds(a,b),{count:1,box:{x:1,y:0,w:1,h:1}})});
test('device coordinates scale without early rounding',()=>assert.deepEqual(deviceBox({x:.25,y:1,w:2,h:3},3),{x:.75,y:3,w:6,h:9}));
test('strict gate rejects incomplete or nonexact',()=>{assert.equal(gate([{exact:true}],2),false);assert.equal(gate([{exact:false}],1),false);assert.equal(gate([{exact:true}],1),true)});
test('same binding field cluster and mask',()=>{const x=fieldEvidence('function f(a){return [a.s,a.d,a.c,a.h&512]}');assert.equal(x.candidates.length,1);assert.equal(x.masks[0].value,512)});
test('different bindings do not merge',()=>assert.equal(fieldEvidence('function f(a,b){return [a.s,a.d,b.c,b.h]}').candidates.length,0));
