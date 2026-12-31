// Austria: ABGB for the shares. There is no inheritance or gift tax: only the land transfer tax (GrEStG) on homes and land
function legalAT(P){const g=groups(P),sh={},n=stirps(g.ch),w=[],sp=g.sp.length,two=g.pa.length||g.si.length,mate=P.find(p=>p.kind==='p3');
 if(n){const c=sp?1/3:0;if(c)sh.C=c;spread(sh,g.ch,1-c);w.push(c?'The spouse takes 1/3, the children share 2/3 equally (§ 744 ABGB).':'With no spouse, everything goes to the children in equal parts (§ 732 ABGB).');w.push('When there are children, parents and siblings do not inherit.')}
 else if(sp){const a=g.pa.length/6;sh.C=1-a;if(a)spread(sh,g.pa,a);w.push(a?'With no children, the parents take 1/6 each and the spouse the rest, the part of a parent who has died included. Siblings do not inherit (§ 744 ABGB).':'With no children or parents, everything goes to the spouse. Siblings do not inherit (§ 744 ABGB).')}
 else if(two){lineTwo(sh,g,1);w.push('With no spouse or children, the parents take half each. The half of a parent who has died goes to that parent\'s descendants, or else to the other parent (§§ 735, 737 ABGB).');if(g.pa.length<2&&g.si.some(p=>p.kind==='half'))w.push('Half-siblings share only in the half of the parent they have in common with the deceased (§ 735 ABGB).')}
 else if(g.gr.length){lineThree(sh,P,g,1,'R');w.push('With no parents or siblings, the grandparents inherit, or their descendants (§ 738 ABGB).')}
 else if(g.re.length){sh.R=1;w.push('The closest relatives inherit: the descendants of the grandparents, or else the great-grandparents (§ 731 ABGB).')}
 else if(mate){sh[mate.id]=1;w.push('Nobody else inherits by law, so everything goes to the partner who lived with the deceased for at least three years (§ 748 ABGB).')}
 else w.push('No heir: the estate goes to the State (§ 750 ABGB).');
 return{sh,w}}
function reserveAT(P){const l=legalAT(P).sh,r=halfOf(P,l);return{r,why:Object.keys(r).length?PFLICHT.yes.replace('{0}','§§ 757, 759 ABGB'):PFLICHT.no.replace('{0}','§ 757 ABGB')}}
const ATT=[[25e4,.005],[4e5,.02],[Infinity,.035]],ATNA='Austria: we did not find whether a charity or a public body pays the land transfer tax.';
// each person pays on the homes and land they receive, at the value set for this tax (Grundstückswert). Debts do not count
function taxAT(s,c,amt,o){const land=x=>x.at&&x.at!=='AT'?0:x.cad??x.v,H=handed(s,c,amt,()=>0,(s.chome||s.home)*c.k,0),T=handed(s,c,amt,land,0,0),LV=lives(s);
 const due=(h,v)=>{if(v<=1100){nil(h,'Up to €1,100: exempt');return 0}taxed(h,v);bandLines(h,v,ATT);return step(v,ATT)};
 for(const i in amt)if(amt[i]>0){const all=H[i]+T[i],free=i==='C'&&LV==='both'?H[i]:0,h=noter(o,i);if(PUB.includes(c.by[i].kind)&&all>.5){o.na[i]=ATNA;delete o.how[i];continue}h('v','Homes and land this person receives',all);if(!(all>.5)){o.heir[i]=0;nil(h,'No homes or land: no tax');continue}h('v','The home where the couple lived, up to 150 square metres, exempt for the spouse',-free);o.heir[i]=due(h,all-free)}
 for(const i of new Set(c.dons.map(d=>d.to))){const l=c.dons.filter(d=>d.to===i&&d.imm);if(PUB.includes(c.by[i].kind)&&l.length){o.na['g'+i]=ATNA;continue}const h=noter(o,'g'+i);o.don[i]=0;for(const d of l){h('v','Homes and land given',d.val);o.don[i]+=due(h,d.val)}if(!l.length)nil(h,'No homes or land: no tax')}}
// how much of each asset each person receives, before debts, for an amount that a claim may have changed
function handed(s,c,amt,val,home,mov){const g=goes(s,c,val,home,mov),was=Object.values(g).reduce((a,b)=>a+b,0),r={};for(const i in c.est)r[i]=c.est[i]>.5?g[i]*(amt[i]||0)/c.est[i]:c.net?was*(amt[i]||0)/c.net:0;const now=Object.values(r).reduce((a,b)=>a+b,0);if(now)for(const i in r)r[i]*=was/now;return r}
