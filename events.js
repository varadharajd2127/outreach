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

/* ----- an event opens on its own page: event.html ----- */
const evOpen=id=>{location.href='event.html?id='+id;};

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
  try{const inv=f?await rf(f):null;const r=await call('createEvent',{dept:A?$('#nd').value:'',team:A?$('#nt').value:'',name:$('#nn').value,date:$('#ndt').value,start:$('#ns').value,end:$('#ne').value,chief:$('#nc').value,incharges:icGet('nic'),invitation:inv});
    ov();if(r&&r.warn)alert(r.warn);else toast('Event created ✓');go('events');}catch(e){ov();alert(e.message);}}
