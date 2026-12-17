import {parse} from 'acorn';
import {simple} from 'acorn-walk';
import {parse as html} from 'parse5';
import {createHash} from 'node:crypto';
const hash=b=>createHash('sha256').update(b).digest('hex');
const lengths=new Set('TAOoUSsLlGgMmV'.split(''));
export function frames(buf,{allowEmptyId=true}={}){
 const rows=[];let p=0,error=null;
 while(p<buf.length){
  const start=p;let id='';while(p<buf.length&&/[0-9a-f]/.test(String.fromCharCode(buf[p]))){id+=String.fromCharCode(buf[p++]);if(id.length>16)break}
  if((!id&&!allowEmptyId)||buf[p]!==58){error={offset:start,kind:'row-header',emptyIdColon:buf[start]===58,byteClass:buf[start]===58?'colon':buf[start]===10?'newline':'other'};break}
  p++;const first=String.fromCharCode(buf[p]??0);let tag='model',end;
  if(lengths.has(first)){tag=first;p++;const nstart=p;while(p<buf.length&&/[0-9a-f]/.test(String.fromCharCode(buf[p])))p++;const raw=buf.subarray(nstart,p).toString();if(!raw||buf[p]!==44){error={offset:start,kind:'length-header',tag};break}const n=Number.parseInt(raw,16);p++;if(!Number.isSafeInteger(n)||n>buf.length-p){error={offset:start,kind:'truncated-length',tag};break}end=p+n;rows.push({id,tag,start,end,body:buf.subarray(p,end)});p=end;continue}
  if(/[A-Z#r x]/.test(first)&&first!==' '){tag=first;p++}
  end=buf.indexOf(10,p);if(end<0){error={offset:start,kind:'missing-newline',tag};break}
  rows.push({id,tag,start,end:end+1,body:buf.subarray(p,end)});p=end+1;
 }
 return {rows,consumed:error?error.offset:p,error};
}
function tree(v,depth=0){
 if(depth>24||!Array.isArray(v)||v.length<2||typeof v[0]!=='string'||!v[1]||typeof v[1]!=='object'||Array.isArray(v[1]))return null;
 if(!/^(?:|__PAGE__(?:\?[^ ]{0,100})?|__DEFAULT__|_not-found|download|privacy|\([a-zA-Z0-9_-]+\))$/.test(v[0]))return null;
 const slots={};for(const [k,x] of Object.entries(v[1])){if(!/^[a-zA-Z0-9_-]{1,60}$/.test(k))return null;const t=tree(x,depth+1);if(!t)return null;slots[k]=t}
 return {segment:v[0].split('?')[0],slots};
}
export function inspectHTML(source){
 const parts=[],types={},parseErrors=[];let scriptIndex=0;
 function visit(n){if(n.nodeName==='script'){const code=(n.childNodes??[]).map(x=>x.value??'').join('');const idx=scriptIndex++;if(code.includes('__next_f'))try{
 const ast=parse(code,{ecmaVersion:'latest',sourceType:'script'});simple(ast,{CallExpression(c){const cal=c.callee;if(cal.type!=='MemberExpression'||cal.property.name!=='push'||!code.slice(cal.object.start,cal.object.end).includes('__next_f'))return;const a=c.arguments[0];if(a?.type!=='ArrayExpression')return;const t=a.elements[0]?.value;types[t]=(types[t]??0)+1;const v=a.elements[1]?.value;if(t===1&&typeof v==='string')parts.push(Buffer.from(v));if(t===3&&typeof v==='string')parts.push(Buffer.from(v,'base64'));}});
 }catch(e){parseErrors.push({script:idx,kind:e.name})}}for(const c of n.childNodes??[])visit(c)}visit(html(source));
 const buf=Buffer.concat(parts),strict=frames(buf,{allowEmptyId:false}),decoded=frames(buf),tags={},imports=[],trees=[],references=new Set(),badJSON=[];
 const historic=[];for(const line of buf.toString().split('\n')){const m=line.match(/^([0-9a-f]+):I(.*)$/s);if(m)try{const v=JSON.parse(m[2]);if(Array.isArray(v)&&/^\d+$/.test(String(v[0])))historic.push(m[1]+':'+v[0])}catch{}}
 for(const r of decoded.rows){tags[r.tag]=(tags[r.tag]??0)+1;if(!['model','I'].includes(r.tag))continue;try{const v=JSON.parse(r.body.toString());if(r.tag==='I'&&Array.isArray(v)&&/^\d+$/.test(String(v[0])))imports.push({row:r.id,moduleId:String(v[0]),export:typeof v[2]==='string'&&/^[\w$-]{1,100}$/.test(v[2])?v[2]:null,chunkCount:Array.isArray(v[1])?v[1].length:null});
 if(r.tag==='model'){function refs(x){if(typeof x==='string'&&/^\$L[0-9a-f]+$/.test(x))references.add(x.slice(2));else if(Array.isArray(x))x.forEach(refs);else if(x&&typeof x==='object')Object.values(x).forEach(refs)}refs(v);
 if(r.id==='0'&&Array.isArray(v?.f)){for(let i=0;i<v.f.length;i++){const f=v.f[i];if(!Array.isArray(f))continue;for(let j=0;j<f.length;j++){const t=tree(f[j]);if(t)trees.push({path:[i,j],tree:t})}}}
 }
 }catch{badJSON.push({id:r.id,tag:r.tag})}}
 const keys=new Set(imports.map(x=>x.row+':'+x.moduleId));
 return {bytes:buf.length,sha256:hash(buf),parts:parts.length,types,parseErrors,strictStop:strict.error,strictRows:strict.rows.length,consumed:decoded.consumed,framingError:decoded.error,tags,rows:decoded.rows.length,imports,legacyImports:historic.length,legacyMatched:historic.filter(x=>keys.has(x)).length,trees,references:[...references],badJSON};
}
