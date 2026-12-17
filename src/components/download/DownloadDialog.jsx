// TODO: inferred from build; dialog behavior and styling are not verified.
import React from 'react';
import {QRCodeSVG} from 'qrcode.react';
import {useDialog} from '../../hooks/useDialog.js';
import {officialLinks} from '../../config/production.mjs';
import {Link} from 'react-router-dom';
export function DownloadDialog({open,onClose}){const ref=useDialog(open);return <dialog ref={ref} aria-labelledby="download-title" onCancel={onClose} onClose={onClose}><button className="close" aria-label="Close download dialog" onClick={onClose}>×</button><h2 id="download-title">Get the official app</h2><p>Scan the QR code to visit the official download page.</p><QRCodeSVG value={officialLinks.download} size={180} marginSize={4} title="Official Dawn download URL"/><p><Link to="/download" onClick={onClose}>Download on this phone ↗</Link></p></dialog>}
