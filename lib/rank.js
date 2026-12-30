export function rankOptions(options, votes) {
  return options.map(option => {
    let yes=0, maybe=0, no=0, overBudget=0;
    for(const vote of votes){
      const choice=vote.choices[option.id];
      if(option.cost>vote.budget){overBudget++;no++;continue}
      if(choice==='yes')yes++;
      else if(choice==='maybe')maybe++;
      else no++;
    }
    return {...option, yes, maybe, no, overBudget, total:votes.length, feasible:yes+maybe};
  }).sort((a,b)=>b.feasible-a.feasible || b.yes-a.yes || a.cost-b.cost || a.id.localeCompare(b.id));
}
