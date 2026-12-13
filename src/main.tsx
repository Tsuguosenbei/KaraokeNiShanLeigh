import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import {GuestRoom} from './Rooms';
import './style.css';
const room=new URLSearchParams(location.search).get('room');
createRoot(document.getElementById('root')!).render(room!==null?<GuestRoom initialCode={room}/>:<App/>);
if(import.meta.env.PROD && 'serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(console.warn));
