/* Shared event page: public view for everyone, plus a staff panel for authorised logged-in staff */
let ME=null,EV=[],D=null;
const EID=new URLSearchParams(location.search).get('id')||'';
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmtDate=s=>{const p=s.split('-');return +p[2]+' '+MON[+p[1]-1]+' '+p[0];};
const N=e=>({ID:e.ID,Name:e.Name,Dept:e.Dept,Team:e.Team,Date:e.Date,Start:e.Start,End:e.End,Venue:e.Venue,ChiefGuest:e.ChiefGuest,
  Inv:e.Invitation||e.InvitationId||'',Photos:e.Photos||[],Report:e.Report||e.ReportId||'',Upcoming:e.Upcoming!==undefined?e.Upcoming:e.status==='Upcoming'});
const notFound=m=>`<div class="card" style="text-align:center;margin-top:40px"><h3>Event not found</h3><p class=muted>${E(m||'This event is not available.')}</p><a class=btn href="index.html">← Back to home</a></div>`;

function heroHtml(x){
  return `<div class="evhero card">
  <div class=evimg>${x.Inv?`<img src="${thumb(x.Inv,1000)}" onclick="lightbox('${thumb(x.Inv,1800)}')" alt="Invitation">`:'<div class=ev-ph><img src="/loyola.png" alt=""></div>'}</div>
  <div class=evinfo><div class=tags><span class=tag>${E(x.Dept)}</span><span class="tag t2">${E(x.Team)}</span><span class="b ${x.Upcoming?'y':'g'}" style="margin:0">${x.Upcoming?'Upcoming':'Completed'}</span></div>
  <h1>${E(x.Name)}</h1>
  <ul class=facts><li><i class="fa-solid fa-calendar-day"></i> <b>${fmtDate(x.Date)}</b></li><li><i class="fa-solid fa-clock"></i> ${T12(x.Start)}${x.End?' – '+T12(x.End):''}</li><li><i class="fa-solid fa-location-dot"></i> ${E(x.Venue)}</li>${x.ChiefGuest?`<li><i class="fa-solid fa-user-tie"></i> Chief guest: <b>${E(x.ChiefGuest)}</b></li>`:''}</ul>
  <div class=btns>${x.Inv?`<a class="btn l" target=_blank href="${fl(x.Inv)}">Open invitation</a>`:''}${x.Report?`<a class=btn target=_blank href="${fl(x.Report)}">📄 Event report</a>`:''}<button class=l onclick=shareEv()>🔗 Share</button></div></div></div>`;}
const galleryHtml=ph=>ph.length?`<div class=sec-h style="margin-top:34px"><h2>Event Gallery</h2></div><div class=gallery>${ph.map(p=>`<img loading=lazy src="${thumb(p,500)}" onclick="lightbox('${thumb(p,1800)}')" alt="Event photo">`).join('')}</div>`:'';
function shareEv(){const u=location.href;if(navigator.share)navigator.share({title:document.title,url:u}).catch(()=>{});
  else if(navigator.clipboard)navigator.clipboard.writeText(u).then(()=>toast('Link copied ✓'));else prompt('Copy this link',u);}

async function evInit(){
  const root=$('#ep');root.innerHTML=skel(2);D=null;
  if(!EID){root.innerHTML=notFound();return;}
  if(TOKEN){try{ME=await call('me');D=await call('eventDetail',EID);}catch(e){D=null;}}
  $('#navbtn').innerHTML=ME?'<a class="btn sm" href="app.html">Dashboard</a>':'<a class="btn sm" href="login.html">Staff Login</a>';
  if(D)return renderStaff();
  try{const p=await call('publicEvent',EID);document.title=p.Name+' · School of Service Learning';root.innerHTML=heroHtml(N(p))+galleryHtml(p.Photos);}
  catch(e){root.innerHTML=notFound(e.message);}
}

/* ---------- staff panel ---------- */
const drv=(label,id,icon)=>id?`<a class=dlink target=_blank href="${fl(id)}"><i class="fa-solid ${icon}"></i> ${label}<i class="fa-solid fa-arrow-up-right-from-square go"></i></a>`:`<span class="dlink off"><i class="fa-solid ${icon}"></i> ${label}<small>pending</small></span>`;
const fileLink=(id,t)=>id?`<a target=_blank href="${fl(id)}">📎 ${t}</a>`:'<small class=muted>Not uploaded yet</small>';
function renderStaff(){
  const d=D,e=d.e,A=ME.u.Role==='ADMIN',ed=d.canEdit&&(e.Archived!=='Y'||A),dc=d.canEdit&&d.open&&e.Archived!=='Y';
  document.title=e.Name+' · SSL Outreach';
  const up=(inp,kind)=>dc?`<input id=${inp} type=file accept="application/pdf,image/*"><button onclick="upDoc('${kind}','${inp}')">⬆ Upload</button>`:'';
  $('#ep').innerHTML=heroHtml(N(e))+`<div id=staff><div class=staffbar>🔒 Staff panel — visible only to authorised staff</div>
  <div class=card><h4>Documentation status</h4>${badge(e)}</div>
  <div class=card><h4><i class="fa-brands fa-google-drive"></i> Drive links</h4>
  ${e.FolderId?`<a class="btn l" target=_blank href="https://drive.google.com/drive/folders/${E(e.FolderId)}"><i class="fa-solid fa-folder-open"></i> Open event folder</a>`:''}
  <div class=dlinks>${drv('Invitation',e.InvitationId,'fa-envelope-open-text')}${drv('Student attendance',e.StudentAttId,'fa-user-check')}${drv('Participant attendance',e.ParticipantAttId,'fa-people-group')}${drv('Report',e.ReportId,'fa-file-pdf')}
  ${[1,2,3,4].map(n=>drv('Photo '+n,e.Photos[n-1],'fa-image')).join('')}</div><p class=muted>Photos are saved inside the <b>Photos</b> folder of the event folder.</p></div>
  <div class=card><h4>Event in-charges &amp; duties</h4><div id=ic></div>${ed?'<button onclick=saveIC()>Save in-charges</button>':''}</div>
  <div class=card><h4><i class="fa-solid fa-print"></i> Attendance sheets (PDF)</h4><p class=muted>Choose the columns you need, download and print, get signatures at the event, then upload the scan or photo below.</p>
  <div class=btns><button class=l onclick="sheetPdf('student')"><i class="fa-solid fa-file-pdf"></i> Student sheet</button><button class=l onclick="sheetPdf('participant')"><i class="fa-solid fa-file-pdf"></i> Participant sheet</button></div></div>
  <div class=card><h4>1 · Student attendance</h4>${fileLink(e.StudentAttId,'View uploaded student attendance')}${dc?'<br>':''}${up('f1','student')}</div>
  <div class=card><h4>2 · Participant attendance</h4>${fileLink(e.ParticipantAttId,'View uploaded participant attendance')}${dc?'<br>':''}${up('f2','participant')}</div>
  <div class=card><h4>3 · Photos (exactly 4)</h4><div class=ph>${e.Photos.map((p,i)=>`<figure class=pf><img src="${thumb(p,500)}" onclick="lightbox('${thumb(p,1600)}')" alt="Photo ${i+1}"><figcaption><a target=_blank href="${fl(p)}"><i class="fa-solid fa-arrow-up-right-from-square"></i> Photo ${i+1} in Drive</a></figcaption></figure>`).join('')}</div>
  ${dc?'<input id=pf type=file accept="image/*" multiple><button onclick=savePh()>⬆ Upload 4 photos</button>':''}</div>
  <div class=card><h4>4 · Event report (PDF)</h4>${fileLink(e.ReportId,'Open report')}${dc?'<br><input id=rp type=file accept=application/pdf><button onclick=saveRep()>⬆ Upload report</button>':''}</div>
  <div class=card>${ed&&e.status==='Ready to archive'?'<button onclick=arch()>📦 Move to archive</button>':''}
  ${A&&e.Archived==='Y'?'<button class=l onclick=unarch()>Unarchive for corrections</button>':''}${A?`<button class=l onclick=hidePub()>${e.HidePublic==='Y'?'Show on public page':'Hide from public page'}</button>`:''}
  ${!dc&&ed&&!d.open?'<p class=muted>Uploads open on the event date.</p>':''}<a class="btn l" href="app.html">← Back to dashboard</a></div></div>`;
  icInit('ic',e.InCharges,d.students.map(s=>s.Name));}

async function after(fn,ok,msg){ov(msg||'Saving…');try{await fn();ov();if(ok)toast(ok);evInit();}catch(e){ov();alert(e.message);}}
function sheetPdf(kind){const e=D.e;
  if(kind==='student'&&!D.students.length)return alert('No students found for this team yet. Ask the department leader to upload the student list.');
  sheetDialog({kind,event:e,dept:e.Dept,team:e.Team,students:D.students});}
const saveIC=()=>after(()=>call('setIncharges',EID,icGet('ic')),'In-charges saved');
function upDoc(kind,inp){const f=$('#'+inp).files[0];if(!f)return alert('Choose a PDF or an image first');
  after(async()=>call('uploadDoc',EID,kind,await rf(f)),'Uploaded ✓','Uploading…');}
function savePh(){const f=$('#pf').files;if(f.length!==4)return alert('Please select exactly 4 photos');
  after(async()=>call('savePhotos',EID,await Promise.all([...f].map(rf))),'Photos saved ✓','Uploading photos…');}
function saveRep(){const f=$('#rp').files[0];if(!f)return alert('Choose a PDF');after(async()=>call('saveReport',EID,await rf(f)),'Report saved ✓','Uploading report…');}
const arch=()=>confirm('Move this event to the archive?')&&after(()=>call('archive',EID),'Archived 📦');
const unarch=()=>after(()=>call('unarchive',EID));
const hidePub=()=>after(()=>call('togglePublic',EID));
