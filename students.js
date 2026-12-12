async function stuView(){const m=$('#main');m.innerHTML='Loading…';const s=await run(call('listStudents'));if(!s)return;
  const up=ME.u.Role!=='TEAM',g={};s.forEach(x=>{(g[x.Dept+'|'+x.Team]=g[x.Dept+'|'+x.Team]||[]).push(x);});
  m.innerHTML=(up?`<div class=card><h4>Upload student list (CSV)</h4><small>Columns: RegNo, Name, Team${ME.u.Role==='ADMIN'?', Department':''}. Team = Elders / Women / Children / Youth / Health. Existing RegNo is updated.</small><input id=sf type=file accept=".csv,text/csv"><button onclick=stuUp()>Upload</button><div id=sr></div></div>`:'')+
  (Object.keys(g).sort().map(k=>{const [d,t]=k.split('|');return `<details class=card><summary><b>${E(d)} / ${E(t)}</b> (${g[k].length})</summary><button class=l onclick="sheetCsv('${E(d)}','${t}',G['${k}'])">⬇ Attendance sheet</button>
  ${g[k].map(x=>`<div class=chk>${E(x.Name)} <small>${E(x.RegNo)}</small>${up?`<select onchange="mv('${E(x.RegNo)}',this.value)">${ME.teams.map(t2=>`<option ${t2===x.Team?'selected':''}>${t2}</option>`).join('')}</select>`:''}</div>`).join('')}</details>`;}).join('')||'<p>No students yet.</p>');
  window.G=g;}
async function stuUp(){const f=$('#sf').files[0];if(!f)return alert('Choose a CSV file');const txt=await f.text();
  const r=await run(call('uploadStudents',txt));if(r){$('#sr').innerHTML=`Added ${r.added}, updated ${r.updated}.<br>${r.errors.map(E).join('<br>')}`;setTimeout(stuView,2500);}}
const mv=async(r,t)=>{await run(call('moveStudent',r,t));stuView();};
