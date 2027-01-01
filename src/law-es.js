// Spain: seven sets of inheritance rules (s.cl) and the inheritance tax of each region (s.ca). Tables in law-es-tables.js
const ES_CIVIL={CC:'Civil Code (most of Spain)',CT:'Catalonia',AR:'Aragon',NA:'Navarre',PV:'Basque Country',GA:'Galicia',IB:'Mallorca and Menorca',EF:'Ibiza and Formentera'};
const ES_REGION={AN:'Andalusia',AR:'Aragon',AS:'Asturias',IB:'Balearic Islands',CN:'Canary Islands',CB:'Cantabria',CL:'Castile and León',CM:'Castile-La Mancha',CT:'Catalonia',CE:'Ceuta and Melilla',EX:'Extremadura',GA:'Galicia',RI:'La Rioja',MD:'Madrid',MC:'Murcia',NA:'Navarre',VC:'Valencia',BI:'Bizkaia',GI:'Gipuzkoa',AL:'Álava'};
const civilOf=ca=>['BI','GI','AL'].includes(ca)?'PV':ES_CIVIL[ca]?ca:'CC',ES_EQ=cl=>['CT','PV','GA','IB','EF'].includes(cl); // where a registered or stable partner inherits like a spouse
const HALF_EQ=cl=>cl==='CT'||cl==='NA';
function legalES(P,s){const cl=s.cl||'CC',g=groups(P),sh={},n=stirps(g.ch),w=[],sp=g.sp[0]?.id,asc=g.pa.length?g.pa:g.gr;
 const A={CC:{ch:'art. 932 Civil Code',as:'art. 935 Civil Code',sp:'art. 944 Civil Code',si:'art. 946 Civil Code',ha:'art. 949 Civil Code',re:'art. 954 Civil Code',st:'art. 956 Civil Code'},CT:{ch:'art. 442-1 Catalan Civil Code',sp:'art. 442-3 Catalan Civil Code'},AR:{ch:'art. 517 Aragon Code',ha:'art. 533 Aragon Code',si:'art. 532 Aragon Code'},NA:{all:'law 304 Fuero Nuevo'},PV:{ch:'art. 113 Basque Civil Law',sp:'art. 114 Basque Civil Law',as:'art. 115 Basque Civil Law',si:'art. 116 Basque Civil Law',ha:'art. 116 Basque Civil Law'}},a=k=>{const t=A[cl]||(['GA','IB','EF'].includes(cl)?A.CC:{}),x=t[k]||t.all;return x?' ('+x+')':''};
 const say=(t,k)=>w.push(t+a(k)+'.'),first=cl==='CT'||cl==='NA'||cl==='PV'; // here the spouse comes before the parents
 if(n){const own=cl==='CT'&&sp&&s.opt==='part'?1/4:0;if(own)sh[sp]=own;spread(sh,g.ch,1-own);say('The children inherit in equal parts, and own everything','ch');if(own)w.push('The spouse or partner chose to own 1/4 and to use the home for life, instead of using everything for life (art. 442-5 Catalan Civil Code).');w.push('When there are children, parents and siblings do not inherit.')}
 else if(sp&&(first||!asc.length)){sh[sp]=1;say(first?'With no children, everything goes to the spouse, ahead of parents and siblings':'With no children, parents or grandparents, everything goes to the spouse. Siblings do not inherit','sp')}
 else if(asc.length){spread(sh,asc,1);say('With no children, the parents or, if they have died, the grandparents own everything','as')}
 else if(g.si.length){const near=g.si.some(p=>p.kind!=='nephew');if(!near&&['CC','GA','IB','EF','PV'].includes(cl))g.si.forEach(p=>sh[p.id]=1/g.si.length);else spread(sh,g.si,1,p=>p.kind==='half'&&!HALF_EQ(cl)?.5:1);say('Everything goes to the siblings or, if they have died, to their children','si');
  if(g.si.some(p=>p.kind==='half')&&g.si.some(p=>p.kind!=='half'))HALF_EQ(cl)?w.push('Here half-siblings have the same rights as full siblings.'):say('Half-siblings receive half of what full siblings do','ha')}
 else if(g.re.length){sh.R=1;say('The closest relatives inherit, up to the fourth degree','re')}
 else say('No heir: the estate goes to the State or to the region','st');
 return{sh,w}}
// r: protected part of each person. grp: a part kept for the descendants together, which the will can divide among them as it likes
function reserveES(P,s){const cl=s.cl||'CC',g=groups(P),r={},n=stirps(g.ch),sp=g.sp.length;let w,grp=0;
 const none='Nobody has a protected share of the property here.',par=()=>{const t=sp?1/3:1/2,asc=g.pa.length?g.pa:g.gr;if(!asc.length)return none;spread(r,asc,t);return sp?'Protected share (legítima) of the parents or grandparents: 1/3, because there is a spouse (art. 809 Civil Code).':'Protected share (legítima) of the parents or grandparents: 1/2 (art. 809 Civil Code).'};
 if(cl==='CC'){if(n){spread(r,g.ch,1/3);grp=2/3;w='Protected share (legítima) of the children: 2/3. One third is divided equally. The other third (mejora) must stay with children or grandchildren, but the will can say which ones. The last third is free to leave (art. 808 Civil Code).'}else w=par()}
 else if(cl==='CT'){if(n||g.pa.length){spread(r,n?g.ch:g.pa,1/4);w='Protected share (llegítima): 1/4 of the value, for the children or, if there are none, the parents. It is a claim on the value, not on the assets (art. 451-5 Catalan Civil Code).'}else w=none}
 else if(cl==='AR'){if(n){grp=1/2;w='Protected share (legítima) of the descendants together: 1/2. The will can divide it as it likes, or leave it all to one of them (art. 486 Aragon Code).'}else w=none}
 else if(cl==='NA')w='In Navarre the protected share is only symbolic: a will can leave everything to anyone (law 267 Fuero Nuevo).';
 else if(cl==='PV'){if(n){grp=1/3;w='Protected share (legítima) of the descendants together: 1/3. The will can divide it as it likes, or leave it all to one of them (art. 49 Basque Civil Law).'}else w=none}
 else if(cl==='GA'){if(n){spread(r,g.ch,1/4);w='Protected share (legítima) of the children: 1/4 of the value, divided equally (art. 243 Galician Civil Law).'}else w=none}
 else{if(n){const t=n>4?1/2:1/3;spread(r,g.ch,t);w=n>4?'Protected share (legítima) of more than four children: 1/2 (art. 42 Balearic Compilation).':'Protected share (legítima) of up to four children: 1/3 (art. 42 Balearic Compilation).'}else if(cl==='EF')w=par();else if(g.pa.length){spread(r,g.pa,1/4);w='Protected share (legítima) of the parents: 1/4 (art. 43 Balearic Compilation).'}else w=none}
 return{r,why:w,grp}}
// the part of the estate the spouse uses for life. rest: it covers everything others own; otherwise it is a minimum value
function lifeES(s,g,sh){const cl=s.cl||'CC',n=g.ch.length,asc=g.pa.length||g.gr.length,W=s.hasW,sp=g.sp[0];if(!sp)return null;
 const t={CC:[1/3,1/2,2/3,'834','837','838',' Civil Code'],GA:[1/4,1/2,1/2,'253','254','254',' Galician Civil Law'],PV:[1/2,2/3,2/3,'52','52','52',' Basque Civil Law'],IB:[1/2,2/3,1,'45','45','45',' Balearic Compilation'],EF:W?null:[1/2,2/3,0,'84','84','84',' Balearic Compilation']}[cl],k=n?0:asc?1:2;
 if(t)return{f:t[k],art:'art. '+t[k+3]+t[6]};
 if(cl==='CT')return W||!n?null:s.opt==='part'?{home:true,art:'art. 442-5 Catalan Civil Code'}:{f:1,rest:true,art:'art. 442-3 Catalan Civil Code'};
 if(sp.id!=='C')return null;return cl==='AR'?{f:1,rest:true,art:'art. 271 Aragon Code'}:cl==='NA'?{f:1,rest:true,art:'law 253 Fuero Nuevo'}:null}
// which gifts are added to the estate to work out the protected share
const countES=(cl,d,k)=>{const kid=k==='child'||k==='gchild';return cl==='NA'?false:cl==='CT'?kid&&d.mode==='ord'||(d.y||0)<10:cl==='PV'?!(kid&&d.mode!=='ord'):true};
const giftArt=cl=>({CC:'art. 818 Civil Code',CT:'art. 451-5 Catalan Civil Code',AR:'art. 489 Aragon Code',PV:'art. 58 Basque Civil Law',GA:'art. 244 Galician Civil Law',IB:'art. 47 Balearic Compilation',EF:'art. 818 Civil Code'})[cl];
const esUse=a=>Math.max(.1,Math.min(.7,(89-a)/100));
const esDuty=(t,v)=>{if(v<=0)return 0;const b=ES_T[t];let i=b.length-1;while(i&&v<b[i][0])i--;return b[i][1]+(v-b[i][0])*b[i][2]/100};
// red: tax-free amounts for spouse, children, other descendants, parents, spouse's child, siblings, nephews, others
// m: what the tax is multiplied by for the last four. cut: discount on the tax for close family, siblings, nephews, spouse's child, others. home: [part of the home that is free, up to]
const HOME=[.95,122606.47],N2=15956.87,N3=7993.46,SM=[1.5882,1.5882,1.5882,2],near=(v,...x)=>[v,v,v,v,...x];
const ES_TAX={
 AN:{t:'andalusia',red:near(1e6,1e4,1e4,1e4,0),m:[1.5,1.5,1.5,1.9],cut:[.99],home:[.99,Infinity]},
 AR:{t:'state',red:near(5e5,5e5,15e3,N3,0),cut:[.99]},
 AS:{t:'asturias_I_II',t2:'asturias_general',red:near(3e5,N3,N3,N3,0),cut:[0],home:HOME},
 IB:{t:'balearics_I_II',t2:'balearics_general',red:near(25e3,8e3,8e3,8e3,1e3),m:[1.6575,1.2706,1.2706,1.7],cut:[1,'k','k',null,0],home:[1,270151.2]},
 CN:{t:'state',red:[40400,23125,18500,18500,9300,9300,9300,0],cut:[.999,.999,.999,.999],home:[.99,2e5]},
 CB:{t:'state',red:near(5e4,8e3,25e3,8e3,0),cut:[1,.5]},
 CL:{t:'state',red:near(4e5,N3,N3,N3,0),cut:[.99]},
 CM:{t:'state',red:near(N2,N3,N3,N3,0),cut:['m'],home:HOME},
 CT:{t:'catalonia',red:[1e5,1e5,5e4,3e4,8e3,8e3,8e3,0],cut:['c'],home:[.95,5e5]},
 CE:{t:'state',red:near(N2,N3,N3,N3,0),cut:[.99,.5,.5,.5,.5],home:HOME},
 EX:{t:'state',red:near(5e5,N3,N3,N3,0),cut:[.99],home:HOME},
 GA:{t:'galicia_I_II',t2:'state',red:near(1e6,25e3,25e3,25e3,0),cut:[0]},
 RI:{t:'state',red:near(N2,N3,N3,N3,0),cut:[.99],home:HOME},
 MD:{t:'madrid',red:near(16e3,8e3,8e3,8e3,0),cut:[.99,.5,.5,.5],home:[.95,123e3]},
 MC:{t:'murcia',red:near(N2,N3,N3,N3,0),cut:[.99],home:HOME},
 VC:{t:'valencia',red:near(1e5,N3,N3,N3,0),cut:[.99,.25,.25],home:[.95,15e4]}};
const FORAL={BI:{sib:[4e4,'bizkaia_II_III'],nephew:[2e4,'bizkaia_II_III'],step:[2e4,'bizkaia_II_III'],o:[0,'bizkaia_IV'],home:215e3},GI:{sib:[16150,'gipuzkoa_II'],nephew:[16150,'gipuzkoa_II'],step:[16150,'gipuzkoa_II'],o:[8075,'gipuzkoa_III'],home:22e4},AL:{sib:[38156,'alava_I'],nephew:[38156,'alava_I'],step:[38156,'alava_I'],o:[0,'alava_II'],home:212242}};
const ctCut=v=>{let a=0;CT_BONUS.forEach(([f,p],i)=>{const u=CT_BONUS[i+1]?.[0]??Infinity;if(v>f)a+=(Math.min(v,u)-f)*p});return v>0?a/v/100:0};
// v: value received, full: value before taking off what the spouse uses for life, h: value of the home in it, n: are there children
const esLines=(z,t,v)=>{if(v<=0)return;const b=ES_T[t];let i=b.length-1;while(i&&v<b[i][0])i--;if(i)z('x','Table: on the first {0}',b[i][1],EU(b[i][0]));line(z,v-b[i][0],b[i][2]/100)};
function esOne(ca,k,v,full,h,n,joint,z=()=>{}){ // z: writes down the calculation
 const off=(x,a)=>allow(z,'Tax-free amount: {0}',x,a,EU(a)),offHome=(x,a)=>a?allow(z,'Relief for the home',x,a):x;
 const i=k==='spouse'?0:k==='child'?1:k==='gchild'?2:k==='parent'||k==='grand'?3:k==='step'?4:k==='sib'||k==='half'?5:k==='nephew'?6:7,close=i<4;
 if(ca==='NA'){if(!i){const w=off(v,25e4);taxed(z,w);line(z,w,.008);return Math.max(0,v-25e4)*.008}if(close){taxed(z,v);esLines(z,'navarre_direct_line_death',v);return esDuty('navarre_direct_line_death',v)}
  const r=NA_RATE[['in_laws_direct','siblings','third_degree'][i-4]||(k==='rel'?'fourth_degree':'others')][NA_UP.findIndex(u=>v<=u)]/100,f=i<7?Math.min(v,7813.16):0;taxed(z,v);line(z,f,.008);line(z,v-f,r);return f*.008+(v-f)*r}
 if(FORAL[ca]){const F=FORAL[ca];if(close){const w=offHome(off(v,4e5),Math.min(h*.95,F.home));taxed(z,w);line(z,w,.015);return Math.max(0,v-4e5-Math.min(h*.95,F.home))*.015}
  const[r,t]=F[k==='half'?'sib':k]||F.o,w=off(v,r);taxed(z,w);esLines(z,t,w);return esDuty(t,v-r)}
 const R=ES_TAX[ca],home=R.home&&close?Math.min(h*R.home[0],R.home[1]*(ca==='CT'?joint:1)):0,red=R.red[i]+home,b=Math.max(0,v-red),b1=Math.max(0,full-red);taxed(z,offHome(off(v,R.red[i]),home));if(!b)return 0;
 // the bare ownership pays the average rate of the full value (Law 29/1987, art. 26)
 const name=!close&&R.t2||R.t,t0=esDuty(name,b1)*b/b1,m=close?1:(R.m||SM)[i-4],t=t0*m;if(b1===b)esLines(z,name,b);else z('x','Average rate of the table on the full value: {0}',t0,PC(t0/b));z('x','Multiplied by {0}, because this person is not close family',t-t0,m);
 let c=R.cut[close?0:i===4?3:i===5?1:i===6?2:4]||0;if(c==='m')c=b<175e3?1:b<225e3?.95:b<275e3?.9:b<3e5?.85:.8;if(c==='c')c=i?ctCut(v):.99;if(c==='k')c=n?.35:.6;
 z('x','Discount set by the region: {0}',-t*c,PC(c));return t*(1-c)}
function taxES(s,c,amt,o){const ca=s.ca||'MD',L=c.life?.v||0,who=c.life?.who,tot=Object.values(amt).reduce((a,b)=>a+b,0),others=tot-(amt[who]||0),P=c.parts,far=farOf(s,c,amt);
 const homeOf=i=>!s.hx||!c.home?0:Math.min(amt[i]||0,(P[i]?.h||0)+(c.hf<1&&c.net?c.home*(1-c.hf)*(amt[i]||0)/c.net:0));
 for(const i of new Set([...Object.keys(amt),...(L?[who]:[])])){const full=amt[i]||0,mine=i===who,v0=mine?full+L:full*(1-(others?L/others:0)),in_=1-far(i),v=mine?full*in_+L*(spared(s,i)?1-far.all:1):v0*in_;if(v0<=.005)continue;const k=c.by[i].kind;
  const z=noter(o,i),told=()=>{z('v','What this person receives',full);z('v',mine?'Value of the use for life':'Value of the use for life, which goes to the spouse or partner',v0-full);z('v',FARTXT,v-v0)};
  if(PUB.includes(k)){o.heir[i]=0;told();nil(z);continue}
  if(k==='p3'||k==='spouse'&&i!=='C'){o.na[i]='Spain: many regions tax a registered partner like a spouse, others like a stranger. We have not confirmed it for each region.';continue}
  if(ca==='IB'&&k==='step'){o.na[i]='Balearic Islands: we could not confirm the discount for the spouse\'s child.';continue}
  told();if(v<=.005){o.heir[i]=0;nil(z);continue}o.heir[i]=esOne(ca,k,v,mine?v:full*in_,homeOf(i)*(full?v0/full:1),c.n,full/(tot||1),z)}
 c.dons.forEach(d=>{if(!PUB.includes(c.by[d.to].kind))o.na['g'+d.to]='Spain: the tax on gifts changes from region to region, and we have not confirmed each region\'s rules.'})
 // life insurance is added to what the person inherits, with a tax-free amount that each region can change: not checked region by region
 for(const i in c.ins)o.na['l'+i]='Spain: life insurance is taxed together with the inheritance, and each region can set its own tax-free amount. We have not confirmed it for each region.'}
// what we know is missing or not fully confirmed, for the case on the screen
function missing(s,J,ids){const m=[],ca=s.ca||'MD',cl=s.cl||'CC',away=(s.props||[]).some(x=>isOut(x,J)),home=!s.tj&&J===s.J,gone=Object.entries(s.px||{}).some(([i,x])=>x.n&&(!ids||ids.includes(i)));
 // who lived where: only for the country of residence, which sets the tax
 if(home&&J==='GB'&&s.ltr==='no')m.push('United Kingdom: only the homes and land you entered in another country are left out. Money and shares abroad are still counted, so the tax can be too high. Debts are spread over everything.','United Kingdom: a few treaties still look at the permanent home (domicile), and property abroad stays taxed if its value comes from homes in the United Kingdom. Neither is calculated.');
 if(home&&J==='GB'&&s.ltr!=='no'&&s.sltr&&s.sltr!=='yes'&&s.part==='spouse')m.push('United Kingdom: a spouse who is not a long-term UK resident can choose to be treated as one. The limit of £325,000 then falls away, but their own assets abroad can be taxed there too. This is not calculated.');
 if(home&&J==='ES'&&away)m.push(gone?'Spain: for the heirs who live elsewhere, only the homes and land you entered in another country are left out. Money and shares abroad are still counted, so the tax can be too high. They can choose the rules of the region or those of the State: the app uses those of the region.':'Spain: every heir is counted as living in Spain. Whoever lives elsewhere pays there only on what is in Spain: say so under “Details that change the tax”.');
 if(home&&J==='IE'&&away)m.push(s.nir&&gone?'Ireland: for the heirs who live elsewhere, only the homes and land you entered in another country are left out. Money and shares abroad are still counted, so the tax can be too high.':'Ireland: assets everywhere are taxed here. If the deceased was new to Ireland and an heir lives elsewhere, only what is in Ireland is taxed: say so under “Details that change the tax”.');
 if(home&&J!=='GB'&&((s.nat||[]).includes('GB')||(s.props||[]).some(x=>x.at==='GB')))m.push('United Kingdom: someone who was resident there for at least 10 of the last 20 years can still be taxed there on everything for 3 to 10 years after leaving. This is not calculated.');
 if(J==='DE')m.push('Germany: the 2027 table that gives a value to a use for life was read in a copy held by a legal database, not on the ministry\'s site. The app does not use it yet.','Germany: the Constitutional Court is examining the tax on business assets. No ruling was found.');
 if(J==='PT')m.push('Portugal: no official text says whether the child of a spouse or partner is exempt. The law names only the spouse, the partner, descendants, parents and grandparents, so the tax is probably 10%.','Portugal: legal writers disagree on whether gifts to the spouse are evened out with the children\'s shares. Here they are not, and they count on the part free to leave.','Portugal: the press says that from 2027 the 0.8% on a home given by someone aged 60 or over is dropped. The published law was not found: here the 0.8% is still counted.');
 if(J==='ES'){m.push('Spain: the tax on gifts changes from region to region, and we have not confirmed each region\'s rules.','Spain: many regions tax a registered partner like a spouse, others like a stranger. We have not confirmed it for each region.','Spain: the rule that adds a value for household goods to the taxed estate was not read. It is not counted.');
  if(ca==='NA')m.push('Navarre: for siblings, nephews, nieces, other relatives and in-laws, the law can be read in two ways. Near the edge of a tax band the figure can differ.');
  if(ca==='AR')m.push('Aragon: the 99% discount for 2027 was read on a tax news site, not in the official text.');
  if(ca==='CL')m.push('Castile and León: from 2027 siblings, uncles, aunts, nephews and nieces get a 3% discount on small amounts. The official text was not read: the discount is not counted.');
  if(ca==='IB')m.push('Balearic Islands: we could not confirm the discount for the spouse\'s child.');
  if(ca==='CT')m.push('Catalonia: the limit of the home relief was read on a law firm\'s site. Here it is split among the heirs.');
  if(cl==='PV')m.push('In parts of Bizkaia, in Aramaio and in Llodio some couples share all their property, and family land follows its own rules. Neither is calculated.');
  if(cl==='CT'||cl==='AR'||cl==='NA')m.push('If only nephews and nieces are left, here they share by branch of the family. We have not confirmed this rule for Catalonia, Aragon and Navarre.')}
 if(J==='CH'){const kt=has(CANTON,s.kt)?s.kt:'ZH';if(!CHT[kt].none&&['ZH','UR','SH','TI','VD','NE','GE','JU'].includes(kt))m.push('Switzerland: the table of this canton is the one for 2026. We could not check whether it changes in 2027.');
  if(kt==='FR'&&(s.cr===''||s.cr==null))m.push('Fribourg: the commune can add up to 70% of the tax of the canton. Type its rate, or the commune\'s part is missing.');
  if(kt==='GR'&&((s.cr===''||s.cr==null)||(s.kc===''||s.kc==null)))m.push('Graubünden: the commune can add up to 5% on what siblings, nieces and nephews receive, and up to 25% on what others receive. Type its rates, or the commune\'s part is missing.');
  if(kt==='SO')m.push('Solothurn: a change decided in November 2026 leaves rates and tax-free amounts as they are, and adds a relief for taking over a company. We did not find when it starts.');if(kt==='NE')m.push('Neuchâtel: the official page prints a smallest tax of CHF 100. We did not find when it applies.');if(kt==='LU'||kt==='BS')m.push('Lucerne and Basel-Stadt: the surcharge is counted on the whole tax, as the pages we read suggest.');
  if(kt==='UR'||kt==='GL'||kt==='ZG'||kt==='TG'||kt==='SG'||kt==='AR'||kt==='VS'||kt==='NE'||kt==='JU')m.push('Switzerland: in this canton small amounts are free of tax. The app reads this as a limit: whoever receives more is taxed on all of it.')}
 if(J==='LI')m.push('Liechtenstein: a rule mentions a gift by law to a life partner, but the article on that gift names only the spouse and the registered partner. The app counts nothing.');
 if(J==='AT')m.push('Austria: we did not find how a marriage or a partnership made abroad is recognised.');
 if(J==='BE'){m.push('Belgium: we did not find whether a partnership registered abroad counts as a marriage or as legal cohabitation.');if(s.br!=='WA'&&s.br!=='BR')m.push('Flanders: the tax-free amount for an heir with a disability was not found. It is not counted.');else m.push('Wallonia and Brussels: the articles of the tax code were read in copies that are not up to date. The rates and tax-free amounts come from pages of 2026.')}
 if(J==='NL')m.push('Netherlands: a change to Book 1 of the Civil Code is announced for 1 January 2027. We did not read its content.');
 return m}
