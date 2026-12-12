async function pubView(){app.innerHTML='<header><b>School of Service Learning – Outreach</b><small>Loyola College (Autonomous), Chennai</small></header><main id=main>Loading…</main>';
  const d=await run(call('publicData'));if(!d)return;
  $('#main').innerHTML=(d.stats?statHtml(d.stats):'')+d.events.map(e=>`<div class=card><b>${E(e.Name)}</b><br><small>${e.Date} · ${E(e.Start)} · ${E(e.Dept)} / ${E(e.Team)} · ${E(e.Venue)}${e.ChiefGuest?'<br>Chief guest: '+E(e.ChiefGuest):''}</small><br>
  <span class="b ${e.Upcoming?'y':'g'}">${e.Upcoming?'Upcoming':'Completed'}</span>${e.Invitation?` <a target=_blank href="${fl(e.Invitation)}">Invitation</a>`:''}${e.Report?` <a target=_blank href="${fl(e.Report)}">Report</a>`:''}
  <div class=ph>${e.Photos.map(p=>`<img src="${thumb(p)}">`).join('')}</div></div>`).join('');}
