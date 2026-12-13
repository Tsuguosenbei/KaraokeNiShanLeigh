import {randomBytes,randomUUID} from 'node:crypto';
const fail=(status,message)=>Object.assign(new Error(message),{status});
const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
const validId=id=>typeof id==='string'&&/^[\w-]{11}$/.test(id);
function publicSong(s){
 if(!s||typeof s!=='object')return null;
 const key=clean(s.key,80),singer=clean(s.singer,40);
 if(!key)return null;
 if(s.source==='local')return {key,id:key,source:'local',title:'Local media',channel:'Local media',singer};
 if(!validId(s.id))return null;
 return {key,id:s.id,source:'youtube',title:clean(s.title,160)||'YouTube video',channel:clean(s.channel,100)||'YouTube',thumbnail:'https://i.ytimg.com/vi/'+s.id+'/mqdefault.jpg',singer};
}
export function createRooms({now=()=>Date.now(),ttl=6*60*60*1000,maxRooms=100}={}){
 const rooms=new Map();
 function prune(){for(const [code,r] of rooms)if(now()-r.touched>ttl)rooms.delete(code);}
 function get(code){prune();const r=rooms.get(String(code).toUpperCase());if(!r)throw fail(404,'Room not found or expired. Ask your host for a new code.');return r;}
 function host(code,token){const r=get(code);if(typeof token!=='string'||token!==r.token)throw fail(403,'Only the host can manage this room.');return r;}
 function snapshot(r){return {code:r.code,current:r.current,queue:r.queue,pending:r.pending,hostOnline:now()-r.touched<20000};}
 function create(){prune();if(rooms.size>=maxRooms)throw fail(503,'Too many active rooms. Try again later.');let code;do{code=randomBytes(4).toString('hex').toUpperCase();}while(rooms.has(code));const r={code,token:randomBytes(32).toString('hex'),current:null,queue:[],pending:[],touched:now()};rooms.set(code,r);return {code,token:r.token};}
 function read(code){return snapshot(get(code));}
 function request(code,data){const r=get(code);if(!validId(data?.id))throw fail(400,'Invalid YouTube video.');if(now()-r.touched>=20000)throw fail(409,'Host is offline. Try again when the karaoke screen reconnects.');if([r.current,...r.queue,...r.pending].some(s=>s?.source==='youtube'&&s.id===data.id))throw fail(409,'That song is already in the room queue.');if(r.queue.length+r.pending.length>=100)throw fail(409,'The room queue is full.');const song=publicSong({...data,source:'youtube',key:randomUUID()});r.pending.push(song);return snapshot(r);}
 function sync(code,token,data){const r=host(code,token);r.touched=now();r.current=publicSong(data?.current);r.queue=(Array.isArray(data?.queue)?data.queue:[]).slice(0,100).map(publicSong).filter(Boolean);const ack=new Set(Array.isArray(data?.ack)?data.ack.slice(0,100):[]);r.pending=r.pending.filter(s=>!ack.has(s.key));return snapshot(r);}
 function close(code,token){const r=host(code,token);rooms.delete(r.code);return {ok:true};}
 return {create,read,request,sync,close};
}
