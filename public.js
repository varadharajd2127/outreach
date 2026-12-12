async function pubView(){
  app.innerHTML=`<div class=hero><img src="/loyola.png" alt="Loyola College logo">
  <h1>School of Service Learning</h1><p><b>Outreach Programme</b></p><p>Loyola College (Autonomous), Chennai</p>
  <div class=pubnav><a href="#about">About</a><a href="#depts">Departments</a><a href="#stats">Statistics</a><a href="#events">Events</a></div></div>
  <main id=main>Loading…</main>
  <footer>© Loyola College (Autonomous), Chennai · School of Service Learning<br>Student community outreach through service learning</footer>`;
  const d=await run(call('publicData'));if(!d)return;
  const about=`<h3 class=sec id=about>About</h3><div class=card>The School of Service Learning at Loyola College (Autonomous), Chennai, links classroom learning with service to the community.
  Through its outreach programme, student teams from four departments organise events for <b>${d.teams.join(', ')}</b> across the city.</div>`;
  const depts=`<h3 class=sec id=depts>Departments &amp; venues</h3><div class=card>${d.depts.map(x=>`<div class=chk><b>${E(x.Dept)}</b><br><small>Venue: ${E(x.Venue)}</small></div>`).join('')}
  <h4 style="margin-top:10px">Outreach teams</h4><div class=chips>${d.teams.map(t=>`<span class=b>${E(t)}</span>`).join('')}</div></div>`;
  const stats=d.stats?`<h3 class=sec id=stats>Our impact</h3>${statHtml(d.stats)}`:'';
  const evs=d.events.length?`<h3 class=sec id=events>Events</h3>`+d.events.map(e=>`<div class=card><b>${E(e.Name)}</b><br><small>${e.Date} · ${E(e.Start)} · ${E(e.Dept)} / ${E(e.Team)} · ${E(e.Venue)}${e.ChiefGuest?'<br>Chief guest: '+E(e.ChiefGuest):''}</small><br>
  <span class="b ${e.Upcoming?'y':'g'}">${e.Upcoming?'Upcoming':'Completed'}</span>${e.Invitation?` <a target=_blank href="${fl(e.Invitation)}">Invitation</a>`:''}${e.Report?` <a target=_blank href="${fl(e.Report)}">Report</a>`:''}
  <div class=ph>${e.Photos.map(p=>`<img src="${thumb(p)}">`).join('')}</div></div>`).join(''):'';
  $('#main').innerHTML=about+depts+stats+evs;
}
