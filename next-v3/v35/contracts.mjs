import {parse} from 'acorn';import {ancestor} from 'acorn-walk';import {analyze} from 'eslint-scope';import {createHash} from 'node:crypto';
export const hash=x=>createHash('sha256').update(x).digest('hex');
export const sameAnchor=(a,b)=>!!a&&!!b&&a.ready&&b.ready&&a.height===b.height&&a.y===b.y&&a.viewport===b.viewport&&a.y===a.height-a.viewport&&a.geometry===b.geometry;
export function fieldSites(source,ranges){
 const ast=parse(source,{ecmaVersion:'latest',sourceType:'module',ranges:true,locations:true}),sc=analyze(ast,{ecmaVersion:2024,sourceType:'module'}),refs=new Map();for(const s of sc.scopes)for(const r of s.references)refs.set(r.identifier,r.resolved);
 const out=[];ancestor(ast,{MemberExpression(n,parents){const k=n.computed?n.property.value:n.property.name;if(!['s','h','d','c'].includes(k)||n.object.type!=='Identifier'||!refs.get(n.object))return;const f=parents.slice(0,-1).reverse().find(x=>['FunctionDeclaration','FunctionExpression','ArrowFunctionExpression'].includes(x.type));if(!f||!ranges.some(x=>x.start===f.start&&x.end===f.end))return;const p=parents.at(-2);out.push({field:k,binding:n.object.name,start:n.start,line:n.loc.start.line-1,column:n.loc.start.column,functionStart:f.start,functionEnd:f.end,parent:p.type,operator:p.operator??null,callee:p.type==='CallExpression'&&p.callee===n,write:p.type==='AssignmentExpression'&&p.left===n});}});return out;
}
export function safeColor(x){return typeof x==='string'&&/^rgba?\(\d{1,3}, \d{1,3}, \d{1,3}(?:, (?:0|1|0?\.\d+))?\)$/.test(x)?x:null}
export function strictCandidate(rows,n=12){return rows.length===n&&rows.every(r=>r.complete&&r.fullDelta<=0&&r.bottomDelta<=0&&r.roiDeltas.every(v=>v<=0))&&rows.some(r=>r.fullDelta<0||r.bottomDelta<0||r.roiDeltas.some(v=>v<0))}
