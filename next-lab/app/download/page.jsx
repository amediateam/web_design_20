import Link from 'next/link';
import {officialLinks} from '../../lib/production.mjs';
export default function Download(){return <main className="page download"><h1>Download Dawn</h1><p>Choose the official store for your phone.</p><a className="button" href={officialLinks.ios}>Download on the App Store</a><a className="button" href={officialLinks.android}>Get it on Google Play</a><Link href="/">Back to the laboratory</Link></main>}
