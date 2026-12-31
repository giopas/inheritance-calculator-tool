// Switzerland (ZGB) and Liechtenstein (ABGB) for the shares; the inheritance tax of the 26 cantons. Liechtenstein has none. Amounts in francs.
// Two lines of heirs that Switzerland, Liechtenstein and Austria divide in the same way.
// Parents: half for each side; the part of a parent who has died goes to that parent's descendants, or else to the other parent
function lineTwo(sh,g,t){const full=g.si.filter(p=>p.kind!=='half'),half=g.si.filter(p=>p.kind==='half'),all=[...full,...half];
 if(g.pa.length===2||!all.length)return spread(sh,g.pa,t);
 if(g.pa.length===1){spread(sh,g.pa,t/2);return spread(sh,all,t/2)}
 if(!full.length||!half.length)return spread(sh,all,t);spread(sh,all,t/2);spread(sh,full,t/2)}
// Grandparents: a quarter each; the part of one who has died goes to their descendants (rest), or else to the others
function lineThree(sh,P,g,t,rest){const q=g.gr.length,A=g.gr.map(p=>p.id);if(P.some(p=>p.kind==='rel')){A.forEach(i=>sh[i]=t/4);if(q<4)sh[rest]=(sh[rest]||0)+t*(4-q)/4}else if(q===3){sh[A[0]]=sh[A[1]]=t/4;sh[A[2]]=t/2}else A.forEach(i=>sh[i]=t/q)}
const halfOf=(P,sh)=>{const r={};for(const p of P)if(['spouse','child','gchild'].includes(p.kind)&&sh[p.id])r[p.id]=sh[p.id]/2;return r};
function legalCH(P){const g=groups(P),sh={},n=stirps(g.ch),w=[],two=g.pa.length||g.si.length;
 if(n){const c=g.sp.length?1/2:0;if(c)sh.C=c;spread(sh,g.ch,1-c);w.push(c?'The spouse takes 1/2, the children share the other half equally (arts. 457, 462 ZGB).':'With no spouse, everything goes to the children in equal parts (art. 457 ZGB).');w.push('When there are children, parents and siblings do not inherit.')}
 else if(two){const c=g.sp.length?3/4:0;if(c)sh.C=c;lineTwo(sh,g,1-c);w.push(c?'With no children, the spouse takes 3/4 and the parents, or their descendants, 1/4 (art. 462 ZGB).':'With no children, everything goes to the parents or their descendants, such as the siblings (art. 458 ZGB).');w.push('Each parent takes half of that part. The half of a parent who has died goes to that parent\'s descendants, or else to the other parent (art. 458 ZGB).');if(g.pa.length<2&&g.si.some(p=>p.kind==='half'))w.push('Half-siblings share only in the half of the parent they have in common with the deceased (art. 458 ZGB).')}
 else if(g.sp.length){sh.C=1;w.push('With no children, parents or siblings, everything goes to the spouse. Grandparents do not inherit (art. 462 ZGB).')}
 else if(g.gr.length){lineThree(sh,P,g,1,'R');w.push('With no parents or siblings, the grandparents inherit, or their descendants (art. 459 ZGB).')}
 else if(g.re.length){sh.R=1;w.push('The descendants of the grandparents inherit, such as uncles, aunts and cousins. More distant relatives do not (art. 460 ZGB).')}
 else w.push('No heir: the estate goes to the canton or the municipality (art. 466 ZGB).');
 return{sh,w}}
function reserveCH(P){const r=halfOf(P,legalCH(P).sh);return{r,why:Object.keys(r).length?'Protected share (Pflichtteil, réserve): the children and the spouse have a right to half of their share by law. Parents and siblings have none (arts. 470, 471 ZGB).':'Nobody has a protected share here: a will can leave everything to anyone. Parents and siblings are not protected (arts. 470, 471 ZGB).'}}
function legalLI(P){const g=groups(P),sh={},n=stirps(g.ch),w=[],two=g.pa.length||g.si.length,sp=g.sp.length;
 if(n){if(sp)sh.C=1/2;spread(sh,g.ch,sp?1/2:1);w.push(sp?'The spouse takes 1/2, the children share the other half equally (§ 757 ABGB).':'With no spouse, everything goes to the children in equal parts (§ 732 ABGB).');w.push('When there are children, parents and siblings do not inherit.')}
 else if(two||g.gr.length){const t=sp?1/3:1;if(sp){sh.C=2/3;w.push(two?'Beside parents and siblings, the spouse takes 2/3 (§ 757 ABGB).':'Beside the grandparents, the spouse takes 2/3, and also what would go to the descendants of a grandparent who has died (§ 757 ABGB).')}
  if(two){lineTwo(sh,g,t);w.push('Each parent takes half of that part. The half of a parent who has died goes to that parent\'s descendants, or else to the other parent (§ 735 ABGB).');if(g.pa.length<2&&g.si.some(p=>p.kind==='half'))w.push('Half-siblings share only in the half of the parent they have in common with the deceased (§ 735 ABGB).');
   if(sp){let m=0;for(const p of g.si)if(p.kind==='nephew'&&sh[p.id]){m+=sh[p.id];delete sh[p.id]}if(m){sh.C+=m;w.push('What would go to the children of a sibling who has died goes to the spouse (§ 757 ABGB).')}}}
  else{lineThree(sh,P,g,t,sp?'C':'R');w.push('With no parents or siblings, the grandparents inherit, or their descendants (§ 738 ABGB).')}}
 else if(sp){sh.C=1;w.push('With no children, parents, siblings or grandparents, everything goes to the spouse (§ 757 ABGB).')}
 else if(g.re.length){sh.R=1;w.push('The closest relatives inherit: the descendants of the grandparents, or else the great-grandparents (§ 731 ABGB).')}
 else w.push('No heir: the estate goes to the State (§ 760 ABGB).');
 return{sh,w}}
const PFLICHT={yes:'Protected share (Pflichtteil): the children and the spouse have a right to half the value of their share by law. It is a claim for money, not for a piece of the estate. Parents and siblings have none ({0}).',no:'Nobody has a protected share here: a will can leave everything to anyone. Parents and siblings are not protected ({0}).'};
function reserveLI(P){const r=halfOf(P,legalLI(P).sh);return{r,why:Object.keys(r).length?PFLICHT.yes.replace('{0}','§§ 763, 765 ABGB'):PFLICHT.no.replace('{0}','§ 763 ABGB')}}
function taxLI(s,c,amt,o){const nl=(h,v)=>{h('v','What this person receives',v);nil(h,'Liechtenstein has no tax on inheritances and gifts')};for(const i in amt)if(amt[i]>0){o.heir[i]=0;nl(noter(o,i),amt[i])}
 c.dons.forEach(d=>{if(!(d.to in o.don)){o.don[d.to]=0;nl(noter(o,'g'+d.to),c.dons.filter(x=>x.to===d.to).reduce((a,x)=>a+x.val,0))}})}
// The cantons. Tables for 2026; 2027 for Nidwalden, which changes them. For each kind of person: 0 exempt, or [class or rate, tax-free amount]; no entry means that the
// sources did not give a clear answer, and no figure is shown. p3: what a partner pays, from the full years they lived together
const CANTON={ZH:'Zurich',BE:'Bern',LU:'Lucerne',UR:'Uri',SZ:'Schwyz',OW:'Obwalden',NW:'Nidwalden',GL:'Glarus',ZG:'Zug',FR:'Fribourg',SO:'Solothurn',BS:'Basel-Stadt',BL:'Basel-Landschaft',SH:'Schaffhausen',AR:'Appenzell Ausserrhoden',AI:'Appenzell Innerrhoden',SG:'St. Gallen',GR:'Graubünden',AG:'Aargau',TG:'Thurgau',TI:'Ticino',VD:'Vaud',VS:'Valais',NE:'Neuchâtel',GE:'Geneva',JU:'Jura'};
const bands=(up,pct)=>up.map((u,i)=>[u||Infinity,pct[i]/100]),CHT={
ZH:{bands:bands([3e4,9e4,18e4,36e4,84e4,15e5,0],[2,3,4,5,6,7,6]),t:{child:0,gchild:0,parent:[1,2e5],grand:[2,15e3],step:[2,15e3],pstep:[2,15e3],sib:[3,15e3],nephew:[5,0],third:[6,0]},p3:y=>[6,y>=5?5e4:0]},
BE:{bands:bands([110600,221200,331800,442400,553e3,663600,0],[1,1.25,1.5,1.75,2,2.25,2.5]),add:1,t:{child:0,gchild:0,step:0,parent:[6,12e3],sib:[6,12e3],grand:[6,12e3],nephew:[11,12e3],third:[16,12e3]},p3:y=>[y>=10?6:16,12e3]},
LU:{t:{parent:[6,0],sib:[6,0],nephew:[6,0],grand:[15,0],rel:[15,0],third:[20,0],char:0},p3:y=>y>=2?0:[20,0]},
UR:{lim:15e3,t:{child:0,gchild:0,step:0,parent:0,sib:[8,0],nephew:[12,0],third:[24,0]},p3:y=>y>=5?0:[24,0]},
SZ:{none:1},OW:{none:1},
NW:{t:{child:0,gchild:0,step:0,pstep:0,parent:0,grand:0,sib:0,nephew:0,rel:[10,3e4],third:[15,3e4]},p3:y=>y>=5?0:[15,3e4]},
GL:{lim:5e3,t:{child:0,gchild:0,parent:[2.5,5e4],grand:[2.5,1e4],sib:[4,1e4],half:[5,1e4],step:[6,1e5],third:[10,1e4]},p3:y=>[y>=5?4:10,1e4]},
ZG:{lim:5e3,bands:bands([4e4,8e4,14e4,2e5,4e5,6e5,0],[10,11,12,13,15,17.5,20]),part:1,t:{child:0,gchild:0,step:0,parent:0,sib:[.4,0],grand:[.6,0],nephew:[.6,0],third:[1,0]},p3:y=>y>=5?0:null},
FR:{t:{child:0,gchild:0,parent:0,grand:0,sib:[5.25,5e3],nephew:[8.25,5e3],step:[7.75,5e3],pstep:[7.75,5e3],third:[22,5e3]},p3:y=>[y>=10?8.25:22,5e3]},
SO:{so:{1:[2,5,6,5],2:[4,10,12,10],3:[6,15,18,15],4:[9,22.5,27,22.5],5:[12,30,36,30]},t:{child:0,gchild:0,parent:0,step:[1,0],sib:[2,0],grand:[3,0],nephew:[4,0],third:[5,0]},p3:y=>[y>=5?3:5,0]},
BS:{t:{child:0,gchild:0,parent:[4,2e3],grand:[6,2e3],sib:[6,2e3],nephew:[8,2e3],third:[18,2e3]},p3:y=>y>=5?[6,2e3]:null},
BL:{t:{child:0,gchild:0,parent:0,step:[7.5,5e4],sib:[15,3e4],grand:[15,3e4],nephew:[22.5,2e4],rel:[22.5,2e4],third:[30,1e4]},p3:y=>y>=5?[15,3e4]:[30,1e4]},
SH:{t:{child:0,gchild:0,step:0,parent:[1,3e4],grand:[2,1e4],sib:[2,1e4],nephew:[3,1e4],rel:[4,1e4],third:[5,1e4]},p3:()=>[5,1e4]},
AR:{lim:2e3,t:{child:0,gchild:0,step:0,parent:0,grand:[22,5e3],sib:[22,5e3],nephew:[32,5e3],rel:[32,5e3],third:[32,5e3],pub:0},p3:y=>y>=5?[12,1e4]:null},
AI:{t:{child:[1,3e5],gchild:[1,3e5],step:[1,3e5],parent:[4,2e4],grand:[4,5e3],sib:[6,5e3],nephew:[9,5e3],third:[20,5e3]},p3:()=>[20,5e3]},
SG:{lim:4999,t:{child:0,gchild:0,step:0,parent:[10,25e3],grand:[20,1e4],sib:[20,1e4],nephew:[30,1e4],rel:[30,1e4],third:[30,1e4],char:0},p3:()=>null},
GR:{t:{child:0,gchild:0,step:0,pstep:0,parent:0,sib:[5,7700],nephew:[5,7700],grand:[15,7700],rel:[15,7700],third:[15,7700]},p3:y=>y>=5?0:null},
AG:{add:1,cls:{1:bands([12e4,18e4,24e4,3e5,36e4,48e4,72e4,96e4,0],[4,6,7,7.5,7.5,8,8.5,8.5,9]),2:bands([12e4,18e4,24e4,3e5,36e4,48e4,72e4,96e4,0],[6,12,15,18,19,20,21,22,23]),3:bands([12e4,18e4,24e4,3e5,36e4,48e4,72e4,96e4,0],[12,20,22,24,26,28,30,31,32])},t:{child:0,gchild:0,step:0,parent:0,sib:[2,0],grand:[2,0],nephew:[3,0],rel:[3,0],third:[3,0]},p3:y=>[y>=5?1:3,0]},
TG:{lim:5e3,t:{child:0,gchild:0,parent:[2,2e4],grand:[4,0],sib:[4,0],step:[4,0],nephew:[6,0],third:[8,0]},p3:()=>[8,0]},
TI:{cap:{1:.155,1.3:.185,3:.35},t:{child:0,gchild:0,parent:0,grand:0,sib:[1,1e4],step:[1,1e4],nephew:[1.3,1e4],third:[3,1e4]},p3:()=>null},
VD:{t:{}},
VS:{lim:2e4,t:{child:0,gchild:0,parent:0,grand:0,sib:[10,0],nephew:[10,0],rel:[15,0],third:[25,0]},p3:y=>y>=5?0:[25,0]},
NE:{lim:1e4,t:{child:[3,5e4],gchild:[3,5e4],parent:[3,5e4],grand:[3,0],step:[15,0],sib:[15,0],nephew:[18,0],third:[45,0]},p3:y=>[y>=5?20:45,0]},
GE:{ge:{sib:bands([500,2e3,5e3,1e5,2e5,0],[0,6,7.5,8.5,10,11]),nephew:bands([500,2e3,5e3,1e5,2e5,0],[0,8,9.5,10.5,12,13]),third:bands([500,2e3,5e3,1e5,0],[0,20,22,24,26])},t:{child:0,gchild:0,parent:0,grand:0,sib:['sib',0],nephew:['nephew',0],third:['third',0]},p3:()=>['third',0]},
JU:{lim:9999,t:{child:0,gchild:0,parent:[7,0],grand:[7,0],step:[7,0],sib:[14,0],nephew:[21,0],rel:[21,0],third:[35,0],char:0},p3:y=>[y>=10?14:35,0]}};
const LUX_UP=[1e4,2e4,3e4,4e4,5e4,1e5,2e5,3e5,4e5,5e5,Infinity],BSX=[[1e5,.25],[2e5,.5],[5e5,.75],[1e6,1],[2e6,1.25],[3e6,1.5],[Infinity,1.75]];
const SHT=bands([1e4,2e4,4e4,8e4,14e4,23e4,36e4,52e4,0],[2,3,4,5,6,7,8,9,10]),TIT=bands([100,10100,30100,50100,75100,100100,150100,225100,300100,425100,675100,0],[0,5.95,6.8,7.65,8.5,9.35,10.2,11.05,12.33,14.03,15.73,17.85]);
const CHNA={ti10:'Ticino: the canton adds the gifts of the last ten years from the same person. We did not find how the two are combined.',tir:'Ticino: uncles, aunts and first cousins have a lower rate than more distant relatives. The app does not know which ones they are.',cls:'Switzerland: the sources we read do not say clearly which rate this canton applies to this person.',vd:'Vaud: the table of the tax and the rate of the commune are not in the app. Use the calculator of the canton. Children pay nothing up to CHF 1,000,000 for each branch. Above that the tax-free amount shrinks, and it is gone at CHF 1,100,000.',yrs:'Switzerland: this canton has a lower tax for an unmarried partner, but we did not find after how many years, or the pages we read disagree.',gift:'Switzerland: the tax on gifts is shown only where the canton has none for this person.',lu:'Lucerne: some communes tax children and grandchildren, up to 1%. Type the rate of the commune: 0 if it has no such tax.',add:'Switzerland: this canton adds the gifts of the last five years to find the rate. We did not find how the two are combined.',ne:'Neuchâtel: we did not find how several children of a child who has died share the tax-free amount.',gl:'Glarus: above CHF 200,000 the tax goes up. We did not find whether the increase applies to all of it.',vs:'Valais: small shares are free of tax, but the pages we read disagree on the limit: CHF 10,000 or 20,000.'};
function taxCH(s,c,amt,o){const kt=has(CANTON,s.kt)?s.kt:'ZH',K=CHT[kt],yrs=s.part==='p3'?s.cy??5:0,cr=s.cr===''||s.cr==null?null:kt==='LU'?Math.min(1,+s.cr):+s.cr,kc=s.kc===''||s.kc==null?null:+s.kc;
 const rule=k=>k==='spouse'||K.none?0:k==='p3'?(K.p3?K.p3(yrs):undefined):k==='half'?K.t.half??K.t.sib:K.t[k],miss=k=>kt==='VD'?CHNA.vd:kt==='TI'&&k==='rel'?CHNA.tir:k==='p3'?CHNA.yrs:CHNA.cls;
 const five=i=>c.dons.reduce((a,d)=>a+(d.to===i&&(d.y||0)<5?d.val:0),0),none=(h,v,k)=>{h('v','What this person receives',v);nil(h,k)};
 for(const i of new Set(c.dons.map(d=>d.to))){const k=c.by[i].kind,h=noter(o,'g'+i),v=c.dons.filter(d=>d.to===i).reduce((a,d)=>a+d.val,0);if(K.none||kt==='LU'){o.don[i]=0;h('v','Gifts received',v);nil(h,'This canton has no tax on gifts');continue}if(rule(k)===0){o.don[i]=0;h('v','Gifts received',v);nil(h)}else o.na['g'+i]=CHNA.gift}
 // Solothurn: a levy on the whole estate, whoever inherits
 const levy=kt==='SO'?step(c.net,[[5e5,.008],[1e6,.01],[15e5,.013],[2e6,.017]])*(c.net<=2e6)+(c.net>2e6?c.net*.012:0):0,tot=Object.values(amt).reduce((a,b)=>a+b,0);
 for(const i in amt)if(amt[i]>0){const p=c.by[i],k=p.kind,h=noter(o,i),kid=k==='child'||k==='gchild',v0=amt[i],mine=levy&&tot?levy*v0/tot:0,put=t=>{o.heir[i]=t+mine;h('x','Levy of the canton on the whole estate: the part of this person',mine)},no=m=>{o.na[i]=m;delete o.how[i]};
  if(K.none){o.heir[i]=0;none(h,v0,'This canton has no inheritance tax');continue}
  if(kt==='VD'&&kid&&c.P.filter(x=>x.st===p.st).reduce((a,x)=>a+(amt[x.id]||0),0)<=1e6){o.heir[i]=0;none(h,v0);continue}
  if(kt==='LU'&&kid){if(cr===null){no(CHNA.lu);continue}const v=v0+five(i),up=LUX_UP.findIndex(u=>v<=u)/10;if(v<1e5||!cr){o.heir[i]=0;none(h,v0);continue}
   h('v','What this person receives',v0);h('v','Gifts of the last 5 years, added',v-v0);taxed(h,v);line(h,v,cr/100);h('x','Surcharge for the amount received: {0}',v*cr/100*up,PC(up));o.heir[i]=v*cr/100*(1+up);continue}
  const r=rule(k);if(r===0){h('v','What this person receives',v0);nil(h);put(0);continue}if(!r){no(miss(k));continue}
  if(K.add&&five(i)>0){no(CHNA.add);continue}if(kt==='TI'&&c.dons.some(d=>d.to===i&&(d.y||0)<10&&d.val>0)){no(CHNA.ti10);continue}
  const v=v0+(kt==='LU'?five(i):0);h('v','What this person receives',v0);h('v','Gifts of the last 5 years, added',v-v0);
  if(kt==='VS'&&v>1e4&&v<=2e4){no(CHNA.vs);continue}if(K.lim&&v<=K.lim&&!(kt==='NE'&&['child','gchild','parent'].includes(k))){nil(h,'Small amount: exempt');put(0);continue}
  if(kt==='NE'&&k==='gchild'&&c.P.filter(x=>x.st===p.st).length>1){no(CHNA.ne);continue}
  const[a,ded]=r,z0=ded?allow(h,'Tax-free amount: {0}',v,ded,EU(ded)):v,z=kt==='TI'?Math.floor(z0/100+1e-9)*100:z0,mult=(t,m)=>h('x','Multiplied by {0}',t*(m-1),m);let t;
  if(z0-z>.5)h('v','Rounded down to the hundred',z-z0);if(kt==='GL'&&z>2e5){no(CHNA.gl);continue}taxed(h,z);
  if(K.part){t=step(z,K.bands);bandLines(h,z,K.bands);h('x','This person pays only a part of that tax: {0}',t*(a-1),PC(a));t*=a}
  else if(K.bands){t=step(z,K.bands);bandLines(h,z,K.bands);mult(t,a);t*=a}
  else if(K.cls){t=step(z,K.cls[a]);bandLines(h,z,K.cls[a])}
  else if(K.ge){t=step(z,K.ge[a]);bandLines(h,z,K.ge[a]);h('x','Additional tax of the canton: {0}',t*1.1,PC(1.1));t*=2.1}
  else if(kt==='SO'){const q=K.so[a],b=[[30396,q[0]/100],[75992,q[1]/100],[167183,q[2]/100]];if(z>167183){t=z*q[3]/100;line(h,z,q[3]/100)}else{t=step(z,b);bandLines(h,z,b)}}
  else if(kt==='SH'){if(z>7e5){t=z*.08;line(h,z,.08)}else{t=step(z,SHT);bandLines(h,z,SHT)}mult(t,a);t*=a}
  else if(kt==='TI'){t=step(z,TIT);bandLines(h,z,TIT);mult(t,a);t*=a;const m=z*K.cap[a];h('x','Never more than {0} of the taxed value',Math.min(0,m-t),PC(K.cap[a]));t=Math.min(t,m)}
  else{t=z*a/100;line(h,z,a/100);
   if(kt==='LU'){const u=LUX_UP.findIndex(x=>v<=x)/10;h('x','Surcharge for the amount received: {0}',t*u,PC(u));t*=1+u}
   // Basel-Stadt: just above a step, the extra tax is never more than the extra amount
   else if(kt==='BS'){const at=x=>BSX.find(b=>x<=b[0])[1],u=at(z);let best=t*(1+u);for(const[b,q]of BSX)if(b<z)best=Math.min(best,b*a/100*(1+q)+z-b);h('x','Surcharge for the amount received: {0}',t*u,PC(u));h('x','Reduction for being just above a band',best-t*(1+u));t=best}
   else if(kt==='TG'){const u=z>=5e5?2.5:Math.floor(z/1e3)*.005;h('x','Surcharge for the amount received: {0}',t*u,PC(u));t*=1+u}
   else if(kt==='GL'){h('x','Building surcharge of the canton: {0}',t*.2,PC(.2));t*=1.2}
   else if(kt==='FR'&&cr){h('x','Tax of the commune: {0} of the tax of the canton',t*Math.min(cr,70)/100,PC(Math.min(cr,70)/100));t*=1+Math.min(cr,70)/100}
   else if(kt==='GR'){const m=['sib','half','nephew'].includes(k)?cr===null?null:Math.min(cr,5):kc===null?null:Math.min(kc,25);if(m){h('x','Tax of the commune: {0}',z*m/100,PC(m/100));t+=z*m/100}}}
  put(t)}}
