const badge=e=>`<span class="b ${e.status==='Archived'?'s':e.overdue?'r':e.status==='Upcoming'?'y':e.done?'g':'r'}">${e.status}${e.overdue?' · overdue':''}</span>`+
  [['stu','Students'],['par','Participants'],['photos','Photos'],['report','Report']].map(k=>`<span class="b ${e.docs[k[0]]?'g':''}">${e.docs[k[0]]?'✓':'○'} ${k[1]}</span>`).join('');
async function evList(){const m=$('#main');m.innerHTML='Loading…';const ev=await run(call('listEvents'));if(!ev)return;EV=ev;
  m.innerHTML=`<div class=row><input id=q placeholder=Search oninput=evDraw()><select id=fs onchange=evDraw()><option value="">All status</option>${['Upcoming','Pending documentation','Ready to archive','Archived'].map(s=>`<option>${s}</option>`).join('')}</select></div><div id=el></div>`;evDraw();}
function evDraw(){const q=$('#q').value.toLowerCase(),s=$('#fs').value;
  $('#el').innerHTML=EV.filter(e=>(!s||e.status===s)&&(e.Name+e.Dept+e.Team+e.ChiefGuest).toLowerCase().includes(q)).map(e=>
  `<div class=card onclick="evOpen('${e.ID}')"><b>${E(e.Name)}</b><br><small>${e.Date} · ${E(e.Start)} · ${E(e.Dept)} / ${E(e.Team)} · ${E(e.Venue)}</small><br>${badge(e)}</div>`).join('')||'<p>No events.</p>';}

function icInit(id,list,names){$('#'+id).innerHTML=`<datalist id=${id}dl>${names.map(n=>`<option>${E(n)}</option>`).join('')}</datalist><div id=${id}r></div><button type=button class=l onclick="icAdd('${id}')">+ Add in-charge</button>`;
  (list.length?list:[{}]).forEach(x=>icAdd(id,x.name,x.duty));}
function icAdd(id,n,d){const r=document.createElement('div');r.className='row ic';
  r.innerHTML=`<input list=${id}dl placeholder="In-charge name" value="${E(n)}"><input list=duty placeholder="In charge of (e.g. Attendance)" value="${E(d)}"><button type=button class=l onclick="this.parentNode.remove()">✕</button>`;$('#'+id+'r').appendChild(r);}
const icGet=id=>[...$('#'+id+'r').children].map(r=>({name:r.children[0].value.trim(),duty:r.children[1].value.trim()})).filter(x=>x.name);

async function evOpen(id){const m=$('#main');m.innerHTML='Loading…';const d=await run(call('eventDetail',id));if(!d)return;D=d;
  const e=d.e,A=ME.u.Role==='ADMIN',ed=d.canEdit&&(e.Archived!=='Y'||A),dc=d.canEdit&&d.open&&e.Archived!=='Y';
  const pres={};d.att.forEach(a=>pres[a.RegNo]=a.Present==='Y');
  m.innerHTML=`<button class=l onclick="go('events')">← Back</button>
  <div class=card><h3>${E(e.Name)}</h3><p>${e.Date} · ${E(e.Start)}${e.End?' – '+E(e.End):''}<br>${E(e.Dept)} / ${E(e.Team)}<br>Venue: ${E(e.Venue)}<br>Chief guest: ${E(e.ChiefGuest||'—')}</p>
  <p>${badge(e)}</p>${e.InvitationId?`<a target=_blank href="${fl(e.InvitationId)}">View invitation</a>`:''}</div>
  <div class=card><h4>In-charges & duties</h4><div id=ic></div>${ed?'<button onclick=saveIC()>Save in-charges</button>':''}</div>
  <div class=card><h4>1. Student attendance</h4><small>${d.att.length?d.att.filter(a=>a.Present==='Y').length+' present of '+d.att.length:'Not uploaded'}</small><br>
  <button class=l onclick="sheetCsv(D.e.Dept,D.e.Team,D.students,D.e)">⬇ Download attendance sheet</button>
  ${dc?`<div id=al>${d.students.map(s=>`<label class=chk><input type=checkbox value="${E(s.RegNo)}" ${pres[s.RegNo]?'checked':''}>${E(s.Name)} <small>${E(s.RegNo)}</small></label>`).join('')}</div>
  <button class=l onclick="document.querySelectorAll('#al input').forEach(c=>c.checked=true)">Select all</button><button onclick=saveAtt()>Save attendance</button>`:''}</div>
  <div class=card><h4>2. Participant attendance</h4>${dc?`<label>One per line: Name, age/details (optional)</label><textarea id=pt rows=6>${E(d.parts.join('\n'))}</textarea><button onclick=savePar()>Save participants</button>`:`<small>${d.parts.length} participants</small>`}</div>
  <div class=card><h4>3. Photos (exactly 4)</h4><div class=ph>${e.Photos.map(p=>`<a target=_blank href="${fl(p)}"><img src="${thumb(p)}" style="width:100%"></a>`).join('')}</div>
  ${dc?`<input id=pf type=file accept="image/*" multiple><button onclick=savePh()>Upload 4 photos</button>`:''}</div>
  <div class=card><h4>4. Report (PDF)</h4>${e.ReportId?`<a target=_blank href="${fl(e.ReportId)}">Open report</a>`:'<small>Not uploaded</small>'}
  ${dc?`<input id=rp type=file accept=application/pdf><button onclick=saveRep()>Upload report</button>`:''}</div>
  <div class=card>${ed&&e.status==='Ready to archive'?'<button onclick=arch()>📦 Move to archive</button>':''}
  ${A&&e.Archived==='Y'?'<button class=l onclick=unarch()>Unarchive for corrections</button>':''}${A?`<button class=l onclick=hidePub()>${e.HidePublic==='Y'?'Show on public page':'Hide from public page'}</button>`:''}</div>`;
  icInit('ic',e.InCharges,d.students.map(s=>s.Name));}
const after=async(p,ok)=>{const r=await run(p);if(r){if(ok)alert(ok);evOpen(D.e.ID);}};
const saveIC=()=>after(call('setIncharges',D.e.ID,icGet('ic')),'Saved');
const saveAtt=()=>after(call('saveAttendance',D.e.ID,[...document.querySelectorAll('#al input:checked')].map(c=>c.value)),'Attendance saved');
const savePar=()=>after(call('saveParticipants',D.e.ID,$('#pt').value),'Saved');
async function savePh(){const f=$('#pf').files;if(f.length!==4)return alert('Select exactly 4 photos');after(call('savePhotos',D.e.ID,await Promise.all([...f].map(rf))),'Photos saved');}
async function saveRep(){const f=$('#rp').files[0];if(!f)return alert('Choose a PDF');after(call('saveReport',D.e.ID,await rf(f)),'Report saved');}
const arch=()=>confirm('Archive this event?')&&after(call('archive',D.e.ID));
const unarch=()=>after(call('unarchive',D.e.ID));
const hidePub=()=>after(call('togglePublic',D.e.ID));

async function newEv(){const A=ME.u.Role==='ADMIN';
  $('#main').innerHTML=`<div class=card><h3>New event</h3>${A?`<div class=row><select id=nd onchange=nfill()>${ME.depts.map(d=>`<option>${E(d.Dept)}</option>`).join('')}</select><select id=nt onchange=nfill()>${ME.teams.map(t=>`<option>${t}</option>`).join('')}</select></div>`:''}
  <input id=nn placeholder="Event name"><label>Date ${A?'':'(only dates opened for your team)'}</label>${A?'<input id=ndt type=date>':'<select id=ndt></select>'}
  <div class=row><div><label>Start time *</label><input id=ns type=time></div><div><label>End time (optional)</label><input id=ne type=time></div></div>
  <input id=nc placeholder="Chief guest"><p id=nv></p><h4>Event in-charges</h4><div id=nic></div><label>Invitation (image / PDF)</label><input id=ni type=file accept="image/*,.pdf"><button onclick=nsave()>Create event</button></div>`;nfill();}
async function nfill(){const A=ME.u.Role==='ADMIN',dept=A?$('#nd').value:ME.u.Dept,team=A?$('#nt').value:ME.u.Team;
  $('#nv').innerHTML='Venue: <b>'+E((ME.depts.find(d=>d.Dept===dept)||{}).Venue||'—')+'</b>';
  const [dates,st]=await Promise.all([call('allowedDates',dept,team),call('listStudents')]);
  if(!A)$('#ndt').innerHTML=dates.length?dates.map(d=>`<option>${d}</option>`).join(''):'<option value="">No dates opened – contact coordinator</option>';
  icInit('nic',[],st.filter(s=>s.Dept===dept&&s.Team===team).map(s=>s.Name));}
async function nsave(){const A=ME.u.Role==='ADMIN',f=$('#ni').files[0];
  const r=await run(call('createEvent',{dept:A?$('#nd').value:'',team:A?$('#nt').value:'',name:$('#nn').value,date:$('#ndt').value,start:$('#ns').value,end:$('#ne').value,chief:$('#nc').value,incharges:icGet('nic'),invitation:f?await rf(f):null}));
  if(r){alert('Event created');go('events');}}
