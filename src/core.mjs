export function youtubeId(value) {
  const v=String(value).trim();
  const valid=id=>/^[\w-]{11}$/.test(id||'') ? id : null;
  if(valid(v)) return v;
  try {
    const u=new URL(v);
    if(!['https:','http:'].includes(u.protocol)) return null;
    const host=u.hostname.toLowerCase();
    const parts=u.pathname.split('/').filter(Boolean);
    if(host==='youtu.be') return valid(parts[0]);
    if(!['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','www.youtube-nocookie.com','youtube-nocookie.com'].includes(host)) return null;
    if(u.pathname==='/watch') return valid(u.searchParams.get('v'));
    if(['embed','shorts','live'].includes(parts[0])) return valid(parts[1]);
  } catch {}
  return null;
}
export function moveItem(items,from,to) {
  if(from===to||from<0||to<0||from>=items.length||to>=items.length) return items;
  const result=[...items]; const [item]=result.splice(from,1); result.splice(to,0,item); return result;
}
export function nextTrack(state) {
  if(!state.queue.length) return {...state,current:null,history:state.current?[state.current,...state.history].slice(0,100):state.history};
  const [current,...queue]=state.queue;
  return {...state,current,queue,history:state.current?[state.current,...state.history].slice(0,100):state.history};
}
export function previousTrack(state) {
  if(!state.history.length) return state;
  const [current,...history]=state.history;
  return {...state,current,history,queue:state.current?[state.current,...state.queue]:state.queue};
}
export function isDuplicate(state,song) { return [state.current,...state.queue].some(s=>s&&s.source===song.source&&s.id===song.id); }
export function formatTime(seconds) { const n=Math.floor(Math.max(0,Number(seconds)||0)); return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`; }
