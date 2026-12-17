import test from 'node:test';import assert from 'node:assert/strict';import {frames} from '../v31/flight.mjs';import {typedTree} from './typed-tree.mjs';
const f=x=>frames(Buffer.from(x));
test('typed Map children are traversed structurally',()=>{const r=typedTree(f('0:{"c":["","download"],"t":{"t":{"s":"","h":1,"d":null,"c":"$Q1"}}}\n1:[["children",{"s":"download","h":0,"d":null,"c":null}]]\n'));assert.equal(r.nodes.length,2);assert.equal(r.nodes[0].childrenKind,'map');assert.equal(r.nodes[1].segment,'download')});
test('invalid map is not accepted as route tree',()=>{const r=typedTree(f('0:{"t":{"t":{"s":"","h":1,"d":null,"c":"$Q1"}}}\n1:["children"]\n'));assert.equal(r.nodes.length,1);assert.ok(r.issues.some(x=>x.kind==='invalid-map-shape'))});
test('lazy reference is not executed or invented',()=>{const r=typedTree(f('0:{"t":{"t":{"s":"","h":1,"d":null,"c":"$L1"}}}\n1:I[99,[],"default"]\n'));assert.equal(r.nodes[0].childrenKind,'L');assert.equal(r.refs[0].targetTag,'I')});
