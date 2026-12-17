import {diff,clip} from '../v32/roi.mjs';
export const deviceBox=(b,dpr)=>b&&({x:b.x*dpr,y:b.y*dpr,w:b.w*dpr,h:b.h*dpr});
export function pixelBounds(a,b){if(a.width!==b.width||a.height!==b.height)throw Error('dimensions');let x0=a.width,y0=a.height,x1=-1,y1=-1,count=0;for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){const i=(y*a.width+x)*4;if(a.data[i]!==b.data[i]||a.data[i+1]!==b.data[i+1]||a.data[i+2]!==b.data[i+2]){count++;x0=Math.min(x,x0);y0=Math.min(y,y0);x1=Math.max(x,x1);y1=Math.max(y,y1)}}return {count,box:count?{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}:null}}
export function compare(a,b){return {...diff(a,b),...pixelBounds(a,b)}}
export function gate(rows,expected){return rows.length===expected&&rows.every(r=>r.exact===true&&!r.error)}
