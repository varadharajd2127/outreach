let HD=null;const MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const TI={Elders:'fa-person-cane',Women:'fa-person-dress',Children:'fa-children',Youth:'fa-user-graduate',Health:'fa-heart-pulse'};
function evCard(e){
  const p=e.Date.split('-'),url="event.html?id="+encodeURIComponent(e.ID);
  return `<article class="ev reveal" onclick="location.href='${url}'" style="cursor:pointer"><div class=ev-img>${e.Invitation?`<img loading=lazy src="${thumb(e.Invitation,700)}" alt="Invitation">`:'<div class=ev-ph><img src="/loyola.png" alt=""></div>'}
  <div class=ev-date><b>${+p[2]}</b><span>${MO[+p[1]-1]} ${p[0]}</span></div></div>
  <div class=ev-body><span class=tag>${E(e.Dept)} · ${E(e.Team)}</span><h3>${E(e.Name)}</h3>
  <p><i class="fa-solid fa-clock"></i> ${T12(e.Start)}<br><i class="fa-solid fa-location-dot"></i> ${E(e.Venue)}${e.ChiefGuest?`<br><i class="fa-solid fa-user-tie"></i> Chief guest: ${E(e.ChiefGuest)}`:''}</p>
  ${e.Photos.length?`<div class=strip>${e.Photos.slice(0,4).map(x=>`<img loading=lazy src="${thumb(x,300)}" alt="Event photo">`).join('')}</div>`:''}
  <a class=lnk href="${url}">View details <i class="fa-solid fa-arrow-right"></i></a></div></article>`;}
const empty=t=>`<div class=empty style="grid-column:1/-1"><i class="fa-regular fa-calendar"></i> ${t}</div>`;
function homeDraw(){
  const f=$('#hd').value,ev=HD.events.filter(e=>!f||e.Dept===f),
    up=ev.filter(e=>e.Upcoming).sort((a,b)=>a.Date.localeCompare(b.Date)),dn=ev.filter(e=>!e.Upcoming);
  $('#up').innerHTML=up.map(evCard).join('')||empty('No upcoming events right now — please check back soon.');
  $('#done').innerHTML=dn.map(evCard).join('')||empty('No completed events to show yet.');}
async function homeInit(){
  const sk=Array(3).fill('<div class="ev skel" style="padding:16px"><i></i><i></i><i></i><i></i></div>').join('');
  $('#up').innerHTML=sk;$('#done').innerHTML=sk;countUps();
  if(typeof API_URL==='undefined'||API_URL.indexOf('PASTE_')===0){const m=empty('Live events will appear here once the server link is set in config.js.');$('#up').innerHTML=m;$('#done').innerHTML=m;return;}
  try{
    HD=await call('publicData');
    if(HD.depts&&HD.depts.length){
      $('#deptlist').innerHTML=HD.depts.map(x=>`<div class=dept><h4>${E(x.Dept)}</h4><p class=muted><i class="fa-solid fa-location-dot"></i> ${E(x.Venue)}</p></div>`).join('');
      $('#hd').innerHTML='<option value="">All departments</option>'+HD.depts.map(x=>`<option>${E(x.Dept)}</option>`).join('');
      $('#s4').dataset.count=HD.depts.length;}
    if(HD.teams&&HD.teams.length)$('#teamgrid').innerHTML=HD.teams.map(t=>`<div class=team><i class="fa-solid ${TI[t]||'fa-handshake-angle'}"></i><b>${E(t)}</b></div>`).join('');
    const up=HD.events.filter(e=>e.Upcoming).length;
    $('#s1').dataset.count=HD.events.length;$('#s2').dataset.count=up;$('#s3').dataset.count=HD.events.length-up;
    countUps();homeDraw();
    if(HD.stats){$('#impact').innerHTML=`<div class=sec-h><span class=sic><i class="fa-solid fa-chart-line"></i></span><h2>Our Impact</h2><p>Outreach activity across departments and teams</p></div>`+statHtml(HD.stats);countUps();}
  }catch(e){const m=empty('Live events could not be loaded right now. Please try again later.');$('#up').innerHTML=m;$('#done').innerHTML=m;}
}
homeInit();
