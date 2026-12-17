import './globals.css';
import {SiteShell} from '../components/SiteShell.jsx';
export const metadata={title:'DAWN recovery laboratory',robots:{index:false,follow:false}};
export default function RootLayout({children}){return <html lang="en"><body><SiteShell>{children}</SiteShell></body></html>}
