import {extract} from '../v32/object-flight.mjs';
const key=x=>typeof x==='string'&&/^[\w-]{1,60}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const seg=x=>typeof x==='string'&&/^(?:|\/|download|privacy|__PAGE__|__DEFAULT__|_not-found|\([a-zA-Z0-9_-]+\))$/.test(x);
export function inspectLeaves(decoded){
 const rows=new Map(),models=new Map(),imports=new Map();
 for(const r of decoded.rows){if(!r.id)continue;rows.set(r.id,r.tag);if(['model','I'].includes(r.tag))try{const v=JSON.parse(r.body.toString());if(r.tag==='model')models.set(r.id,v);else if(Array.isArray(v)&&/^\d+$/.test(String(v[0])))imports.set(r.id,{moduleId:String(v[0]),export:typeof v[2]==='string'&&/^[\w$-]{1,100}$/.test(v[2])?v[2]:null})}catch{}}
 const refs=[],nodes=[],leaves=[],bindings=[],issues=[];
 function resolve(v,path,seen=new Set()){let type='direct';while(typeof v==='string'){
 const m=v.match(/^\$(Q|W|L|@)?([0-9a-f]+)((?::[\w-]+)*)$/);if(!m)break;const id=m[2],kind=m[1]??'model',suffix=m[3].split(':').filter(Boolean);
 refs.push({path,kind,row:id,targetTag:rows.get(id)??null,propertyDepth:suffix.length});if(seen.has(id)||!models.has(id)||['L','@'].includes(kind))return {value:v,type:kind,terminal:true,row:id};seen=new Set(seen).add(id);v=models.get(id);type=kind;
 for(const k of suffix){if(!key(k)||v==null||!Object.hasOwn(v,k))return {value:null,type:'invalid-property',terminal:true,row:id};v=v[k]}
 if(kind==='Q'){if(!Array.isArray(v)||!v.every(p=>Array.isArray(p)&&p.length===2&&key(p[0]))||new Set(v.map(p=>p[0])).size!==v.length)return {value:null,type:'invalid-map',terminal:true,row:id};return {value:Object.fromEntries(v),type:'map'}}
 if(kind==='W')return {value:v,type:'set'};
 }return {value:v,type}}
 function shape(v){if(v===null)return {kind:'null'};if(Array.isArray(v))return {kind:'array',length:v.length,items:v.slice(0,5).map(x=>typeof x==='string'?(seg(x)?x:/^\$[A-Za-z@]?[0-9a-f]+$/.test(x)?x:'string'):x===null?'null':Array.isArray(x)?'array':typeof x)};if(typeof v==='object')return {kind:'object',keys:Object.keys(v).filter(key)};if(typeof v==='string')return {kind:'string',value:seg(v)||/^\$[A-Za-z@]?[0-9a-f]+$/.test(v)?v:null,length:v.length};return {kind:typeof v,...(typeof v==='number'&&Number.isSafeInteger(v)?{value:v}:{})}}
 function walk(v,path,stack=new Set(),depth=0){if(depth>24)return;const r=resolve(v,path);v=r.value;
 if(r.terminal||!v||typeof v!=='object'||Array.isArray(v)||stack.has(v)||!Object.hasOwn(v,'s')){leaves.push({path,type:r.type,shape:shape(v),targetTag:r.row?rows.get(r.row):null});return}
 stack=new Set(stack).add(v);const fields=Object.keys(v).filter(key),s=resolve(v.s,[...path,'s']).value,c=resolve(v.c,[...path,'c']),d=resolve(v.d,[...path,'d']);
 const node={path,segment:seg(s)?s:null,fields,head:shape(v.h),data:shape(d.value),children:shape(c.value),childrenType:c.type,strict:['s','h','d','c'].every(k=>Object.hasOwn(v,k))};nodes.push(node);
 if(!c.terminal&&(!Object.hasOwn(v,'c')||v.c===null||c.value===null)){leaves.push({path,type:'no-child-map',shape:shape(v),fields});return}
 if(c.terminal||!c.value||typeof c.value!=='object'||Array.isArray(c.value)){issues.push({path,kind:'child-shape',shape:shape(c.value)});return}
 for(const [k,x] of Object.entries(c.value))if(key(k))walk(x,[...path,'c',k],stack,depth+1)
 }
 const root=models.get('0');walk(resolve(root?.t,['t']).value?.t,['t','t']);
 for(const [id,v] of models){function scan(x,path,depth=0){if(depth>35)return;if(typeof x==='string'&&/^\$L[0-9a-f]+$/.test(x)){const row=x.slice(2);bindings.push({model:id,path,row,targetTag:rows.get(row)??null,import:imports.get(row)??null})}else if(Array.isArray(x))x.forEach((y,i)=>scan(y,[...path,i],depth+1));else if(x&&typeof x==='object')for(const [k,y] of Object.entries(x))if(key(k))scan(y,[...path,k],depth+1)}scan(v,[])}
 return {canonical:root?.c?.map(x=>seg(x)?x:null)??null,nodes,leaves,refs,issues,bindings,framingError:decoded.error}
}
export const inspectLeafHTML=s=>inspectLeaves(extract(s));
