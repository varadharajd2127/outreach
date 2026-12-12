/* Static details are in public.html; this fills in live venues, stats and events from Apps Script */
function pubEvents(d){
  const stats=d.stats?`<h3 class=sec id=stats>Our impact</h3>${statHtml(d.stats)}`:'';
  const evs=`<h3 class=sec id=events>Events</h3>`+(d.events.length?d.events.map(e=>`<div class=card><b>${E(e.Name)}</b><br><small>${e.Date} · ${E(e.Start)} · ${E(e.Dept)} / ${E(e.Team)} · ${E(e.Venue)}${e.ChiefGuest?'<br>Chief guest: '+E(e.ChiefGuest):''}</small><br>
  <span class="b ${e.Upcoming?'y':'g'}">${e.Upcoming?'Upcoming':'Completed'}</span>${e.Invitation?` <a target=_blank href="${fl(e.Invitation)}">Invitation</a>`:''}${e.Report?` <a target=_blank href="${fl(e.Report)}">Report</a>`:''}
  <div class=ph>${e.Photos.map(p=>`<img src="${thumb(p)}">`).join('')}</div></div>`).join(''):'<div class=card>No events to show yet.</div>');
  return stats+evs;
}
async function pubView(){
  const dyn=document.getElementById('dyn');
  if(typeof API_URL==='undefined'||API_URL.indexOf('PASTE_')===0){
    dyn.innerHTML='<div class=card><small>Live events will appear here once the server link is set in js/config.js.</small></div>';return;}
  try{
    const d=await call('publicData');
    if(d.depts&&d.depts.length)document.getElementById('deptlist').innerHTML=d.depts.map(x=>`<div class=chk><b>${E(x.Dept)}</b><br><small>Venue: ${E(x.Venue)}</small></div>`).join('');
    dyn.innerHTML=pubEvents(d);
  }catch(e){dyn.innerHTML='<div class=card><small>Live events could not be loaded right now. '+E(e.message)+'</small></div>';}
}
