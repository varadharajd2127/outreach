/* Public page: static details show instantly; live data loads from Apps Script when available */
const DEF_TEAMS=['Elders','Women','Children','Youth','Health'];
const DEF_DEPTS=[{Dept:'Viscom',Venue:'RK Puram'},{Dept:'Advanced Zoology',Venue:'RK Puram'},{Dept:'English',Venue:'Saidapet'},{Dept:'Mathematics',Venue:'Saidapet'}];

function pubStatic(depts,teams){
  return `<h3 class=sec id=about>About</h3><div class=card>The School of Service Learning at Loyola College (Autonomous), Chennai, links classroom learning with service to the community.
  Through its outreach programme, student teams from four departments organise events for <b>${teams.join(', ')}</b>.</div>
  <h3 class=sec id=depts>Departments &amp; venues</h3><div class=card>${depts.map(x=>`<div class=chk><b>${E(x.Dept)}</b><br><small>Venue: ${E(x.Venue)}</small></div>`).join('')}
  <h4 style="margin-top:10px">Outreach teams (in every department)</h4><div class=chips>${teams.map(t=>`<span class=b>${E(t)}</span>`).join('')}</div></div>`;
}
function pubEvents(d){
  const stats=d.stats?`<h3 class=sec id=stats>Our impact</h3>${statHtml(d.stats)}`:'';
  const evs=`<h3 class=sec id=events>Events</h3>`+(d.events.length?d.events.map(e=>`<div class=card><b>${E(e.Name)}</b><br><small>${e.Date} · ${E(e.Start)} · ${E(e.Dept)} / ${E(e.Team)} · ${E(e.Venue)}${e.ChiefGuest?'<br>Chief guest: '+E(e.ChiefGuest):''}</small><br>
  <span class="b ${e.Upcoming?'y':'g'}">${e.Upcoming?'Upcoming':'Completed'}</span>${e.Invitation?` <a target=_blank href="${fl(e.Invitation)}">Invitation</a>`:''}${e.Report?` <a target=_blank href="${fl(e.Report)}">Report</a>`:''}
  <div class=ph>${e.Photos.map(p=>`<img src="${thumb(p)}">`).join('')}</div></div>`).join(''):'<div class=card>No events to show yet.</div>');
  return stats+evs;
}
async function pubView(){
  app.innerHTML=`<div class=hero><img src="/loyola.png" alt="Loyola College logo" onerror="this.style.display='none'">
  <h1>School of Service Learning</h1><p><b>Outreach Programme</b></p><p>Loyola College (Autonomous), Chennai</p>
  <div class=pubnav><a href="#about">About</a><a href="#depts">Departments</a><a href="#stats">Statistics</a><a href="#events">Events</a></div></div>
  <main><div id=st>${pubStatic(DEF_DEPTS,DEF_TEAMS)}</div><div id=dyn><div class=card>Loading events…</div></div></main>
  <footer>© Loyola College (Autonomous), Chennai · School of Service Learning<br>Student community outreach through service learning</footer>`;
  if(typeof API_URL==='undefined'||API_URL.indexOf('PASTE_')===0){
    $('#dyn').innerHTML='<div class=card><small>Live events will appear here once the server link is set in js/config.js.</small></div>';return;}
  try{
    const d=await call('publicData');
    if(d.depts&&d.depts.length)$('#st').innerHTML=pubStatic(d.depts,d.teams||DEF_TEAMS);
    $('#dyn').innerHTML=pubEvents(d);
  }catch(e){
    $('#dyn').innerHTML='<div class=card><small>Live events could not be loaded right now. '+E(e.message)+'</small></div>';
  }
}
