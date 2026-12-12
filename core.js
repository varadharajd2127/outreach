window.onerror=(m,s,l)=>{document.getElementById('app').innerHTML='<pre style="padding:12px;white-space:pre-wrap">Error: '+m+' (line '+l+')</pre>'};
const store=(()=>{try{sessionStorage.setItem('x','1');sessionStorage.removeItem('x');return sessionStorage}catch(e){const m={};return{getItem:k=>m[k]||null,setItem:(k,v)=>{m[k]=v},removeItem:k=>{delete m[k]}}}})();
function logout(){store.removeItem('t');location.reload();}
let TOKEN=store.getItem('t')||'',ME=null,EV=[],D=null;
const $=s=>document.querySelector(s),app=document.getElementById('app');
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
async function call(fn,...a){
  let r;
  try{r=await (await fetch(API_URL,{method:'POST',body:JSON.stringify({t:TOKEN,fn:fn,a:a})})).json();}
  catch(e){throw new Error('Cannot reach server. Check API_URL and that the deployment access is "Anyone".');}
  if(!r.ok){const m=String(r.error||'Error').replace(/^(Error: |Exception: )+/,'');if(m.includes('SESSION'))logout();throw new Error(m);}
  return r.data;}
async function run(p){try{return await p}catch(e){alert(e.message)}}
function rf(file){return new Promise(r=>{const fr=new FileReader();fr.onload=()=>{
  if(file.type.startsWith('image/')){const im=new Image();im.onload=()=>{const k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement('canvas');
    c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    r({name:file.name.replace(/\.\w+$/,'')+'.jpg',mime:'image/jpeg',b64:c.toDataURL('image/jpeg',.8).split(',')[1]});};im.src=fr.result;}
  else r({name:file.name,mime:file.type,b64:fr.result.split(',')[1]});};fr.readAsDataURL(file);});}
function dl(name,rows){const t='\ufeff'+rows.map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=name;a.click();}
function sheetCsv(dept,team,studs,ev){dl('Attendance_'+dept+'_'+team+'.csv',[['SSL Outreach – Loyola College (Autonomous)'],[dept+' / '+team],
  ['Event:',ev?ev.Name:'','Date:',ev?ev.Date:'','Venue:',ev?ev.Venue:''],[],['S.No','Reg No','Name','Present / Signature'],
  ...studs.map((s,i)=>[i+1,s.RegNo,s.Name,''])]);}
const thumb=id=>'https://drive.google.com/thumbnail?id='+id+'&sz=w500';
const fl=id=>'https://drive.google.com/file/d/'+id+'/view';
