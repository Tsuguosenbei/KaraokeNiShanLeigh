import {createRooms} from './rooms.mjs';
import rateLimit from 'express-rate-limit';
import express from 'express';
export function installRooms(app){
 const rooms=createRooms();
 const limiter=(limit)=>rateLimit({windowMs:60000,limit,standardHeaders:true,legacyHeaders:false,message:{error:'Too many room requests. Try again shortly.'}});
 const handle=fn=>(req,res)=>{try{res.json(fn(req));}catch(e){res.status(e.status||500).json({error:e.status?e.message:'Room request failed.'});}};
 const token=req=>req.get('Authorization')?.replace(/^Bearer /,'');
 app.use('/api/rooms',limiter(600),express.json({limit:'128kb'}),(req,res,next)=>{res.set('Cache-Control','no-store');next();});
 app.post('/api/rooms',limiter(8),handle(()=>rooms.create()));
 app.get('/api/rooms/:code',handle(req=>rooms.read(req.params.code)));
 app.post('/api/rooms/:code/request',limiter(60),handle(req=>rooms.request(req.params.code,req.body)));
 app.post('/api/rooms/:code/sync',handle(req=>rooms.sync(req.params.code,token(req),req.body)));
 app.delete('/api/rooms/:code',handle(req=>rooms.close(req.params.code,token(req))));
}
