import 'server-only';
import { createClient } from '@aws-amplifygen3/backend-client-js';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';
import { randomBytes, createHash } from 'node:crypto';
import { rankOptions } from './rank.js';
const key=Symbol.for('triptruce.dev');
const mem=globalThis[key] ||= new Map();
const db=()=>process.env.AMPLIFY_BACKEND_URL ? createClient(process.env.AMPLIFY_BACKEND_URL,{awsCredentialsProvider:fromNodeProviderChain()}) : null;
function requireDev(){if(process.env.NODE_ENV!=='development' && process.env.PLANPATCH_LOCAL_DEMO!=='1')throw new Error('Cloud backend is not configured.')}
function check(result){if(result.error)throw new Error('Data service unavailable.');return result.data}
const hash=t=>createHash('sha256').update(t).digest('hex');
export const MakeId=()=>randomBytes(16).toString('hex');
export async function createTrip(input){
 const trip={id:MakeId(),...input,expires_at:new Date(Date.now()+30*86400000).toISOString()};
 const client=db();
 if(client)check(await client.from('trips').insert(trip));
 else{requireDev();mem.set(trip.id,{trip,votes:new Map()})}
 return trip;
}
export async function loadTrip(id){
 const client=db();
 let trip, votes;
 if(client){
   trip=check(await client.from('trips').select('id,title,currency,options,expires_at').eq('id',id).maybeSingle());
   if(!trip||new Date(trip.expires_at)<new Date())return null;
   votes=check(await client.from('ballots').select('budget,choices').eq('trip_id',id).limit(100));
 }else{requireDev();const entry=mem.get(id);if(!entry)return null;trip=entry.trip;votes=[...entry.votes.values()]}
 if(new Date(trip.expires_at)<new Date())return null;
 return {...trip, ranked:rankOptions(trip.options,votes), count:votes.length};
}
export async function vote(trip,token,ballot){
 const client=db(), token_hash=hash(token);
 if(client){
 const old=check(await client.from('ballots').select('token_hash').eq('trip_id',trip.id).eq('token_hash',token_hash).maybeSingle());
 if(!old&&trip.count>=100)throw new Error('This trip has reached 100 responses.');
 check(await client.from('ballots').upsert({trip_id:trip.id,token_hash,...ballot},{onConflict:'trip_id,token_hash'}));
 }else{
 requireDev();const entry=mem.get(trip.id);if(!entry)throw new Error('Trip not found.');
 if(!entry.votes.has(token_hash)&&entry.votes.size>=100)throw new Error('This trip has reached 100 responses.');
 entry.votes.set(token_hash,ballot);
 }
 return loadTrip(trip.id);
}
