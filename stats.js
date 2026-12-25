/* Statistics dashboard: animated counters, donut rings, column chart, leaderboard (pure CSS/SVG) */
const ST_COL={'Upcoming':'#c9a24b','Pending documentation':'#dc2626','Ready to archive':'#2563eb','Archived':'#15803d'};
const MONS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const monLabel=k=>{const p=k.split('-');return MONS[+p[1]-1]+" '"+p[0].slice(2);};
function bars(o,sort){let en=Object.entries(o||{});if(sort)en.sort((a,b)=>b[1]-a[1]);const mx=Math.max(1,...en.map(x=>x[1]));
  return en.map(([k,v],i)=>`<div class=hb><div class=hl><span>${E(k)}</span><b>${v}</b></div><div class=hbt><i style="width:${v/mx*100}%;animation-delay:${i*.07}s"></i></div></div>`).join('')||'<small class=muted>No data yet</small>';}
function donut(parts,total,top,sub){
  const R=52,C=2*Math.PI*R;let off=0;
  const segs=total?parts.filter(p=>p.v>0).map(p=>{const l=p.v/total*C,t=`<circle class="seg" cx="70" cy="70" r="${R}" stroke="${p.c}" style="--l:${l.toFixed(2)};--c:${C.toFixed(2)};stroke-dashoffset:-${off.toFixed(2)}"></circle>`;off+=l;return t;}).join(''):'';
  return `<svg viewBox="0 0 140 140" class="donut"><circle class="trk" cx="70" cy="70" r="${R}"></circle>${segs}<text x="70" y="71" class="dn">${top}</text><text x="70" y="89" class="ds">${sub}</text></svg>`;}
const medal=i=>i<3?`<i class="fa-solid fa-medal" style="color:${['#d4a017','#9aa3ad','#b4693a'][i]}"></i>`:`<span class=rk>${i+1}</span>`;
function statKpis(s){
  const sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0),bs=s.byStatus||{},total=s.total,up=bs.Upcoming||0;
  return [['fa-calendar-days','Total events',total,'#7a1f2b'],['fa-hourglass-half','Upcoming',up,'#c9a24b'],['fa-circle-check','Completed',total-up,'#15803d'],
    ['fa-box-archive','Archived',bs.Archived||0,'#1d4ed8'],['fa-user-graduate','Students',sum(s.studs),'#7c3aed'],['fa-people-group','Active teams',Object.keys(s.byTeam||{}).length,'#0d9488']];}
function statHtml(s){
  const sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0),bs=s.byStatus||{};
  const kpi=statKpis(s),total=s.total,up=bs.Upcoming||0,arch=bs.Archived||0,done=total-up;
  const sts=Object.entries(bs),pct=done?Math.round(arch/done*100):0;
  const teamRank=Object.entries(s.byTeam||{}).sort((a,b)=>b[1]-a[1]),mxT=Math.max(1,...teamRank.map(x=>x[1]));
  const months=Object.entries(s.byMonth||{}),mxM=Math.max(1,...months.map(x=>x[1]));
  const guests=Object.entries(s.guests||{}).sort((a,b)=>b[1]-a[1]).slice(0,8);
  return `<div class=kpis>${kpi.map((k,i)=>`<div class=kpi style="--k:${k[3]};animation-delay:${i*.07}s"><span class=kic><i class="fa-solid ${k[0]}"></i></span><b data-count="${k[2]}">0</b><small>${k[1]}</small></div>`).join('')}</div>
  <div class=sgrid>
  <div class=card><h4><i class="fa-solid fa-chart-pie"></i> Event status</h4><div class=dwrap>${donut(sts.map(([k,v])=>({v,c:ST_COL[k]||'#94a3b8'})),total,total,'events')}
    <div class=legend>${sts.map(([k,v])=>`<div><i style="background:${ST_COL[k]||'#94a3b8'}"></i>${E(k)} <b>${v}</b></div>`).join('')||'<small class=muted>No events yet</small>'}</div></div></div>
  <div class=card><h4><i class="fa-solid fa-circle-check"></i> Documentation &amp; archive rate</h4><div class=dwrap>${donut([{v:arch,c:'#15803d'},{v:Math.max(0,done-arch),c:'#e2e8f0'}],done,pct+'%','archived')}
    <div class=legend><div><i style="background:#15803d"></i>Archived <b>${arch}</b></div><div><i style="background:#e2e8f0"></i>Completed, awaiting documents <b>${Math.max(0,done-arch)}</b></div></div></div></div>
  <div class=card style="grid-column:1/-1"><h4><i class="fa-solid fa-chart-column"></i> Events by month</h4>${months.length?`<div class=cols>${months.map(([k,v],i)=>`<div class=col><b>${v}</b><div class=cb><i style="height:${v/mxM*100}%;animation-delay:${i*.08}s"></i></div><span>${monLabel(k)}</span></div>`).join('')}</div>`:'<small class=muted>No data yet</small>'}</div>
  <div class=card><h4><i class="fa-solid fa-building-columns"></i> By department</h4>${bars(s.byDept)}</div>
  <div class=card><h4><i class="fa-solid fa-trophy"></i> Team leaderboard</h4>${teamRank.map(([k,v],i)=>`<div class=rank>${medal(i)}<div class=rmain><div class=hl><span>${E(k)}</span><b>${v}</b></div><div class=hbt><i style="width:${v/mxT*100}%;animation-delay:${i*.07}s"></i></div></div></div>`).join('')||'<small class=muted>No data yet</small>'}</div>
  <div class=card><h4><i class="fa-solid fa-location-dot"></i> By venue</h4>${bars(s.byVenue)}</div>
  <div class=card><h4><i class="fa-solid fa-user-graduate"></i> Students per team</h4>${bars(s.studs,1)}</div>
  ${guests.length?`<div class=card><h4><i class="fa-solid fa-user-tie"></i> Chief guests</h4>${guests.map(([k,v])=>`<div class=gst><i class="fa-solid fa-star"></i>${E(k)}${v>1?` <span class="b y"><i class="fa-solid fa-repeat"></i> ${v} times</span>`:''}</div>`).join('')}</div>`:''}
  <div class=card><h4><i class="fa-solid fa-triangle-exclamation"></i> Teams with no event yet</h4>${s.noEvent.length?s.noEvent.map(x=>`<span class="b r">${E(x)}</span>`).join(''):'<small class=muted><i class="fa-solid fa-party-horn"></i> All teams have held events</small>'}</div>
  </div>`;}
function buildStats(evs,studs,scope){
  const inc=(o,k)=>o[k]=(o[k]||0)+1,o={total:evs.length,byStatus:{},byDept:{},byTeam:{},byVenue:{},byMonth:{},guests:{},studs:{}};
  evs.forEach(e=>{inc(o.byStatus,e.status);inc(o.byDept,e.Dept);inc(o.byTeam,e.Dept+' – '+e.Team);inc(o.byVenue,e.Venue||'—');inc(o.byMonth,e.Date.slice(0,7));if(e.ChiefGuest)inc(o.guests,e.ChiefGuest);});
  const m={};Object.keys(o.byMonth).sort().forEach(k=>m[k]=o.byMonth[k]);o.byMonth=m;
  studs.forEach(x=>inc(o.studs,x.Dept+' – '+x.Team));o.noEvent=scope.filter(k=>!o.byTeam[k]);return o;}
let ALLEV=[],ALLST=[];
async function statView(){
  $('#main').innerHTML=skel(3);
  const [ev,stu]=await Promise.all([run(call('listEvents')),run(call('listStudents'))]);
  if(!ev)return;ALLEV=ev;ALLST=stu||[];
  $('#main').innerHTML='<div id=fbSt></div><div id=repWrap></div><div id=stBody></div>';
  $('#fbSt').innerHTML=fbHtml('st',{fields:['dept','team','status','venue','date'],cb:'statDraw',depts:uniq(ev.map(e=>e.Dept).concat(ALLST.map(x=>x.Dept))),
    teams:uniq(ev.map(e=>e.Team).concat(ME.teams)),venues:uniq(ev.map(e=>e.Venue)),statuses:['Upcoming','Pending documentation','Ready to archive','Archived']});
  fbBadge('st');statDraw();}
function statDraw(){
  const f=FS.st,u=ME.u,evs=fbFilter('st',ALLEV),stu=fbFilter('st',ALLST),scope=[];
  ME.depts.forEach(d=>ME.teams.forEach(t=>{
    const ok=u.Role==='ADMIN'||(u.Role==='LEADER'&&u.Dept===d.Dept)||(u.Role==='TEAM'&&u.Dept===d.Dept&&u.Team===t);
    if(ok&&(!f.dept||f.dept===d.Dept)&&(!f.team||f.team===t))scope.push(d.Dept+' – '+t);}));
  const s=buildStats(evs,stu,scope);
  REP={stats:s,events:evs.slice().sort((a,b)=>a.Date.localeCompare(b.Date)),filters:fbDesc('st')};
  fbCount('st',evs.length,ALLEV.length,'events');
  $('#repWrap').innerHTML=`<div class=repbar><div><b><i class="fa-solid fa-file-lines"></i> Statistical report</b><small>${f.dept||f.team||f.status||f.venue||f.from||f.to?'Download the filtered figures below':'Download the figures shown below'}</small></div>
  <div><button onclick="reportPdf()"><i class="fa-solid fa-file-pdf"></i> PDF report</button><button class=l onclick="reportXlsx()"><i class="fa-solid fa-file-excel"></i> Excel</button></div></div>`;
  $('#stBody').innerHTML=evs.length||stu.length?statHtml(s):'<div class=empty><i class="fa-solid fa-chart-pie"></i> No data for these filters.</div>';countUps();}
