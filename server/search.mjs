export function makeQuery(raw){
 const q=String(raw??'').trim().replace(/\s+/g,' ').slice(0,100);
 return q && (/karaoke|instrumental|minus[ -]?one|videoke/i.test(q)?q:`${q} karaoke`);
}
export function rankResults(items){
 const score=s=> /karaoke|videoke|minus[ -]?one|instrumental/i.test(s.title)?1:0;
 return items.sort((a,b)=>score(b)-score(a));
}
export function pacificDay(now=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);}
export function createSearch({apiKey,limit=90,fetcher=fetch,now=()=>Date.now()}) {
 const cache=new Map(),pending=new Map(); let day='',used=0;
 const fail=(status,message)=>Object.assign(new Error(message),{status});
 async function search(raw){
  const query=makeQuery(raw); if(!query) throw fail(400,'Enter a song or artist.');
  if(!apiKey) throw fail(503,'Search needs a YouTube API key. You can still paste a YouTube link or choose a local file.');
  const key=query.toLowerCase(); const hit=cache.get(key); if(hit&&hit.expires>now())return hit.songs;
  if(pending.has(key))return pending.get(key);
  const d=pacificDay(new Date(now())); if(d!==day){day=d;used=0;}
  if(used>=limit)throw fail(429,'Daily search budget reached. Paste a YouTube link or try again tomorrow.');
  used++;
  const work=(async()=>{
   const params=new URLSearchParams({key:apiKey,part:'snippet',q:query,type:'video',videoEmbeddable:'true',videoSyndicated:'true',safeSearch:'strict',maxResults:'24',regionCode:'PH'});
   let r; try{r=await fetcher(`https://www.googleapis.com/youtube/v3/search?${params}`,{signal:AbortSignal.timeout(12000)});}catch{throw fail(502,'Could not reach YouTube. Try again.');}
   if(!r.ok){const body=await r.json().catch(()=>({}));const reason=body.error?.errors?.[0]?.reason;
    if(reason==='quotaExceeded'||reason==='dailyLimitExceeded'||r.status===429)throw fail(429,'YouTube search quota reached. Try a direct link.');
    throw fail(502,'YouTube search failed. Check the server API key and API settings.');}
   const data=await r.json(); const songs=rankResults((data.items??[]).filter(x=>x.id?.videoId&&x.snippet).map(x=>({id:x.id.videoId,source:'youtube',title:x.snippet.title,channel:x.snippet.channelTitle,thumbnail:x.snippet.thumbnails?.medium?.url})));
   if(cache.size>=300)cache.delete(cache.keys().next().value);cache.set(key,{songs,expires:now()+15*60*1000}); return songs;
  })(); pending.set(key,work); try{return await work;}finally{pending.delete(key);}
 }
 return {search,configured:!!apiKey};
}
