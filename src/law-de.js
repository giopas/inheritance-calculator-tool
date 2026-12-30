// Germany: BGB for the shares, ErbStG for the tax. s.dreg: 'zug' default regime (Zugewinngemeinschaft), 'sep' separation, 'ggm' shared property
function legalDE(P,s,small){ // small: shares without the extra quarter, when the spouse gets nothing at all under the will (§ 1371(2))
 const g=groups(P),sh={},n=stirps(g.ch),w=[],zug=(s.dreg||'zug')==='zug'&&!small,up=zug?1/4:0,extra=()=>{if(zug)w.push('In the default property regime (Zugewinngemeinschaft) the spouse\'s share by law goes up by 1/4 (§ 1371 BGB).')};
 // second order: half for each parent's side; the part of a parent who has died goes to that parent's descendants
 const second=t=>{const full=g.si.filter(p=>p.kind!=='half'),half=g.si.filter(p=>p.kind==='half'),dead=[...full,...half];
  if(g.pa.length===2||!dead.length)return spread(sh,g.pa,t);
  if(g.pa.length===1){spread(sh,g.pa,t/2);return spread(sh,dead,t/2)}
  if(!full.length||!half.length)return spread(sh,dead,t);spread(sh,dead,t/2);spread(sh,full,t/2)};
 // grandparents: a quarter each; the part of one who has died goes to their descendants (or to the spouse), else to the others of the pair
 const grands=(t,rest)=>{const q=g.gr.length,A=g.gr.map(p=>p.id);if(P.some(p=>p.kind==='rel')){A.forEach(i=>sh[i]=t/4);if(q<4)sh[rest]=(sh[rest]||0)+t*(4-q)/4}else if(q===3){sh[A[0]]=sh[A[1]]=t/4;sh[A[2]]=t/2}else A.forEach(i=>sh[i]=t/q)};
 if(n){let c=0;if(g.sp.length){c=(s.dreg==='sep'&&!small&&n<3?1/(n+1):1/4)+up;sh.C=c;w.push(s.dreg==='sep'&&!small&&n<3?'With separation of property and one or two children, the spouse and the children take equal parts (§ 1931 BGB).':'Beside children, the spouse takes 1/4 (§ 1931 BGB).');extra()}
  spread(sh,g.ch,1-c);w.push('The children inherit in equal parts (§ 1924 BGB). Parents and siblings do not inherit (§ 1930 BGB).')}
 else if(g.pa.length||g.si.length||g.gr.length){let c=0;const two=g.pa.length||g.si.length;if(g.sp.length){c=1/2+up;sh.C=c;w.push(two?'Beside the parents, or their descendants, the spouse takes 1/2 (§ 1931 BGB).':'Beside the grandparents, the spouse takes 1/2, and also what would go to the descendants of a grandparent who has died (§ 1931 BGB).');extra()}
  if(two){second(1-c);w.push('Each parent takes half of what is left. The half of a parent who has died goes to that parent\'s descendants, such as the siblings of the deceased. If there are none, it goes to the other parent (§ 1925 BGB).');if(g.pa.length<2&&g.si.some(p=>p.kind==='half'))w.push('Half-siblings share only in the half of the parent they have in common with the deceased (§ 1925 BGB).')}
  else{grands(1-c,g.sp.length?'C':'R');w.push('With no parents or siblings, the grandparents inherit, or their descendants (§ 1926 BGB).')}}
 else if(g.sp.length){sh.C=1;w.push('With no children, parents, siblings or grandparents, everything goes to the spouse (§ 1931 BGB).')}
 else if(g.re.length){sh.R=1;w.push('The closest relatives inherit (§ 1930 BGB).')}
 else w.push('No heir: the estate goes to the State (§ 1936 BGB).');
 return{sh,w}}
function reserveDE(P,s,small){const g=groups(P),{sh}=legalDE(P,s,small),r={};for(const p of[...g.sp,...g.ch,...(g.ch.length?[]:g.pa)])if(sh[p.id])r[p.id]=sh[p.id]/2;
 return{r,why:Object.keys(r).length?'Protected share (Pflichtteil): children, spouse and, if there are no children, parents have a right to half the value of their share by law. It is a claim for money, not for a piece of the estate (§ 2303 BGB).':'Nobody has a protected share here: a will can leave everything to anyone. Siblings are never protected (§ 2303 BGB).'}}
// how much of a gift still counts: all of it in the first year, a tenth less for each full year, nothing after ten. Gifts to the spouse always count
const FADE=d=>d.to==='C'?1:Math.max(0,1-Math.min(10,d.y||0)/10);
// what each child would get by law with these gifts evened out. Someone who already had more gives nothing back and drops out: § 2056 BGB
const evened=(kids,q,net,g)=>{const own=i=>g.filter(d=>d.to===i).reduce((a,d)=>a+d.val,0),pot=kids.reduce((a,i)=>a+2*q[i],0)*net,r=Object.fromEntries(kids.map(i=>[i,0]));let A=[...kids];
 while(A.length){const t=pot+A.reduce((a,i)=>a+own(i),0),Q=A.reduce((a,i)=>a+q[i],0);A.forEach(i=>r[i]=t*q[i]/Q-own(i));const out=A.filter(i=>r[i]<0);if(!out.length)break;out.forEach(i=>r[i]=0);A=A.filter(i=>!out.includes(i))}return r};
// the protected share in money: half the share by law, plus the part due on gifts (§§ 2315, 2316, 2325, 2327 BGB)
function pflicht(c,rs,P,net,dons){const R={},kid=i=>/^(child|gchild)$/.test(P.find(p=>p.id===i)?.kind),ord=d=>d.mode==='ord'&&kid(d.to),O=dons.filter(ord).reduce((a,d)=>a+d.val,0),kids=Object.keys(rs.r).filter(kid),ev=evened(kids,rs.r,net,dons.filter(ord));
 for(const i in rs.r){const q=rs.r[i],own=f=>dons.filter(d=>d.to===i&&f(d)).reduce((a,d)=>a+d.val,0),cnt=own(d=>d.mode==='cnt'),mine=own(d=>!ord(d)&&d.mode!=='cnt'),oth=dons.filter(d=>d.to!==i&&!ord(d)).reduce((a,d)=>a+d.val*FADE(d),0);
  const base=kid(i)&&O?ev[i]/2+q*cnt-cnt:q*(net+cnt)-cnt;R[i]=Math.max(0,base+Math.max(0,q*(oth+mine)-mine))}
 return R}
const DE_UP=[75e3,3e5,6e5,6e6,13e6,26e6,Infinity],DE_RATE={1:[7,11,15,19,23,27,30],2:[15,20,25,30,35,40,43],3:[30,30,30,30,50,50,50]};
// the whole amount pays the rate of its band; just above a band the extra tax is capped (§ 19(3) ErbStG)
const deDuty=(v,k)=>{v=Math.floor(Math.max(0,v)/100)*100;const i=DE_UP.findIndex(u=>v<=u),r=DE_RATE[k],t=v*r[i]/100;return i?Math.min(t,DE_UP[i-1]*r[i-1]/100+(v-DE_UP[i-1])*(r[i]<=30?.5:.75)):t};
const deLines=(h,v,k)=>{const w=Math.floor(Math.max(0,v)/100)*100,q=DE_RATE[k][DE_UP.findIndex(u=>w<=u)]/100;h('v','Rounded down to a full hundred',w-v);taxed(h,w);h('n','Tax class {0}',null,['','I','II','III'][k]);line(h,w,q);h('x','Reduction for being just above a band',deDuty(v,k)-w*q)};
const deClass=(k,gift)=>['spouse','child','gchild','step','pstep'].includes(k)&&k!=='pstep'||!gift&&(k==='parent'||k==='grand')?1:['parent','grand','sib','half','nephew'].includes(k)?2:3;
const deFree=(k,gift)=>k==='spouse'?5e5:['child','gchild','step'].includes(k)?4e5:!gift&&(k==='parent'||k==='grand')?1e5:2e4;
function taxDE(s,c,amt,o){const near={},old={};c.dons.forEach(d=>{const t=(d.y||0)<10?near:old;t[d.to]=(t[d.to]||0)+d.val});
 const kind=i=>c.by[i].kind,free=(i,gift)=>deFree(kind(i),gift)*(gift?1:s.lim?.[i]??1),VF=s.noVF?0:256e3,f=(i,v,gift)=>PUB.includes(kind(i))?0:deDuty(v-free(i,gift),deClass(kind(i),gift));
 for(const t of[near,old])for(const i in t){const h=noter(o,'g'+i),k=kind(i),a=deFree(k,true);o.don[i]=(o.don[i]||0)+f(i,t[i],true);h('v',t===near?'Gifts of the last 10 years':'Older gifts',t[i]);if(PUB.includes(k))nil(h);else deLines(h,allow(h,'Tax-free amount: {0}',t[i],a,EU(a)),deClass(k,true))}
 const all=ratios(c,c.home,c.imm),ex=ratios(c,0,c.imm),tot=Object.values(amt).reduce((a,b)=>a+b,0);
 for(const i in amt)if(amt[i]>0||c.ins[i]){const k=kind(i),g=near[i]||0,ve=amt[i]*(s.hx&&/^(spouse|child|gchild)$/.test(k)?ex(i):all(i)),v0=ve+(c.ins[i]?.v||0),v=v0-(tot?15e3*amt[i]/tot:0)-(k==='spouse'?VF:0);o.heir[i]=Math.max(0,f(i,g+Math.max(0,v))-f(i,g));
  const h=noter(o,i),a=free(i);h('v','What this person receives',amt[i]);if(PUB.includes(k)){nil(h);continue}h('v','Family home, exempt',ve-amt[i]);h('v','Life insurance',v0-ve);let z=allow(h,'Flat amount for the funeral and other costs, shared out',v0,tot?15e3*amt[i]/tot:0);if(k==='spouse')z=allow(h,'Extra allowance on death: {0}',z,VF,EU(VF));
  h('v','Gifts of the last 10 years, added',g);deLines(h,allow(h,'Tax-free amount: {0}',z+g,a,EU(a)),deClass(k));h('x','Tax already counted on those gifts',-f(i,g))}}
