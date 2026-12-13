import express from 'express';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {installRooms} from './room-routes.mjs';
import {createSearch} from './search.mjs';
const app=express();const root=fileURLToPath(new URL('../',import.meta.url));
const limit=Number(process.env.YOUTUBE_SEARCH_DAILY_LIMIT||90);
const service=createSearch({apiKey:process.env.YOUTUBE_API_KEY,limit:Number.isFinite(limit)&&limit>0?Math.floor(limit):90});
app.disable('x-powered-by');
if(process.env.RENDER)app.set('trust proxy',1);
app.use((req,res,next)=>{res.set('Referrer-Policy','strict-origin-when-cross-origin');res.set('X-Content-Type-Options','nosniff');next();});
app.get('/api/health',(_,res)=>res.json({ok:true,searchConfigured:service.configured}));
app.get('/api/search',rateLimit({windowMs:60_000,limit:12,standardHeaders:true,legacyHeaders:false,message:{error:'Too many searches. Try again in a minute.'}}),async(req,res)=>{
 res.set('Cache-Control','no-store');try{if(typeof req.query.q!=='string')return res.status(400).json({error:'Enter a search query.'});res.json({songs:await service.search(req.query.q)});}catch(e){res.status(e.status||500).json({error:e.status?e.message:'Search failed. Try again.'});}
});
installRooms(app);
app.use('/api',(_,res)=>res.status(404).json({error:'Not found'}));
app.use(express.static(path.join(root,'dist')));
app.get('*',(_,res)=>res.sendFile(path.join(root,'dist','index.html')));
app.listen(Number(process.env.PORT||3001),'0.0.0.0',()=>console.log('KaraokeNiShanLeigh server ready'));
