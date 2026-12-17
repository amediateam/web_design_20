import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..'),src=resolve(root,'.audit-output/preview-v31'),dest=resolve(root,'.audit-output/preview-v33');
await mkdir(dest,{recursive:true});for(const name of ['app','components','lib','tests','audit','next.config.mjs','playwright.config.mjs','package.json','package-lock.json'])await cp(resolve(src,name),resolve(dest,name),{recursive:true,force:true});
await cp(resolve(import.meta.dirname,'PhonePreview.jsx'),resolve(dest,'components/PhonePreview.jsx'));
const css=resolve(dest,'app/globals.css');await writeFile(css,(await readFile(css,'utf8'))+'\n'+await readFile(resolve(import.meta.dirname,'layers.css'),'utf8'));
