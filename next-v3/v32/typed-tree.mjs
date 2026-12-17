import {extract} from './object-flight.mjs';
const keyOK=x=>typeof x==='string'&&/^[\w-]{1,60}$/.test(x);
const segmentOK=x=>typeof x==='string'&&/^(?:|\/|download|privacy|__PAGE__|__DEFAULT__|_not-found|\([a-zA-Z0-9_-]+\))$/.test(x);
export function typedTree(decoded){
 const model=new Map(),tags=new Map();for(const r of decoded.rows){if(r.id)tags.set(r.id,r.tag);if(r.tag==='model')try{model.set(r.id,JSON.parse(r.body.toString()))}catch{}}
 const root=model.get('0'),refs=[],nodes=[],issues=[];
 function resolve(x,path,seen=new Set()){let tag='direct';while(typeof x==='string'){const m=x.match(/^\$(Q|W|L|@)?([0-9a-f]+)$/);if(!m)break;const id=m[2],kind=m[1]??'model';refs.push({path,kind,row:id,targetTag:tags.get(id)??null});if(seen.has(id)){issues.push({path,kind:'cycle'});return {value:null,tag:'unresolved'}}if(kind==='L'||kind==='@'){return {value:null,tag:kind}}if(!model.has(id)){issues.push({path,kind:'non-model-reference',row:id,targetTag:tags.get(id)??null});return {value:null,tag:'unresolved'}}seen=new Set(seen).add(id);x=model.get(id);tag=kind;
 if(kind==='Q'){if(!Array.isArray(x)||!x.every(p=>Array.isArray(p)&&p.length===2&&keyOK(p[0]))){issues.push({path,kind:'invalid-map-shape'});return {value:null,tag:'unresolved'}}return {value:Object.fromEntries(x),tag:'map'}}
 if(kind==='W'){return {value:Array.isArray(x)?x:null,tag:'set'}}
 }return {value:x,tag}}
 function visit(x,path,stack=new Set(),depth=0){if(depth>24){issues.push({path,kind:'depth'});return null}const r=resolve(x,path);x=r.value;if(!x||typeof x!=='object'||Array.isArray(x)||stack.has(x)||!['s','h','d','c'].every(k=>Object.hasOwn(x,k)))return null;
 stack=new Set(stack).add(x);const children=resolve(x.c,[...path,'c']);const data=resolve(x.d,[...path,'d']);const seg=resolve(x.s,[...path,'s']).value;
 const node={path,segment:segmentOK(seg)?seg:null,segmentType:Array.isArray(seg)?'array':typeof seg,headType:typeof x.h,headValue:typeof x.h==='number'&&Number.isSafeInteger(x.h)&&Math.abs(x.h)<100?x.h:null,dataKind:data.value===null?'null':typeof data.value,dataKeys:data.value&&typeof data.value==='object'&&!Array.isArray(data.value)?Object.keys(data.value).filter(keyOK):[],childrenKind:children.tag,slots:{}};nodes.push(node);
 if(children.value&&typeof children.value==='object'&&!Array.isArray(children.value))for(const [k,v] of Object.entries(children.value)){if(!keyOK(k))continue;const child=visit(v,[...path,'c',k],stack,depth+1);node.slots[k]=child?child.path:null;if(!child)issues.push({path:[...path,'c',k],kind:'unvalidated-child'})}
 else if(children.value!==null&&children.value!==undefined)issues.push({path:[...path,'c'],kind:'non-object-children'});
 return node;
 }
 const t=resolve(root?.t,['t']).value;visit(t?.t,['t','t']);return {canonical:Array.isArray(root?.c)?root.c.map(x=>segmentOK(x)?x:null):null,nodes,refs,issues,framingError:decoded.error};
}
export const inspectTyped=source=>typedTree(extract(source));
