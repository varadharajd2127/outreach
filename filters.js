/* Reusable filter bar (search, department, team, status, venue, date range, sort, view switcher) + calendar view.
   Usage: put fbHtml('id',cfg) into a container, then call fbFilter / fbSort in the callback named by cfg.cb. */
const FS={},FC={},CAL={};
const pad2=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const uniq=a=>[...new Set(a.filter(Boolean))].sort((x,y)=>String(x).localeCompare(String(y)));
const MONTHS_FULL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const fmtD=s=>{const p=s.split('-');return +p[2]+' '+MONTHS_FULL[+p[1]-1].slice(0,3)+' '+p[0];};
const PRESETS=[['','All dates'],['month','This month'],['next30','Next 30 days'],['last30','Last 30 days'],['year','This year']];
function presetRange(k){const t=new Date(),y=t.getFullYear(),m=t.getMonth();
  if(k==='month')return [dstr(new Date(y,m,1)),dstr(new Date(y,m+1,0))];
  if(k==='next30')return [dstr(t),dstr(new Date(y,m,t.getDate()+30))];
  if(k==='last30')return [dstr(new Date(y,m,t.getDate()-30)),dstr(t)];
  if(k==='year')return [y+'-01-01',y+'-12-31'];
  return ['',''];}

/* cfg: {fields:[...], depts,teams,venues,statuses, views:[[key,label,icon]], sorts:[[key,label]], cb:'fnName', placeholder} */
function fbHtml(id,cfg){
  FC[id]=cfg;const f=cfg.fields||['q','dept','team','status','venue','date','sort','view'];
  const s=FS[id]=FS[id]||{q:'',dept:'',team:'',status:'',venue:'',from:'',to:'',preset:'',sort:(cfg.sorts&&cfg.sorts[0][0])||'',view:(cfg.views&&cfg.views[0][0])||''};
  const sel=(k,label,opts)=>f.includes(k)&&opts&&opts.length>1?`<div><label>${label}</label><select id="fb_${id}_${k}" onchange="fbSet('${id}')"><option value="">All</option>${opts.map(o=>`<option ${s[k]===o?'selected':''}>${E(o)}</option>`).join('')}</select></div>`:'';
  return `<div class="fbar card" id="fb_${id}">
  <div class="fb-row">${f.includes('q')?`<div class="fb-search"><i class="fa-solid fa-magnifying-glass"></i><input id="fb_${id}_q" value="${E(s.q)}" placeholder="${E(cfg.placeholder||'Search…')}" oninput="fbSet('${id}')"></div>`:''}
   <button type="button" class="l fb-toggle" onclick="document.getElementById('fb_${id}_more').classList.toggle('open')"><i class="fa-solid fa-sliders"></i> Filters <span class="b" id="fb_${id}_n"></span></button>
   ${f.includes('view')&&cfg.views?`<div class="fb-views">${cfg.views.map(v=>`<button type="button" class="${s.view===v[0]?'on':''}" data-v="${v[0]}" onclick="fbView('${id}','${v[0]}')" title="${v[1]}"><i class="fa-solid ${v[2]}"></i> <span>${v[1]}</span></button>`).join('')}</div>`:''}</div>
  <div class="fb-more" id="fb_${id}_more">
   ${sel('dept','Department',cfg.depts)}${sel('team','Team',cfg.teams)}${sel('status','Status',cfg.statuses)}${sel('venue','Venue',cfg.venues)}
   ${f.includes('sort')&&cfg.sorts?`<div><label>Sort by</label><select id="fb_${id}_sort" onchange="fbSet('${id}')">${cfg.sorts.map(o=>`<option value="${o[0]}" ${s.sort===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></div>`:''}
   ${f.includes('date')?`<div class="fb-dates"><label>Date</label>${PRESETS.map(p=>`<button type="button" class="chip2 ${s.preset===p[0]&&!(s.preset===''&&(s.from||s.to))?'on':''}" data-p="${p[0]}" onclick="fbPreset('${id}','${p[0]}')">${p[1]}</button>`).join('')}
     <input type="date" id="fb_${id}_from" value="${s.from}" onchange="fbSet('${id}',1)" title="From"><span class="muted">to</span><input type="date" id="fb_${id}_to" value="${s.to}" onchange="fbSet('${id}',1)" title="To"></div>`:''}
   <div><button type="button" class="l" style="margin:0" onclick="fbClear('${id}')"><i class="fa-solid fa-rotate-left"></i> Clear filters</button></div>
  </div><div class="fb-count" id="fb_${id}_c"></div></div>`;}

const fbEl=(id,k)=>document.getElementById('fb_'+id+'_'+k);
function fbSet(id,custom){
  const s=FS[id];['q','dept','team','status','venue','sort','from','to'].forEach(k=>{const el=fbEl(id,k);if(el)s[k]=el.value;});
  if(custom)s.preset='';
  fbBadge(id);
  if(s.from&&CAL[id]){const d=new Date(s.from+'T00:00:00');CAL[id].y=d.getFullYear();CAL[id].m=d.getMonth();}
  fbRun(id);}
function fbRun(id){const f=window[FC[id].cb];if(f)f();}
function fbBadge(id){const s=FS[id],n=['dept','team','status','venue','from','to'].filter(k=>s[k]).length,el=fbEl(id,'n');if(el)el.textContent=n?n:'';}
function fbView(id,v){FS[id].view=v;document.querySelectorAll('#fb_'+id+' .fb-views button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));fbRun(id);}
function fbPreset(id,k){const s=FS[id],r=presetRange(k);s.preset=k;s.from=r[0];s.to=r[1];
  fbEl(id,'from').value=r[0];fbEl(id,'to').value=r[1];
  document.querySelectorAll('#fb_'+id+' .chip2').forEach(b=>b.classList.toggle('on',b.dataset.p===k));
  if(s.from&&CAL[id]){const d=new Date(s.from+'T00:00:00');CAL[id].y=d.getFullYear();CAL[id].m=d.getMonth();}
  fbBadge(id);fbRun(id);}
function fbClear(id){const s=FS[id];Object.assign(s,{q:'',dept:'',team:'',status:'',venue:'',from:'',to:'',preset:''});
  ['q','dept','team','status','venue','from','to'].forEach(k=>{const el=fbEl(id,k);if(el)el.value='';});
  document.querySelectorAll('#fb_'+id+' .chip2').forEach(b=>b.classList.toggle('on',b.dataset.p===''));fbBadge(id);fbRun(id);}
function fbCount(id,shown,total,noun){const el=fbEl(id,'c');if(el)el.innerHTML=`Showing <b>${shown}</b> of ${total} ${noun||'items'}`+(shown<total?' · <a href="#" onclick="fbClear(\''+id+'\');return false">clear filters</a>':'');}
/* a criterion is skipped when its accessor returns undefined (e.g. students have no date) */
function fbFilter(id,list,acc){
  const s=FS[id],a=Object.assign({dept:e=>e.Dept,team:e=>e.Team,venue:e=>e.Venue,date:e=>e.Date,status:e=>e.status,
    text:e=>[e.Name,e.Dept,e.Team,e.Venue,e.ChiefGuest].join(' ')},acc||{}),q=(s.q||'').trim().toLowerCase();
  const eq=(v,want)=>!want||v===undefined||v===want;
  return list.filter(e=>{const d=a.date(e);
    return (!q||String(a.text(e)).toLowerCase().includes(q))&&eq(a.dept(e),s.dept)&&eq(a.team(e),s.team)&&eq(a.venue(e),s.venue)&&eq(a.status(e),s.status)
      &&(!s.from||d===undefined||d>=s.from)&&(!s.to||d===undefined||d<=s.to);});}
function fbSort(id,list){const k=FS[id].sort,l=list.slice();
  if(k==='new')l.sort((a,b)=>b.Date.localeCompare(a.Date));else if(k==='old')l.sort((a,b)=>a.Date.localeCompare(b.Date));
  else if(k==='name')l.sort((a,b)=>a.Name.localeCompare(b.Name));return l;}
function fbDesc(id){const s=FS[id]||{},p=[];if(s.q)p.push('Search: "'+s.q+'"');if(s.dept)p.push('Department: '+s.dept);if(s.team)p.push('Team: '+s.team);
  if(s.status)p.push('Status: '+s.status);if(s.venue)p.push('Venue: '+s.venue);
  if(s.from||s.to)p.push('Dates: '+(s.from?fmtD(s.from):'start')+' to '+(s.to?fmtD(s.to):'today onwards'));return p.join('  |  ');}

/* ---------- calendar view ---------- */
const isUp=e=>e.Upcoming!==undefined?e.Upcoming:e.status==='Upcoming';
function calHtml(id,evs,cb){
  const t=new Date(),c=CAL[id]=CAL[id]||{y:t.getFullYear(),m:t.getMonth(),sel:''},first=new Date(c.y,c.m,1),days=new Date(c.y,c.m+1,0).getDate(),off=(first.getDay()+6)%7,today=dstr(t);
  const by={};evs.forEach(e=>{(by[e.Date]=by[e.Date]||[]).push(e);});
  let cells='';for(let i=0;i<off;i++)cells+='<div class="cd empty"></div>';
  for(let d=1;d<=days;d++){const ds=c.y+'-'+pad2(c.m+1)+'-'+pad2(d),L=by[ds]||[];
    cells+=`<div class="cd ${L.length?'has':''} ${ds===today?'today':''} ${c.sel===ds?'sel':''}" ${L.length?`onclick="calPick('${id}','${ds}')"`:''}><b>${d}</b>
    ${L.slice(0,2).map(e=>`<span class="cchip ${isUp(e)?'up':'dn'}">${E(e.Name)}</span>`).join('')}${L.length>2?`<span class="cmore">+${L.length-2} more</span>`:''}${L.length?`<span class="cdot">${L.length}</span>`:''}</div>`;}
  const day=c.sel&&by[c.sel]?`<h4><i class="fa-solid fa-calendar-day"></i> ${fmtD(c.sel)}</h4>`+by[c.sel].map(e=>`<a class="calev" href="event.html?id=${encodeURIComponent(e.ID)}"><div class="lmain"><b>${E(e.Name)}</b><div class="tags"><span class="tag">${E(e.Dept)}</span><span class="tag t2">${E(e.Team)}</span></div><small><i class="fa-solid fa-clock"></i> ${T12(e.Start)} · <i class="fa-solid fa-location-dot"></i> ${E(e.Venue)}</small></div><i class="fa-solid fa-chevron-right"></i></a>`).join(''):'<p class="muted"><i class="fa-regular fa-hand-pointer"></i> Tap a highlighted date to see its events.</p>';
  const inMonth=evs.filter(e=>e.Date.slice(0,7)===c.y+'-'+pad2(c.m+1)).length;
  FC[id]=FC[id]||{};FC[id].calcb=cb;
  return `<div class="cal"><div class="calh"><button type="button" class="l" onclick="calNav('${id}',-1)" aria-label="Previous month"><i class="fa-solid fa-chevron-left"></i></button>
  <div style="text-align:center"><b>${MONTHS_FULL[c.m]} ${c.y}</b><small class="muted" style="display:block">${inMonth} event${inMonth===1?'':'s'} this month</small></div>
  <button type="button" class="l" onclick="calNav('${id}',1)" aria-label="Next month"><i class="fa-solid fa-chevron-right"></i></button></div>
  <div class="cgrid">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(h=>`<div class="ch">${h}</div>`).join('')}${cells}</div><div class="calday">${day}</div></div>`;}
function calNav(id,d){const c=CAL[id];c.m+=d;if(c.m<0){c.m=11;c.y--;}if(c.m>11){c.m=0;c.y++;}c.sel='';fbRun(id);}
function calPick(id,ds){CAL[id].sel=ds;fbRun(id);}
