let ME=null,EV=[],D=null;
function shell(){
  const r=ME.u.Role,must=ME.u.MustChange==='Y',role={ADMIN:'Outreach Coordinator',LEADER:'Department Leader',TEAM:'Team Leader'}[r];
  const nav=must?[['pw','<i class="fa-solid fa-key"></i> Set new password']]:[['events','<i class="fa-solid fa-calendar-days"></i> Events'],...(r!=='LEADER'?[['new','<i class="fa-solid fa-plus"></i> New event']]:[]),['students','<i class="fa-solid fa-user-graduate"></i> Students'],['stats','<i class="fa-solid fa-chart-pie"></i> Statistics'],...(r==='ADMIN'?[['admin','<i class="fa-solid fa-gear"></i> Admin']]:[]),['pw','<i class="fa-solid fa-user"></i> Account']];
  $('#app').innerHTML=`<header class=apphead><a class=brand href="index.html"><img src="/loyola.png" alt=""><div><b>School of Service Learning</b><small>Outreach Manager · Loyola College (Autonomous)</small></div></a>
  <div class=who><span>${E(ME.u.Name)}</span><small>${role}${ME.u.Dept?' · '+E(ME.u.Dept):''}${ME.u.Team?' · '+E(ME.u.Team):''}</small></div><button class=l onclick=logout()>Logout</button></header>
  <nav class=tabs>${nav.map(n=>`<button id=n_${n[0]} onclick="go('${n[0]}')">${n[1]}</button>`).join('')}</nav><main id=main></main>`;
  go(nav[0][0]);}
function go(t){document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.id==='n_'+t));window.scrollTo(0,0);
  ({events:evList,new:newEv,students:stuView,stats:statView,admin:admin,pw:pwView})[t]();}
(async()=>{if(!TOKEN)return location.replace('login.html');
  try{ME=await call('me');shell();}catch(e){logout();}})();
