import {cp,mkdir,readFile,appendFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..'),dest=resolve(root,'.audit-output/preview-v31');
await mkdir(dest,{recursive:true});
for(const name of ['app','components','lib','tests','audit','next.config.mjs','playwright.config.mjs','package.json','package-lock.json'])await cp(resolve(root,name),resolve(dest,name),{recursive:true,force:true});
const cssPath=resolve(dest,'app/globals.css'),baseline=await readFile(resolve(root,'app/globals.css'),'utf8'),{writeFile}=await import('node:fs/promises');await writeFile(cssPath,baseline+'\n'+await readFile(resolve(import.meta.dirname,'accepted.css'),'utf8'));
console.log(dest);
