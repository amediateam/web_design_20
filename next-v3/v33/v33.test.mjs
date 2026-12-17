import test from 'node:test';import assert from 'node:assert/strict';import {frames} from '../v31/flight.mjs';import {inspectLeaves} from './leaf.mjs';
const f=x=>inspectLeaves(frames(Buffer.from(x)));
test('optional child fields preserved',()=>{const x=f('0:{"c":["","download"],"t":{"t":{"s":"","h":1,"d":null,"c":"$Q1"}}}\n1:[["children",{"s":"download","h":0}]]\n');assert.equal(x.nodes.length,2);assert.equal(x.nodes[1].strict,false);assert.equal(x.leaves[0].type,'no-child-map')});
test('property reference',()=>{const x=f('0:{"t":{"t":{"s":"","c":"$Q1:a"}}}\n1:{"a":[["children",{"s":"__PAGE__"}]]}\n');assert.equal(x.nodes.length,2);assert.equal(x.refs[0].propertyDepth,1)});
test('lazy terminal is not executed',()=>{const x=f('0:{"t":{"t":{"s":"","c":"$Q1"}}}\n1:[["children","$L2"]]\n2:I[42,[],"default"]\n');assert.equal(x.leaves[0].targetTag,'I');assert.equal(x.leaves[0].type,'L')});
test('duplicate map keys rejected',()=>{const x=f('0:{"t":{"t":{"s":"","c":"$Q1"}}}\n1:[["children",null],["children",null]]\n');assert.equal(x.issues.length,1)});
test('cycle does not hang',()=>{const x=f('0:{"t":{"t":{"s":"","c":"$1"}}}\n1:"$1"\n');assert.equal(x.issues.length,1)});
