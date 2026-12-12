function bars(o,sort){let en=Object.entries(o||{});if(sort)en.sort((a,b)=>b[1]-a[1]);const mx=Math.max(1,...en.map(x=>x[1]));
  return en.map(([k,v])=>`<div class=bar><i style="width:${v/mx*100}%"></i><span>${E(k)}</span><b>${v}</b></div>`).join('')||'<small>No data</small>';}
function statHtml(s){const rep=Object.fromEntries(Object.entries(s.guests||{}).filter(x=>x[1]>1));return `<div class=grid><div class=card><h2>${s.total}</h2>Events</div><div class=card><h2>${s.participants}</h2>Participants</div><div class=card><h2>${s.studentsPresent}</h2>Student attendances</div></div>
  <div class=card><h4>By status</h4>${bars(s.byStatus)}</div><div class=card><h4>By department</h4>${bars(s.byDept)}</div><div class=card><h4>By team</h4>${bars(s.byTeam,1)}</div>
  <div class=card><h4>By venue</h4>${bars(s.byVenue)}</div><div class=card><h4>By month</h4>${bars(s.byMonth)}</div><div class=card><h4>Students per team</h4>${bars(s.studs)}</div>
  ${Object.keys(s.guests||{}).length?`<div class=card><h4>Chief guests</h4>${bars(s.guests,1)}<small>Repeat guests: ${Object.keys(rep).map(E).join(', ')||'none'}</small></div>`:''}
  <div class=card><h4>Teams with no event yet</h4>${s.noEvent.length?s.noEvent.map(x=>`<span class="b r">${E(x)}</span>`).join(''):'<small>All teams have held events 🎉</small>'}</div>`;}
async function statView(){$('#main').innerHTML='Loading…';const s=await run(call('stats'));if(s)$('#main').innerHTML=statHtml(s);}
