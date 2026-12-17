import {parse} from 'acorn';
import {simple} from 'acorn-walk';
import {analyze} from 'eslint-scope';
import {createHash} from 'node:crypto';
import {parse as parseHTML} from 'parse5';
import postcss from 'postcss';
export const hash=x=>createHash('sha256').update(x).digest('hex');
const astOf=s=>parse(s,{ecmaVersion:'latest',sourceType:'module',ranges:true});
const scalar=n=>n?.type==='Literal'&&['string','number'].includes(typeof n.value)?String(n.value):null;
const idOK=x=>x!==null&&/^\d{1,15}$/.test(x);
const prop=n=>n?.type==='MemberExpression'?(n.computed?scalar(n.property):n.property.name):null;
const fn=n=>['FunctionExpression','ArrowFunctionExpression'].includes(n?.type);
const knownMethods=new Set(['i','r','a','s','l','j','v','n','f','t','d','import','require']);
export function semanticJS(source){
 const ast=astOf(source),scope=analyze(ast,{ecmaVersion:2024,sourceType:'module',optimistic:false,ignoreEval:false});
 const refs=new Map();for(const sc of scope.scopes)for(const r of sc.references)refs.set(r.identifier,r.resolved);
 const regs=[],edges=[],runtimeCandidates=[],seen=new Set();
 function register(ids,node){
  if(!ids.length||!fn(node)||seen.has(node.start))return;seen.add(node.start);
  const sc=scope.acquire(node,true),param=node.params[0],binding=param?.type==='Identifier'?sc?.set.get(param.name):null;
  const methods={},markers=new Set(),calls=[];let rejected=0;
  simple(node.body,{Literal(n){if(typeof n.value!=='string')return;const x=n.value;if(/react\.production|react-dom|react\.element|react\.transitional\.element/i.test(x))markers.add('react');if(/next\/dist|NEXT_REDIRECT|NEXT_NOT_FOUND|__next_f/.test(x))markers.add('next');if(/gsap|ScrollTrigger|framer-motion|motion\/react/i.test(x))markers.add('motion');if(/\/assets\/phone\/|dawn\.xyz|Download the app/.test(x))markers.add('site')},CallExpression(n){const c=n.callee,k=prop(c);if(!k||c.object?.type!=='Identifier'||c.object.name!==param?.name)return;
   if(!binding||refs.get(c.object)!==binding){rejected++;return}methods[k]=(methods[k]??0)+1;
   const target=scalar(n.arguments[0]);if(knownMethods.has(k)&&idOK(target))calls.push({target,method:k,offset:n.start});
  }});
  const sha256=hash(source.slice(node.start,node.end));
  regs.push({ids,start:node.start,end:node.end,sha256,methods,markers:[...markers],rejected,calls});
  for(const id of ids)for(const c of calls)edges.push({from:id,to:c.target,method:c.method,offset:c.offset});
 }
 simple(ast,{CallExpression(n){if(prop(n.callee)!=='push'||!source.slice(n.callee.object.start,n.callee.object.end).includes('TURBOPACK'))return;const a=n.arguments[0];if(a?.type!=='ArrayExpression')return;for(let i=1;i<a.elements.length;i++){const v=a.elements[i];if(v?.type==='ObjectExpression')for(const p of v.properties){const id=scalar(p.key)??p.key?.name??null;if(idOK(id))register([id],p.value)}if(fn(v)){const ids=[];for(let j=i-1;j>=1&&idOK(scalar(a.elements[j]));j--)ids.unshift(scalar(a.elements[j]));register(ids,v)}}},AssignmentExpression(n){const k=prop(n.left);if(k&&/^[a-zA-Z_$]{1,16}$/.test(k)&&fn(n.right))runtimeCandidates.push({key:k,offset:n.start,arity:n.right.params.length,sha256:hash(source.slice(n.right.start,n.right.end))})}});
 return {regs,edges,runtimeCandidates};
}
function routeTree(x,depth=0){if(depth>20||!Array.isArray(x)||x.length<2||typeof x[0]!=='string'||!x[1]||typeof x[1]!=='object'||Array.isArray(x[1]))return null;if(!/^(?:|__PAGE__|__DEFAULT__|_not-found|download|privacy|\([a-zA-Z0-9_-]+\))$/.test(x[0]))return null;const slots={};for(const [k,v] of Object.entries(x[1])){if(!/^[a-zA-Z0-9_-]{1,60}$/.test(k))return null;const t=routeTree(v,depth+1);if(!t)return null;slots[k]=t}return {segment:x[0],slots};}
export function flightHTML(source){
 const root=parseHTML(source),parts=[],dom={},svg={count:0,paths:0},images=new Set();
 function walk(n){const a=Object.fromEntries((n.attrs??[]).map(x=>[x.name,x.value]));if(['header','main','footer','section','h1','h2','dialog','button','img'].includes(n.nodeName))dom[n.nodeName]=(dom[n.nodeName]??0)+1;if(n.nodeName==='svg')svg.count++;if(n.nodeName==='path'&&n.namespaceURI?.includes('svg'))svg.paths++;
 for(const k of ['src','poster','href'])if(a[k]&&/\.(?:svg|webp|png|jpg|avif|woff2?|mp4|webm)(?:$)/i.test(a[k]))images.add(a[k]);
 if(n.nodeName==='script'&&!a.src){const code=(n.childNodes??[]).map(x=>x.value??'').join('');if(code.includes('__next_f'))try{simple(astOf(code),{CallExpression(c){if(prop(c.callee)!=='push'||!code.slice(c.callee.object.start,c.callee.object.end).includes('__next_f'))return;const v=c.arguments[0];if(v?.type==='ArrayExpression'&&v.elements[0]?.value===1&&typeof v.elements[1]?.value==='string')parts.push(v.elements[1].value)}})}catch{}}
 for(const c of n.childNodes??[])walk(c)}walk(root);
 const imports=[],trees=[],references=new Set(),stream=parts.join('');let parsed=0,unparsed=0;const tags={};
 // Framing-aware for common length-prefixed text rows. Unknown/binary formats remain HOLD.
 const buf=Buffer.from(stream);let offset=0;
 while(offset<buf.length){const tail=buf.subarray(offset).toString();const h=tail.match(/^([a-f0-9]+):/);if(!h){unparsed++;break}const start=offset+Buffer.byteLength(h[0]);const lenMatch=buf.subarray(start,start+32).toString().match(/^T([a-f0-9]+),/);if(lenMatch){const end=start+lenMatch[0].length+parseInt(lenMatch[1],16);if(end>buf.length){unparsed++;break}tags.T=(tags.T??0)+1;offset=end;continue}
 const end=buf.indexOf(10,start);if(end<0){unparsed++;break}let line=buf.subarray(start,end).toString();offset=end+1;const tag=/^[A-Z]/.test(line)?line[0]:'model';tags[tag]=(tags[tag]??0)+1;if(tag!=='model')line=line.slice(1);
 if(!['model','I'].includes(tag))continue;try{const v=JSON.parse(line);parsed++;if(tag==='I'&&Array.isArray(v)&&idOK(String(v[0])))imports.push({row:h[1],moduleId:String(v[0]),export:typeof v[2]==='string'&&/^[\w$-]{1,100}$/.test(v[2])?v[2]:null});
 if(tag==='model'){if(h[1]==='0'&&v&&Array.isArray(v.f))for(const f of v.f){if(Array.isArray(f))for(const x of f){const t=routeTree(x);if(t)trees.push(t)}}const visit=x=>{if(typeof x==='string'&&/^\$L[0-9a-f]+$/.test(x))references.add(x.slice(2));else if(Array.isArray(x))x.forEach(visit);else if(x&&typeof x==='object')Object.values(x).forEach(visit)};visit(v)}
 }catch{unparsed++}}
 return {dom,svg,images:[...images],flight:{parts:parts.length,parsed,unparsed,tags,imports,trees,references:[...references],sha256:hash(stream)}};
}
export function cssEvidence(source){const root=postcss.parse(source),fonts={},motion={},assets=new Set(),tokens=new Set();let svgURLs=0;root.walkDecls(d=>{if(d.prop.startsWith('--'))tokens.add(d.prop);if(/^(font-family|font-size|font-weight|line-height|letter-spacing)$/.test(d.prop)){fonts[d.prop]??=new Set();if(/^[\w ,."'%()+*/#-]{1,120}$/.test(d.value))fonts[d.prop].add(d.value)}if(/^(animation|transition|scroll-timeline|view-timeline|animation-timeline|scroll-behavior)/.test(d.prop))motion[d.prop]=(motion[d.prop]??0)+1;for(const m of d.value.matchAll(/url\(\s*['"]?([^'"\s)]+)['"]?\s*\)/g)){if(m[1].endsWith('.svg'))svgURLs++;assets.add(m[1])}});return {fonts:Object.fromEntries(Object.entries(fonts).map(([k,v])=>[k,[...v]])),motion,tokens:[...tokens],assets:[...assets],svgURLs}}
