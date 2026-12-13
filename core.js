window.onerror=(m,s,l)=>{const a=document.getElementById('app');if(a)a.innerHTML='<pre style="padding:14px;white-space:pre-wrap;color:#b00">Error: '+m+' (line '+l+')</pre>';else console.error(m)};
const store=(()=>{try{localStorage.setItem('x','1');localStorage.removeItem('x');return localStorage}catch(e){const m={};return{getItem:k=>m[k]||null,setItem:(k,v)=>{m[k]=v},removeItem:k=>{delete m[k]}}}})();
const $=s=>document.querySelector(s);
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let TOKEN=store.getItem('ssl_t')||'';
function logout(){store.removeItem('ssl_t');location.href='login.html';}

let busy=0;
function bar(on){let b=document.getElementById('bar');if(!b){b=document.createElement('div');b.id='bar';document.body.appendChild(b);}
  busy+=on?1:-1;if(on)b.className='on';else if(busy<=0){busy=0;b.className='done';setTimeout(()=>{if(!busy)b.className=''},500);}}
async function call(fn,...a){
  bar(1);let r;
  try{r=await (await fetch(API_URL,{method:'POST',body:JSON.stringify({t:TOKEN,fn:fn,a:a})})).json();}
  catch(e){bar(0);throw new Error('Cannot reach the server. Check your internet connection and the link in config.js.');}
  bar(0);
  if(!r.ok){const m=String(r.error||'Error').replace(/^(Error: |Exception: )+/,'');if(m.includes('SESSION')){store.removeItem('ssl_t');TOKEN='';if(document.body.dataset.auth)location.href='login.html';}throw new Error(m);}
  return r.data;}
async function run(p){try{return await p}catch(e){alert(e.message)}}
function ov(msg){let o=document.getElementById('ov');if(!o){o=document.createElement('div');o.id='ov';document.body.appendChild(o);}
  if(msg){o.innerHTML='<div><div class=spin></div><p>'+E(msg)+'</p></div>';o.style.display='grid';}else o.style.display='none';}
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.classList.add('out'),2200);setTimeout(()=>t.remove(),2800);}
function lightbox(u){const o=document.createElement('div');o.className='lb';o.innerHTML='<img src="'+u+'">';o.onclick=()=>o.remove();document.body.appendChild(o);}
function countUps(){document.querySelectorAll('[data-count]').forEach(el=>{const n=+el.dataset.count,t0=performance.now();
  const step=t=>{const p=Math.min(1,(t-t0)/1200);el.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step);});}
const skel=(n=3)=>Array(n).fill('<div class="card skel"><i></i><i></i><i></i></div>').join('');
const T12=t=>{if(!t)return'';const p=t.split(':'),H=+p[0];return (H%12||12)+':'+p[1]+' '+(H<12?'AM':'PM');};
const thumb=(id,w)=>'https://drive.google.com/thumbnail?id='+id+'&sz=w'+(w||600);
const fl=id=>'https://drive.google.com/file/d/'+id+'/view';
function dl(name,rows){const t='\ufeff'+rows.map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=name;a.click();}
function rf(file){return new Promise((res,rej)=>{if(file.size>8e6)return rej(new Error('File is too large (max ~6 MB)'));const fr=new FileReader();fr.onload=()=>{
  if(file.type.startsWith('image/')){const im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');
    c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    res({name:file.name.replace(/\.\w+$/,'')+'.jpg',mime:'image/jpeg',b64:c.toDataURL('image/jpeg',.82).split(',')[1]});};im.src=fr.result;}
  else res({name:file.name,mime:file.type,b64:fr.result.split(',')[1]});};fr.readAsDataURL(file);});}
