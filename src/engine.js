// Calculation engine: pure functions, no access to the page. Texts are the Italian keys of i18n.json.
const L='ABCDEFGH';
function people(s,J){
 const P=[],add=(id,kind,label,sh,st)=>P.push({id,kind,label,sh,st:st||id});
 if(s.part==='spouse')add('C','spouse',J==='IT'?'Coniuge o unito civilmente':'Coniuge','Coniuge');
 else if(s.part==='p3'||s.part==='coh')add('P',s.part,s.part==='p3'?(J==='IT'?'Convivente':'Partner registrato'):'Convivente','Partner');
 for(let i=1;i<=s.kids;i++)add('F'+i,'child','Figlio '+i,'F '+i);
 s.dk.forEach((n,i)=>{for(let j=1;j<=n;j++)add('N'+i+'.'+j,'gchild','Nipote '+L[i]+j+' (figlio di figlio premorto)','N '+L[i]+j,'DK'+i)});
 for(let i=1;i<=s.par;i++)add('G'+i,'parent','Genitore '+i,'Gen. '+i);
 for(let i=1;i<=s.gra;i++)add('A'+i,'grand','Nonno o nonna '+i,'Non. '+i);
 for(let i=1;i<=s.sib;i++)add('S'+i,'sib','Fratello o sorella '+i,'Fr. '+i);
 for(let i=1;i<=s.half;i++)add('U'+i,'half','Fratello unilaterale '+i,'Un. '+i);
 s.ds.forEach((n,i)=>{for(let j=1;j<=n;j++)add('Z'+i+'.'+j,'nephew','Nipote '+L[7-i]+j+' (figlio di fratello premorto)','N '+L[7-i]+j,'DS'+i)});
 if(s.rel)add('R','rel','Altri parenti più prossimi','Parenti');
 return P}
const spread=(sh,list,tot,w)=>{const st={};list.forEach(p=>(st[p.st]=st[p.st]||[]).push(p));const W=Object.values(st).reduce((a,g)=>a+(w?w(g[0]):1),0);Object.values(st).forEach(g=>g.forEach(p=>sh[p.id]=(sh[p.id]||0)+tot*(w?w(g[0]):1)/W/g.length))};
const stirps=l=>new Set(l.map(p=>p.st)).size;
function groups(P){const k=(...a)=>P.filter(p=>a.includes(p.kind));return{sp:k('spouse'),ch:k('child','gchild'),pa:k('parent'),gr:k('grand'),si:k('sib','half','nephew'),re:k('rel')}}
function legal(P,J,opt){
 const g=groups(P),sh={},n=stirps(g.ch),w=[];
 const uw=p=>p.kind==='half'?.5:1;
 if(J==='IT'){
  const asc=g.pa.length?g.pa:g.gr;
  if(n){if(g.sp.length){const c=n===1?1/2:1/3;sh.C=c;spread(sh,g.ch,1-c);w.push(n===1?'Coniuge e un figlio dividono a metà (art. 581 c.c.).':'Al coniuge va 1/3, ai figli in parti uguali i 2/3 (art. 581 c.c.).')}else{spread(sh,g.ch,1);w.push('Senza coniuge, tutto ai figli in parti uguali (art. 566 c.c.).')}w.push('I figli escludono genitori e fratelli.')}
  else if(g.sp.length){
   if(!asc.length&&!g.si.length){sh.C=1;w.push('Senza figli, ascendenti né fratelli, tutto al coniuge (art. 583 c.c.).')}
   else{sh.C=2/3;const a=asc.length?(g.si.length?1/4:1/3):0;if(a)spread(sh,asc,a);if(1/3-a>1e-9)spread(sh,g.si,1/3-a,uw);w.push('Al coniuge vanno 2/3; il resto ad ascendenti e fratelli, con almeno 1/4 agli ascendenti (art. 582 c.c.).')}}
  else if(asc.length&&g.si.length){let ws=0;const seen=new Set();g.si.forEach(p=>{if(!seen.has(p.st)){seen.add(p.st);ws+=uw(p)}});
   const a=g.pa.length?Math.max(1/2,g.pa.length/(g.pa.length+ws)):1/2;spread(sh,asc,a);spread(sh,g.si,1-a,uw);w.push('Genitori e fratelli concorrono per teste, ma ai genitori spetta almeno la metà (art. 571 c.c.).')}
  else if(asc.length){spread(sh,asc,1);w.push('Tutto agli ascendenti (artt. 568 e 569 c.c.).')}
  else if(g.si.length){spread(sh,g.si,1,uw);w.push('Tutto ai fratelli (art. 570 c.c.).')}
  else if(g.re.length){sh.R=1;w.push('Eredita il parente più prossimo, fino al sesto grado (art. 572 c.c.).')}
  else w.push('Nessun successibile: l\'eredità va allo Stato (art. 586 c.c.).');
  if(P.some(p=>p.kind==='half')&&!n&&g.si.some(p=>sh[p.id]))w.push('I fratelli con un solo genitore in comune ricevono la metà degli altri (artt. 570 e 571 c.c.).')
 }else{
  const half=(l,t)=>{const f=l.filter(p=>p.kind!=='half'),h=l.filter(p=>p.kind==='half');if(!f.length||!h.length)return spread(sh,l,t);spread(sh,l,t/2);spread(sh,f,t/2)};
  if(n){if(g.sp.length&&opt==='part'){const c=Math.max(1/4,1/(n+1));sh.C=c;spread(sh,g.ch,1-c);w.push('Il coniuge ha scelto la quota di figlio, mai sotto 1/4 (part d\'enfant, art. 767-1).')}
   else{spread(sh,g.ch,1);if(g.sp.length)w.push('Il coniuge ha l\'usufrutto della casa comune e dei mobili; la proprietà va ai figli (art. 767-1). È la scelta presunta se non opta entro 3 mesi e 40 giorni.')}
   w.push('I figli ereditano in parti uguali ed escludono genitori e fratelli.')}
  else if(g.sp.length){sh.C=1;w.push('Senza figli, il coniuge eredita tutto e precede genitori e fratelli.')}
  else if(g.pa.length&&g.si.length){const a=g.pa.length/4;spread(sh,g.pa,a);half(g.si,1-a);w.push('1/4 a ciascun genitore vivente, il resto ai fratelli.')}
  else if(g.pa.length){spread(sh,g.pa,1);w.push('Tutto ai genitori.')}
  else if(g.si.length){half(g.si,1);w.push('Tutto ai fratelli e ai loro discendenti.')}
  else if(g.gr.length){spread(sh,g.gr,1);w.push('Tutto agli altri ascendenti.')}
  else if(g.re.length){sh.R=1;w.push('Ereditano i collaterali, metà alla linea paterna e metà alla materna.')}
  else w.push('Nessun erede: la successione va allo Stato.');
 }
 if([...g.ch,...g.si].some(p=>/gchild|nephew/.test(p.kind)&&sh[p.id]))w.push('I discendenti di un premorto ne prendono il posto e dividono la sua quota (rappresentazione).');
 if(P.some(p=>p.id==='P'))w.push(J==='IT'?'Il convivente non è erede per legge: riceve solo per testamento. Se la casa era del defunto può restarvi per un periodo limitato (L. 76/2016).':'Il partner, anche registrato, non è erede per legge: riceve solo per testamento.');
 return{sh,why:w}}
function reserve(P,J){
 const g=groups(P),r={},n=stirps(g.ch),sp=g.sp.length;let w;
 if(J==='IT'){const asc=g.pa.length?g.pa:g.gr;
  if(n&&sp){r.C=n===1?1/3:1/4;spread(r,g.ch,n===1?1/3:1/2);w=n===1?'Legittima: 1/3 al coniuge, 1/3 al figlio, 1/3 disponibile (art. 542 c.c.).':'Legittima: 1/4 al coniuge, 1/2 ai figli insieme, 1/4 disponibile (art. 542 c.c.).'}
  else if(n){spread(r,g.ch,n===1?1/2:2/3);w=n===1?'Legittima del figlio unico: 1/2 (art. 537 c.c.).':'Legittima dei figli: 2/3 insieme, 1/3 disponibile (art. 537 c.c.).'}
  else if(sp){r.C=1/2;if(asc.length)spread(r,asc,1/4);w=asc.length?'Legittima: 1/2 al coniuge, 1/4 agli ascendenti, 1/4 disponibile (art. 544 c.c.).':'Legittima del coniuge: 1/2 (art. 540 c.c.).'}
  else if(asc.length){spread(r,asc,1/3);w='Legittima degli ascendenti: 1/3 (art. 538 c.c.).'}
  else w='Nessun legittimario: si può disporre di tutto. I fratelli non hanno legittima.';
 }else{if(n){const t=n===1?1/2:n===2?2/3:3/4;spread(r,g.ch,t);w='Réserve héréditaire dei figli: '+(n===1?'1/2':n===2?'2/3':'3/4')+' (art. 913). Il coniuge non è riservatario.'}
  else w='Senza discendenti non c\'è riserva: si può disporre di tutto, anche escludendo coniuge e genitori.'}
 return{r,why:w}}
const BARE=a=>a<20?1:a>=90?9:Math.floor(a/10);
function calc(s,J){
 const P=people(s,J),all=[...P,{id:'T',kind:'third',label:'Terza persona (amico, altro)'},{id:'E',kind:'char',label:'Ente benefico'}],by=Object.fromEntries(all.map(p=>[p.id,p]));
 const k=s.part==='spouse'&&s.reg==='com'?.5:1,home=s.home*k,imm=s.imm*k,mov=s.mov*k,deb=s.deb*k;
 const net=Math.max(0,home+imm+mov-deb),dons=s.dons.filter(d=>by[d.to]&&d.val>0).map(d=>({...d})),D=dons.reduce((a,d)=>a+d.val,0),M=net+D;
 const lg=legal(P,J,s.opt),rs=reserve(P,J),R={};let sumR=0;for(const i in rs.r){R[i]=rs.r[i]*M;sumR+=rs.r[i]}
 const disp=M*(1-sumR),est={},why=[...lg.why],parts={};let restN=net;all.forEach(p=>est[p.id]=0);
 const g=groups(P),n=stirps(g.ch);let scaled=false,sumW=0;
 const isRes=i=>i in R,free=d=>d.mode==='imp'||(J==='LU'&&d.mode==='pre');
 if(s.hasW){const W={};for(const i in s.will)if(by[i]&&s.will[i]>0){W[i]=s.will[i]/100;sumW+=W[i]}
  const aH=by[s.aH]&&home>0?s.aH:'',aI=by[s.aI]&&imm>0?s.aI:'',as=(aH?home:0)+(aI?imm:0),af=as?Math.min(1,net/as):1;
  const give=(i,k,v)=>{if(i){est[i]+=v*af;(parts[i]=parts[i]||{h:0,i:0})[k]+=v*af}};give(aH,'h',home);give(aI,'i',imm);restN=Math.max(0,net-as*af);
  const f=sumW>1.0001?(scaled=true,1/sumW):1;for(const i in W)est[i]+=restN*W[i]*f;
  const rest=1-Math.min(1,sumW);if(rest>1e-6)for(const i in lg.sh)est[i]+=restN*rest*lg.sh[i];
  if(rest<=1e-4||!restN)why.length=0;if(as)why.unshift('I beni assegnati a una persona sola escono dalla divisione; le percentuali valgono su ciò che resta.');why.unshift(rest>1e-4&&restN?'Il testamento copre solo una parte: il resto segue la legge.':'Decide il testamento; le quote di legge restano sullo sfondo.');
 }else{
  // collation / rapport: only when the law divides the estate
  let co=Object.keys(lg.sh).filter(i=>J==='LU'||n>0);const c=i=>dons.filter(d=>d.to===i&&d.mode==='ord'&&!(J==='LU'&&i==='C')).reduce((a,d)=>a+d.val,0);
  const any=co.some(c);
  if(any){why.push(J==='IT'?'Le donazioni a figli e coniuge si conteggiano nella divisione, salvo dispensa (collazione, art. 737 c.c.).':'Le donazioni agli eredi si conteggiano nella divisione, salvo clausola "par préciput" (rapport, art. 843).');
   for(;;){const S=net+co.reduce((a,i)=>a+c(i),0),t=co.reduce((a,i)=>a+lg.sh[i],0),bad=co.filter(i=>lg.sh[i]/t*S-c(i)<-1e-6);if(!bad.length||bad.length===co.length){co.forEach(i=>est[i]=Math.max(0,lg.sh[i]/t*S-c(i)));break}co=co.filter(i=>!bad.includes(i));why.push('Chi ha già ricevuto più della propria quota non prende altro: si assume che tenga la donazione.')}
  }else for(const i in lg.sh)est[i]=net*lg.sh[i]}
 why.push(rs.why);
 if(D)why.push('La quota riservata si calcola su patrimonio netto più donazioni ('+(J==='IT'?'riunione fittizia, art. 556 c.c.':'art. 922')+').');
 // what counts towards the reserved share
 const imp={};for(const i in R)imp[i]=est[i];let q=disp;
 dons.forEach(d=>{const r=isRes(d.to);if(!r){d.q=d.val;q-=d.val}else if(free(d)){d.q=Math.min(d.val,Math.max(0,q));q-=d.q;imp[d.to]+=d.val-d.q}else{d.q=0;imp[d.to]+=d.val}});
 const tol=Math.max(2,M*2e-4),les={};let need=0;for(const i in R){const x=R[i]-imp[i];if(x>tol){les[i]=x;need+=x}}
 // reduction: first the estate pro rata, then the gifts from the most recent
 const fin={...est},cut=dons.map(()=>0),need0=need;
 if(need){const red={};let T=0;for(const i in est){const x=isRes(i)?Math.min(est[i],Math.max(0,imp[i]-R[i])):est[i];if(x>0){red[i]=x;T+=x}}
  const a=Math.min(T,need);for(const i in red){const x=red[i]/T*a;fin[i]-=x;if(isRes(i))imp[i]-=x}need-=a;
  for(let j=dons.length-1;j>=0&&need>1e-6;j--){const d=dons[j],e=isRes(d.to)?Math.max(0,imp[d.to]-R[d.to]):0,x=Math.min(need,isRes(d.to)?d.q+Math.min(d.val-d.q,e):d.val);cut[j]=x;need-=x;if(isRes(d.to))imp[d.to]-=Math.max(0,x-d.q)}
  const got=need0-need;for(const i in les)fin[i]+=les[i]/need0*got}
 const usu=s.part==='spouse'?(1-BARE(s.age)/10):0,rights=[];
 if(s.part==='spouse'&&net>0){
  if(J==='IT'&&home>0)rights.push('Il coniuge ha anche il diritto di abitare la casa familiare e di usarne i mobili, qualunque sia la sua quota (art. 540, comma 2, c.c.).');
  if(J==='LU'&&n&&!s.hasW&&s.opt!=='part'&&home>0)rights.push({t:'Usufrutto della casa: valore indicativo',v:home*usu});
  if(J==='LU'&&n&&s.hasW&&s.wusu)rights.push({t:'Usufrutto al coniuge sulla quota degli altri: valore indicativo',v:(net-est.C)*usu,x:'La disponibile tra coniugi comprende la quota ordinaria in proprietà e l\'usufrutto del resto (art. 1094).'})}
 const own=o=>o?0:Object.values(est).filter(v=>v>1).length,co=Math.max(home>0?own(parts[s.aH]?.h):0,imm>0?own(parts[s.aI]?.i):0);
 if(co>1)rights.push('Gli immobili non assegnati finiscono in comune tra '+co+' persone. Per venderli interi serve l\'accordo di tutte, altrimenti si passa dalla divisione in tribunale. Un testamento che assegna ogni casa a una persona lo evita.');
 if(J==='IT'&&s.minor&&s.kids&&s.kids<9)rights.push('Il figlio minorenne eredita con beneficio d\'inventario. Amministra il genitore superstite, ma per vendere un immobile serve l\'autorizzazione del giudice tutelare (artt. 320 e 471 c.c.).');
 return{P:all,by,net,parts,restN,D,M,sh:lg.sh,rf:rs.r,R,disp,dispF:1-sumR,est,fin,les,dons,cut,why,rights,scaled,sumW,n,home,imm,mov,deb,k}}
const MAJ=[[10e3,0],[20e3,1],[30e3,2],[40e3,3],[50e3,4],[75e3,5],[100e3,6],[150e3,7],[200e3,8],[250e3,9],[380e3,12],[500e3,13],[620e3,14],[750e3,15],[870e3,16],[1e6,17],[125e4,18],[15e5,19],[175e4,20],[Infinity,22]];
const maj=v=>MAJ.find(m=>v<=m[0])[1]/10;
const DIR=['child','gchild','parent','grand'];
const itRate=k=>k==='spouse'||DIR.includes(k)?[.04,1e6]:k==='sib'||k==='half'?[.06,1e5]:k==='nephew'||k==='rel'?[.06,0]:k==='char'?[0,0]:[.08,0];
// taxable part of what each person receives, asset by asset
function ratios(c,ch,ci){const gl=c.net?Math.max(0,ch+ci+c.mov-c.deb)/c.net:0,P=c.parts,sum=k=>Object.values(P).reduce((a,x)=>a+x[k],0),h=sum('h'),im=sum('i');
 const rr=c.restN?Math.max(0,(h?0:ch)+(im?0:ci)+c.mov-c.deb)/c.restN:0;
 return i=>{if(!h&&!im||!c.est[i])return gl;const p=P[i]||{h:0,i:0};return((c.home?p.h*ch/c.home:0)+(c.imm?p.i*ci/c.imm:0)+Math.max(0,c.est[i]-p.h-p.i)*rr)/c.est[i]}}
function tax(s,J,c,amt){
 const o={heir:{},don:{},imm:0};
 if(J==='IT'){const ch=(s.chome||s.home)*c.k,ci=(s.cimm||s.imm)*c.k,rt=ratios(c,ch,ci);
  for(const i in amt)if(amt[i]>0){const[r,f]=itRate(c.by[i].kind);o.heir[i]=Math.max(0,amt[i]*rt(i)-f)*r}
  // mortgage and cadastral taxes: nothing on what goes to the State or to an exempt charity
  const P=c.parts,due=(k,j)=>{const o=Object.keys(P).find(i=>P[i][k]>0);if(o)return o==='E'?0:1;const r=Object.values(c.est).reduce((a,b)=>a+b,0);if(!r)return c.net?0:1;const ass=Object.values(P).reduce((a,x)=>a+x.h+x.i,0),e=c.est.E-(P.E?P.E.h+P.E.i:0);return r-ass>.01?1-e/(r-ass):1},dh=due('h'),di=due('i');
  o.imm=(s.pc&&ch?(dh>0?400:0):ch*.03*dh)+ci*.03*di;
  const t={};c.dons.forEach(d=>t[d.to]=(t[d.to]||0)+d.val);for(const i in t){const[r,f]=itRate(c.by[i].kind);o.don[i]=Math.max(0,t[i]-f)*r}
  c.dons.forEach(d=>{if(d.imm)o.don[d.to]+=d.val*.03})
 }else{const im=c.home+c.imm,fo=im?Math.min(1,s.est*c.k/im):0,rt=ratios(c,c.home*(1-fo),c.imm*(1-fo)),ratio=rt('');
  for(const i in amt){const k=c.by[i].kind,v=amt[i]*rt(i);if(v<=0)continue;let t=0;
   if(c.net<=1250||k==='spouse'||k==='p3')t=0;
   else if(k==='char')t=v*.04;
   else{const leg=Math.min(v,(c.sh[i]||0)*c.net*ratio),ex=v-leg;
    if(DIR.includes(k)){const a=Math.min(ex,Math.max(0,c.disp)*ratio);t=ex>1?(a*.025+(ex-a)*.05)*(1+maj(ex)):0}
    else{const b=k==='sib'||k==='half'?.06:k==='nephew'?.09:.15;t=(leg*b+ex*.15)*(1+maj(v))}}
   o.heir[i]=t}
  c.dons.forEach(d=>{const k=c.by[d.to].kind,r=DIR.includes(k)?(d.mode==='ord'?.018:.024):k==='spouse'||k==='p3'||k==='char'?.048:k==='sib'||k==='half'?.06:k==='nephew'?.084:.144;o.don[d.to]=(o.don[d.to]||0)+d.val*(r+(d.imm?.01:0))})}
 const S=x=>Object.values(x).reduce((a,b)=>a+b,0);o.th=S(o.heir);o.td=S(o.don);return o}
function maxTo(s,J,X){ // percentages that give X as much as the reserve allows
 const c=calc({...s,aH:'',aI:'',hasW:true,will:{[X]:100}},J),w={};let t=0;if(!c.net)return{[X]:100};
 for(const i in c.les)if(i!==X){const p=Math.min(100-t,Math.ceil(c.les[i]/c.net*1e4)/100);w[i]=p;t+=p}
 w[X]=Math.max(0,Math.round((100-t)*100)/100);return w}
