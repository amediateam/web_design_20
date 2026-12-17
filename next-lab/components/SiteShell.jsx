'use client';
import Link from 'next/link';
import {createContext,useContext,useState} from 'react';
import {DownloadDialog} from './DownloadDialog.jsx';
const DownloadContext=createContext(null);
export function DownloadButton(){const show=useContext(DownloadContext);return <button onClick={show}>Download the app</button>}
export function SiteShell({children}){const [open,setOpen]=useState(false);return <DownloadContext.Provider value={()=>setOpen(true)}><aside className="lab">Unofficial recovery laboratory · no financial services</aside><header><Link className="wordmark" href="/">dawn / lab</Link><DownloadButton/></header>{children}<footer><Link href="/privacy">Privacy reference</Link><Link href="/download">Download</Link></footer><DownloadDialog open={open} onClose={()=>setOpen(false)}/></DownloadContext.Provider>}
