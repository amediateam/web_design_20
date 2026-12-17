'use client';
import {useEffect,useRef} from 'react';
import Link from 'next/link';
import {QRCodeSVG} from 'qrcode.react';
import {officialLinks} from '../lib/production.mjs';
// TODO: inferred from build. Native dialog lifecycle is newly implemented.
export function DownloadDialog({open,onClose}){const ref=useRef(null);useEffect(()=>{const d=ref.current;if(open&&!d.open)d.showModal();else if(!open&&d.open)d.close()},[open]);return <dialog ref={ref} onCancel={onClose} onClose={onClose} aria-labelledby="dialog-title"><button className="close" aria-label="Close download dialog" onClick={onClose}>×</button><h2 id="dialog-title">Get the official app</h2><QRCodeSVG size={180} marginSize={4} value={officialLinks.download} title="Official download URL"/><p><Link href="/download" onClick={onClose}>Download on this phone</Link></p></dialog>}
