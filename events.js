const badge=e=>`<span class="b ${e.status==='Archived'?'s':e.overdue?'r':e.status==='Upcoming'?'y':e.done?'g':'r'}">${e.status}${e.overdue?' · overdue':''}</span>`+
  [['stu','Student att.'],['par','Participant att.'],['photos','Photos'],['report','Report']].map(k=>`<span class="b ${e.docs[k[0]]?'g':''}">${e.docs[k[0]]?'✓':'○'} ${k[1]}</span>`).join('');

async function evList(){
  const m=$('#main');m.innerHTML=skel(3);const ev=await run(call('listEvents'));if(!ev)return;EV=ev;
  m.innerHTML=`<div class=toolbar><input id=q placeholder="🔍 Search events…" oninput=evDraw()><select id=fs onchange=evDraw()><option value="">All status</option>${['Upcoming','Pending documentation','Ready to archive','Archived'].map(s=>`<option>${s}</option>`).join('')}</select></div><div id=el></div>`;evDraw();}
function evDraw(){const q=$('#q').value.toLowerCase(),s=$('#fs').value;
  $('#el').innerHTML=EV.filter(e=>(!s||e.status===s)&&(e.Name+e.Dept+e.Team+e.ChiefGuest).toLowerCase().includes(q)).map(e=>
  `<div class="card ev-row" onclick="evOpen('${e.ID}')">${e.InvitationId?`<img class=ev-th loading=lazy src="${thumb(e.InvitationId,200)}">`:'<div class=ev-th>📅</div>'}
  <div><b>${E(e.Name)}</b><br><small class=muted>${e.Date} · ${T12(e.Start)} · ${E(e.Dept)} / ${E(e.Team)}<br>📍 ${E(e.Venue)}</small><br>${badge(e)}</div></div>`).join('')||'<div class=empty>No events found.</div>';}

/* ----- in-charges: pick from the team's students ----- */
function icInit(id,list,names){
  window['N_'+id]=names;
  $('#'+id).innerHTML=`<div id=${id}r></div><button type=button class=l onclick="icAdd('${id}')">+ Add in-charge</button>
  <p class="${names.length?'muted':'warn'}">${names.length?'👥 '+names.length+' students loaded for this team.':'⚠ No students found for this team yet. You can type names, or ask the department leader to upload the student list.'}</p>`;
  (list.length?list:[{}]).forEach(x=>icAdd(id,x.name,x.duty));}
function icAdd(id,n,d){n=n||'';d=d||'';const names=window['N_'+id]||[],r=document.createElement('div');r.className='row ic';
  const nameEl=names.length?`<select><option value="">Select student…</option>${names.map(x=>`<option ${x===n?'selected':''}>${E(x)}</option>`).join('')}${n&&names.indexOf(n)<0?`<option selected>${E(n)}</option>`:''}</select>`
    :`<input placeholder="In-charge name" value="${E(n)}">`;
  r.innerHTML=nameEl+`<input list=duty placeholder="In charge of (e.g. Attendance)" value="${E(d)}"><button type=button class=l onclick="this.parentNode.remove()">✕</button>`;
  $('#'+id+'r').appendChild(r);}
const icGet=id=>[...$('#'+id+'r').children].map(r=>({name:r.children[0].value.trim(),duty:r.children[1].value.trim()})).filter(x=>x.name);

/* ----- event detail ----- */
const fileLink=(id,t)=>id?`<a target=_blank href="${fl(id)}">📎 ${t}</a>`:'<small class=muted>Not uploaded yet</small>';
async function evOpen(id){
  const m=$('#main');m.innerHTML=skel(2);const d=await run(call('eventDetail',id));if(!d)return;D=d;
  const e=d.e,A=ME.u.Role==='ADMIN',ed=d.canEdit&&(e.Archived!=='Y'||A),dc=d.canEdit&&d.open&&e.Archived!=='Y';
  const up=(inp,kind)=>dc?`<input id=${inp} type=file accept="application/pdf,image/*"><button onclick="upDoc('${kind}','${inp}')">⬆ Upload</button>`:'';
  m.innerHTML=`<button class=l onclick="go('events')">← Back to events</button>
  <div class=card>${e.InvitationId?`<img class=inv src="${thumb(e.InvitationId,900)}" onclick="lightbox('${thumb(e.InvitationId,1800)}')" alt="Invitation">`:''}
  <h3>${E(e.Name)}</h3><p>🗓 ${e.Date} · ${T12(e.Start)}${e.End?' – '+T12(e.End):''}<br>🏛 ${E(e.Dept)} / ${E(e.Team)}<br>📍 ${E(e.Venue)}<br>🎓 Chief guest: ${E(e.ChiefGuest||'—')}</p>
  <p>${badge(e)}</p>${e.InvitationId?`<a target=_blank href="${fl(e.InvitationId)}">Open invitation</a>`:''}</div>
  <div class=card><h4>Event in-charges &amp; duties</h4><div id=ic></div>${ed?'<button onclick=saveIC()>Save in-charges</button>':''}</div>
  <div class=card><h4>🖨 Attendance sheets (PDF)</h4><p class=muted>Download, print, get signatures at the event, then upload the scan or photo below.</p>
  <label class=inl><input type=checkbox id=sg checked> Include staff in-charge signature line</label>
  <div class=btns><button class=l onclick="sheetPdf('student')">⬇ Student sheet</button><button class=l onclick="sheetPdf('participant')">⬇ Participant sheet</button></div></div>
  <div class=card><h4>1 · Student attendance</h4>${fileLink(e.StudentAttId,'View uploaded student attendance')}${dc?'<br>':''}${up('f1','student')}</div>
  <div class=card><h4>2 · Participant attendance</h4>${fileLink(e.ParticipantAttId,'View uploaded participant attendance')}${dc?'<br>':''}${up('f2','participant')}</div>
  <div class=card><h4>3 · Photos (exactly 4)</h4><div class=ph>${e.Photos.map(p=>`<img src="${thumb(p,500)}" onclick="lightbox('${thumb(p,1600)}')">`).join('')}</div>
  ${dc?'<input id=pf type=file accept="image/*" multiple><button onclick=savePh()>⬆ Upload 4 photos</button>':''}</div>
  <div class=card><h4>4 · Event report (PDF)</h4>${fileLink(e.ReportId,'Open report')}${dc?'<br><input id=rp type=file accept=application/pdf><button onclick=saveRep()>⬆ Upload report</button>':''}</div>
  <div class=card>${ed&&e.status==='Ready to archive'?'<button onclick=arch()>📦 Move to archive</button>':''}
  ${A&&e.Archived==='Y'?'<button class=l onclick=unarch()>Unarchive for corrections</button>':''}${A?`<button class=l onclick=hidePub()>${e.HidePublic==='Y'?'Show on public page':'Hide from public page'}</button>`:''}
  ${!dc&&ed&&!d.open?'<p class=muted>Uploads open on the event date.</p>':''}</div>`;
  icInit('ic',e.InCharges,d.students.map(s=>s.Name));}

async function after(fn,ok,msg){ov(msg||'Saving…');try{await fn();ov();if(ok)toast(ok);evOpen(D.e.ID);}catch(e){ov();alert(e.message);}}
const getSign=()=>{const c=$('#sg');return c?c.checked:true;};
function sheetPdf(kind){const e=D.e;
  if(kind==='student'&&!D.students.length)return alert('No students found for this team yet. Ask the department leader to upload the student list.');
  pdfSheet({kind,event:e,dept:e.Dept,team:e.Team,students:D.students,sign:getSign(),blank:40});}
const saveIC=()=>after(()=>call('setIncharges',D.e.ID,icGet('ic')),'In-charges saved');
function upDoc(kind,inp){const f=$('#'+inp).files[0];if(!f)return alert('Choose a PDF or an image first');
  after(async()=>call('uploadDoc',D.e.ID,kind,await rf(f)),'Uploaded ✓','Uploading…');}
function savePh(){const f=$('#pf').files;if(f.length!==4)return alert('Please select exactly 4 photos');
  after(async()=>call('savePhotos',D.e.ID,await Promise.all([...f].map(rf))),'Photos saved ✓','Uploading photos…');}
function saveRep(){const f=$('#rp').files[0];if(!f)return alert('Choose a PDF');after(async()=>call('saveReport',D.e.ID,await rf(f)),'Report saved ✓','Uploading report…');}
const arch=()=>confirm('Move this event to the archive?')&&after(()=>call('archive',D.e.ID),'Archived 📦');
const unarch=()=>after(()=>call('unarchive',D.e.ID));
const hidePub=()=>after(()=>call('togglePublic',D.e.ID));

/* ----- new event ----- */
async function newEv(){const A=ME.u.Role==='ADMIN';
  $('#main').innerHTML=`<div class=card><h3>Create new event</h3>${A?`<div class=row><select id=nd onchange=nfill()>${ME.depts.map(d=>`<option>${E(d.Dept)}</option>`).join('')}</select><select id=nt onchange=nfill()>${ME.teams.map(t=>`<option>${t}</option>`).join('')}</select></div>`:''}
  <label>Event name *</label><input id=nn placeholder="e.g. Elders Day Celebration">
  <label>Date ${A?'':'(only dates opened for your team)'} *</label>${A?'<input id=ndt type=date>':'<select id=ndt></select>'}
  <div class=row><div><label>Start time *</label><input id=ns type=time></div><div><label>End time (optional)</label><input id=ne type=time></div></div>
  <label>Chief guest</label><input id=nc placeholder="Chief guest name"><p id=nv class=muted></p>
  <h4>Event in-charges &amp; duties *</h4><div id=nic></div>
  <label>Invitation (image or PDF)</label><input id=ni type=file accept="image/*,.pdf"><button onclick=nsave()>Create event</button></div>`;nfill();}
async function nfill(){const A=ME.u.Role==='ADMIN',dept=A?$('#nd').value:ME.u.Dept,team=A?$('#nt').value:ME.u.Team;
  $('#nv').innerHTML='📍 Venue: <b>'+E((ME.depts.find(d=>d.Dept===dept)||{}).Venue||'—')+'</b>';
  try{const [dates,st]=await Promise.all([call('allowedDates',dept,team),call('listStudents')]);
    if(!A)$('#ndt').innerHTML=dates.length?dates.map(d=>`<option>${d}</option>`).join(''):'<option value="">No dates opened – contact the coordinator</option>';
    const n=s=>String(s||'').trim().toLowerCase();
    icInit('nic',[],st.filter(s=>n(s.Dept)===n(dept)&&n(s.Team)===n(team)).map(s=>s.Name));}catch(e){alert(e.message);}}
async function nsave(){const A=ME.u.Role==='ADMIN',f=$('#ni').files[0];ov('Creating event…');
  try{const inv=f?await rf(f):null;await call('createEvent',{dept:A?$('#nd').value:'',team:A?$('#nt').value:'',name:$('#nn').value,date:$('#ndt').value,start:$('#ns').value,end:$('#ne').value,chief:$('#nc').value,incharges:icGet('nic'),invitation:inv});
    ov();toast('Event created ✓');go('events');}catch(e){ov();alert(e.message);}}
