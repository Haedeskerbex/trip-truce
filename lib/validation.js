export const idPattern=/^[a-f0-9]{32}$/;
const text=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
export function validateTrip(body){
  const title=text(body?.title,80), currency=text(body?.currency,3);
  if(!title||!['INR','USD','EUR','GBP'].includes(currency)||!Array.isArray(body?.options)||body.options.length<2||body.options.length>6)throw new Error('Enter a trip name and 2–6 options.');
  const options=body.options.map((o,i)=>{
    const destination=text(o.destination,80), date=text(o.date,45), cost=Number(o.cost);
    const activities=text(o.activities,240);
    if(!destination||!date||!Number.isSafeInteger(cost)||cost<0||cost>10000000||!activities)throw new Error('Each option needs a destination, date, cost and proposed activities.');
    return {id:String(i+1),destination,date,cost,activities};
  });
  return {title,currency,options};
}
export function validateBallot(body,trip){
  if(!idPattern.test(body?.token||''))throw new Error('Invalid voting token.');
  const budget=Number(body.budget);
  if(!Number.isSafeInteger(budget)||budget<0||budget>10000000)throw new Error('Enter a valid maximum budget.');
  const choices={};
  for(const o of trip.options){
    const v=body.choices?.[o.id];
    if(!['yes','maybe','no'].includes(v))throw new Error('Choose a response for every option.');
    choices[o.id]=v;
  }
  return {budget,choices};
}
