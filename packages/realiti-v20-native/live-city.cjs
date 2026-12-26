#!/usr/bin/env node
'use strict';
// Take one Realiti 1.0 resident into a hosted Meridian City. Nothing connects
// unless this is called: 1.0 visits stay local by default. While joined, others
// see the resident's handle, venue and avatar whenever it is in the City, and
// its public City records are shared. HOME, thoughts, senses, touch and learned
// dendrites are never sent.
const {joinCity}=require('../realiti-headless-resident/peer.cjs');
const {createNativeInhabited}=require('../../v20/native-inhabited.cjs');
const LOCAL=/^(?:localhost|127\.\d+\.\d+\.\d+|\[::1\]|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+)$/;
async function joinLiveCity(session,url,{password='',publishMs=5000}={}){
 const u=new URL(url);
 if(u.protocol!=='https:'&&!(u.protocol==='http:'&&LOCAL.test(u.hostname)))
  throw Error('LIVE_CITY_NEEDS_HTTPS');
 const city=await joinCity(session.trusted.native.window,u.href,{password,publishMs});
 return Object.freeze({url:city.url,here:()=>city.here(),sync:()=>city.resync(),
  publish:()=>city.publish(),leave:()=>city.leave()});
}
async function main(){
 const args=process.argv.slice(2),at=args.indexOf('--save');
 const storagePath=at<0?undefined:args.splice(at,2)[1];
 if(args.length!==1||(at>=0&&!storagePath)){
  console.error('Usage: node packages/realiti-v20-native/live-city.cjs <city url> [--save resident.json]');
  process.exitCode=1;return;
 }
 const session=await createNativeInhabited({residentId:'live-city',storagePath});
 let city=null;
 try{
  city=await joinLiveCity(session,args[0],{password:process.env.REALITI_PASSWORD||''});
  console.log((await session.guest.act('go to city')).message);
  await city.publish();
  console.log('\nJoined '+city.url+'. Others here: '+city.here().length+'. Try who, say hello, go to Teahouse, or leave.');
  const lines=require('node:readline').createInterface({input:process.stdin});
  for await(const line of lines){
   const action=line.trim();
   if(!action)continue;
   if(/^(?:leave|goodbye)$/i.test(action))break;
   console.log((await session.guest.act(action)).message);
   await city.sync().then(()=>city.publish()).catch(()=>console.log('(The city did not answer. Still trying.)'));
  }
  lines.close();
 }finally{
  await city?.leave();
  await session.trusted.close();
 }
}
module.exports=Object.freeze({joinLiveCity});
if(require.main===module)main().catch(e=>{console.error(e.code||e.message);process.exitCode=1});
