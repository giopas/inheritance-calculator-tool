// Denmark, Sweden, Finland, Norway and Iceland. Amounts in the money of each country (euros in Finland), for a death in 2027.
// In all five the couple's shared property is split first; only gifts made as an advance on the inheritance count.
const NORD=['DK','SE','FI','NO','IS'],
 // Sweden: the spouse can always reach four price base amounts. Norway: the basic amount G, valid until 30 April 2027.
 // Denmark: the amount the spouse can always reach in 2027 (BEK 1238 of 2 December 2026, § 3)
 SEMIN=4*59600,NOG=136549,DKMIN=980000,
 kx=s=>s.kx>0?s.kx:1,NLAW={DK:'Arveloven',SE:'Ärvdabalken',FI:'Perintökaari',IS:'erfðalög',NO:'arveloven'};
// a child of both: whatever the spouse inherits in Sweden comes before them. id: F1, F2... or N0.1 (child of a deceased child)
const ofBoth=(s,p)=>p.kind==='child'?whose(s,+p.id.slice(1)-1)==='b':(s.dko?.[+p.st.slice(2)]||'b')==='b';
const mateNO=(s,P)=>P.find(p=>p.id==='P'&&p.kind!=='spouse')&&P.some(p=>/^(child|gchild)$/.test(p.kind)&&ofBoth(s,p));
// parents and their descendants, then grandparents. cousins: Norway goes one step further
function nordLines(sh,P,g,w,J,t,arts){const L=NLAW[J],q=a=>`(${a.includes(',')?'§§':'§'} ${a} ${L})`.replace(/\(§§? (.*) erfðalög/,(m,x)=>`(${x.includes(',')?'arts.':'art.'} ${x} erfðalög`);
 if(g.pa.length||g.si.length){lineTwo(sh,g,t);w.push(`Each parent takes half of that part. The half of a parent who has died goes to that parent's descendants, or else to the other parent ${q(arts[0])}.`);if(g.pa.length<2&&g.si.some(p=>p.kind==='half'))w.push(`Half-siblings share only in the half of the parent they have in common with the deceased ${q(arts[0])}.`)}
 else if(g.gr.length){lineThree(sh,P,g,t,'R');w.push(`With no parents or siblings, the grandparents inherit, or their descendants ${q(arts[1])}.`)}
 else if(g.re.length){sh.R=t;w.push(J==='NO'?`The descendants of the grandparents inherit: uncles, aunts and cousins. More distant relatives do not ${q(arts[1])}.`:`The children of the grandparents inherit: uncles and aunts. Cousins and more distant relatives do not ${q(arts[1])}.`)}
 else w.push(J==='SE'?`No heir: the estate goes to the General Inheritance Fund (Allmänna arvsfonden) ${q(arts[2])}.`:J==='NO'?`No heir: the estate goes to charities for children and young people ${q(arts[2])}.`:`No heir: the estate goes to the State ${q(arts[2])}.`);
 if(!g.gr.length&&!g.re.length||J==='NO'||g.pa.length||g.si.length);else if(g.gr.length)w.push(`Cousins and more distant relatives do not inherit ${q(arts[1])}.`)}
// Denmark: the spouse can take enough to reach a fixed amount, counting their own half and life insurance paid to them (§ 11, 2 and 3).
// The law does not say how this works together with a will or an advance: there calc marks the estate (dkm) and the page shows no figure
const dkNeed=(s,net)=>s.ohk&&!s.nofix&&net>0?Math.min(net,Math.max(0,DKMIN*kx(s)-net-(s.ins||[]).reduce((a,x)=>a+(x.to==='C'?x.val||0:0),0))):0,dkOpen=s=>s.hasW||(s.dons||[]).some(d=>d.mode==='ord'&&d.val>0);
function legalDK(P,s={},small,net=0){const g=groups(P),sh={},n=stirps(g.ch),w=[],sp=g.sp.length;
 if(n){const c=sp?Math.max(1/2,dkOpen(s)?0:dkNeed(s,net)/net||0):0;if(sp)sh.C=c;if(c<1)spread(sh,g.ch,1-c);w.push(sp?c>1/2+1e-9?'The spouse takes more than 1/2: enough to reach DKK 980,000, counting their own half. The children share what is left (§§ 1, 9, 11 Arveloven).':'The spouse takes 1/2, the children share the other half equally (§§ 1, 9 Arveloven).':'With no spouse, everything goes to the children in equal parts (§ 1 Arveloven).','When there are children, parents and siblings do not inherit.')}
 else if(sp){sh.C=1;w.push('With no children, everything goes to the spouse, ahead of parents and siblings (§ 9 Arveloven).')}
 else nordLines(sh,P,g,w,'DK',1,['2','3','95']);
 return{sh,w}}
function reserveDK(P,s={},small,net=0,M=net){const l=legalDK(P,s,small,net).sh,r={},k=M>0&&l.C?dkNeed(s,net)/M:0;q=k>0&&l.C<1?Math.min(1/4,Math.max(0,net/M-k)/(1-l.C)):1/4;for(const p of P)if(['spouse','child','gchild'].includes(p.kind)&&l[p.id])r[p.id]=l[p.id]*(p.id==='C'?1/4:q);if(k>r.C)r.C=k;
 return{r,why:Object.keys(r).length?k>1e-9?'Protected share (tvangsarv): the children and the spouse have a right to a quarter of their share by law. The spouse can also always take enough to reach DKK 980,000, counting their own half. Parents and siblings have none (§§ 5, 10, 11 Arveloven).':'Protected share (tvangsarv): the children and the spouse have a right to a quarter of their share by law. Parents and siblings have none (§§ 5, 10 Arveloven).':'Nobody has a protected share here: a will can leave everything to anyone. Parents and siblings are not protected (§§ 5, 10 Arveloven).'}}
// Sweden. The spouse comes before the children they had together, who inherit when the spouse dies too. base: the shares of the children as if there were
// no spouse, toC: whose part goes to the spouse for now. own: what the survivor already has counts towards the four price base amounts, when it is known
// nofix: only for comparing countries when no exchange rate was typed. The fixed sums are left out, and the page says so
const seNeed=(s,net)=>s.ohk&&!s.nofix?Math.min(net,Math.max(0,SEMIN*kx(s)-net)):0;
function legalSE(P,s,small,net){const g=groups(P),sh={},n=stirps(g.ch),w=[],sp=g.sp.length;
 if(n&&!sp){spread(sh,g.ch,1);return{sh,w:['With no spouse, everything goes to the children in equal parts (§ 2:1 Ärvdabalken).','When there are children, parents and siblings do not inherit.']}}
 if(n){const base={},toC=g.ch.filter(p=>ofBoth(s,p)).map(p=>p.id);spread(base,g.ch,1);let c=toC.reduce((a,i)=>a+base[i],0);const c0=c;if(net>0)c=Math.max(c,seNeed(s,net)/net);
  sh.C=c;for(const i in base)if(!toC.includes(i))sh[i]=c<1?base[i]*(1-c)/(1-c0):0;for(const i in sh)if(!(sh[i]>0))delete sh[i];
  w.push(toC.length?'The spouse inherits before the children they had together, who inherit when the spouse dies too (§§ 3:1, 3:2 Ärvdabalken).':'The children are not the spouse\'s: they can take their part at once, and nothing is left for the spouse (§ 3:1 Ärvdabalken).');
  if(toC.length&&toC.length<g.ch.length)w.push('A child who is not the spouse\'s can take their part at once. The app takes it that they do (§§ 3:1, 3:9 Ärvdabalken).');
  if(c>c0+1e-9)w.push('Together with their own half, the spouse can always keep four price base amounts, SEK 238,400 in 2027, before the children who are not theirs (§ 3:1 Ärvdabalken).');
  w.push('When there are children, parents and siblings do not inherit.');return{sh,w,base,toC}}
 if(sp){sh.C=1;w.push('With no children, everything goes to the spouse, ahead of parents and siblings (§ 3:1 Ärvdabalken).');if(g.pa.length||g.si.length)w.push('When the spouse dies too, the parents or siblings of the first one normally take half of what is left (§ 3:2 Ärvdabalken).')}
 else nordLines(sh,P,g,w,'SE',1,['2:2','2:3','5:1']);
 return{sh,w}}
function reserveSE(P,s,small,net,M){const g=groups(P),r={},n=stirps(g.ch),need=g.sp.length&&M>0?seNeed(s,net)/M:0;if(n)spread(r,g.ch,need>1e-9?Math.max(0,net/M-need)/2:1/2);if(need>1e-9)r.C=need;
 return{r,why:g.sp.length?n?'Protected share (laglott): the children and grandchildren have a right to half of their share by law. Nor can a will take from the spouse the four price base amounts they can always keep. Parents and siblings have no protected share (§§ 3:1, 7:1 Ärvdabalken).':'Only the spouse is protected here: a will cannot take away the four price base amounts they can always keep, counting what they already own. Everything else can be left to anyone (§§ 3:1, 7:1 Ärvdabalken).':n?'Protected share (laglott): the children and grandchildren have a right to half of their share by law. The spouse, parents and siblings have none (§ 7:1 Ärvdabalken).':'Nobody has a protected share here: only children and grandchildren are protected (§ 7:1 Ärvdabalken).'}}
function legalFI(P){const g=groups(P),sh={},n=stirps(g.ch),w=[],sp=g.sp.length;
 if(n){spread(sh,g.ch,1);w.push('The children inherit in equal parts. Parents and siblings do not inherit (§ 2:1 Perintökaari).');if(sp)w.push('Beside children the spouse inherits nothing. They have their half of the couple\'s property, and can keep the estate undivided until a child asks to divide it (§ 3:1a Perintökaari).')}
 else if(sp){sh.C=1;w.push('With no children, everything goes to the spouse, ahead of parents and siblings (§ 3:1 Perintökaari).');if(g.pa.length||g.si.length)w.push('When the spouse dies too, the parents or siblings of the first one normally take half of what is left (§ 3:1 Perintökaari).')}
 else nordLines(sh,P,g,w,'FI',1,['2:2','2:3','5:1']);
 return{sh,w}}
function reserveFI(P){const g=groups(P),r={};if(g.ch.length)spread(r,g.ch,1/2);
 return{r,why:g.ch.length?'Protected share (lakiosa): the children and grandchildren have a right to half of their share by law. The spouse, parents and siblings have none (§ 7:1 Perintökaari).':'Nobody has a protected share here: only children and grandchildren are protected (§ 7:1 Perintökaari).'}}
function legalNO(P,s,small,net){const g=groups(P),sh={},n=stirps(g.ch),w=[],sp=g.sp.length,G=s.nofix?0:NOG*kx(s),two=g.pa.length||g.si.length,mate=mateNO(s,P),part=(q,m)=>net>0?Math.min(1,Math.max(q,m*G/net)):q;
 if(n){const c=sp?part(1/4,4):mate?part(0,4):0;if(c)sh[sp?'C':'P']=c;if(c<1)spread(sh,g.ch,1-c);
  w.push(sp?'The spouse takes 1/4 and at least four times the basic amount G, NOK 546,196. The children share the rest equally (§§ 4, 8 arveloven).':mate?'A partner with a child in common takes four times the basic amount G, NOK 546,196, before the children. The children share the rest equally (§§ 4, 12 arveloven).':'With no spouse, everything goes to the children in equal parts (§ 4 arveloven).','When there are children, parents and siblings do not inherit.')}
 else if(sp&&two){const c=part(1/2,6);sh.C=c;w.push('Beside parents, or their descendants, the spouse takes 1/2 and at least six times the basic amount G, NOK 819,294 (§ 9 arveloven).');if(c<1)nordLines(sh,P,g,w,'NO',1-c,['5','6','76'])}
 else if(sp){sh.C=1;w.push('With no children, parents or siblings, everything goes to the spouse. Grandparents do not inherit (§ 9 arveloven).')}
 else nordLines(sh,P,g,w,'NO',1,['5','6','76']);
 return{sh,w}}
// two thirds for the children, at most 15 G for each branch, and never what the law keeps for the spouse first
function reserveNO(P,s,small,net){const g=groups(P),r={},n=stirps(g.ch),sp=g.sp.length,G=s.nofix?0:NOG*kx(s),c=sp&&net>0?Math.min(1,(n?4:6)*G/net):0;if(c)r.C=c;
 if(n){const k=net>0?Math.min(2/3,1-c,s.nofix?1:n*15*G/net):2/3;if(k>1e-9)spread(r,g.ch,k)}
 return{r,why:n?'Protected share (pliktdelsarv): two thirds of the estate for the children together, but no more than 15 times the basic amount G, NOK 2,048,235, for each child (§ 50 arveloven).':sp?'The children are the only relatives with a protected share. The spouse\'s minimum cannot be taken away by a will (§§ 10, 50 arveloven).':'Nobody has a protected share here: only children and grandchildren are protected (§ 50 arveloven).'}}
function legalIS(P){const g=groups(P),sh={},n=stirps(g.ch),w=[],sp=g.sp.length;
 if(n){if(sp)sh.C=1/3;spread(sh,g.ch,sp?2/3:1);w.push(sp?'The spouse takes 1/3, the children share 2/3 equally (arts. 1, 2 erfðalög).':'With no spouse, everything goes to the children in equal parts (arts. 1, 2 erfðalög).','When there are children, parents and siblings do not inherit.')}
 else if(sp){sh.C=1;w.push('With no children, everything goes to the spouse, ahead of parents and siblings (art. 3 erfðalög).')}
 else nordLines(sh,P,g,w,'IS',1,['3','4','55']);
 return{sh,w}}
function reserveIS(P){const g=groups(P),l=legalIS(P).sh,r={};if(g.ch.length||g.sp.length)for(const i in l)r[i]=l[i]*2/3;
 return{r,why:Object.keys(r).length?'Protected share (skylduarfur): two thirds of the estate for the spouse and the children, divided as the law says. The other third is free to leave (art. 35 erfðalög).':'Nobody has a protected share here: a will can leave everything to anyone. Parents and siblings are not protected (art. 35 erfðalög).'}}
// nobody pays an advance back, so it counts only up to the share of the person who received it
function withAdvances(net,dons,q){const v={};for(const d of dons)if(d.on)v[d.to]=(v[d.to]||0)+d.val;let M=net;for(let k=0;k<400;k++){const m=net+Object.keys(v).reduce((a,i)=>a+Math.min(v[i],(q[i]||0)*M),0);if(Math.abs(m-M)<.01)return m;M=m}return M}
// Denmark: 15% on everything above one tax-free amount for the whole estate, then 25% more on what goes to people outside the near family. Amounts for 2027
const DKF=403700,DKG=83000,DKNA={pstep:'Denmark: we did not find whether the child of a partner who is not married counts as a stepchild for the duty.',inc:'Denmark: this person pays income tax on the gift, not the gift duty. It is not calculated.',ins:'Denmark: we did not read how life insurance is taxed.'};
function taxDK(s,c,amt,o){const kind=i=>c.by[i].kind,ex=i=>kind(i)==='spouse'||PUB.includes(kind(i)),near=k=>['child','gchild','step','parent','p3','sib','half','nephew'].includes(k);
 for(const i of new Set(c.dons.map(d=>d.to))){const k=kind(i),h=noter(o,'g'+i),per={};for(const d of c.dons)if(d.to===i)per[d.y||0]=(per[d.y||0]||0)+d.val;
  if(k==='pstep'){o.na['g'+i]=DKNA.pstep;continue}if(ex(i)){o.don[i]=0;h('v','Gifts received',Object.values(per).reduce((a,b)=>a+b,0));nil(h);continue}
  const q=['child','gchild','step','parent','p3','sib','half'].includes(k)?.15:k==='grand'?.3625:0;if(!q){o.na['g'+i]=DKNA.inc;continue}
  o.don[i]=0;for(const y in per){h('v','Gifts of one year',per[y]);const z=allow(h,'Tax-free amount: {0}',per[y],DKG,EU(DKG));line(h,z,q);o.don[i]+=z*q}}
 for(const i in c.ins)o.na['l'+i]=DKNA.ins;
 const ids=Object.keys(amt).filter(i=>amt[i]>0),B=ids.reduce((a,i)=>a+(ex(i)?0:amt[i]),0),z=B-DKF>2000?B-DKF:0,T=z*.15,bad=ids.some(i=>kind(i)==='pstep');
 for(const i of ids){const h=noter(o,i),k=kind(i);if(ex(i)){o.heir[i]=0;h('v','What this person receives',amt[i]);nil(h);continue}if(k==='pstep'){o.na[i]=DKNA.pstep;continue}
  const own=B?T*amt[i]/B:0,add=near(k)?0:(amt[i]-own)*.25;o.heir[i]=own+add;
  h('v','What goes to everyone who is not exempt, together',B);allow(h,'One tax-free amount for the whole estate: {0}',B,DKF,EU(DKF));if(B>DKF&&!z)h('v','Up to 2,000 kroner above it: no duty',DKF-B);taxed(h,z);line(h,z,.15);h('x','Part of this tax that falls on the others',own-T);
  if(!near(k)){h('n','Outside the near family: 25% more on what this person receives, after its part of the duty',null);line(h,amt[i]-own,.25)}}}
// Sweden and Norway: no tax on inheritances or gifts
const noTax=k=>function(s,c,amt,o){const nl=(h,v)=>{h('v','What this person receives',v);nil(h,k)};for(const i in amt)if(amt[i]>0){o.heir[i]=0;nl(noter(o,i),amt[i])}
 c.dons.forEach(d=>{if(!(d.to in o.don)){o.don[d.to]=0;nl(noter(o,'g'+d.to),c.dons.filter(x=>x.to===d.to).reduce((a,x)=>a+x.val,0))}});for(const i in c.ins)o.ins[i]=0};
const taxSE=noTax('Sweden has had no tax on inheritances and gifts since 17 December 2004'),taxNO=noTax('Norway has had no tax on inheritances and gifts since 2014');
// Finland: each person pays on what they receive. [from, tax at that point, rate above it]
const FIT={i1:[[3e4,100,.07],[4e4,800,.1],[6e4,2800,.13],[2e5,21000,.16],[1e6,149000,.19]],i2:[[3e4,100,.19],[4e4,2000,.25],[6e4,7000,.29],[2e5,47600,.31],[1e6,295600,.33]],
 g1:[[7500,100,.08],[25e3,1500,.1],[55e3,4500,.12],[2e5,21900,.15],[1e6,141900,.17]],g2:[[7500,100,.19],[25e3,3425,.25],[55e3,10925,.29],[2e5,52975,.31],[1e6,300975,.33]]};
const fiBand=(t,v)=>t.filter(b=>v>=b[0]).pop(),fiDuty=(t,v)=>{const b=fiBand(t,v);return b?b[1]+(v-b[0])*b[2]:0},fiLines=(h,t,v)=>{const b=fiBand(t,v);if(!b)return nil(h,'Below the amount from which the tax is due');h('x','Tax up to {0}',b[1],EU(b[0]));line(h,v-b[0],b[2])};
const FIAGE=[[43,12],[52,11],[58,10],[63,9],[68,8],[72,7],[76,6],[81,5],[86,4],[91,3],[Infinity,2]],FIHOME=a=>.05*FIAGE.find(x=>a<=x[0])[1];
const FINA={ins:'Finland: we did not read how life insurance is taxed.',pstep:'Finland: we did not find in which tax class the child of a partner who is not married falls.'};
function taxFI(s,c,amt,o){const kind=i=>c.by[i].kind,mate=c.P.some(p=>/^(child|gchild)$/.test(p.kind)&&ofBoth(s,p)),one=k=>['spouse','child','gchild','parent','grand','step'].includes(k)||(k==='p3'||k==='coh')&&mate,cl=k=>one(k)?'1':'2',cent=v=>Math.floor(v/100+1e-9)*100;
 const had={},paid={};
 for(const i of new Set(c.dons.map(d=>d.to))){const k=kind(i),h=noter(o,'g'+i),mine=c.dons.filter(d=>d.to===i).sort((a,b)=>(b.y||0)-(a.y||0));if(k==='pstep'){o.na['g'+i]=FINA.pstep;continue}o.don[i]=0;
  if(PUB.includes(k)){h('v','Gifts received',mine.reduce((a,d)=>a+d.val,0));nil(h);continue}const t=FIT['g'+cl(k)];
  mine.forEach((d,j)=>{const before=mine.slice(0,j).filter(e=>(e.y||0)-(d.y||0)<3).reduce((a,e)=>a+e.val,0),v=cent(before+d.val),was=fiDuty(t,cent(before)),q=Math.max(0,fiDuty(t,v)-was);
   h('v','Gifts received',d.val);h('v','Other gifts of the three years before',before);h('v','Rounded down to the hundred',v-before-d.val);fiLines(h,t,v);h('x','Tax already counted on those gifts',-was);o.don[i]+=q;
   // counted again with the inheritance: gifts of the last three years, and those made as an advance whenever they were made
   if((d.y||0)<3||d.on&&d.mode==='ord'){had[i]=(had[i]||0)+d.val;paid[i]=(paid[i]||0)+q}})}
 for(const i in c.ins)o.na['l'+i]=FINA.ins;
 // while the spouse keeps the home, the part of the others is worth less
 const LV=lives(s),fh=c.fih??(s.part==='spouse'&&c.n&&c.home>0&&(LV==='both'||LV==='sp')?c.home*FIHOME(s.age):0),oth=Object.keys(amt).reduce((a,i)=>a+(i==='C'||PUB.includes(kind(i))?0:amt[i]),0);
 for(const i in amt)if(amt[i]>0){const k=kind(i),h=noter(o,i);if(k==='pstep'){o.na[i]=FINA.pstep;continue}h('v','What this person receives',amt[i]);if(PUB.includes(k)){o.heir[i]=0;nil(h);continue}
  const cut=i==='C'||!fh||!oth?0:Math.min(amt[i],fh*amt[i]/oth);h('v','Value of the spouse\'s right to stay in the home',-cut);h('v','Advances and gifts of the last three years, added',had[i]||0);let z=amt[i]-cut+(had[i]||0);if(k==='spouse')z=allow(h,'Deduction for the spouse: {0}',z,9e4,EU(9e4));
  const v=cent(z);h('v','Rounded down to the hundred',v-z);h('n','Tax class {0}',null,cl(k)==='1'?'I':'II');taxed(h,v);const t=FIT['i'+cl(k)],T=fiDuty(t,v),back=Math.min(T,paid[i]||0);fiLines(h,t,v);h('x','Gift tax already counted on those gifts',-back);o.heir[i]=T-back}}
// Iceland: 10% above one tax-free amount for the whole estate, which the heirs share in proportion to what they inherit. The spouse pays nothing.
// Whether the part that falls on the spouse is lost was not found: where it changes the tax, no figure is given
const ISF=7141619,ISNA={free:'Iceland: the heirs share one tax-free amount of ISK 7,141,619 in proportion to what they inherit. We did not find whether the part that falls on someone who pays nothing, such as the spouse, is lost for the others. Where it changes the tax, no figure is shown.',gift:'Iceland: only gifts made as an advance pay the inheritance tax. We did not read how other gifts are taxed.',ins:'Iceland: we did not read how life insurance is taxed.'};
function taxIS(s,c,amt,o){const kind=i=>c.by[i].kind,ex=i=>['spouse','p3','coh'].includes(kind(i))||PUB.includes(kind(i)),adv=d=>d.mode==='ord';
 for(const i of new Set(c.dons.map(d=>d.to))){const l=c.dons.filter(d=>d.to===i),v=l.reduce((a,d)=>a+d.val,0),h=noter(o,'g'+i);if(kind(i)==='spouse'||PUB.includes(kind(i))){o.don[i]=0;h('v','Gifts received',v);nil(h);continue}if(!l.every(adv)){o.na['g'+i]=ISNA.gift;continue}
  o.don[i]=v*.1;h('v','Gifts received',v);h('n','An advance has no tax-free amount',null);taxed(h,v);line(h,v,.1)}
 for(const i in c.ins)o.na['l'+i]=ISNA.ins;
 const ids=Object.keys(amt).filter(i=>amt[i]>0),all=ids.reduce((a,i)=>a+amt[i],0),B=ids.reduce((a,i)=>a+(ex(i)?0:amt[i]),0);
 for(const i of ids){const h=noter(o,i);if(ex(i)){o.heir[i]=0;h('v','What this person receives',amt[i]);nil(h,kind(i)==='spouse'||PUB.includes(kind(i))?'':'Exempt only if the will clearly names them as the partner who lived with the deceased');continue}
  const f=ISF*amt[i]/B,lo=Math.max(0,amt[i]-f)*.1,hi=Math.max(0,amt[i]-ISF*amt[i]/all)*.1;if(hi-lo>1){o.na[i]=ISNA.free;continue}
  o.heir[i]=lo;h('v','What this person receives',amt[i]);const z=allow(h,'Part of the tax-free amount of the estate: {0}',amt[i],f,EU(f));taxed(h,z);line(h,z,.1)}}
// what the law gives on top of the shares
function rightsNord(s,J,{LV,home,net,est,n,P,ins}){const r=[],sp=s.part==='spouse',in2=home>0&&(LV==='both'||LV==='sp');if(!(net>0))return r;
 if(J==='DK'&&sp){r.push(s.ohk?'The spouse can always take enough to reach a fixed amount, counting their own half, their own separate property, and insurance or pensions paid because of the death (§ 11 Arveloven). It is DKK 980,000 in 2027. The app counts their own half and life insurance paid to them, and nothing else they own.':'The spouse can always take enough to reach a fixed amount, counting their own half, their own separate property, and insurance or pensions paid because of the death (§ 11 Arveloven). It is DKK 980,000 in 2027. The app does not know what they own, so it does not add this.');
  if(n)r.push('The spouse can keep the shared property undivided with the children they had together. The other children of the deceased must agree. The duty is then paid only when the estate is divided (§§ 17, 18 Arveloven).')}
 if(J==='DK'&&s.hasW&&n)r.push('A will can limit the protected share of each child to a fixed amount (§ 5 Arveloven). It is DKK 1,630,000 in 2027. The app does not calculate it.');
 if(J==='SE'&&sp&&(n||s.hasW)){if(!s.ohk)r.push('The spouse can always keep four price base amounts, SEK 238,400 in 2027, counting what they already own (§ 3:1 Ärvdabalken). The app does not know what they own, so it does not add this.');
  if(n)r.push('When the spouse dies too, the children they had together take the same proportion of what is left as they were owed from the property of the two, normally half (§ 3:2 Ärvdabalken).')}
 if(J==='SE'&&s.hasW&&n)r.push('A child left with less than the protected share must ask for it within six months of being told of the will (§ 7:3 Ärvdabalken).');
 if(J==='SE'&&(s.part==='p3'||s.part==='coh'))r.push('The partner can ask for half of the home and household goods bought for common use, and always for two price base amounts from them, SEK 119,200 in 2027 (§§ 8, 18 sambolagen). This is not calculated.');
 if(J==='FI'&&sp&&n&&in2)r.push({t:'The spouse can stay in the couple\'s home, unless they own another suitable one (§ 3:1a Perintökaari). Value the tax office uses:',v:home*FIHOME(s.age),x:'It lowers what the others pay tax on.'});
 if(J==='FI'&&sp)r.push('A surviving spouse who owns more than the deceased does not have to give any of it to the heirs (§ 103 avioliittolaki). In that case choose separate property here.');
 if(J==='FI'&&s.hasW&&n)r.push('A child left with less than the protected share must ask for it within six months of being told of the will (§ 7:5 Perintökaari).');
 if(J==='FI'&&(s.part==='p3'||s.part==='coh'))r.push('A partner who needs it can ask for support from the estate. It is decided case by case, so the app gives no figure (§ 8:2 Perintökaari).');
 if(J==='NO'&&sp){r.push('The spouse can keep the shared property undivided. Children of the deceased who are not theirs must agree (§§ 14, 15 arveloven).');if(s.hasW)r.push('A will can give the spouse less than their share by law only if they were told of it before the death. The app takes it that they were. The minimum stays in any case (§ 10 arveloven).')}
 if(J==='NO'&&!sp&&s.part!=='none'){if(mateNO(s,P)){r.push('The partner can keep the shared home, furniture, car and holiday home undivided (§ 32 arveloven).');if(s.hasW)r.push('A will can limit what a partner with a child in common inherits only if they were told of it before the death. The app takes it that they were (§ 12 arveloven).')}
  else r.push(s.part==='p3'?'After five years together, a will can leave the partner up to four times the basic amount G, NOK 546,196, even against the protected share of the children (§ 13 arveloven).':'After less than five years together and with no child in common, the partner has no share before the children, even by will (§ 13 arveloven).')}
 if(J==='IS'&&sp&&n)r.push('The spouse can keep the estate undivided with the children they had together, unless the will orders a division. The other children of the deceased must agree, or the will must allow it (arts. 7, 8 erfðalög).');
 return r}
Object.assign(COLL,{DK:'A gift counts as an advance only if the giver made it on that condition (§ 43 Arveloven).',SE:'Gifts to children count as an advance on their share, unless the giver said otherwise (§ 6:1 Ärvdabalken).',FI:'Gifts to children count as an advance on their share, unless the giver said otherwise (§ 6:1 Perintökaari).',NO:'A gift to a child counts as an advance only if the giver made it on that condition. It changes how the children divide their part, not what the spouse gets (§ 75 arveloven).',IS:'A gift counts as an advance only if the giver said so (arts. 29, 31 erfðalög).'});
