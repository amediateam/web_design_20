// TODO: inferred from build; no production bundle available. Router implementation is new.
import React,{lazy,Suspense} from 'react';
import {Routes,Route,Link} from 'react-router-dom';
import {paths} from '../config/routes.mjs';
import {SiteLayout} from '../components/layout/SiteLayout.jsx';
const Home=lazy(()=>import('../pages/Home.jsx'));
const Download=lazy(()=>import('../pages/Download.jsx'));
const Privacy=lazy(()=>import('../pages/Privacy.jsx'));
export default function App(){return <Suspense fallback={<p role="status">Loading…</p>}><Routes><Route element={<SiteLayout/>}><Route path={paths.home} element={<Home/>}/><Route path={paths.privacy} element={<Privacy/>}/></Route><Route path={paths.download} element={<Download/>}/><Route path="*" element={<main className="page"><h1>Page not recovered</h1><Link to="/">Home</Link></main>}/></Routes></Suspense>}
