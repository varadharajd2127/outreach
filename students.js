let SD=[];
async function stuView(){
  const m=$('#main');m.innerHTML=skel(3);const s=await run(call('listStudents'));if(!s)return;SD=s;
  const up=ME.u.Role!=='TEAM',A=ME.u.Role==='ADMIN';
  m.innerHTML=(up?`<div class=card><h4><i class="fa-solid fa-file-csv"></i> Upload student list (CSV)</h4><p class=muted>Columns: <b>RegNo, Name, Team${A?', Department':''}</b>. Team: ${E(ME.teams.join(', '))}. Existing register numbers are updated.</p>
  ${A?`<label>Department (used when the CSV has no Department column)</label><select id=sdp>${ME.depts.map(d=>`<option>${E(d.Dept)}</option>`).join('')}</select>`:''}
  <input id=sf type=file accept=".csv,text/csv"><div class=btns><button onclick=stuUp()><i class="fa-solid fa-upload"></i> Upload list</button><button class=l onclick=stuTpl()><i class="fa-solid fa-download"></i> Template</button></div><div id=sr></div></div>`:'')
  +'<div id=fbSt0></div><div id=stuList></div>';
  $('#fbSt0').innerHTML=fbHtml('stu',{fields:['q','dept','team'],cb:'stuDraw',placeholder:'Search name or register number…',depts:uniq(s.map(x=>x.Dept)),teams:uniq(s.map(x=>x.Team))});
  fbBadge('stu');stuDraw();}
function stuDraw(){
  const up=ME.u.Role!=='TEAM',f=fbFilter('stu',SD,{text:x=>x.Name+' '+x.RegNo+' '+x.Dept+' '+x.Team}),g={};
  f.forEach(x=>{const k=x.Dept+'|'+x.Team;(g[k]=g[k]||[]).push(x);});window.G=g;window.GK=Object.keys(g).sort();
  fbCount('stu',f.length,SD.length,'students');
  const open=FS.stu.q||FS.stu.team||FS.stu.dept?'open':'';
  $('#stuList').innerHTML=`<div class=card><h4><i class="fa-solid fa-print"></i> Attendance sheets (PDF)</h4><p class=muted>Open a team below and choose <b>Student sheet</b> or <b>Participant sheet</b>. You can pick columns (age, gender…) and signature options in the next step.</p></div>`
  +(GK.map((k,i)=>{const [d,t]=k.split('|');return `<details class=card ${open}><summary><span class=sumt>${E(d)}<br><small class=muted>${E(t)}</small></span> <span class=b>${g[k].length} students</span></summary>
  <div class=btns style="margin-top:8px"><button class=l onclick="sheetGroup(${i})"><i class="fa-solid fa-file-pdf"></i> Student sheet</button><button class=l onclick="sheetGroup(${i},'participant')"><i class="fa-solid fa-file-pdf"></i> Participant sheet</button></div>
  ${g[k].map(x=>`<div class=chk><span class=cn>${E(x.Name)} <small class=muted>${E(x.RegNo)}</small></span>${up?`<select onchange="mv('${E(x.RegNo)}',this.value)">${ME.teams.map(t2=>`<option ${t2===x.Team?'selected':''}>${E(t2)}</option>`).join('')}</select>`:''}</div>`).join('')}</details>`;}).join('')
  ||'<div class=empty><i class="fa-solid fa-user-graduate"></i> '+(SD.length?'No students match your filters.':'No students yet.'+(up?' Upload a CSV above.':' Ask your department leader to upload the list.'))+'</div>');}
function stuTpl(){const A=ME.u.Role==='ADMIN';dl('students_template.csv',[A?['RegNo','Name','Team','Department']:['RegNo','Name','Team'],A?['21UXX001','Student Name','Elders','Viscom']:['21UXX001','Student Name','Elders']]);}
function sheetGroup(i,kind){const [d,t]=GK[i].split('|');sheetDialog({kind:kind||'student',dept:d,team:t,students:G[GK[i]]});}
async function stuUp(){const f=$('#sf').files[0];if(!f)return alert('Choose a CSV file first');ov('Uploading student list…');
  try{const r=await call('uploadStudents',await f.text(),$('#sdp')?$('#sdp').value:'');ov();
    $('#sr').innerHTML=`<p class=ok>✓ Added ${r.added}, updated ${r.updated}.</p>${r.errors.map(x=>`<p class=warn>${E(x)}</p>`).join('')}`;
    if(r.added||r.updated)setTimeout(stuView,2500);}catch(e){ov();alert(e.message);}}
const mv=async(r,t)=>{await run(call('moveStudent',r,t));stuView();};
