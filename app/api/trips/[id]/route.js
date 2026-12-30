import { loadTrip, vote } from '../../../../lib/store.js';
import { idPattern, validateBallot } from '../../../../lib/validation.js';
export const dynamic='force-dynamic';
function reply(x,status=200){return Response.json(x,{status,headers:{'Cache-Control':'no-store'}})}
export async function GET(req,{params}){
 try{const {id}=await params;if(!idPattern.test(id))return reply({error:'Trip not found.'},404);const trip=await loadTrip(id);return trip?reply(trip):reply({error:'Trip not found or expired.'},404)}
 catch{return reply({error:'Data service unavailable.'},503)}
}
export async function POST(req,{params}){
 try{
 const {id}=await params;if(!idPattern.test(id))return reply({error:'Trip not found.'},404);
 const trip=await loadTrip(id);if(!trip)return reply({error:'Trip not found or expired.'},404);
 const raw=await req.text();if(raw.length>5000)return reply({error:'Response too large.'},413);const body=JSON.parse(raw), ballot=validateBallot(body,trip);
 return reply(await vote(trip,body.token,ballot));
 }catch(e){return reply({error:e.message||'Could not save response.'},400)}
}
