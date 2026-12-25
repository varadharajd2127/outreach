function admin(){$('#main').innerHTML=`<div class=row><button class=l onclick=adUsers()>Users</button><button class=l onclick=adTeams()>Teams</button><button class=l onclick=adVenues()>Venues</button><button class=l onclick=adDrive()>Drive</button><button class=l onclick=adDates()>Dates</button><button class=l onclick=adPublic()>Public</button></div><div id=ad></div>`;adUsers();}
const dOpts=all=>(all?'<option value=ALL>All departments</option>':'')+ME.depts.map(d=>`<option>${E(d.Dept)}</option>`).join('');
const tOpts=all=>(all?'<option value=ALL>All teams</option>':'')+ME.teams.map(t=>`<option>${t}</option>`).join('');
let US=[];
const ROLE_NAME={ADMIN:'Coordinator',LEADER:'Department Leader',TEAM:'Team Leader'};
async function adUsers(){const us=await run(call('listUsers'));if(!us)return;US=us;
  $('#ad').innerHTML=`<div class=card><h4><i class="fa-solid fa-user-plus"></i> Create / update account</h4><input id=ue type=email placeholder=Email><input id=un placeholder=Name>
  <select id=ur><option value=ADMIN>Outreach Coordinator</option><option value=LEADER>Department Leader</option><option value=TEAM selected>Team Leader</option></select>
  <div class=row><select id=ud>${dOpts()}</select><select id=ut>${tOpts()}</select></div><input id=up placeholder="Temporary password (new accounts)"><button onclick=usave()>Save</button></div>
  <div id=fbUs></div><div id=ulist></div>`;
  $('#fbUs').innerHTML=fbHtml('us',{fields:['q','dept','team','status'],cb:'usDraw',placeholder:'Search name, email…',depts:uniq(us.map(u=>u.Dept)),teams:uniq(us.map(u=>u.Team)),statuses:['Coordinator','Department Leader','Team Leader','Inactive']});
  fbBadge('us');usDraw();}
function usDraw(){
  const f=fbFilter('us',US,{text:u=>u.Name+' '+u.Email+' '+u.Dept+' '+u.Team,date:()=>undefined,venue:()=>undefined,dept:u=>u.Dept||'',team:u=>u.Team||'',status:u=>u.Active==='Y'?ROLE_NAME[u.Role]:'Inactive'});
  fbCount('us',f.length,US.length,'accounts');
  $('#ulist').innerHTML=f.map(u=>`<div class=card><b>${E(u.Name)}</b><br><small class=muted>${E(u.Email)}</small>
  <div class=tags><span class="tag t3">${ROLE_NAME[u.Role]}</span>${u.Dept?`<span class=tag>${E(u.Dept)}</span>`:''}${u.Team?`<span class="tag t2">${E(u.Team)}</span>`:''}${u.Active==='Y'?'':'<span class="b r">inactive</span>'}</div>
  <button class=l onclick="uact('${E(u.Email)}','${u.Active==='Y'?'N':'Y'}')">${u.Active==='Y'?'Deactivate':'Activate'}</button><button class=l onclick="upw('${E(u.Email)}')">Reset password</button></div>`).join('')||'<div class=empty>No accounts match.</div>';}
async function usave(){if(await run(call('saveUser',{email:$('#ue').value,name:$('#un').value,role:$('#ur').value,dept:$('#ud').value,team:$('#ut').value,pw:$('#up').value})))adUsers();}
const uact=async(e,v)=>{if(await run(call('setActive',e,v)))adUsers();};
const upw=async e=>{const p=prompt('New temporary password (6+ chars)');if(p&&await run(call('resetPw',e,p)))alert('Done');};
function adVenues(){$('#ad').innerHTML=ME.depts.map((d,i)=>`<div class=card><b>${E(d.Dept)}</b><input id=v${i} value="${E(d.Venue)}"><button onclick="vsave(${i})">Save</button></div>`).join('');}
const vsave=async i=>{if(await run(call('saveVenue',ME.depts[i].Dept,$('#v'+i).value))){ME=await call('me');alert('Saved');}};
async function adDates(){const ds=await run(call('listDates'));if(!ds)return;
  $('#ad').innerHTML=`<div class=card><h4>Open dates for events</h4><div class=row><div><label>From</label><input id=df type=date></div><div><label>To (optional)</label><input id=dt type=date></div></div>
  <div class=row><select id=dd>${dOpts(1)}</select><select id=dtm>${tOpts(1)}</select></div><button onclick=dadd()>Add</button></div>
  ${ds.map(d=>`<div class=chk>${d.Date} · ${E(d.Dept)} · ${E(d.Team)} <button class=l onclick="ddel('${d.Date}','${E(d.Dept)}','${d.Team}')">✕</button></div>`).join('')||'<p>No upcoming dates opened.</p>'}`;}
async function dadd(){if(!$('#df').value)return alert('Pick a date');const n=await run(call('addDates',$('#df').value,$('#dt').value,$('#dd').value,$('#dtm').value));if(n!==undefined){alert(n+' date(s) added');adDates();}}
const ddel=async(d,a,b)=>{await run(call('delDate',d,a,b));adDates();};
async function adPublic(){const c=await run(call('getCfg')),url=location.origin+'/';if(!c)return;
  const t=[['public_events','Event list'],['public_chiefguest','Chief guest names'],['public_invitation','Invitations'],['public_photos','Photos (archived events)'],['public_report','Report PDFs (archived events)'],['public_stats','Statistics']];
  $('#ad').innerHTML=`<div class=card><h4>What the public can see</h4>${t.map(x=>`<label class=chk><input type=checkbox id=${x[0]} ${c[x[0]]==='Y'?'checked':''}>${x[1]}</label>`).join('')}
  <label>Documentation deadline (days after event)</label><input id=dl type=number value="${E(c.deadline_days)}"><button onclick=psave()>Save</button>
  <p><small>Student names and attendance are never public.<br>Public link:<br>${E(url)}</small></p></div>`;}
async function psave(){const o={deadline_days:$('#dl').value};['public_events','public_chiefguest','public_invitation','public_photos','public_report','public_stats'].forEach(k=>o[k]=$('#'+k).checked?'Y':'N');
  if(await run(call('saveCfg',o)))alert('Saved');}

function adTeams(){
  $('#ad').innerHTML=`<div class=card><h4>Team names</h4><p class=muted>Rename teams here — students, events, accounts and open dates update automatically. Add a team with the button below. A team can only be removed if nothing uses it (rename it instead).</p>
  <div id=tl></div><button type=button class=l onclick="tAdd()">+ Add team</button><button onclick=tSave()>Save teams</button></div>`;
  ME.teams.forEach(t=>tAdd(t));}
function tAdd(old){const r=document.createElement('div');r.className='row ic';r.dataset.old=old||'';
  r.innerHTML=`<input value="${E(old||'')}" placeholder="Team name"><button type=button class=l onclick="this.parentNode.remove()">✕</button>`;$('#tl').appendChild(r);}
async function tSave(){const list=[...$('#tl').children].map(r=>({old:r.dataset.old,name:r.children[0].value.trim()})).filter(x=>x.name);
  if(!confirm('Save team changes? Existing students, events and accounts will be updated to the new names.'))return;
  ov('Updating teams…');try{await call('saveTeams',list);ME=await call('me');ov();toast('Teams updated ✓');adTeams();}catch(e){ov();alert(e.message);}}

async function adDrive(){
  $('#ad').innerHTML=skel(1);const d=await run(call('getDrive'));if(!d)return;
  $('#ad').innerHTML=`<div class=card><h4>📁 Google Drive storage</h4>
  <p>Files are saved by the account: <b>${E(d.runAs)}</b></p>
  <p>Current folder: ${d.ok?`<a target=_blank href="${E(d.url)}">📁 ${E(d.name)}</a>`:`<span class=warn>${E(d.error||'Not set yet – a default folder will be created in the account above.')}</span>`}</p>
  <p>Public link sharing: ${d.proxy?'<span class=warn>blocked by your Google settings — images are served through the app instead</span>':'<span class=ok>not blocked so far</span>'}</p>
  <label>Paste the Drive folder link</label><input id=dfl placeholder="https://drive.google.com/drive/folders/…"><button onclick=dfSave()>Save folder</button>
  <p class=muted>The folder must be owned by, or shared as <b>Editor</b> with, the account shown above. Event folders are created inside it as Year / Department / Team / Event.</p></div>
  <div class=card><h4>👤 File ownership (optional)</h4><p class=muted>Give ownership of every uploaded file and folder to one person (same college domain only), e.g. the staff in-charge. Leave empty to keep files owned by ${E(d.runAs)}.</p>
  <p>Current owner: <b>${E(d.owner||d.runAs)}</b></p><input id=dfo type=email placeholder="staff.incharge@loyolacollege.edu" value="${E(d.owner||'')}"><button onclick=doSave()>Save owner</button></div>`;}
async function doSave(){ov('Testing ownership transfer…');try{await call('setDriveOwner',$('#dfo').value);ov();toast('Owner saved ✓');adDrive();}catch(e){ov();alert(e.message);}}
async function dfSave(){ov('Checking folder…');try{await call('setDriveFolder',$('#dfl').value);ov();toast('Folder saved ✓');adDrive();}catch(e){ov();alert(e.message);}}
