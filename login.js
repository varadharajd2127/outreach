const roleSel=()=>document.querySelector('input[name=role]:checked').value;
function togglePw(){const p=$('#lp');p.type=p.type==='password'?'text':'password';$('#tp').textContent=p.type==='password'?'Show':'Hide';}
async function doLogin(){
  const b=$('#go'),er=$('#err'),card=$('.login-card');er.textContent='';
  if(!$('#le').value.trim()||!$('#lp').value){er.textContent='Please enter your email and password.';return;}
  b.classList.add('load');b.disabled=true;
  try{const r=await call('login',$('#le').value,$('#lp').value,roleSel());store.setItem('ssl_t',r.token);location.href='app.html';}
  catch(e){er.textContent=e.message;card.classList.remove('shake');void card.offsetWidth;card.classList.add('shake');b.classList.remove('load');b.disabled=false;}
}
document.addEventListener('keydown',e=>{if(e.key==='Enter')doLogin();});
if(TOKEN)call('me').then(()=>location.replace('app.html')).catch(()=>store.removeItem('ssl_t'));
