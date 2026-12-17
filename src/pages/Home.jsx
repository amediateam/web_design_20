import React from 'react';
import {useOutletContext} from 'react-router-dom';
import {Hero} from '../components/home/Hero.jsx';
import {PhonePreview} from '../components/home/PhonePreview.jsx';
export default function Home(){const {show}=useOutletContext();return <main><Hero onDownload={show}/><section className="feature"><PhonePreview/><div><h2>One identity for your accounts</h2><p>Visual layout and original interactions are awaiting production evidence.</p></div></section></main>}
