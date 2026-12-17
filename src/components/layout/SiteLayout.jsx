import React,{useState} from 'react';
import {Link,Outlet} from 'react-router-dom';
import {DownloadDialog} from '../download/DownloadDialog.jsx';
export function SiteLayout(){const [open,setOpen]=useState(false);const show=()=>setOpen(true);return <><aside className="lab">Unofficial recovery laboratory · no financial services</aside><header><Link className="wordmark" to="/">dawn / lab</Link><button onClick={show}>Download the app</button></header><Outlet context={{show}}/><footer><Link to="/privacy">Privacy reference</Link><Link to="/download">Download</Link></footer><DownloadDialog open={open} onClose={()=>setOpen(false)}/></>}
