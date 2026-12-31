// Belgium: Civil Code (Books 2 and 4) for the shares; the tax of the three regions. s.cq: the part of the estate that comes from what the couple shared
const BELIFE=[[20,18],[30,17],[40,16],[50,14],[55,13],[60,11],[65,9.5],[70,8],[75,6],[80,4],[Infinity,2]],BEUSE=a=>.04*BELIFE.find(x=>a<=x[0])[1];
function legalBE(P,s){const g=groups(P),sh={},n=stirps(g.ch),w=[],sp=g.sp.length;
 // half-siblings share only in the half that goes to their side of the family
 const sibs=t=>{const f=g.si.filter(p=>p.kind!=='half');if(!f.length||f.length===g.si.length)return spread(sh,g.si,t);spread(sh,g.si,t/2);spread(sh,f,t/2)};
 const near=t=>{if(g.pa.length&&g.si.length){const a=g.pa.length/4;spread(sh,g.pa,a*t);sibs((1-a)*t);w.push('Each living parent takes 1/4, the siblings the rest (art. 4.26 Code civil).')}
  else if(g.si.length){sibs(t);w.push('The part goes to the siblings or, if they have died, to their children (art. 4.26 Code civil).')}
  else if(g.pa.length===1&&(g.gr.length||g.re.length&&!sp)){spread(sh,g.pa,t/2);if(g.gr.length)spread(sh,g.gr,t/2);else sh.R=t/2;w.push('Half goes to the parent, half to the other side of the family (art. 4.28 Code civil).')}
  else if(g.pa.length){spread(sh,g.pa,t);w.push('The part goes to the parents (art. 4.28 Code civil).')}
  else{spread(sh,g.gr,t);w.push('The part goes to the grandparents, half for each side of the family (art. 4.28 Code civil).')}
  if(g.si.some(p=>p.kind==='half')&&g.si.some(p=>p.kind!=='half'))w.push('Half-siblings share only in the half that goes to their side of the family (art. 4.27 Code civil).')};
 if(n){spread(sh,g.ch,1);if(sp)w.push('The spouse can use the whole estate for life (usufruit, vruchtgebruik). The children own it (art. 4.17 Code civil).');w.push('The children inherit in equal parts. Parents and siblings do not inherit (art. 4.16 Code civil).')}
 else if(g.pa.length||g.si.length||g.gr.length){const q=sp?s.cq||0:0;if(sp){if(q)sh.C=q;w.push('With no children, the spouse owns the deceased\'s part of what the couple shared, and can use the rest for life. The rest belongs to the relatives (art. 4.17 Code civil).');if(s.cqn)w.push('The app does not know what the couple shared, so it counts nothing as shared.')}if(1-q>1e-9)near(1-q)}
 else if(sp){sh.C=1;w.push('With no children, parents, grandparents, siblings, nieces or nephews, everything goes to the spouse (art. 4.17 Code civil).')}
 else if(g.re.length){sh.R=1;w.push('The closest relatives inherit, half on each side of the family (art. 4.29 Code civil).')}
 else w.push('No heir: the estate goes to the State (art. 4.32 Code civil).');
 return{sh,w}}
function reserveBE(P){const g=groups(P),r={};if(stirps(g.ch))spread(r,g.ch,1/2);
 return{r,why:stirps(g.ch)?'Protected share (réserve, reserve) of the children: 1/2 of the estate for all of them together, however many they are (art. 4.145 Code civil).':'No relative has a protected share here. Parents and siblings are not protected (art. 4.148 Code civil).'}}
const BEREG={VL:'Flanders',WA:'Wallonia',BR:'Brussels'},BET={
VL:{line:bands([5e4,25e4,0],[3,9,27]),sib:bands([35e3,75e3,0],[25,30,55]),oth:bands([35e3,75e3,0],[25,45,55])},
WA:{line:bands([12500,25e3,5e4,1e5,15e4,2e5,25e4,5e5,0],[3,4,5,7,10,14,18,24,30]),home:bands([25e3,5e4,175e3,25e4,5e5,0],[1,2,5,12,24,30]),sib:bands([12500,25e3,75e3,175e3,0],[20,25,35,50,65]),unc:bands([12500,25e3,75e3,175e3,0],[25,30,40,55,70]),oth:bands([12500,25e3,75e3,0],[30,35,60,80])},
BR:{line:bands([5e4,1e5,175e3,25e4,5e5,0],[3,8,9,18,24,30]),home:bands([5e4,1e5,175e3,25e4,5e5,0],[2,5.3,6,12,24,30]),sib:bands([12500,25e3,5e4,1e5,175e3,25e4,0],[20,25,30,40,55,60,65]),unc:bands([5e4,1e5,175e3,0],[35,50,60,70]),oth:bands([5e4,75e3,175e3,0],[40,55,65,80])}};
const BEGL=bands([15e4,25e4,45e4,0],[3,9,18,27]),BEGO=bands([15e4,25e4,45e4,0],[10,20,30,40]);
const BENA={char:'Belgium: what a charity or a public body pays depends on the kind of body and on the region. We could not confirm the rate for this one.',home:'Belgium: the home is free of tax for the spouse or the partner only under conditions. For this couple we did not find whether they are met.',stack:'Wallonia and Brussels: the home is free of tax for the spouse, but we did not find whether its value still raises the rate on everything else.',rel:'Belgium: uncles and aunts have one rate, cousins and more distant relatives another. Enter them as “Third party (friend, other)” to see the higher one.',group:'Flanders: we did not find how the tax reduction for small inheritances is worked out when several unrelated people inherit together.',step:'Belgium: we did not find whether this region treats the partner\'s child like a child of the deceased.',coh:'Belgium: we did not find how this region taxes the home that goes to a partner who made no declaration at the town hall.'};
function taxBE(s,c,amt,o){const br=has(BEREG,s.br)?s.br:'VL',T=BET[br],kind=i=>c.by[i].kind,LV=lives(s),yr=s.cy??5,eq=s.part!=='coh'||br!=='WA'&&yr>=1,ids=Object.keys(c.est);
 const mate=i=>i==='C'||i==='P'&&eq,inLine=k=>DIR.includes(k)||k==='step'||k==='pstep'&&(br!=='WA'?eq:s.part==='p3');
 // gifts: a flat rate on movables, a scale on homes and land
 for(const i of new Set(c.dons.map(d=>d.to))){const k=kind(i),near=mate(i)||inLine(k);if(PUB.includes(k)){o.na['g'+i]=BENA.char;continue}const h=noter(o,'g'+i);let t=0;for(const d of c.dons)if(d.to===i){h('v','Gifts received',d.val);if(d.imm){bandLines(h,d.val,near?BEGL:BEGO);t+=step(d.val,near?BEGL:BEGO)}else{const q=br==='WA'?near?.033:.055:near?.03:.07;line(h,d.val,q);t+=d.val*q}}o.don[i]=t}
 const its=c.it.reduce((a,x)=>a+x.v,0),A={h:handed(s,c,amt,()=>0,c.home,0),l:handed(s,c,amt,x=>c.pr.includes(x)?x.v:0,0,0),m:handed(s,c,amt,x=>c.it.includes(x)?x.v:0,0,c.mov-its)},gross={},X={};
 for(const i of ids)gross[i]=A.h[i]+A.l[i]+A.m[i];const G=Object.values(gross).reduce((a,b)=>a+b,0);
 for(const i of ids)X[i]={h:A.h[i],l:A.l[i],m:A.m[i],d:Math.max(0,G?gross[i]-(amt[i]||0):0),use:0};
 // the use for life: its value goes from the owners to the spouse, or for a legal cohabitant only that of the home
 const U=c.usu>0?['h','l','m','d']:c.hu>0?['h']:[],u=c.usu||c.hu||0,who=c.by.C?'C':'P';for(const i of ids)if(i!==who)for(const k of U){const v=X[i][k]*u;X[i][k]-=v;X[who][k]+=v;if(k!=='d'){X[i].use-=v;X[who].use+=v}else{X[i].use+=v;X[who].use-=v}}
 // Flanders: debts for buying or keeping the home and land come off those first, all others off movables first. Wallonia and Brussels: off the home first
 const net=(i,order)=>{const x={...X[i]};let d=x.d;for(const k of order){const q=Math.min(x[k],d);x[k]-=q;d-=q}return x};
 const inherit=ids.filter(i=>X[i].h+X[i].l+X[i].m-X[i].d>.5||amt[i]>.5),grp=(k,i)=>br!=='WA'&&!mate(i)&&!inLine(k)&&k!=='sib'&&k!=='half'&&!PUB.includes(k)&&(br==='VL'?1:k==='nephew'?2:3),pool={};
 const total=i=>Math.max(0,X[i].h+X[i].l+X[i].m-X[i].d);for(const i of inherit){const q=grp(kind(i),i);if(q)pool[q]=(pool[q]||0)+total(i)}
 const mainHome=LV==='both'||LV==='alone';
 for(const i of inherit){const k=kind(i),h=noter(o,i),v=total(i),no=m=>{o.na[i]=m;delete o.how[i]},head=()=>{h('v','What this person receives',amt[i]||0);h('v',i===who?'Value of the use for life':'Value of the use for life, which goes to the spouse or partner',v-(amt[i]||0))};
  if(k==='char'&&br==='WA'){head();taxed(h,v);line(h,v,.07);o.heir[i]=v*.07;continue}if(PUB.includes(k)){no(BENA.char);continue}
  if(k==='pstep'&&!inLine(k)&&eq&&s.part!=='coh'){no(BENA.step);continue}
  if(k==='rel'&&br!=='VL'){no(BENA.rel);continue}
  if(mate(i)||inLine(k)){const m=mate(i),partial=i===who&&X[i].h>.5;let free=0;
   if(m&&partial){if(LV!=='both'||s.part==='coh'&&(br!=='VL'||yr<3)){no(s.part==='coh'?BENA.coh:BENA.home);continue}free=1}
   if(br==='VL'){const x=net(i,s.dh?free?['h','l','m']:['l','h','m']:free?['l','m','h']:['m','l','h']),land=x.l+(free?0:x.h);head();if(free)h('v','The home where the couple lived: exempt',-x.h);const z=m?allow(h,'Movables free of tax for the partner: {0}',x.m,75e3,EU(75e3)):x.m;taxed(h,land+z);
    h('n','Homes and land, and everything else, are taxed apart',null);bandLines(h,land,T.line);bandLines(h,z,T.line);let t=step(land,T.line)+step(z,T.line);const cut=v<=5e4?Math.min(t,500*(1-v/5e4)):0;h('x','Reduction for a small inheritance',-cut);o.heir[i]=t-cut;continue}
   const x=net(i,['h','l','m']),E=br==='BR'?15e3:12500+(!m&&v<=125e3?12500:0),rest=x.l+x.m;
   if(free){// the home is exempt. Whether it still counts for the rate was not found: a figure only where it makes no difference
    const t=step(rest,T.line)-step(Math.min(E,rest),T.line);if(x.h>.5&&rest>.5){no(BENA.stack);continue}head();h('v','The home where the couple lived: exempt',-x.h);const z=allow(h,'Tax-free amount: {0}',rest,E,EU(E));taxed(h,z);sliced(h,Math.min(E,rest),rest,T.line);o.heir[i]=t;continue}
   // the home of the deceased has its own lower scale, up to €250,000 in Brussels; everything else starts from the band the home has reached
   const q=mainHome&&x.h>.5?br==='BR'?Math.min(1,25e4/Math.max(1,c.home-Math.min(c.home,c.deb))):1:0,hm=x.h*q,rs=x.h-hm+rest,e1=Math.min(E,hm),e2=Math.min(E-e1,rs);head();h('v','Tax-free amount: {0}',-(e1+e2),EU(E));taxed(h,hm+rs-e1-e2);
   if(hm-e1>0){h('n','The home of the deceased has a lower scale',null);sliced(h,e1,hm,T.home)}sliced(h,hm+e2,hm+rs,T.line);o.heir[i]=step(hm,T.home)-step(e1,T.home)+step(hm+rs,T.line)-step(hm+e2,T.line);continue}
  head();taxed(h,v);if(c.net<=(br==='WA'?620:br==='BR'?1250:0)){nil(h,'Small estate: exempt');o.heir[i]=0;continue}
  const q=grp(k,i),t0=k==='sib'||k==='half'?T.sib:k==='nephew'&&br!=='VL'?T.unc:T.oth;
  if(q){const all=pool[q],t=step(all,t0),cut=br==='VL'?beSmall(all):0,l=inherit.filter(j=>grp(kind(j),j)===q).length;if(cut&&l>1){no(BENA.group);continue}if(l>1)h('n','The tax is worked out on what these people receive together: {0}',null,EU(all));bandLines(h,all,t0);h('x','Reduction for a small inheritance',-Math.min(t,cut));h('x','Part of this tax that falls on the others',-(t-Math.min(t,cut))*(1-v/(all||1)));o.heir[i]=(t-Math.min(t,cut))*v/(all||1)}
  else{const t=step(v,t0),cut=br==='VL'?Math.min(t,beSmall(v)):0;bandLines(h,v,t0);h('x','Reduction for a small inheritance',-cut);o.heir[i]=t-cut}}}
const beSmall=v=>v<=18750?v/10:v<=75e3?2500*(1-v/75e3):0;
// the bands between a and b
const sliced=(h,a,b,t)=>{let p=0;for(const[u,q]of t){const x=Math.max(a,p),y=Math.min(b,u);if(y>x)line(h,y-x,q);p=u}};
