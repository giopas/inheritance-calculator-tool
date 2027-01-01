// Poland, Czechia, Slovakia, Hungary, Slovenia and Croatia. In all six the couple's property is settled first, then the estate is divided.
// Amounts of the taxes in the money of each country. Slovakia has two laws: s.skn says that the death is on or after 1 July 2027
const MID=['PL','CZ','SK','HU','SI','HR'],MONEYSHARE=['PL','CZ','HU'],
 MLAW={PL:'Kodeks cywilny',CZ:'Občanský zákoník',HU:'Ptk.',SI:'Zakon o dedovanju',HR:'Zakon o nasljeđivanju'},
 // the sentence with its article. SK: the article of the law in force on the day of the death
 mc=(J,t,a,s={})=>{const art=!['CZ','SK','HU','EE'].includes(J),many=a.includes(',');return t.replace('{0}',`${art?many?'arts.':'art.':many?'§§':'§'} ${a} ${J==='SK'?s.skn?'zákon 260/2026':'Občiansky zákonník':MLAW[J]}`)},
 young=(s,i)=>!!s.px?.[i]?.y,unfit=(s,i)=>!!s.px?.[i]?.u;
const M_ONLYKIDS='With no spouse, everything goes to the children in equal parts ({0}).',M_NOPAR='When there are children, parents and siblings do not inherit.',M_HALVES='Each parent takes half of that part. The half of a parent who has died goes to that parent\'s descendants, or else to the other parent ({0}).',M_HALF='Half-siblings share only in the half of the parent they have in common with the deceased ({0}).',M_GRAND='With no parents or siblings, the grandparents inherit, or their descendants ({0}).',M_REL='The closest relatives inherit ({0}).',M_STATE='No heir: the estate goes to the State ({0}).',M_HALFSP='With no children, the spouse takes 1/2 and the parents, or their descendants, the other half ({0}).',M_ALLSP='With no children, parents or siblings, everything goes to the spouse. Grandparents do not inherit ({0}).',M_EQ='The spouse and the children take equal parts ({0}).';
// parents and siblings, then grandparents, then the others
function midLines(sh,P,g,w,J,t,arts){
 if(g.pa.length||g.si.length){lineTwo(sh,g,t);w.push(mc(J,M_HALVES,arts[0]));if(g.pa.length<2&&g.si.some(p=>p.kind==='half'))w.push(mc(J,M_HALF,arts[0]))}
 else if(g.gr.length){lineThree(sh,P,g,t,'R');w.push(mc(J,M_GRAND,arts[1]))}
 else if(g.re.length){sh.R=t;w.push(mc(J,M_REL,arts[1]))}
 else w.push(mc(J,M_STATE,arts[2]))}
// Poland: a dead parent's part goes to the siblings in equal parts, half-siblings included, or else to the other parent
function legalPL(P){const g=groups(P),sh={},n=stirps(g.ch),w=[],sp=g.sp.length,c=x=>mc('PL',x[0],x[1]);
 const two=t=>{const a=g.si.length?g.pa.length/2:g.pa.length?1:0;if(a)spread(sh,g.pa,t*a);if(a<1)spread(sh,g.si,t*(1-a));w.push(c(['Each parent takes half of that part. The half of a parent who has died goes to the siblings in equal parts, half-siblings included. With no siblings, it goes to the other parent ({0}).','932']))};
 if(n){const q=sp?Math.max(1/4,1/(n+1)):0;if(q)sh.C=q;spread(sh,g.ch,1-q);w.push(c([sp?'The spouse and the children take equal parts, but the spouse never gets less than 1/4 ({0}).':M_ONLYKIDS,'931']),M_NOPAR)}
 else if(sp&&(g.pa.length||g.si.length)){sh.C=1/2;w.push(c([M_HALFSP,'933']));two(1/2)}
 else if(sp){sh.C=1;w.push(c([M_ALLSP,'933']))}
 else if(g.pa.length||g.si.length)two(1);
 else if(g.gr.length){lineThree(sh,P,g,1,'R');w.push(c([M_GRAND,'934']))}
 else if(g.re.length){sh.R=1;w.push(c(['The descendants of the grandparents inherit, such as uncles, aunts and cousins. More distant relatives do not ({0}).','934']))}
 else w.push(c(['No heir: children of the spouse whose parents have both died come first. Otherwise the estate goes to the commune where the deceased lived, or else to the State ({0}).','935']));
 return{sh,w}}
function reservePL(P,s){const g=groups(P),l=legalPL(P).sh,r={};for(const p of[...g.ch,...g.sp,...g.pa])if(l[p.id])r[p.id]=l[p.id]*(unfit(s,p.id)||g.ch.includes(p)&&young(s,p.id)?2/3:1/2);
 return{r,why:mc('PL',Object.keys(r).length?'Protected share (zachowek): children, spouse and, if there are no children, parents can ask for half the value of their share by law. It is two thirds for a child under 18 and for someone permanently unable to work. It is a claim for money. Siblings have none ({0}).':'Nobody has a protected share here: a will can leave everything to anyone. Siblings are never protected ({0}).','991')}}
// Czechia and Slovakia share the idea, not the articles: whoever lived in the household for a year inherits beside spouse and parents, or beside siblings
const houseOf=P=>P.filter(p=>p.kind==='p3');
function legalHouse(J,A,P,s){const g=groups(P),h=houseOf(P),sh={},n=stirps(g.ch),w=[],sp=g.sp.length,c=(t,a)=>mc(J,t,a,s),with2=[...g.pa,...h];
 if(n){if(sp)sh.C=1/(n+1);spread(sh,g.ch,sp?n/(n+1):1);w.push(c(sp?M_EQ:M_ONLYKIDS,A[0]),M_NOPAR)}
 else if(sp){const q=with2.length?Math.max(1/2,1/(with2.length+1)):1;sh.C=q;if(q<1)spread(sh,with2,1-q);w.push(c(with2.length?'With no children, the spouse takes at least half. The parents, and anyone who lived in the household for a year, share the rest equally. Siblings do not inherit ({0}).':'With no children or parents, everything goes to the spouse. Siblings do not inherit ({0}).',A[1]))}
 else if(g.pa.length){spread(sh,with2,1);w.push(c('The parents, and anyone who lived in the household for a year, take equal parts. Siblings do not inherit ({0}).',A[1]))}
 else if(g.si.length||h.length){spread(sh,[...g.si,...h],1);w.push(c(g.si.length?'The siblings, and anyone who lived in the household for a year, take equal parts. The children of a sibling who has died take that part ({0}).':'Nobody closer is alive, so everything goes to the person who lived in the household for at least a year ({0}).',A[2]))}
 else if(g.gr.length){spread(sh,g.gr,1);w.push(c('With no parents or siblings, the grandparents inherit in equal parts ({0}).',A[3]))}
 else if(g.re.length){sh.R=1;w.push(c(M_REL,A[4]))}
 else w.push(c(M_STATE,A[5]));
 if(!n)w.push('Someone else who lived in the same household for at least a year, such as a stepchild, and looked after it or was supported by the deceased, can inherit too. The app counts only the partner.');
 return{sh,w}}
const legalCZ=(P,s={})=>legalHouse('CZ',['1635','1636','1637','1638','1640','1634'],P,s);
const legalSK=(P,s={})=>legalHouse('SK',s.skn?['1835','1836','1837','1838','1838','1838']:['473','474','475','475a','475a','462'],P,s);
const kidsPart=(P,s,l,kid,old)=>{const r={};for(const p of P)if(/^(child|gchild)$/.test(p.kind)&&l[p.id])r[p.id]=l[p.id]*(young(s,p.id)?kid:old);return r};
function reserveCZ(P,s){const r=kidsPart(P,s,legalCZ(P,s).sh,3/4,1/4);return{r,why:mc('CZ',Object.keys(r).length?'Protected share (povinný díl): a quarter of the share by law for an adult child, three quarters for a child under 18. It is a claim for money. The spouse, parents and siblings have none ({0}).':NOKIDS,'1643')}}
const NOKIDS='Nobody has a protected share here: only children and grandchildren are protected ({0}).';
function reserveSK(P,s){const r=kidsPart(P,s,legalSK(P,s).sh,s.skn?3/4:1,s.skn?1/4:1/2);return{r,why:mc('SK',!Object.keys(r).length?NOKIDS:s.skn?'Protected share (povinný diel), for deaths from 1 July 2027: a quarter of the share by law for an adult child, three quarters for a child under 18. The spouse, parents and siblings have none ({0}).':'Protected share (povinný diel), for deaths until 30 June 2027: half of the share by law for an adult child, the whole share for a child under 18. The spouse, parents and siblings have none ({0}).',!Object.keys(r).length&&s.skn?'1839':s.skn?'1840':'479',s)}}
// Hungary. hq: the part of the estate that is the home where the couple lived. Beside children the spouse only uses it; with no children the spouse owns it
function legalHU(P,s={}){const g=groups(P),sh={},n=stirps(g.ch),w=[],sp=g.sp.length,q=sp?s.hq||0:0,c=(t,a)=>mc('HU',t,a);
 if(n){const own=s.opt==='part'&&!s.hasW,k=sp?(own?1:1-q)/(n+1):0;if(k)sh.C=k;spread(sh,g.ch,1-k);w.push(c(!sp?'With no spouse, everything goes to the children in equal parts ({0}).':own?'The spouse takes the same part as a child, also of the home, because they exchange the use for life for it ({0}).':q?'The children own the home where the couple lived, and the spouse uses it for life. The spouse takes the same part as a child of everything else ({0}).':'The spouse takes the same part as a child, and would also use the home where the couple lived for life ({0}).',!sp?'7:55':own?'7:59':'7:58'),M_NOPAR)}
 else if(sp&&g.pa.length){const a=g.pa.length===2?1/2:3/8;sh.C=q+(1-q)*(1-a);spread(sh,g.pa,(1-q)*a);w.push(c(g.pa.length===2?'With no children, the spouse takes the home where the couple lived and half of everything else. The parents take a quarter each of everything else ({0}).':'With no children and one parent alive, the spouse takes the home where the couple lived and 5/8 of everything else. The parent takes 3/8 of everything else ({0}).','7:60'))}
 else if(sp){sh.C=1;w.push(c('With no children or parents, everything goes to the spouse. Siblings do not inherit ({0}).','7:61'))}
 else midLines(sh,P,g,w,'HU',1,['7:63','7:64','7:74']);
 if(!n&&(g.pa.length||g.si.length||g.gr.length))w.push(c('Property that the deceased inherited from a parent, grandparent or sibling, or received from them as a gift, goes back to that side of the family first. The spouse then only uses it for life. The app does not calculate this: with such property the real shares are different ({0}).','7:67'));
 return{sh,w}}
function reserveHU(P,s){const g=groups(P),l=legalHU(P,s).sh,r={};for(const p of[...g.ch,...g.sp,...g.pa])if(l[p.id])r[p.id]=l[p.id]/3;
 return{r,why:mc('HU',Object.keys(r).length?'Protected share (kötelesrész): children, spouse and, if there are no children, parents can ask for a third of the value of their share by law. It is normally a claim for money. Siblings have none ({0}).':'Nobody has a protected share here: a will can leave everything to anyone. Siblings are never protected ({0}).','7:75, 7:82')}}
// Slovenia and Croatia: a partner who lived with the deceased for long enough inherits like a spouse (kind 'spouse', id P)
function legalSI(P){const g=groups(P),sh={},n=stirps(g.ch),w=[],m=g.sp[0]?.id,c=(t,a)=>mc('SI',t,a);
 if(n){if(m)sh[m]=1/(n+1);spread(sh,g.ch,m?n/(n+1):1);w.push(c(m?M_EQ:M_ONLYKIDS,'11'),M_NOPAR)}
 else if(m&&(g.pa.length||g.si.length)){sh[m]=1/2;w.push(c(M_HALFSP,'14'));midLines(sh,P,g,w,'SI',1/2,['15, 16','18','130'])}
 else if(m){sh[m]=1;w.push(c(M_ALLSP,'17'))}
 else midLines(sh,P,g,w,'SI',1,['15, 16','18','130']);
 return{sh,w}}
function reserveSI(P,s){const l=legalSI(P).sh,r={};for(const p of P)if(l[p.id]){const q=['spouse','child','gchild'].includes(p.kind)?1/2:p.kind==='parent'||['grand','sib','half'].includes(p.kind)&&unfit(s,p.id)?1/3:0;if(q)r[p.id]=l[p.id]*q}
 return{r,why:mc('SI','Protected share (nujni delež): half of the share by law for the children and the spouse, a third for the parents when they inherit. Grandparents and siblings have a third only if they are permanently unable to work and in need ({0}).','25, 26')}}
function legalHR(P){const g=groups(P),sh={},n=stirps(g.ch),w=[],m=g.sp[0]?.id,c=(t,a)=>mc('HR',t,a);
 if(n){if(m)sh[m]=1/(n+1);spread(sh,g.ch,m?n/(n+1):1);w.push(c(m?M_EQ:M_ONLYKIDS,'9'),M_NOPAR)}
 else if(m&&g.pa.length){sh[m]=1/2;spread(sh,g.pa,1/2);w.push(c('With no children, the spouse takes 1/2 and the living parents the other half. Siblings do not inherit ({0}).','11'))}
 else if(m){sh[m]=1;w.push(c('With no children or parents, everything goes to the spouse. Siblings do not inherit ({0}).','11'))}
 else midLines(sh,P,g,w,'HR',1,['12, 13','14','20']);
 return{sh,w}}
function reserveHR(P,s){const l=legalHR(P).sh,r={};for(const p of P)if(l[p.id]){const q=['spouse','child','gchild'].includes(p.kind)?1/2:['parent','grand'].includes(p.kind)&&unfit(s,p.id)?1/3:0;if(q)r[p.id]=l[p.id]*q}
 return{r,why:mc('HR','Protected share (nužni dio): half of the share by law for the children and the spouse. Parents and grandparents have a third, only if they are permanently unable to work and have nothing to live on. Siblings have none ({0}).','69, 70')}}
// gifts that count for the protected share: [for whom, years]. heir: who inherits by law, or under the will
const countsMID=(J,d,kind,heir,hasW)=>{const y=d.y||0,kid=/^(child|gchild)$/.test(kind);return J==='HU'?y<10:J==='PL'?heir||y<10:J==='CZ'?kid&&y<3:J==='SK'?!hasW&&heir:heir||y<1};
// ---- taxes. MIDNA: what was not found
const MIDNA={ins:'We did not read how life insurance is taxed in this country.',pub:'We did not read how a charity or a public body is taxed on this.',far:'We did not read the rule in force for homes and land in another country.',relPL:'Poland: uncles and aunts pay less than cousins. The app does not know which relatives these are.',relSI:'Slovenia: the sources do not agree on how uncles, aunts and cousins are taxed.',stepSI:'Slovenia: we did not find how the child of a partner is taxed.',stepHR:'Croatia: we did not read how a stepchild is taxed.',mateHR:'Croatia: an opinion of the tax office of 2015 says that an unmarried partner pays this tax, unlike a spouse: 4%, or 3% on homes and land. We found nothing newer, so no figure is shown.',kindHU:'Hungary: a home pays 9%, other buildings and land 18%. The app does not know which of the two this is.',giftCZ:'Czechia: a gift from outside the family counts as income when it goes above CZK 50,000 a year. This tax is not calculated.'};
const bandAt=(t,v)=>t.filter(b=>v>=b[0]).pop(),bandDuty=(t,v)=>{if(!(v>0))return 0;const b=bandAt(t,v);return b[1]+(v-b[0])*b[2]},bandSay=(h,t,v)=>{if(!(v>0))return;const b=bandAt(t,v);h('x','Tax up to {0}',b[1],EU(b[0]));line(h,v-b[0],b[2])};
// of what a person receives, after debts: the home, other homes and land in the country, those abroad, and small things Croatia leaves out
function splitOf(s,c,amt,J){const abroad=x=>isOut(x,J),mv=c.mov-c.it.reduce((a,x)=>a+x.v,0),few=x=>['ob','car'].includes(x.k)&&x.v<=6700,pick=f=>handed(s,c,amt,x=>f(x)?x.v:0,0,0),H=handed(s,c,amt,()=>0,c.home,0),land=pick(x=>c.pr.includes(x)&&!abroad(x)),far=pick(x=>c.pr.includes(x)&&abroad(x)),small=pick(x=>c.it.includes(x)&&few(x)),rest=handed(s,c,amt,x=>c.it.includes(x)&&!few(x)?x.v:0,0,mv);
 return i=>{const all=H[i]+land[i]+far[i]+small[i]+rest[i],k=all>0?(amt[i]||0)/all:0;return{home:H[i]*k,land:land[i]*k,far:far[i]*k,small:small[i]*k}}}
const eachGift=(c,f)=>{for(const i of new Set(c.dons.map(d=>d.to)))f(i,c.by[i].kind,c.dons.filter(d=>d.to===i))},sumD=l=>l.reduce((a,d)=>a+d.val,0),byYear=l=>{const o={};for(const d of l)(o[d.y||0]=o[d.y||0]||[]).push(d);return o};
// Poland: each person, on the part above the amount of their class. Everything from the same person in five years is added up
const PLT={I:[36120,[[0,0,.03],[11833,355,.05],[23665,946.6,.07]]],II:[27090,[[0,0,.07],[11833,828.4,.09],[23665,1893.3,.12]]],III:[5733,[[0,0,.12],[11833,1420,.16],[23665,3313.2,.2]]]};
function taxPL(s,c,amt,o){const cl=k=>['spouse','child','gchild','step','parent','grand','sib','half'].includes(k)?'I':k==='nephew'?'II':'III',bad=k=>PUB.includes(k)?MIDNA.pub:k==='rel'?MIDNA.relPL:'',free=k=>cl(k)==='I'&&!s.nosd,had={},due=(k,v)=>bandDuty(PLT[cl(k)][1],v-PLT[cl(k)][0]),
  say=(h,k,v)=>{const[a,t]=PLT[cl(k)];h('n','Tax class {0}',null,cl(k));const z=allow(h,'Tax-free amount: {0}',v,a,EU(a));taxed(h,z);bandSay(h,t,z)};
 eachGift(c,(i,k,l)=>{if(bad(k)){o.na['g'+i]=bad(k);return}const h=noter(o,'g'+i);o.don[i]=0;if(free(k)){h('v','Gifts received',sumD(l));nil(h,'Close family: no tax if it is reported within six months (form SD-Z2)');return}
  const old=[...l].sort((a,b)=>(b.y||0)-(a.y||0));old.forEach((d,j)=>{const before=sumD(old.slice(0,j).filter(e=>(e.y||0)-(d.y||0)<=5)),was=due(k,before);h('v','Gifts received',d.val);h('v','Other gifts of the five years before',before);say(h,k,before+d.val);h('x','Tax already counted on those gifts',-was);o.don[i]+=due(k,before+d.val)-was});had[i]=sumD(old.filter(d=>(d.y||0)<=5))});
 for(const i in c.ins)o.na['l'+i]=MIDNA.ins;
 for(const i in amt)if(amt[i]>0){const k=c.by[i].kind;if(bad(k)){o.na[i]=bad(k);continue}const h=noter(o,i),b=had[i]||0;h('v','What this person receives',amt[i]);if(free(k)){o.heir[i]=0;nil(h,'Close family: no tax if it is reported within six months (form SD-Z2)');continue}
  h('v','Gifts of the last five years, added',b);say(h,k,amt[i]+b);h('x','Tax already counted on those gifts',-due(k,b));o.heir[i]=due(k,amt[i]+b)-due(k,b)}}
// Czechia and Slovakia: nothing on what is inherited
const taxNone=(J,why)=>function(s,c,amt,o){for(const i in amt)if(amt[i]>0){const h=noter(o,i);o.heir[i]=0;h('v','What this person receives',amt[i]);nil(h,why)}
 eachGift(c,(i,k,l)=>{if(J==='CZ'&&!['spouse','child','gchild','step','parent','grand','sib','half','nephew'].includes(k)&&Object.values(byYear(l)).some(y=>sumD(y)>5e4)){o.na['g'+i]=MIDNA.giftCZ;return}const h=noter(o,'g'+i);o.don[i]=0;h('v','Gifts received',sumD(l));nil(h,J!=='CZ'?why:'Exempt: no tax for this person')});for(const i in c.ins)o.na['l'+i]=MIDNA.ins};
const taxCZ=taxNone('CZ','Czechia has no inheritance tax. An inheritance is always exempt from income tax'),taxSK=taxNone('SK','Slovakia has had no tax on inheritances and gifts since 2004');
// Hungary: 18%, 9% on the home, nothing for close family and siblings. Homes and land abroad are never taxed
function taxHU(s,c,amt,o){const ex=k=>['spouse','child','gchild','parent','grand','sib','half'].includes(k),part=splitOf(s,c,amt,'HU');
 eachGift(c,(i,k,l)=>{if(PUB.includes(k)){o.na['g'+i]=MIDNA.pub;return}if(!ex(k)&&l.some(d=>d.imm)){o.na['g'+i]=MIDNA.kindHU;return}const h=noter(o,'g'+i),v=sumD(l);o.don[i]=0;h('v','Gifts received',v);if(ex(k)){nil(h);return}taxed(h,v);line(h,v,.18);o.don[i]=v*.18});
 for(const i in c.ins)o.na['l'+i]=MIDNA.ins;
 for(const i in amt)if(amt[i]>0){const k=c.by[i].kind;const q=part(i);if(PUB.includes(k)){o.na[i]=MIDNA.pub;continue}if(!ex(k)&&q.land>.5){o.na[i]=MIDNA.kindHU;continue}const h=noter(o,i);o.heir[i]=0;h('v','What this person receives',amt[i]);if(ex(k)){nil(h);continue}
  // for a stepchild the free amount comes off the home first (§ 16(5))
  const v=amt[i]-q.far;h('v',FARTXT,-q.far);const z=k==='step'?allow(h,'Tax-free amount: {0}',v,2e7,EU(2e7)):v,hm=k==='step'?Math.max(0,q.home-2e7):q.home;taxed(h,z);if(hm>.005){h('n','The home where the deceased lived is taxed at 9%, everything else at 18%',null);line(h,hm,.09)}line(h,z-hm,.18);o.heir[i]=hm*.09+(z-hm)*.18}}
// Slovenia: children and spouse pay nothing. The others by bands: homes and land at 80% of the value, everything else less 5,000
const SIT={2:[[0,0,.05],[1e4,500,.06],[5e4,2900,.07],[1e5,6400,.08],[2e5,14400,.1],[3e5,24400,.12],[4e5,36400,.14]],3:[[0,0,.08],[1e4,800,.09],[5e4,4400,.1],[1e5,9400,.11],[2e5,20400,.13],[3e5,33400,.15],[4e5,48400,.17]],4:[[0,0,.12],[1e4,1200,.16],[5e4,7600,.2],[1e5,17600,.25],[2e5,42600,.3],[3e5,72600,.35],[4e5,107600,.39]]};
function taxSI(s,c,amt,o){const ord=k=>['spouse','child','gchild','step'].includes(k)?1:['parent','sib','half','nephew'].includes(k)?2:k==='grand'?3:4,bad=k=>PUB.includes(k)?MIDNA.pub:k==='rel'?MIDNA.relSI:k==='pstep'?MIDNA.stepSI:'',part=splitOf(s,c,amt,'SI');
 const work=(h,k,all,land)=>{h('v','Homes and land count for 80% of their value',-land*.2);const m=allow(h,'First {0} of everything that is not a home or land',all-land,5e3,EU(5e3)),z=land*.8+m;h('n','Order of heirs for the tax: {0}',null,['','I','II','III','–'][ord(k)]);taxed(h,z);bandSay(h,SIT[ord(k)],z);return bandDuty(SIT[ord(k)],z)};
 eachGift(c,(i,k,l)=>{if(bad(k)){o.na['g'+i]=bad(k);return}const h=noter(o,'g'+i);o.don[i]=0;if(ord(k)===1){h('v','Gifts received',sumD(l));nil(h);return}for(const y of Object.values(byYear(l))){h('v','Gifts of one year',sumD(y));o.don[i]+=work(h,k,sumD(y),sumD(y.filter(d=>d.imm)))}});
 for(const i in c.ins)o.na['l'+i]=MIDNA.ins;
 for(const i in amt)if(amt[i]>0){const k=c.by[i].kind;if(bad(k)){o.na[i]=bad(k);continue}const q=part(i);if(ord(k)>1&&q.far>.5){o.na[i]=MIDNA.far;continue}const h=noter(o,i);h('v','What this person receives',amt[i]);if(ord(k)===1){o.heir[i]=0;nil(h);continue}o.heir[i]=work(h,k,amt[i],q.home+q.land)}}
// Croatia: 3% on homes and land, 4% on the rest. Spouse and direct line pay nothing, siblings do
function taxHR(s,c,amt,o){const ex=k=>['child','gchild','parent','grand'].includes(k),bad=i=>{const k=c.by[i].kind;return PUB.includes(k)?MIDNA.pub:/step$/.test(k)?MIDNA.stepHR:i==='P'?MIDNA.mateHR:''},part=splitOf(s,c,amt,'HR');
 const work=(h,all,land,small)=>{h('v','Single things worth 6,700 or less are not taxed',-small);taxed(h,all-small);line(h,land,.03);line(h,all-small-land,.04);return land*.03+(all-small-land)*.04};
 eachGift(c,(i,k,l)=>{if(bad(i)){o.na['g'+i]=bad(i);return}const h=noter(o,'g'+i);o.don[i]=0;h('v','Gifts received',sumD(l));if(ex(k)||i==='C')nil(h);else o.don[i]=work(h,sumD(l),sumD(l.filter(d=>d.imm)),0)});
 for(const i in c.ins)o.na['l'+i]=MIDNA.ins;
 for(const i in amt)if(amt[i]>0){const k=c.by[i].kind;if(bad(i)){o.na[i]=bad(i);continue}const q=part(i),free=ex(k)||i==='C';if(!free&&q.far>.5){o.na[i]=MIDNA.far;continue}const h=noter(o,i);h('v','What this person receives',amt[i]);if(free){o.heir[i]=0;nil(h);continue}o.heir[i]=work(h,amt[i],q.home+q.land,q.small)}}
// Hungary: what the use of a home for life is worth, by the table of the duty office
const HUUSE=a=>(a<25?10:a<=50?8:a<=65?6:4)/20;
// what the law gives on top of the shares
function rightsMid(s,J,{LV,home,net,n,g}){const r=[],sp=s.part==='spouse',mate=g.sp.length>0,in2=home>0&&(LV==='both'||LV==='sp');if(!(net>0))return r;const c=(t,a)=>mc(J,t,a,s);
 if(J==='PL'){if(sp&&!n&&!s.hasW)r.push(c('The spouse can take the ordinary household things they used with the deceased, on top of their share ({0}).','939'));if(s.hasW)r.push(c('Whoever has a protected share must ask for it within five years of the reading of the will ({0}).','1007'))}
 if(J==='CZ'){if(sp)r.push(c('The spouse keeps the basic household things even if they inherit nothing ({0}).','1667'),c('The spouse has a right to reasonable support for six weeks, and for longer if they are in need. It is decided case by case, so the app gives no figure ({0}).','1666'))}
 if(J==='SK'){if(s.hasW&&s.dons.some(d=>/^[FN]/.test(d.to)))r.push('We did not find the whole rule on how earlier gifts count towards the protected share here. The app does not count them when there is a will.');
  r.push(s.skn?'These are the rules of the new Civil Code, for deaths from 1 July 2027. For an earlier death, change the date in the form.':'These are the rules for deaths until 30 June 2027. A new Civil Code applies from 1 July 2027, and it lowers the protected share of the children. Change the date in the form to see it.')}
 if(J==='HU'){if(sp&&n&&in2&&!s.hasW&&s.opt!=='part')r.push({t:'The spouse can use the home for life (usufruct). Rough value:',v:home*HUUSE(s.age),x:'The value is the one the tax office uses, by the age of the spouse.'});
  if(sp&&n&&s.hasW)r.push(c('Where the spouse would only have used the home for life, their protected share depends on what they need. The app counts only their part of everything else ({0}).','7:82'));if(s.hasW)r.push(c('Whoever has a protected share must ask for it within five years ({0}).','7:76'))}
 if(J==='SI'){if(mate)r.push(c('Everyday household things go to the spouse and to the descendants who lived in the household, outside the estate ({0}).','33'));if(s.part==='p3')r.push(c('The law sets no number of years for a partner to inherit like a spouse: it must have been a long life together. If someone disagrees, a court decides ({0}).','4a'));if(!s.hasW)r.push(c('A court can give more to a spouse or an heir who does not have enough to live on ({0}).','13'));if(s.hasW)r.push(c('Whoever has a protected share must ask for it within three years of the death ({0}).','41'))}
 if(J==='HR'){if(mate)r.push(c('Everyday household things go to the spouse and to the descendants who lived in the household, outside the estate ({0}).','76'));if(s.hasW)r.push(c('Whoever has a protected share must ask for it within three years of the reading of the will ({0}).','84'))}
 return r}
