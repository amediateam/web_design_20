import React from 'react';
import {Link} from 'react-router-dom';
import {officialLinks} from '../config/production.mjs';
export default function Download(){return <main className="page download"><p className="eyebrow">Unofficial recovery laboratory</p><h1>Download Dawn</h1><p>Choose the store for your phone.</p><a className="button" href={officialLinks.ios}>Download on the App Store</a><a className="button" href={officialLinks.android}>Get it on Google Play</a><Link to="/">Back to the laboratory</Link></main>}
