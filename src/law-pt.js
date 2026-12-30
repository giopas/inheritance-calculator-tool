// Portugal: Código Civil for the shares, stamp duty (Imposto do Selo) for the tax
function legalPT(P){const g=groups(P),sh={},n=stirps(g.ch),w=[],asc=g.pa.length?g.pa:g.gr;
 if(n){const c=g.sp.length?Math.max(1/4,1/(n+1)):0;if(c)sh.C=c;spread(sh,g.ch,1-c);w.push(c?'The spouse and the children take equal parts, but the spouse never gets less than 1/4 (art. 2139 Civil Code).':'With no spouse, everything goes to the children in equal parts (art. 2139 Civil Code).');w.push('When there are children, parents and siblings do not inherit.')}
 else if(g.sp.length){if(asc.length){sh.C=2/3;spread(sh,asc,1/3);w.push('With no children, the spouse takes 2/3 and the parents, or else the grandparents, 1/3 (art. 2142 Civil Code).')}else{sh.C=1;w.push('With no children, parents or grandparents, everything goes to the spouse. Siblings do not inherit (art. 2141 Civil Code).')}}
 else if(asc.length){spread(sh,asc,1);w.push('Everything goes to the parents or, if they have died, to the grandparents. Siblings do not inherit (art. 2142 Civil Code).')}
 else if(g.si.length){spread(sh,g.si,1,p=>p.kind==='half'?.5:1);w.push('Everything goes to the siblings or, if they have died, to their children (art. 2145 Civil Code).');if(g.si.some(p=>p.kind==='half')&&g.si.some(p=>p.kind!=='half'))w.push('Half-siblings receive half of what full siblings do (art. 2146 Civil Code).')}
 else if(g.re.length){sh.R=1;w.push('The closest relatives inherit, up to the fourth degree (art. 2133 Civil Code).')}
 else w.push('No heir: the estate goes to the State (art. 2133 Civil Code).');
 return{sh,w}}
function reservePT(P){const g=groups(P),r={},n=stirps(g.ch),sp=g.sp.length,asc=g.pa.length?g.pa:g.gr,l=legalPT(P).sh,part=f=>{for(const i in l)r[i]=l[i]*f};let w;
 if(n&&sp){part(2/3);w='Protected share (legítima) of the spouse and the children: 2/3 together. The other 1/3 is free to leave (art. 2159 Civil Code).'}
 else if(n){part(n===1?1/2:2/3);w=n===1?'Protected share (legítima) of an only child: 1/2 (art. 2159 Civil Code).':'Protected share (legítima) of two or more children: 2/3 together (art. 2159 Civil Code).'}
 else if(sp&&asc.length){part(2/3);w='Protected share (legítima) of the spouse and the parents or grandparents: 2/3 together (art. 2161 Civil Code).'}
 else if(sp){part(1/2);w='Protected share (legítima) of the spouse alone: 1/2 (art. 2158 Civil Code).'}
 else if(asc.length){part(g.pa.length?1/2:1/3);w=g.pa.length?'Protected share (legítima) of the parents: 1/2 (art. 2161 Civil Code).':'Protected share (legítima) of the grandparents: 1/3 (art. 2161 Civil Code).'}
 else w='Nobody has a protected share here: a will can leave everything to anyone. Siblings are never protected.';
 return{r,why:w}}
const PT_FREE=['spouse','p3','child','gchild','parent','grand','char','pub'];
function taxPT(s,c,amt,o){const rt=ratios(c,(s.chome||s.home)*c.k,c.pr.reduce((a,x)=>a+x.cad,0),true),free=i=>PT_FREE.includes(c.by[i].kind),step=i=>/step/.test(c.by[i].kind),NA='Portugal: no official text says whether the child of a spouse or partner is exempt. The law names only the spouse, the partner, descendants, parents and grandparents, so the tax is probably 10%.';
 for(const i in amt)if(amt[i]>0){if(step(i)){o.na[i]=NA;continue}o.heir[i]=free(i)?0:amt[i]*rt(i)*.1;const h=noter(o,i),v=amt[i]*rt(i);h('v','What this person receives',amt[i]);if(free(i))nil(h);else{h('v','Homes and land count at their cadastral value',v-amt[i]);taxed(h,v);line(h,v,.1)}}
 c.dons.forEach(d=>{const i=d.to;if(step(i)){o.na['g'+i]=NA;return}const h=noter(o,'g'+i),land=d.imm&&!PUB.includes(c.by[i].kind);o.don[i]=(o.don[i]||0)+d.val*((free(i)?0:.1)+(land?.008:0));if(free(i)){if(!land)nil(h)}else line(h,d.val,.1);if(land)line(h,d.val,.008)})}
