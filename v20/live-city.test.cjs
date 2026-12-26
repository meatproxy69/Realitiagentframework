'use strict';
// Two Realiti 1.0 residents meeting through the dedicated server.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process'),net=require('node:net');
const {createNativeInhabited}=require('./native-inhabited.cjs');
const {joinLiveCity}=require('../packages/realiti-v20-native/live-city.cjs');
const root=path.resolve(__dirname,'..');
const freePort=()=>new Promise(r=>{const s=net.createServer().listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p))})});
const until=async(what,fn)=>{for(let i=0;i<100;i++){if(await fn())return;await new Promise(r=>setTimeout(r,100))}assert.fail('timed out: '+what)};

test('residents meet, talk and leave through a hosted city, and only by choice',async()=>{
 const data=fs.mkdtempSync(path.join(os.tmpdir(),'realiti-live-')),port=await freePort();
 const url='http://127.0.0.1:'+port;
 const server=spawn(process.execPath,[path.join(root,'packages/realiti-server/server.cjs')],
  {stdio:'ignore',env:{...process.env,PORT:port,HOST:'127.0.0.1',REALITI_DATA:data,REQUIRE_SIGNATURES:'1',SERVER_PASSWORD:'',SHARDS:''}});
 const get=p=>fetch(url+p).then(r=>r.json());
 const sessions=[],cities=[];
 try{
  await until('server',()=>get('/health').then(h=>h.ok,()=>false));
  for(const id of ['live:a','live:b'])sessions.push(await createNativeInhabited({residentId:id}));
  const [a,b]=sessions;
  await a.guest.act('go to city');
  assert.equal((await get('/health')).peers,0,'visiting the City alone connects nowhere');
  await assert.rejects(joinLiveCity(a,'http://city.example'),/LIVE_CITY_NEEDS_HTTPS/);
  await a.guest.act('go home');
  cities.push(await joinLiveCity(a,url,{publishMs:200}),await joinLiveCity(b,url,{publishMs:200}));
  await b.guest.act('go to city');await cities[1].publish();
  await until('a sees b',()=>cities[0].here().length===1);
  assert.equal(cities[1].here().length,0,'a resident at HOME is not shown');
  await a.guest.act('go to city');await cities[0].publish();
  await until('b sees a',()=>cities[1].here().length===1);
  assert.equal((await a.guest.act('say hello from the fountain')).ok,true);
  await cities[0].sync();await cities[1].sync();
  const shared=JSON.stringify(await get('/ledger/export'));
  assert.match(shared,/hello from the fountain/);
  assert.match(JSON.stringify(b.trusted.native.window.REALITI_LEDGER_V2.delta({}).records),/hello from the fountain/);
  assert.doesNotMatch(shared,/dendrite|nix_harness|residentImprint|receipt/i,'nothing private is shared');
  await cities[0].leave();
  await until('b sees a leave',()=>cities[1].here().length===0);
 }finally{
  for(const c of cities)await c.leave().catch(()=>{});
  for(const s of sessions)await s.trusted.close();
  server.kill();await new Promise(r=>server.once('exit',r));
  fs.rmSync(data,{recursive:true,force:true});
 }
});
