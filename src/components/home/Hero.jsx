import React from 'react';
import {PhonePreview} from './PhonePreview.jsx';
export function Hero({onDownload}){return <section className="hero"><div><p className="eyebrow">Public landing page study</p><h1>A new dawn for money</h1><p>Explore the original app’s public overview of sending, investing, saving and spending.</p><button onClick={onDownload}>Download the app</button></div><PhonePreview/></section>}
