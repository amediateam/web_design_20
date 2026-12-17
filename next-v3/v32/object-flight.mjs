import {parse} from 'acorn';
import {simple} from 'acorn-walk';
import {parse as html} from 'parse5';
import {frames,inspectHTML} from '../v31/flight.mjs';
const safeSegment=s=>typeof s==='string'&&/^(?:|\/|download|privacy|__PAGE__|__DEFAULT__|_not-found|\([a-zA-Z0-9_-]+\))$/.test(s);
const safeKey=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,60}$/.test(s);
export function extract(source){const parts=[];function visit(n){if(n.nodeName==='script'){const s=(n.childNodes??[]).map(x=>x.value??'').join('');if(s.includes('__next_f'))try{simple(parse(s,{ecmaVersion:'latest'}),{CallExpression(c){const a=c.arguments[0];if(c.callee.type==='MemberExpression'&&c.callee.property.name==='push'&&s.slice(c.callee.object.start,c.callee.object.end).includes('__next_f')&&a?.type==='ArrayExpression'){const t=a.elements[0]?.value,v=a.elements[1]?.value;if(t===1&&typeof v==='string')parts.push(Buffer.from(v));if(t===3&&typeof v==='string')parts.push(Buffer.from(v,'base64'))}}})}catch{}}for(const c of n.childNodes??[])visit(c)}visit(html(source));return frames(Buffer.concat(parts))}
export function analyzeObject(decoded){
 const models=new Map(),imports=new Map();for(const r of decoded.rows){if(!['model','I'].includes(r.tag))continue;try{const v=JSON.parse(r.body.toString());if(r.tag==='model')models.set(r.id,v);else if(Array.isArray(v)&&/^\d+$/.test(String(v[0])))imports.set(r.id,{moduleId:String(v[0]),export:typeof v[2]==='string'&&/^[\w$-]{1,100}$/.test(v[2])?v[2]:null});}catch{}}
 const root=models.get('0'),trace=[],bindings=[],unresolved=[];
 function resolve(v,chain=[]){while(typeof v==='string'&&/^\$[0-9a-f]+$/.test(v)){const id=v.slice(1);if(chain.includes(id)||!models.has(id))return {value:v,chain,unresolved:true};chain=[...chain,id];v=models.get(id)}return {value:v,chain}}
 function describe(x){if(x===null)return {kind:'null'};if(Array.isArray(x))return {kind:'array',length:x.length};if(typeof x==='object')return {kind:'object',keys:Object.keys(x).filter(safeKey)};if(typeof x==='string'){if(safeSegment(x))return {kind:'segment',value:x};if(/^\$L?[0-9a-f]+$/.test(x))return {kind:'reference',value:x};return {kind:'string',length:x.length}}return {kind:typeof x,...(typeof x==='boolean'?{value:x}:{})}}
 function walk(x,path,stack=new Set(),depth=0){if(depth>30||trace.length>2000)return;const r=resolve(x);x=r.value;if(r.unresolved){unresolved.push({path,reference:x});return}if(typeof x==='string'&&/^\$L[0-9a-f]+$/.test(x)){const id=x.slice(2);bindings.push({path,row:id,import:imports.get(id)??null});return}if(!x||typeof x!=='object'||stack.has(x))return;stack=new Set(stack).add(x);
 if(!Array.isArray(x)&&['s','h','d','c'].every(k=>Object.hasOwn(x,k)))trace.push({path,chain:r.chain,fields:Object.fromEntries(['s','h','d','c'].map(k=>[k,{raw:describe(x[k]),resolved:describe(resolve(x[k]).value),chain:resolve(x[k]).chain}]))});
 if(Array.isArray(x))x.forEach((v,i)=>walk(v,[...path,i],stack,depth+1));else for(const [k,v] of Object.entries(x))if(safeKey(k))walk(v,[...path,k],stack,depth+1);
 }
 walk(root?.t,['t']);const global=[];for(const [id,value] of models){function visit(v,path,depth=0){if(depth>30)return;if(typeof v==='string'&&/^\$L[0-9a-f]+$/.test(v)){const row=v.slice(2);global.push({model:id,path,row,import:imports.get(row)??null});}else if(Array.isArray(v))v.forEach((x,i)=>visit(x,[...path,i],depth+1));else if(v&&typeof v==='object')for(const [k,x] of Object.entries(v))if(safeKey(k))visit(x,[...path,k],depth+1)}visit(value,[])}
 return {canonical:Array.isArray(root?.c)?root.c.map(x=>safeSegment(x)?x:null):null,rootT:describe(resolve(root?.t).value),objectNodes:trace,treeBindings:bindings,unresolved,modelCount:models.size,importCount:imports.size,clientReferences:global,matchedReferences:global.filter(x=>x.import).length};
}
export function inspectObject(source){return {flight:inspectHTML(source),object:analyzeObject(extract(source))}}
