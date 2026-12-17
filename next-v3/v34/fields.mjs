import {parse} from 'acorn';import {ancestor} from 'acorn-walk';import {analyze} from 'eslint-scope';import {createHash} from 'node:crypto';
const hash=s=>createHash('sha256').update(s).digest('hex');
const property=n=>n?.type==='MemberExpression'?(n.computed?n.property.value:n.property.name):null;
const fn=n=>['FunctionExpression','FunctionDeclaration','ArrowFunctionExpression'].includes(n.type);
export function fieldEvidence(s){
 const ast=parse(s,{ecmaVersion:'latest',sourceType:'module',ranges:true}),scope=analyze(ast,{ecmaVersion:2024,sourceType:'module'}),refs=new Map();for(const sc of scope.scopes)for(const r of sc.references)refs.set(r.identifier,r.resolved);
 const groups=new Map(),masks=[];
 ancestor(ast,{MemberExpression(n,parents){const k=property(n);if(!['s','h','d','c','r','p','v'].includes(k)||n.object.type!=='Identifier')return;const binding=refs.get(n.object);if(!binding)return;const f=parents.slice(0,-1).reverse().find(fn);if(!f)return;let g=groups.get(f);if(!g)groups.set(f,g=new Map());let v=g.get(binding);if(!v)g.set(binding,v={fields:new Set(),accesses:[],masks:[]});v.fields.add(k);v.accesses.push(n.start);
 const p=parents.at(-2);if(k==='h'&&p?.type==='BinaryExpression'&&['&','|','^','===','!==','==','!='].includes(p.operator)){const other=p.left===n?p.right:p.left;if(other?.type==='Literal'&&Number.isInteger(other.value)&&other.value>=0&&other.value<=65535)v.masks.push({op:p.operator,value:other.value,offset:p.start})}
 }});
 const candidates=[];for(const [f,g] of groups)for(const v of g.values())if(['s','h','d','c'].every(k=>v.fields.has(k))||v.masks.length&&['s','d','c'].some(k=>v.fields.has(k))){candidates.push({start:f.start,end:f.end,sha256:hash(s.slice(f.start,f.end)),fields:[...v.fields].sort(),accessCount:v.accesses.length,masks:v.masks});masks.push(...v.masks)}
 return {candidates,masks};
}
