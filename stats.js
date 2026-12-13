function bars(o,sort){let en=Object.entries(o||{});if(sort)en.sort((a,b)=>b[1]-a[1]);const mx=Math.max(1,...en.map(x=>x[1]));
  return en.map(([k,v])=>`<div class=bar><i style="width:${v/mx*100}%"></i><span>${E(k)}</span><b>${v}</b></div>`).join('')||'<small class=muted>No data yet</small>';}
function statHtml(s){
  const sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0),rep=Object.fromEntries(Object.entries(s.guests||{}).filter(x=>x[1]>1));
  return `<div class=grid><div class=card><h2 data-count="${s.total}">0</h2>Events</div><div class=card><h2 data-count="${s.byStatus.Archived||0}">0</h2>Archived</div><div class=card><h2 data-count="${sum(s.studs)}">0</h2>Students</div></div>
  <div class=card><h4>By status</h4>${bars(s.byStatus)}</div><div class=card><h4>By department</h4>${bars(s.byDept)}</div><div class=card><h4>By team</h4>${bars(s.byTeam,1)}</div>
  <div class=card><h4>By venue</h4>${bars(s.byVenue)}</div><div class=card><h4>By month</h4>${bars(s.byMonth)}</div><div class=card><h4>Students per team</h4>${bars(s.studs)}</div>
  ${Object.keys(s.guests||{}).length?`<div class=card><h4>Chief guests</h4>${bars(s.guests,1)}<small class=muted>Repeat guests: ${Object.keys(rep).map(E).join(', ')||'none'}</small></div>`:''}
  <div class=card><h4>Teams with no event yet</h4>${s.noEvent.length?s.noEvent.map(x=>`<span class="b r">${E(x)}</span>`).join(''):'<small class=muted>All teams have held events 🎉</small>'}</div>`;}
async function statView(){$('#main').innerHTML=skel(3);const s=await run(call('stats'));if(s){$('#main').innerHTML=statHtml(s);countUps();}}
