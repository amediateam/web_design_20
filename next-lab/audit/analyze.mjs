import {parse} from 'acorn';
import {simple,ancestor} from 'acorn-walk';
import postcss from 'postcss';
import {parse as parseHTML} from 'parse5';
import {createHash} from 'node:crypto';
export const hash=x=>createHash('sha256').update(x).digest('hex');
const scalar=n=>n?.type==='Literal' && ['string','number'].includes(typeof n.value)?String(n.value):null;
const prop=n=>n?.type==='MemberExpression'?(n.computed?scalar(n.property):n.property.name):null;
const fn=n=>['FunctionExpression','ArrowFunctionExpression','FunctionDeclaration'].includes(n?.type);
const idOK=x=>x!==null&&/^\d{1,15}$/.test(x);
const astOf=s=>parse(s,{ecmaVersion:'latest',sourceType:'module',allowHashBang:true});
export function analyzeJS(s){
 const ast=astOf(s), factories=[], seen=new Set(), edges=[], calls={}, registry=[], chunkRefs=new Set();
 function add(id,node,format){if(!idOK(id)||!fn(node)||seen.has(node.start+':'+id))return;seen.add(node.start+':'+id);
 const param=node.params[0]?.type==='Identifier'?node.params[0].name:null;
 const methods={};const dependencies=[];
 simple(node.body,{CallExpression(n){const c=n.callee,k=prop(c);if(c.type==='MemberExpression'&&c.object.type==='Identifier'&&c.object.name===param&&k){
 methods[k]=(methods[k]||0)+1;const v=scalar(n.arguments[0]);if(['i','r','a','s','l','j','v','n','f','t','d','import','require'].includes(k)&&idOK(v)){dependencies.push({target:v,method:k});edges.push({from:id,to:v,method:k});}}}});
 factories.push({id,start:node.start,end:node.end,sha256:hash(s.slice(node.start,node.end)),format,methods,dependencies});
 }
 simple(ast,{CallExpression(n){const k=prop(n.callee);if(k)calls[k]=(calls[k]||0)+1;if(k!=='push')return;
 const target=s.slice(n.callee.object.start,n.callee.object.end);if(!target.includes('TURBOPACK'))return;
 const a=n.arguments[0];if(a?.type!=='ArrayExpression')return;registry.push({start:n.start,elements:a.elements.length});
 for(let i=1;i<a.elements.length;i++){const v=a.elements[i];if(v?.type==='ObjectExpression')for(const p of v.properties)add(scalar(p.key)??p.key?.name??null,p.value,'object');
 if(fn(v)){for(let j=i-1;j>=1&&idOK(scalar(a.elements[j]));j--)add(scalar(a.elements[j]),v,'flat');}}
 },Literal(n){if(typeof n.value==='string'&&/^(?:\/?_next\/)?static\/chunks\/[a-zA-Z0-9_.~-]+\.(?:js|css)$/.test(n.value))chunkRefs.add(n.value)}});
 return {factories,edges,registry,chunkRefs:[...chunkRefs],callCount:Object.values(calls).reduce((a,b)=>a+b,0)};
}
export function analyzeCSS(s){const root=postcss.parse(s);let rules=0,declarations=0,customDeclarations=0;const tokens={},keyframes=[],media=[],assets=new Set();
 root.walkRules(()=>rules++);root.walkDecls(d=>{declarations++;if(d.prop.startsWith('--')){customDeclarations++;const name=d.prop;if(/^--[\w-]{1,100}$/.test(name)){tokens[name]??=[];const val=d.value.trim();if(/^[#\w.,%() +*/-]{1,120}$/.test(val)&&!/(url|https|token|secret|password)/i.test(val)&&!tokens[name].includes(val))tokens[name].push(val);}}for(const m of d.value.matchAll(/url\(\s*['"]?([^'"\s)]+)['"]?\s*\)/g))assets.add(m[1]);});
 root.walkAtRules(a=>{if(/keyframes$/.test(a.name))keyframes.push({name:a.params,steps:a.nodes?.length??0});if(a.name==='media')media.push(a.params)});
 return {rules,declarations,customDeclarations,tokens,keyframes,media:[...new Set(media)],assets:[...assets]};
}
export function analyzeHTML(s){const root=parseHTML(s),refs=new Set(),scripts=[],links=new Set(),segments=new Set();let scriptParseErrors=0;function visit(n){const a=Object.fromEntries((n.attrs??[]).map(x=>[x.name,x.value]));for(const k of ['src','href','poster'])if(a[k]){if(n.nodeName==='a')links.add(a[k]);else refs.add(a[k]);}if(a.srcset)for(const v of a.srcset.split(','))refs.add(v.trim().split(/\s+/)[0]);if(n.nodeName==='script'&&!a.src){const code=(n.childNodes??[]).map(x=>x.value??'').join('');if(code.includes('__next_f'))try{const ast=astOf(code);simple(ast,{CallExpression(c){if(prop(c.callee)!=='push'||!code.slice(c.callee.object.start,c.callee.object.end).includes('__next_f'))return;const v=c.arguments[0];if(v?.type==='ArrayExpression'&&v.elements[0]?.value===1&&typeof v.elements[1]?.value==='string')scripts.push(v.elements[1].value)}})}catch{scriptParseErrors++}}for(const c of n.childNodes??[])visit(c)}
 visit(root);const stream=scripts.join(''),imports=[],tags={};for(const line of stream.split('\n')){const m=line.match(/^([0-9a-f]+):([A-Z]?)(.*)$/s);if(!m)continue;tags[m[2]||'model']=(tags[m[2]||'model']||0)+1;if(m[2]==='I')try{const v=JSON.parse(m[3]);if(Array.isArray(v)&&/^\d+$/.test(String(v[0])))imports.push({row:m[1],moduleId:String(v[0]),export:typeof v[2]==='string'&&/^[\w$-]{1,100}$/.test(v[2])?v[2]:null,chunks:Array.isArray(v[1])?v[1].filter(x=>typeof x==='string'&&/^(?:\/?_next\/)?static\/chunks\/[\w.~-]+\.(js|css)$/.test(x)):[]});}catch{}}
 for(const m of stream.matchAll(/"(__PAGE__|__DEFAULT__|download|privacy)"/g))segments.add(m[1]);return {refs:[...refs],links:[...links],flight:{scriptParts:scripts.length,scriptParseErrors,bytes:Buffer.byteLength(stream),sha256:hash(stream),rowTags:tags,imports,segmentCandidates:[...segments]}};
}
