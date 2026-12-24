/* Local P1 archive. Existing dashboard storage remains untouched. */
(()=>{
 const store='piawavi-p1-registers-v1', num=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
 const day=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Brussels',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t));
 const get=()=>{try{return JSON.parse(localStorage.getItem(store)||'null')||{months:{},days:{},last:null}}catch{return {months:{},days:{},last:null}}};
 const pair=(p,d)=>{const a=['t1','t2'].map(t=>p['total_power_'+d+'_'+t+'_kwh']);const total=p['total_power_'+d+'_kwh'];return a.every(num)&&(!num(total)||Math.abs(a[0]+a[1]-total)<.05)?a:null};
 const total=(p,d,a)=>num(p['total_power_'+d+'_kwh'])?p['total_power_'+d+'_kwh']:a?a[0]+a[1]:null;
 function ingest(p,t=Date.now()){
  const a=pair(p,'import'),b=pair(p,'export'),i=total(p,'import',a),e=total(p,'export',b);if(!num(i)||!num(e))return;
  const s=get(),d=day(t),m=d.slice(0,7),prev=s.last;
  if(prev&&t-prev.t<55000&&day(prev.t)===d)return;
  if(prev&&t<=prev.t)return;
  const same=prev&&i>=prev.i&&e>=prev.e, close=same&&t-prev.t<=120000;
  function collect(map,k,prior){
   let r=map[k];
   if(!r)r=map[k]={base:close&&prior!==k?prev:{i,e,t},end:{i,e,t},full:!!(close&&prior!==k),a:[0,0],b:[0,0]};
   if(same&&(prior===k||close)){
    if(a&&prev.a&&a.every((x,j)=>x>=prev.a[j]))a.forEach((x,j)=>r.a[j]+=x-prev.a[j]);
    if(b&&prev.b&&b.every((x,j)=>x>=prev.b[j]))b.forEach((x,j)=>r.b[j]+=x-prev.b[j]);
   }else if(prev){r.full=false;}
   r.end={i,e,t};
   if(!same&&prev){r.base={i,e,t};r.a=[0,0];r.b=[0,0];r.full=false}
  }
  collect(s.days,d,prev?day(prev.t):null);collect(s.months,m,prev?day(prev.t).slice(0,7):null);
  s.last={i,e,a,b,t};
  for(const [map,limit] of [[s.days,45],[s.months,36]])for(const k of Object.keys(map).sort().slice(0,-limit))delete map[k];
  try{localStorage.setItem(store,JSON.stringify(s))}catch{}
 }
 window.piawaviRegisters={ingest,get};
})();
