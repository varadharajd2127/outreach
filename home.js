let HD=null;const MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const TI={Elders:'fa-person-cane',Women:'fa-person-dress',Children:'fa-children',Youth:'fa-user-graduate',Health:'fa-heart-pulse'};
const evUrl=e=>'event.html?id='+encodeURIComponent(e.ID);
const tagsHtml=e=>`<div class=tags><span class=tag>${E(e.Dept)}</span><span class="tag t2">${E(e.Team)}</span></div>`;
function evCard(e){
  const p=e.Date.split('-');
  return `<article class="ev reveal" onclick="location.href='${evUrl(e)}'" style="cursor:pointer"><div class=ev-img>${e.Invitation?`<img loading=lazy src="${thumb(e.Invitation,700)}" alt="Invitation">`:'<div class=ev-ph><img src="/loyola.png" alt=""></div>'}
  <div class=ev-date><b>${+p[2]}</b><span>${MO[+p[1]-1]} ${p[0]}</span></div></div>
  <div class=ev-body>${tagsHtml(e)}<h3>${E(e.Name)}</h3>
  <p><i class="fa-solid fa-clock"></i> ${T12(e.Start)}<br><i class="fa-solid fa-location-dot"></i> ${E(e.Venue)}${e.ChiefGuest?`<br><i class="fa-solid fa-user-tie"></i> Chief guest: ${E(e.ChiefGuest)}`:''}</p>
  ${e.Photos.length?`<div class=strip>${e.Photos.slice(0,4).map(x=>`<img loading=lazy src="${thumb(x,300)}" alt="Event photo">`).join('')}</div>`:''}
  <a class=lnk href="${evUrl(e)}">View details <i class="fa-solid fa-arrow-right"></i></a></div></article>`;}
function evRow(e){
  const p=e.Date.split('-');
  return `<a class="lrow" href="${evUrl(e)}"><div class=ldate><b>${+p[2]}</b><span>${MO[+p[1]-1]}</span><small>${p[0]}</small></div>
  <div class=lmain><b>${E(e.Name)}</b>${tagsHtml(e)}<small><i class="fa-solid fa-clock"></i> ${T12(e.Start)} · <i class="fa-solid fa-location-dot"></i> ${E(e.Venue)}${e.ChiefGuest?' · <i class="fa-solid fa-user-tie"></i> '+E(e.ChiefGuest):''}</small></div>
  <div class=lside><span class="b ${e.Upcoming?'y':'g'}">${e.Upcoming?'Upcoming':'Completed'}</span></div></a>`;}
const empty=t=>`<div class=empty style="grid-column:1/-1"><i class="fa-regular fa-calendar"></i> ${t}</div>`;

function homeBar(){
  $('#fbHome').innerHTML=fbHtml('home',{cb:'homeDraw',placeholder:'Search events, departments, chief guest…',
    depts:uniq(HD.depts.map(d=>d.Dept).concat(HD.events.map(e=>e.Dept))),teams:uniq((HD.teams||[]).concat(HD.events.map(e=>e.Team))),
    venues:uniq(HD.events.map(e=>e.Venue).concat(HD.depts.map(d=>d.Venue))),statuses:['Upcoming','Completed'],
    views:[['grid','Cards','fa-table-cells-large'],['list','List','fa-list'],['cal','Calendar','fa-calendar-days']],
    sorts:[['auto','Smart order'],['new','Newest first'],['old','Oldest first'],['name','Name A–Z']]});
  fbBadge('home');}
function homeDraw(){
  const s=FS.home,f=fbFilter('home',HD.events,{status:e=>e.Upcoming?'Upcoming':'Completed'}),filtered=fbDesc('home')!=='';
  let up=f.filter(e=>e.Upcoming),dn=f.filter(e=>!e.Upcoming);
  if(s.sort==='auto'){up.sort((a,b)=>a.Date.localeCompare(b.Date));dn.sort((a,b)=>b.Date.localeCompare(a.Date));}else{up=fbSort('home',up);dn=fbSort('home',dn);}
  fbCount('home',f.length,HD.events.length,'events');
  const cal=s.view==='cal';
  ['upcoming','completed'].forEach(x=>$('#'+x).style.display=cal?'none':'');$('#calsec').style.display=cal?'':'none';
  if(cal){$('#calbox').innerHTML=calHtml('home',f,'homeDraw');return;}
  const draw=l=>l.map(s.view==='list'?evRow:evCard).join('');
  $('#up').className=$('#done').className=s.view==='list'?'evlist':'evgrid';
  $('#up').innerHTML=draw(up)||empty(filtered?'No upcoming events match your filters.':'No upcoming events right now — please check back soon.');
  $('#done').innerHTML=draw(dn)||empty(filtered?'No completed events match your filters.':'No completed events to show yet.');}
async function homeInit(){
  const sk=Array(3).fill('<div class="ev skel" style="padding:16px"><i></i><i></i><i></i><i></i></div>').join('');
  $('#up').innerHTML=sk;$('#done').innerHTML=sk;countUps();
  if(typeof API_URL==='undefined'||API_URL.indexOf('PASTE_')===0){const m=empty('Live events will appear here once the server link is set in config.js.');$('#up').innerHTML=m;$('#done').innerHTML=m;return;}
  try{
    HD=await call('publicData');
    if(HD.depts&&HD.depts.length){
      $('#deptlist').innerHTML=HD.depts.map(x=>`<div class=dept><h4>${E(x.Dept)}</h4><p class=muted><i class="fa-solid fa-location-dot"></i> ${E(x.Venue)}</p></div>`).join('');
      $('#s4').dataset.count=HD.depts.length;}
    if(HD.teams&&HD.teams.length)$('#teamgrid').innerHTML=HD.teams.map(t=>`<div class=team><i class="fa-solid ${TI[t]||'fa-handshake-angle'}"></i><b>${E(t)}</b></div>`).join('');
    const up=HD.events.filter(e=>e.Upcoming).length;
    $('#s1').dataset.count=HD.events.length;$('#s2').dataset.count=up;$('#s3').dataset.count=HD.events.length-up;
    countUps();homeBar();homeDraw();
    if(HD.stats){$('#impact').innerHTML=`<div class=sec-h><span class=sic><i class="fa-solid fa-chart-line"></i></span><h2>Our Impact</h2><p>Outreach activity across departments and teams</p></div>`+statHtml(HD.stats);countUps();}
  }catch(e){const m=empty('Live events could not be loaded right now. Please try again later.');$('#up').innerHTML=m;$('#done').innerHTML=m;}
}
homeInit();
