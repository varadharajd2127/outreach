/* Statistical report download – PDF (logo, KPI boxes, bar charts, tables) and Excel (one sheet per table).
   Needs: core.js, pdf.js (loadLogo), stats.js (statKpis, monLabel), jsPDF + autoTable, SheetJS (optional). */
let REP={stats:null,events:[]};

const repScope=()=>{const u=ME.u;return u.Role==='ADMIN'?'All departments and teams':u.Role==='LEADER'?u.Dept:u.Dept+' / '+u.Team;};
const hex2rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const ymd=()=>new Date().toISOString().slice(0,10);
const evStatusRows=()=>REP.events.map(e=>[e.Date,e.Name,e.Dept,e.Team,e.Venue,T12(e.Start),e.End?T12(e.End):'',e.ChiefGuest||'',
  (e.InCharges||[]).map(x=>x.name+(x.duty?' ('+x.duty+')':'')).join('; '),e.status,
  e.docs.stu?'Yes':'No',e.docs.par?'Yes':'No',e.docs.photos?'Yes':'No',e.docs.report?'Yes':'No']);
const EV_HEAD=['Date','Event','Department','Team','Venue','Start','End','Chief guest','In-charges','Status','Student attendance','Participant attendance','Photos','Report'];

/* ---------------- PDF ---------------- */
async function reportPdf(){
  const s=REP.stats;if(!s)return alert('Statistics are still loading. Please try again in a moment.');
  if(!(window.jspdf&&window.jspdf.jsPDF))return alert('The PDF tool could not load. Please check your internet connection and try again.');
  ov('Preparing report…');
  try{
    const L=await loadLogo(),doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),W=210,H=297,M=14,headed={};let y=0;
    const pgNo=()=>doc.internal.getCurrentPageInfo().pageNumber;
    const head=()=>{headed[pgNo()]=1;let x=M;
      if(L){const h=20,w=h*L.w/L.h;doc.addImage(L.d,'PNG',M,8,w,h);x=M+w+4;}
      const cx=(x+W-M)/2;
      doc.setTextColor(122,31,43);doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text('LOYOLA COLLEGE (AUTONOMOUS), CHENNAI',cx,14,{align:'center'});
      doc.setTextColor(60,60,60);doc.setFont('helvetica','normal');doc.setFontSize(10.5);doc.text('School of Service Learning  -  Outreach Programme',cx,20,{align:'center'});
      doc.setTextColor(0,0,0);doc.setFont('helvetica','bold');doc.setFontSize(12.5);doc.text('OUTREACH STATISTICAL REPORT',cx,27,{align:'center'});
      doc.setDrawColor(122,31,43);doc.setLineWidth(.7);doc.line(M,31,W-M,31);doc.setDrawColor(201,162,75);doc.setLineWidth(.3);doc.line(M,32.2,W-M,32.2);};
    const need=h=>{if(y+h>H-18){doc.addPage();head();y=40;}};
    const title=t=>{need(14);doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor(122,31,43);doc.text(t,M,y+4);
      doc.setDrawColor(201,162,75);doc.setLineWidth(.4);doc.line(M,y+6,M+22,y+6);y+=11;};
    const bars=(t,obj,sort,rgb)=>{let en=Object.entries(obj||{});if(!en.length)return;if(sort)en.sort((a,b)=>b[1]-a[1]);
      need(12+en.length*7);title(t);
      const mx=Math.max(1,...en.map(x=>x[1])),lw=64,bx=M+lw,bw=W-M-bx-14;
      en.forEach(([k,v])=>{doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(40,40,40);
        doc.text(doc.splitTextToSize(String(k),lw-3)[0],M,y+4);
        doc.setFillColor(243,240,235);doc.roundedRect(bx,y,bw,5,1,1,'F');
        doc.setFillColor(rgb[0],rgb[1],rgb[2]);doc.roundedRect(bx,y,Math.max(1.6,bw*v/mx),5,1,1,'F');
        doc.setFont('helvetica','bold');doc.text(String(v),W-M,y+4,{align:'right'});y+=7;});
      y+=5;};

    head();y=38;
    doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(70,70,70);
    doc.text('Scope: '+repScope(),M,y);doc.text('Generated on '+new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'long',year:'numeric'})+' by '+ME.u.Name,W-M,y,{align:'right'});y+=7;
    if(REP.filters){doc.setFontSize(9);doc.setTextColor(122,31,43);const t=doc.splitTextToSize('Filters applied: '+REP.filters,W-2*M);doc.text(t,M,y);y+=t.length*4.6+2;doc.setFontSize(9.5);}

    // KPI boxes (3 x 2)
    const k=statKpis(s),bw=(W-2*M-8)/3;
    k.forEach((it,i)=>{const x=M+(i%3)*(bw+4),yy=y+Math.floor(i/3)*25,c=hex2rgb(it[3]);
      doc.setFillColor(250,248,245);doc.setDrawColor(232,227,220);doc.roundedRect(x,yy,bw,21,2.5,2.5,'FD');
      doc.setFillColor(c[0],c[1],c[2]);doc.roundedRect(x,yy,2.4,21,1.2,1.2,'F');
      doc.setFont('helvetica','bold');doc.setFontSize(20);doc.setTextColor(c[0],c[1],c[2]);doc.text(String(it[2]),x+8,yy+11);
      doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(90,90,90);doc.text(it[1],x+8,yy+17);});
    y+=56;

    const bs=s.byStatus||{},done=s.total-(bs.Upcoming||0);
    doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(60,60,60);
    doc.text('Archive rate: '+(done?Math.round((bs.Archived||0)/done*100):0)+'% of completed events are fully documented and archived.',M,y);y+=9;

    bars('Events by status',s.byStatus,0,[201,162,75]);
    bars('Events by department',s.byDept,1,[122,31,43]);
    bars('Events by team',s.byTeam,1,[160,50,68]);
    bars('Events by venue',s.byVenue,1,[13,148,136]);
    const mo={};Object.keys(s.byMonth||{}).forEach(x=>mo[monLabel(x)]=s.byMonth[x]);bars('Events by month',mo,0,[29,78,216]);
    bars('Students per team',s.studs,1,[124,58,237]);

    const g=Object.entries(s.guests||{}).sort((a,b)=>b[1]-a[1]);
    if(g.length){need(30);title('Chief guests');
      doc.autoTable({startY:y,head:[['Chief guest','Events attended','Repeat guest']],body:g.map(x=>[x[0],x[1],x[1]>1?'Yes':'']),theme:'grid',margin:{left:M,right:M},
        styles:{fontSize:9,cellPadding:2},headStyles:{fillColor:[122,31,43],textColor:255}});y=doc.lastAutoTable.finalY+8;}
    if((s.noEvent||[]).length){need(24);title('Teams with no event yet');doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(40,40,40);
      const t=doc.splitTextToSize(s.noEvent.join('  |  '),W-2*M);doc.text(t,M,y+2);y+=t.length*5+8;}

    if(REP.events.length){
      need(40);title('Event register');
      doc.autoTable({startY:y,head:[['#','Date','Event','Department / Team','Venue','Chief guest','Status']],
        body:REP.events.map((e,i)=>[i+1,e.Date.split('-').reverse().join('-'),e.Name,e.Dept+' / '+e.Team,e.Venue,e.ChiefGuest||'-',e.status]),
        theme:'grid',rowPageBreak:'avoid',margin:{left:M,right:M,top:40,bottom:18},styles:{fontSize:8.2,cellPadding:1.8,valign:'middle'},
        headStyles:{fillColor:[122,31,43],textColor:255},alternateRowStyles:{fillColor:[252,250,247]},
        columnStyles:{0:{cellWidth:8,halign:'center'},1:{cellWidth:20},6:{cellWidth:28}},
        didDrawPage:()=>{if(!headed[pgNo()])head();}});
    }
    const n=doc.getNumberOfPages();
    for(let i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(8);doc.setTextColor(120,120,120);doc.setFont('helvetica','normal');
      doc.text('Page '+i+' of '+n,W/2,H-8,{align:'center'});doc.text('SSL Outreach Manager',M,H-8);}
    doc.save('Outreach_Statistical_Report_'+ymd()+'.pdf');
  }catch(e){alert('Could not create the report: '+e.message);}
  ov();
}

/* ---------------- Excel ---------------- */
function reportXlsx(){
  const s=REP.stats;if(!s)return alert('Statistics are still loading. Please try again in a moment.');
  const kv=(h,o,sort)=>{let en=Object.entries(o||{});if(sort)en.sort((a,b)=>b[1]-a[1]);return [h].concat(en.map(x=>[x[0],x[1]]));};
  const mo={};Object.keys(s.byMonth||{}).forEach(x=>mo[monLabel(x)]=s.byMonth[x]);
  const sheets=[
    ['Summary',[['Scope',repScope()],['Filters',REP.filters||'None'],['Generated',new Date().toLocaleString('en-GB')],[],['Metric','Value']].concat(statKpis(s).map(k=>[k[1],k[2]]))],
    ['By Status',kv(['Status','Events'],s.byStatus)],
    ['By Department',kv(['Department','Events'],s.byDept,1)],
    ['By Team',kv(['Team','Events'],s.byTeam,1)],
    ['By Venue',kv(['Venue','Events'],s.byVenue,1)],
    ['By Month',kv(['Month','Events'],mo)],
    ['Students per Team',kv(['Team','Students'],s.studs,1)],
    ['Chief Guests',kv(['Chief guest','Events'],s.guests,1)],
    ['Teams without events',[['Team']].concat((s.noEvent||[]).map(x=>[x]))],
    ['Event register',[EV_HEAD].concat(evStatusRows())]];
  if(!window.XLSX){   // fallback: one CSV with every table
    const rows=[];sheets.forEach(([n,a])=>{rows.push([n.toUpperCase()]);a.forEach(r=>rows.push(r));rows.push([]);});
    return dl('Outreach_Statistical_Report_'+ymd()+'.csv',rows);}
  const wb=XLSX.utils.book_new();
  sheets.forEach(([n,a])=>{const ws=XLSX.utils.aoa_to_sheet(a),w=Math.max(...a.map(r=>r.length));
    ws['!cols']=Array.from({length:w},(_,i)=>({wch:Math.min(46,Math.max(10,...a.map(r=>String(r[i]==null?'':r[i]).length+2)))}));
    XLSX.utils.book_append_sheet(wb,ws,n.slice(0,31));});
  XLSX.writeFile(wb,'Outreach_Statistical_Report_'+ymd()+'.xlsx');
}
