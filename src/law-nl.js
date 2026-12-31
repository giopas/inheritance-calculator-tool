// Netherlands: BW Book 4 for the shares, Successiewet 1956 for the tax (amounts for 2027)
function legalNL(P){const g=groups(P),sh={},n=stirps(g.ch),w=[],sp=g.sp.length;
 if(n){const c=sp?1/(n+1):0;if(c)sh.C=c;spread(sh,g.ch,1-c);w.push(c?'The spouse and the children take equal parts (arts. 4:10, 4:11 BW).':'With no spouse, everything goes to the children in equal parts (arts. 4:10, 4:11 BW).');if(c)w.push('The spouse gets all the assets and pays the debts. The children\'s part is a claim for money, normally paid only when the spouse dies too (wettelijke verdeling) (art. 4:13 BW).');w.push('When there are children, parents and siblings do not inherit.')}
 else if(sp){sh.C=1;w.push('With no children, everything goes to the spouse (art. 4:10 BW).')}
 else if(g.pa.length||g.si.length){const uw=p=>p.kind==='half'?.5:1,seen={};g.si.forEach(p=>seen[p.st]=uw(p));const W=g.pa.length+Object.values(seen).reduce((a,b)=>a+b,0),a=g.pa.length?Math.max(1/4,1/W)*g.pa.length:0;if(a)spread(sh,g.pa,g.si.length?a:1);if(g.si.length)spread(sh,g.si,1-a,uw);
  w.push('Parents and siblings take equal parts, but a parent gets at least 1/4 (arts. 4:10, 4:11 BW).');if(g.si.some(p=>p.kind==='half'))w.push('Half-siblings receive half of what full siblings do (art. 4:11 BW).')}
 else if(g.gr.length){lineThree(sh,P,g,1,'R');w.push('With no parents or siblings, the grandparents inherit, or their descendants (art. 4:10 BW).')}
 else if(g.re.length){sh.R=1;w.push('The closest relatives inherit, up to the sixth degree (art. 4:12 BW).')}
 else w.push('No heir: the estate goes to the State.');
 return{sh,w}}
function reserveNL(P){const g=groups(P),r={},n=stirps(g.ch);if(n)spread(r,g.ch,n/(n+g.sp.length)/2);
 return{r,why:n?'Protected share (legitieme portie): each child has a right to half of an equal part, counting the spouse and the children. It is a claim for money. The spouse has no protected share (arts. 4:63, 4:64 BW).':'Nobody has a protected share here: only children and grandchildren are protected (art. 4:63 BW).'}}
const NLAGE=[[20,16],[30,15],[40,14],[50,13],[55,12],[60,11],[65,10],[70,8],[75,7],[80,5],[85,4],[90,3],[Infinity,2]],NLUSE=a=>.06*NLAGE.find(x=>a<x[0])[1];
const NLT={near:[[158669,.1],[Infinity,.2]],gc:[[158669,.18],[Infinity,.36]],oth:[[158669,.3],[Infinity,.4]]},NLNA='Netherlands: we did not find whether the child of a partner who is not married counts as a stepchild for the tax.';
function taxNL(s,c,amt,o){const kind=i=>c.by[i].kind,near=k=>['spouse','p3','child','step'].includes(k),table=k=>near(k)?NLT.near:k==='gchild'?NLT.gc:NLT.oth,pa=Object.keys(amt).filter(i=>kind(i)==='parent'&&amt[i]>0).length;
 const free=k=>k==='spouse'||k==='p3'?849564:['child','step','gchild'].includes(k)?26912:k==='parent'?63725/(pa||1):2841;
 for(const i of new Set(c.dons.map(d=>d.to))){const k=kind(i);if(k==='pstep'){o.na['g'+i]=NLNA;continue}const h=noter(o,'g'+i),per={};for(const d of c.dons)if(d.to===i)per[d.y||0]=(per[d.y||0]||0)+d.val;o.don[i]=0;if(PUB.includes(k)){h('v','Gifts received',Object.values(per).reduce((a,b)=>a+b,0));nil(h);continue}
  const f=k==='child'||k==='step'?7088:2841;for(const y in per){h('v','Gifts of one year',per[y]);const z=allow(h,'Tax-free amount: {0}',per[y],f,EU(f));bandLines(h,z,table(k));o.don[i]+=step(z,table(k))}}
 // the children's part is a claim without interest: until the spouse dies, its value is lower, and the difference counts as received by the spouse
 const q=c.nlc||0,kid=i=>/^(child|gchild)$/.test(kind(i)),moved=q?Object.keys(amt).reduce((a,i)=>a+(kid(i)?amt[i]*q:0),0):0;
 for(const i in amt)if(amt[i]>0){const k=kind(i);if(k==='pstep'){o.na[i]=NLNA;continue}const h=noter(o,i),d=!q?0:i==='C'?moved:kid(i)?-amt[i]*q:0,v=amt[i]+d;h('v','What this person receives',amt[i]);if(PUB.includes(k)){o.heir[i]=0;nil(h);continue}h('v',i==='C'?'The children\'s claims carry no interest: this advantage counts for the spouse':'The claim is paid only later and without interest: today it is worth less',d);const f=free(k),z=allow(h,'Tax-free amount: {0}',v,f,EU(f));taxed(h,z);bandLines(h,z,table(k));o.heir[i]=step(z,table(k))}}
