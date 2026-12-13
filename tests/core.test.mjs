import test from 'node:test';import assert from 'node:assert/strict';import {youtubeId,moveItem,nextTrack,previousTrack,isDuplicate,formatTime} from '../src/core.mjs';
const id='abcdefghijk';const a={id,source:'youtube',key:'a'},b={id:'12345678901',source:'youtube',key:'b'};
test('accepts supported YouTube IDs and links',()=>{for(const s of [id,`https://youtu.be/${id}?x=1`,`https://www.youtube.com/watch?v=${id}`,`https://youtube.com/shorts/${id}`,`https://www.youtube.com/embed/${id}`])assert.equal(youtubeId(s),id);});
test('rejects invalid URLs and spoofed hosts',()=>{for(const s of ['https://youtube.com.evil.test/watch?v='+id,'javascript:alert(1)','https://youtu.be/short','not a link'])assert.equal(youtubeId(s),null);});
test('reorders without mutating original',()=>{const arr=[a,b];assert.deepEqual(moveItem(arr,0,1),[b,a]);assert.deepEqual(arr,[a,b]);assert.equal(moveItem(arr,-1,0),arr);});
test('next and previous preserve history and upcoming songs',()=>{const start={current:a,queue:[b],history:[]};const next=nextTrack(start);assert.deepEqual(next,{current:b,queue:[],history:[a]});assert.deepEqual(previousTrack(next),start);assert.equal(nextTrack(next).current,null);});
test('detects duplicates across queue and current',()=>{assert.ok(isDuplicate({current:a,queue:[b]},b));assert.equal(isDuplicate({current:a,queue:[b]},{...b,source:'local'}),false);});
test('formats playback time',()=>{assert.equal(formatTime(65.8),'1:05');assert.equal(formatTime(-1),'0:00');});
