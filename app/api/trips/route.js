import { createTrip } from '../../../lib/store.js';
import { validateTrip } from '../../../lib/validation.js';
export async function POST(request){
 try{
 const content=await request.text();if(content.length>18000)return Response.json({error:'Trip is too large.'},{status:413});
 const trip=await createTrip(validateTrip(JSON.parse(content)));
 return Response.json({id:trip.id},{status:201});
 }catch(e){return Response.json({error:e.message||'Could not create trip.'},{status:400})}
}
