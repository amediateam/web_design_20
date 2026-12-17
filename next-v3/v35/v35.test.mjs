import test from 'node:test';import assert from 'node:assert/strict';import {sameAnchor,fieldSites,safeColor,strictCandidate} from './contracts.mjs';
test('equal bottom anchor requires ready and geometry',()=>{const a={ready:true,height:900,viewport:400,y:500,geometry:'a'};assert.equal(sameAnchor(a,{...a}),true);assert.equal(sameAnchor(a,{...a,y:499}),false);assert.equal(sameAnchor(a,{...a,ready:false}),false);assert.equal(sameAnchor(a,{...a,geometry:'b'}),false)});
test('field use context',()=>{const s='function f(a){return [a.s,a.h,a.d,a.c]}';assert.equal(fieldSites(s,[{start:0,end:s.length}]).length,4)});
test('no unrelated function site',()=>assert.equal(fieldSites('function f(a){return a.h}',[]).length,0));
test('safe color values only',()=>{assert.equal(safeColor('rgb(1, 2, 3)'),'rgb(1, 2, 3)');assert.equal(safeColor('url(x)'),null)});
test('strict no regression',()=>{const a={complete:true,fullDelta:0,bottomDelta:-1,roiDeltas:[0]};assert.equal(strictCandidate([a],1),true);assert.equal(strictCandidate([{...a,roiDeltas:[.000001]}],1),false);assert.equal(strictCandidate([a],2),false)});
