function loginView(){app.innerHTML=`<header class=brand><img src="/loyola.png" alt="Loyola College"><div><b>School of Service Learning – Outreach</b><small>Loyola College (Autonomous), Chennai</small></div></header><main><div class=card><h3>Login</h3>
<input id=le type=email placeholder=Email><input id=lp type=password placeholder=Password><button onclick=doLogin()>Login</button></div></main>`;}
async function doLogin(){const r=await run(call('login',$('#le').value,$('#lp').value));if(!r)return;TOKEN=r.token;store.setItem('t',TOKEN);ME=await call('me');shell();}
function shell(){const r=ME.u.Role,must=ME.u.MustChange==='Y';
  const nav=must?[['pw','Set password']]:[['events','Events'],...(r!=='LEADER'?[['new','+ New']]:[]),['students','Students'],['stats','Stats'],...(r==='ADMIN'?[['admin','Admin']]:[]),['pw','Account']];
  app.innerHTML=`<header class=brand><img src="/loyola.png" alt=""><div><b>SSL Outreach</b><small>${E(ME.u.Name)} · ${r==='ADMIN'?'Coordinator':r==='LEADER'?'Dept Leader':'Team Leader'}${ME.u.Dept?' · '+E(ME.u.Dept):''}${ME.u.Team?' · '+E(ME.u.Team):''}</small></div></header>
  <nav>${nav.map(n=>`<button id=n_${n[0]} onclick="go('${n[0]}')">${n[1]}</button>`).join('')}<button class=l onclick="logout()">Logout</button></nav><main id=main></main>`;
  go(nav[0][0]);}
function go(t){document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.id==='n_'+t));
  ({events:evList,new:newEv,students:stuView,stats:statView,admin:admin,pw:pwView})[t]();}
