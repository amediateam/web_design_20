'use client';
import {createContext,useContext,useState} from 'react';
import {DownloadDialog} from './DownloadDialog.jsx';
import {Header} from './Header.jsx';
import {Footer} from './Footer.jsx';
const Context=createContext(null);
export function DownloadButton(){return <button onClick={useContext(Context)}>Download the app</button>}
export function SiteShell({children}){const [open,setOpen]=useState(false);return <Context.Provider value={()=>setOpen(true)}><aside className="lab">Unofficial recovery laboratory · no financial services</aside><Header action={<DownloadButton/>}/>{children}<Footer/><DownloadDialog open={open} onClose={()=>setOpen(false)}/></Context.Provider>}
