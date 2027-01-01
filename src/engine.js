// Calculation engine: pure functions, no access to the page. Texts are the English keys of i18n.json.
// Laws: IT Italy, LU Luxembourg, FR France, GB England and Wales (amounts in pounds), IE Ireland (the Republic),
// DE Germany (law-de.js), ES Spain (law-es.js), PT Portugal (law-pt.js), CH Switzerland and LI Liechtenstein (law-ch.js, amounts in francs),
// AT Austria (law-at.js), BE Belgium (law-be.js), NL Netherlands (law-nl.js), DK Denmark, SE Sweden, FI Finland, NO Norway and IS Iceland (law-nordic.js),
// PL Poland, CZ Czechia, SK Slovakia, HU Hungary, SI Slovenia and HR Croatia (law-central.js), SC Scotland and NI Northern Ireland (law-uk.js),
// GR Greece, MT Malta, RO Romania, BG Bulgaria, EE Estonia, LV Latvia and LT Lithuania (law-east.js)
const has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const L='ABCDEFGH',CIVIL=J=>J==='LU'||J==='FR',LEGACY=322000,
 // the money of each country, and how many units of it make a euro: gp, cp, dkp... are the rates typed by the person
 MONEYOF=J=>({GB:'GBP',SC:'GBP',NI:'GBP',PL:'PLN',CZ:'CZK',HU:'HUF',RO:'RON',CH:'CHF',LI:'CHF',DK:'DKK',SE:'SEK',NO:'NOK',IS:'ISK'})[J]||'EUR',RATEKEY={GBP:'gp',CHF:'cp',DKK:'dkp',SEK:'sep',NOK:'nop',ISK:'isp',PLN:'plp',CZK:'czp',HUF:'hup',RON:'rop'},PEREUR=(s,J)=>{const m=MONEYOF(J);return m==='EUR'?1:s[RATEKEY[m]]>0?s[RATEKEY[m]]:0},
 // a sum of A's money in the money of B; 0 when a rate is missing
 RATE=(s,A,B)=>MONEYOF(A)===MONEYOF(B)?1:PEREUR(s,A)&&PEREUR(s,B)?PEREUR(s,B)/PEREUR(s,A):0,
 SEPARATE=J=>J==='GB'||J==='IE'||J==='SC'||J==='NI'; // SEPARATE: marriage does not make property shared
// Whose child is each one? 'b' of both (also when nobody says), 'd' only of the person who died, 's' only of the surviving
// spouse or partner and not adopted by the deceased: the last ones are not heirs. s.dko says it for children who have died.
const whose=(s,i)=>s.ori?.[i]||'b',ownKids=s=>s.dk.length+Array.from({length:s.kids},(_,i)=>whose(s,i)).filter(x=>x!=='s').length;
const mixed=s=>s.part==='spouse'&&(!!s.mix||Array.from({length:s.kids},(_,i)=>whose(s,i)).includes('d')||s.dk.some((_,i)=>s.dko?.[i]==='d'));
function people(s,J){
 const P=[],add=(id,kind,label,sh,st)=>P.push({id,kind,label,sh,st:st||id});
 if(s.part==='spouse')add('C','spouse',J==='IT'||J==='MT'?'Spouse or civil union partner':SEPARATE(J)?'Spouse or civil partner':['DE','CH','LI','AT','NL','DK','SE','FI','NO','IS','CZ','HU','GR','EE'].includes(J)?'Spouse or registered partner':J==='HR'?'Spouse or life partner':'Spouse','Spouse');
 else if(J==='ES'&&s.part==='p3'&&ES_EQ(s.cl))add('P','spouse','Registered or stable partner','Partner');
 else if(J==='SI'&&s.part==='p3')add('P','spouse','Partner after a long life together','Partner');
 else if(J==='HR'&&s.part==='p3')add('P','spouse','Unmarried partner of at least 3 years, or with a child together','Partner');
 else if(s.part==='p3'||s.part==='coh')add('P',s.part,s.part==='p3'?({IT:'Unmarried partner',LU:'Registered partner',FR:'Pacs partner',GB:'Unmarried partner',IE:'Unmarried partner',DE:'Unmarried partner',PT:'Unmarried partner of at least 2 years',ES:'Registered or stable partner',CH:'Unmarried partner',LI:'Unmarried partner',AT:'Unmarried partner of at least 3 years',BE:'Legal cohabitant',NL:'Unmarried partner',DK:'Unmarried partner of at least 2 years',SE:'Unmarried partner',FI:'Unmarried partner',NO:'Unmarried partner',IS:'Unmarried partner',PL:'Unmarried partner',HU:'Unmarried partner',CZ:'Unmarried partner in the household for at least a year',SK:'Unmarried partner in the household for at least a year',SC:'Unmarried partner',NI:'Unmarried partner',GR:'Unmarried partner of at least 3 years, or with a child together',MT:'Partner in a registered cohabitation',RO:'Unmarried partner',BG:'Unmarried partner',EE:'Unmarried partner',LV:'Partner registered with a notary',LT:'Unmarried partner'})[J]:'Unmarried partner','Partner');
 for(let i=1;i<=s.kids;i++){const st=whose(s,i-1)==='s';add('F'+i,!st?'child':s.part==='spouse'?'step':'pstep','Child '+i+(!st?'':s.part==='spouse'?' (only the spouse\'s)':' (only the partner\'s)'),'Ch. '+i)};
 s.dk.forEach((n,i)=>{for(let j=1;j<=n;j++)add('N'+i+'.'+j,'gchild','Grandchild '+L[i]+j+' (child of a deceased child)','Gc. '+L[i]+j,'DK'+i)});
 for(let i=1;i<=s.par;i++)add('G'+i,'parent','Parent '+i+' of the deceased','Par. '+i);
 for(let i=1;i<=s.gra;i++)add('A'+i,'grand','Grandparent '+i+' of the deceased','Gp. '+i);
 for(let i=1;i<=s.sib;i++)add('S'+i,'sib','Sibling '+i,'Sib. '+i);
 for(let i=1;i<=s.half;i++)add('U'+i,'half','Half-sibling '+i,'Half '+i);
 s.ds.forEach((n,i)=>{for(let j=1;j<=n;j++)add('Z'+i+'.'+j,'nephew','Niece or nephew '+L[7-i]+j+' (child of a deceased sibling)','Nn. '+L[7-i]+j,'DS'+i)});
 if(s.rel)add('R','rel','Next closest relatives','Relatives');
 return named(s,P)}
const spread=(sh,list,tot,w)=>{const st={};list.forEach(p=>(st[p.st]=st[p.st]||[]).push(p));const W=Object.values(st).reduce((a,g)=>a+(w?w(g[0]):1),0);Object.values(st).forEach(g=>g.forEach(p=>sh[p.id]=(sh[p.id]||0)+tot*(w?w(g[0]):1)/W/g.length))};
const stirps=l=>new Set(l.map(p=>p.st)).size;
function groups(P){const k=(...a)=>P.filter(p=>a.includes(p.kind));return{sp:k('spouse'),ch:k('child','gchild'),pa:k('parent'),gr:k('grand'),si:k('sib','half','nephew'),re:k('rel')}}
function legal(P,J,opt,net,mix,s={},small=false){
 const g=groups(P),n=stirps(g.ch);let sh={},w=[],more={};
 const uw=p=>p.kind==='half'?.5:1;
 const own={DE:legalDE,PT:legalPT,ES:legalES,CH:legalCH,LI:legalLI,AT:legalAT,BE:legalBE,NL:legalNL,DK:legalDK,SE:legalSE,FI:legalFI,NO:legalNO,IS:legalIS,PL:legalPL,CZ:legalCZ,SK:legalSK,HU:legalHU,SI:legalSI,HR:legalHR,GR:legalGR,MT:legalMT,RO:legalRO,BG:legalBG,EE:legalEE,LV:legalLV,LT:legalLT,SC:legalSC,NI:legalNI}[J];
 if(own)({sh,w,...more}=own(P,{...s,opt},small,net));
 else if(J==='IT'){
  const asc=g.pa.length?g.pa:g.gr;
  if(n){if(g.sp.length){const c=n===1?1/2:1/3;sh.C=c;spread(sh,g.ch,1-c);w.push(n===1?'Spouse and one child take half each (art. 581 Civil Code).':'The spouse takes 1/3, the children share 2/3 equally (art. 581 Civil Code).')}else{spread(sh,g.ch,1);w.push('With no spouse, everything goes to the children equally (art. 566 Civil Code).')}w.push('When there are children, parents and siblings do not inherit.')}
  else if(g.sp.length){
   if(!asc.length&&!g.si.length){sh.C=1;w.push('With no children, parents, grandparents or siblings, everything goes to the spouse (art. 583 Civil Code).')}
   else{sh.C=2/3;const a=asc.length?(g.si.length?1/4:1/3):0;if(a)spread(sh,asc,a);if(1/3-a>1e-9)spread(sh,g.si,1/3-a,uw);w.push('The spouse takes 2/3. The rest goes to parents (or grandparents) and siblings, with at least 1/4 of the estate to the parents (art. 582 Civil Code).')}}
  else if(asc.length&&g.si.length){let ws=0;const seen=new Set();g.si.forEach(p=>{if(!seen.has(p.st)){seen.add(p.st);ws+=uw(p)}});
   const a=g.pa.length?Math.max(1/2,g.pa.length/(g.pa.length+ws)):1/2;spread(sh,asc,a);spread(sh,g.si,1-a,uw);w.push('Parents and siblings take equal parts, but the parents get at least half (art. 571 Civil Code).')}
  else if(asc.length){spread(sh,asc,1);w.push('Everything goes to the parents or, if they have died, to the grandparents (arts. 568 and 569 Civil Code).')}
  else if(g.si.length){spread(sh,g.si,1,uw);w.push('Everything goes to the siblings (art. 570 Civil Code).')}
  else if(g.re.length){sh.R=1;w.push('The closest relative inherits, up to the sixth degree (art. 572 Civil Code).')}
  else w.push('No relative can inherit: the estate goes to the State (art. 586 Civil Code).');
  if(P.some(p=>p.kind==='half')&&!n&&g.si.some(p=>sh[p.id]))w.push('Half-siblings receive half of what full siblings do (arts. 570 and 571 Civil Code).')
 }else if(J==='FR'){
  if(n){if(g.sp.length&&(mix||opt==='part')){sh.C=1/4;spread(sh,g.ch,3/4);w.push(mix?'There are children from another relationship: the spouse gets 1/4 to own, and cannot choose the use for life instead (art. 757).':'The spouse chose to own 1/4; the children get 3/4 (art. 757).')}
   else{spread(sh,g.ch,1);if(g.sp.length)w.push('The spouse can use the whole estate for life (usufruit); the children own it (nue-propriété, art. 757). The spouse can choose to own 1/4 instead.')}
   w.push('The children inherit in equal parts. Parents and siblings do not inherit.')}
  else if(g.sp.length){const a=g.pa.length/4;sh.C=1-a;if(a)spread(sh,g.pa,a);w.push(a?'With no children, 1/4 to each living parent and the rest to the spouse (art. 757-1).':'With no children or parents, everything goes to the spouse, who comes before the siblings (art. 757-2).')}
  else if(g.pa.length&&g.si.length){const a=g.pa.length/4;spread(sh,g.pa,a);spread(sh,g.si,1-a);w.push('1/4 to each living parent, the rest to the siblings.')}
  else if(g.pa.length){spread(sh,g.pa,1);w.push('Everything goes to the parents.')}
  else if(g.si.length){spread(sh,g.si,1);w.push('Everything goes to the siblings or, if they have died, to their children.')}
  else if(g.gr.length){spread(sh,g.gr,1);w.push('Everything goes to the grandparents.')}
  else if(g.re.length){sh.R=1;w.push('The closest relatives inherit, half on the father\'s side and half on the mother\'s.')}
  else w.push('No heir: the estate goes to the State.');
  if(!n&&!g.sp.length&&P.some(p=>p.kind==='half'))w.push('Half-siblings have the same rights as the others.')
 }else if(J==='GB'){
  const full=g.si.filter(p=>p.kind!=='half'),half=g.si.filter(p=>p.kind==='half');
  if(n&&g.sp.length){const LG=s.lg||LEGACY,c=net>LG?(LG+(net-LG)/2)/net:1; // lg: the same sum in euros, at the rate the person typed
   sh.C=c;if(c<1)spread(sh,g.ch,1-c);w.push(c<1?'The spouse gets the personal belongings, the first £322,000 and half of the rest; the children get the other half (AEA 1925, s. 46).':'Up to £322,000 everything goes to the spouse, even if there are children (AEA 1925, s. 46).')}
  else if(g.sp.length){sh.C=1;w.push('With no children, everything goes to the spouse. Parents and siblings do not inherit (AEA 1925, s. 46).')}
  else if(n){spread(sh,g.ch,1);w.push('Everything to the children in equal shares (AEA 1925, s. 46).')}
  else if(g.pa.length){spread(sh,g.pa,1);w.push('Everything goes to the parents. Siblings do not inherit (AEA 1925, s. 46).')}
  else if(full.length){spread(sh,full,1);w.push('Everything to full siblings, or to their children (AEA 1925, s. 46).');if(half.length)w.push('Half-siblings inherit only if there are no full siblings.')}
  else if(half.length){spread(sh,half,1);w.push('Everything to the half-siblings (AEA 1925, s. 46).')}
  else if(g.gr.length){spread(sh,g.gr,1);w.push('Everything to the grandparents (AEA 1925, s. 46).')}
  else if(g.re.length){sh.R=1;w.push('Uncles and aunts or their descendants inherit. More distant relatives do not (AEA 1925, s. 46).')}
  else w.push('No heirs: everything goes to the Crown (AEA 1925, s. 46).')
 }else if(J==='IE'){
  // descendants, and nieces and nephews alone, share by head when all are equally close; otherwise by branch
  const each=(l,t)=>l.forEach(p=>sh[p.id]=t/l.length),kids=t=>g.ch.some(p=>p.kind==='child')?spread(sh,g.ch,t):each(g.ch,t),alive=g.si.some(p=>p.kind!=='nephew');
  if(n){const c=g.sp.length?2/3:0;if(c)sh.C=c;kids(1-c);w.push(c?'The spouse takes 2/3, the children share 1/3 (Succession Act 1965, s. 67).':'With no spouse, everything goes to the children (Succession Act 1965, s. 67B).');
   if(g.ch.some(p=>p.kind==='gchild'))w.push(g.ch.some(p=>p.kind==='child')?'The children of a child who has died split that child\'s part (Succession Act 1965, s. 67B).':'Only grandchildren are left: they are all equally close, so they share equally, whichever child they come from (Succession Act 1965, s. 67B).');
   w.push('When there are children, parents and siblings do not inherit.')}
  else if(g.sp.length){sh.C=1;w.push('With no children, everything goes to the spouse. Parents and siblings do not inherit (Succession Act 1965, s. 67).')}
  else if(g.pa.length){spread(sh,g.pa,1);w.push('Everything goes to the parents. Siblings do not inherit (Succession Act 1965, s. 68).')}
  else if(g.si.length){if(alive)spread(sh,g.si,1);else each(g.si,1);w.push(alive?'Everything goes to the siblings. If one has died, their children split that part (Succession Act 1965, s. 69).':'No sibling is alive: all their children share equally (Succession Act 1965, s. 69).');if(P.some(p=>p.kind==='half'))w.push('Half-siblings have the same rights as the others (Succession Act 1965, s. 72).')}
  else if(g.gr.length){spread(sh,g.gr,1);w.push('Everything goes to the grandparents, the closest relatives left (Succession Act 1965, s. 71).')}
  else if(g.re.length){sh.R=1;w.push('The closest relatives inherit, in equal shares (Succession Act 1965, s. 70).')}
  else w.push('No heir: the estate goes to the State (Succession Act 1965, s. 73).')
 }else{
  const half=(l,t)=>{const f=l.filter(p=>p.kind!=='half'),h=l.filter(p=>p.kind==='half');if(!f.length||!h.length)return spread(sh,l,t);spread(sh,l,t/2);spread(sh,f,t/2)};
  if(n){if(g.sp.length&&opt==='part'){const c=Math.max(1/4,1/(n+1));sh.C=c;spread(sh,g.ch,1-c);w.push('The spouse has chosen the same share as a child, never less than 1/4 (part d\'enfant, art. 767-1).')}
   else{spread(sh,g.ch,1);if(g.sp.length)w.push('The spouse can use the shared home and its furniture for life (usufruct); the children own them (art. 767-1). This applies by itself if the spouse makes no choice within 3 months and 40 days.')}
   w.push('The children inherit in equal parts. Parents and siblings do not inherit.')}
  else if(g.sp.length){sh.C=1;w.push('With no children, the spouse inherits everything, ahead of parents and siblings.')}
  else if(g.pa.length&&g.si.length){const a=g.pa.length/4;spread(sh,g.pa,a);half(g.si,1-a);w.push('1/4 to each living parent, the rest to the siblings.')}
  else if(g.pa.length){spread(sh,g.pa,1);w.push('Everything goes to the parents.')}
  else if(g.si.length){half(g.si,1);w.push('Everything goes to the siblings or, if they have died, to their children.')}
  else if(g.gr.length){spread(sh,g.gr,1);w.push('Everything goes to the grandparents.')}
  else if(g.re.length){sh.R=1;w.push('More distant relatives inherit, half on the father\'s side and half on the mother\'s.')}
  else w.push('No heir: the estate goes to the State.');
 }
 if(J!=='IE'&&!(J==='SC'&&w.includes(M_HEADS))&&!(J==='LT'&&!g.ch.some(p=>p.kind==='child'))&&[...g.ch,...g.si].some(p=>/gchild|nephew/.test(p.kind)&&sh[p.id]))w.push('The children of someone who has already died take that person\'s place and split their share (representation).');
 if(P.some(p=>/step/.test(p.kind)))w.push('A child only of the spouse or partner, whom the deceased did not adopt, does not inherit by law. A will or a gift can leave them something.');
 if(mix&&J!=='FR')w.push('All the children of the deceased have the same rights, whoever the other parent is.');
 if(P.some(p=>p.id==='P'&&p.kind!=='spouse'&&!sh.P))w.push({IT:'An unmarried partner does not inherit by law, only under a will. If the home belonged to the deceased, they may stay for a limited time (Law 76/2016).',GB:'An unmarried partner does not inherit by law: only under a will, or if a court grants it.',SC:'An unmarried partner does not inherit by law: only under a will, or if a court grants it.',NI:'An unmarried partner does not inherit by law: only under a will, or if a court grants it.',PL:'An unmarried partner does not inherit by law: only under a will.',GR:'An unmarried partner inherits by law only when there is no spouse and no relative, and only after three years together or with a child together. A court must confirm it (art. 1817 Αστικός Κώδικας).',RO:'An unmarried partner does not inherit by law: only under a will.',BG:'An unmarried partner does not inherit by law: only under a will.',EE:'An unmarried partner does not inherit by law: only under a will.',LT:'An unmarried partner does not inherit by law: only under a will.',HU:'An unmarried partner does not inherit by law: only under a will.',SI:'This partner does not inherit by law: only under a will. After a long life together they would inherit like a spouse.',HR:'This partner does not inherit by law: only under a will. After three years together, or with a child together, they would inherit like a spouse.',CZ:s.part==='p3'?'A partner who lived in the household for a year inherits by law only when there are no children.':'This partner does not inherit by law: only under a will.',SK:s.part==='p3'?'A partner who lived in the household for a year inherits by law only when there are no children.':'This partner does not inherit by law: only under a will.',IE:'An unmarried partner does not inherit by law: only under a will, or if a court grants it.',DE:'An unmarried partner does not inherit by law: only under a will.',PT:'An unmarried partner does not inherit by law: only under a will. They can ask for support to be paid out of the estate (art. 2020 Civil Code).',ES:'Under the rules chosen here, a partner does not inherit by law: only under a will.',CH:'An unmarried partner does not inherit by law: only under a will.',LI:'An unmarried partner does not inherit by law: only under a will.',NL:'An unmarried partner does not inherit by law: only under a will.',DK:'An unmarried partner does not inherit by law: only under a will.',SE:'An unmarried partner does not inherit by law: only under a will.',FI:'An unmarried partner does not inherit by law: only under a will.',IS:'An unmarried partner does not inherit by law: only under a will.',NO:'An unmarried partner inherits by law only with a child in common, also one that has died or is expected. Here there is none (§ 12 arveloven).',AT:'An unmarried partner inherits by law only when there is no other legal heir at all (§ 748 ABGB).',BE:s.part==='p3'?'A legal cohabitant can only use the family home and its furniture for life. A will can take this away (art. 4.23 Code civil).':'An unmarried partner does not inherit by law: only under a will.'}[J]||'A partner does not inherit by law, even if registered: only under a will.');
 return{sh,why:w,...more}}
function reserve(P,J,s={},small=false,net=0,M=net){
 const own={DE:reserveDE,PT:reservePT,ES:reserveES,CH:reserveCH,LI:reserveLI,AT:reserveAT,BE:reserveBE,NL:reserveNL,DK:reserveDK,SE:reserveSE,FI:reserveFI,NO:reserveNO,IS:reserveIS,PL:reservePL,CZ:reserveCZ,SK:reserveSK,HU:reserveHU,SI:reserveSI,HR:reserveHR,GR:reserveGR,MT:reserveMT,RO:reserveRO,BG:reserveBG,EE:reserveEE,LV:reserveLV,LT:reserveLT,SC:reserveSC,NI:reserveNI}[J];if(own)return own(P,s,small,net,M);
 const g=groups(P),r={},n=stirps(g.ch),sp=g.sp.length;let w;
 if(J==='IT'){const asc=g.pa.length?g.pa:g.gr;
  if(n&&sp){r.C=n===1?1/3:1/4;spread(r,g.ch,n===1?1/3:1/2);w=n===1?'Protected shares (legittima): 1/3 to the spouse, 1/3 to the child. The other 1/3 is free to leave (art. 542 Civil Code).':'Protected shares (legittima): 1/4 to the spouse, 1/2 to the children together. The other 1/4 is free to leave (art. 542 Civil Code).'}
  else if(n){spread(r,g.ch,n===1?1/2:2/3);w=n===1?'Protected share (legittima) of an only child: 1/2 (art. 537 Civil Code).':'Protected share (legittima) of the children: 2/3 together. The other 1/3 is free to leave (art. 537 Civil Code).'}
  else if(sp){r.C=1/2;if(asc.length)spread(r,asc,1/4);w=asc.length?'Protected shares (legittima): 1/2 to the spouse, 1/4 to the parents or grandparents. The other 1/4 is free to leave (art. 544 Civil Code).':'Protected share (legittima) of the spouse: 1/2 (art. 540 Civil Code).'}
  else if(asc.length){spread(r,asc,1/3);w='Protected share (legittima) of the parents or grandparents: 1/3 (art. 538 Civil Code).'}
  else w='Nobody has a protected share here: a will can leave everything to anyone. Siblings are never protected.';
 }else if(J==='GB')w='In England and Wales nobody has a protected share: a will can leave everything to anyone.';
 else if(J==='IE'){const k=g.ch.some(p=>p.kind==='child');
  if(sp){r.C=k?1/3:1/2;w=k?'Whatever the will says, the spouse has a right to 1/3 of the estate (legal right share). Children have no fixed share (Succession Act 1965, s. 111).':'Whatever the will says, the spouse has a right to 1/2 of the estate if there are no children (legal right share, Succession Act 1965, s. 111).'}
  else w='With no spouse nobody has a fixed protected share: a will can leave everything to anyone. Children can still ask a court for proper provision (Succession Act 1965, s. 117).'}
 else{if(n){const t=n===1?1/2:n===2?2/3:3/4;spread(r,g.ch,t);w='Children\'s réserve héréditaire: '+(n===1?'1/2':n===2?'2/3':'3/4')+' (art. 913). The spouse has no reserved share.'}
  else if(J==='FR'&&sp){r.C=1/4;w='With no children or grandchildren, the protected share of the spouse is 1/4 (art. 914-1). Parents and siblings have none.'}
  else w='With no children or grandchildren nobody has a protected share: a will can leave everything to anyone, even leaving out spouse and parents.'}
 return{r,why:w}}
const BARE=a=>a<20?1:a>=90?9:Math.floor(a/10);
// value of a life usufruct by age: art. 669 CGI in France, the registration scale in Luxembourg
// In Italy the official table gives the use for life as a percentage by age. The numbers change every year with the legal
// interest rate (never under 2.5%), and number times rate always gives back these percentages. [up to age, percentage]
const LIFE=[[20,95],[30,90],[40,85],[45,80],[50,75],[53,70],[56,65],[60,60],[63,55],[66,50],[69,45],[72,40],[75,35],[78,30],[82,25],[86,20],[92,15],[Infinity,10]];
const LIFENUM=(p,rate)=>Math.floor(p*100/rate+1e-9)/100;
const USU=(J,a)=>J==='IT'?LIFE.find(x=>a<=x[0])[1]/100:J==='FR'?(a<21?.9:a>=91?.1:(9-Math.floor((a-1)/10)+1)/10):J==='BE'?BEUSE(a):1-BARE(a)/10;
// Property of a married couple. s.reg: 'own' only the deceased's part is entered, 'com' the legal regime, 'sep' separation, 'uni' everything shared, 'all' everything shared and, by the marriage contract, all of it to the survivor.
// Each asset says how it was obtained (w): 'post' during the marriage, 'pre' before it, 'inh' inherited or received as a gift, 'mine' / 'half' where only who owns it counts
const REGS={IT:['own','com','sep'],LU:['own','com','sep','uni','all'],FR:['own','com','sep','uni','all'],GB:['own'],IE:['own'],DE:['com','sep','uni'],PT:['own','com','sep','uni'],ES:['own','com','sep'],CH:['own','com','sep','uni'],LI:['sep'],AT:['sep','uni'],BE:['com','sep','uni'],NL:['own','com','sep','uni'],DK:['own','com','sep'],SE:['own','com','sep'],FI:['own','com','sep'],NO:['own','com','sep'],IS:['own','com','sep'],PL:['own','com','sep'],CZ:['own','com','sep'],SK:['own','com','sep'],HU:['own','com','sep'],SI:['own','com','sep'],HR:['own','com','sep'],GR:['sep'],MT:['own','com','sep'],RO:['own','com','sep'],BG:['own','com','sep'],EE:['own','com','sep'],LV:['sep'],LT:['own','com','sep'],SC:['own'],NI:['own']};
const regOf=(s,J)=>s.part==='spouse'&&REGS[J].includes(s.reg)?s.reg:REGS[J][0];
// 'time': before or after the wedding makes a difference. 'who': only who owns the asset does
const ASK=(s,J)=>s.frz?'':({own:'',uni:'all',all:'every',sep:'who',com:['DK','SE','FI','IS'].includes(J)?'all':J==='DE'||s.part!=='spouse'?'who':'time'})[regOf(s,J)];
const partOf=(s,J,w)=>s.frz?1:({'':1,all:.5,every:0,who:w==='half'?.5:1,time:['pre','inh','mine'].includes(w)?1:.5})[ASK(s,J)];
// who lived in the home on the day of the death: 'both', 'alone' only the deceased, 'sp' only the spouse or partner, 'else' neither. Asked only of a couple
const lives=s=>s.part==='none'?'both':s.liv||'both';
// one thing can go to one person or to several, each with a percentage (to:'*', sp). Whoever is not in the family is dropped, more than 100% is scaled down, less than 100% leaves the rest to the percentages of the will: ''
const owners=(to,sp,by)=>{if(to!=='*')return[[by[to]?to:'',1]];const L=Object.entries(sp||{}).filter(([i,v])=>by[i]&&v>0),t=L.reduce((a,x)=>a+ +x[1],0),k=Math.max(100,t);return[...L.map(([i,v])=>[i,v/k]),...(t<99.995?[['',1-t/k]]:[])]};
// single items that are not buildings: 'co' company shares, 'car' a registered vehicle, 'gov' government bonds, 'ob' anything else. In Italy cars and government bonds are not counted for the tax
const itemsOf=s=>(s.items||[]).filter(x=>x.v>0),UNTAXED=['car','gov'],PUB=['char','pub'];
// a property of which the deceased had only the bare ownership (n), while someone aged x.a uses it for life: Italy, France and Luxembourg have a table for its value
// a home owned as "joint tenants" (England and Wales, Ireland) goes to the other owner, whatever the will says: it is not part of what is divided. J: the country of residence, never the law chosen in the will. at: the country of the property
const JOINT=(J,at)=>SEPARATE(J)&&(!at||at===J||SEPARATE(at));
// where a thing left to someone can count as a part of their share of everything else (tp 'in'), and not on top of it. Only where the rule was read
const PARTIN=s=>s.J==='IT'||s.J==='LU'||s.J==='DE'||s.J==='ES'&&(s.cl||'CC')==='CC';
const TABLED=J=>J==='IT'||CIVIL(J),propsOf=(s,J)=>[...(s.imm>0?[{v:s.imm,cad:s.cimm,w:s.wi,to:s.aI}]:[]),...(s.props||[])].filter(x=>x.v>0&&!(x.ow==='jt'&&JOINT(s.tj||s.J||J,x.at))).map(x=>x.n&&TABLED(J)?{...x,v:x.v*(1-USU(J,x.a||0)),cad:(x.cad||x.v)*(1-USU(J,x.a||0))}:x);
// a name typed by the person takes the place of the ready-made label. It is an object, so that it is never translated; the page escapes it
const named=(s,l)=>s.nm?l.map(p=>s.nm[p.id]?{...p,was:p.label,label:{n:s.nm[p.id]},sh:{n:s.nm[p.id]}}:p):l;
// the value the taxes use, J being the country of residence. A property in another country (x.at) has no cadastral value here, and Luxembourg and Portugal leave it out
const cadOf=(x,J)=>x.at&&x.at!==J?(['LU','PT','AT'].includes(J)?0:x.v):J==='LU'?x.v:x.cad||x.v;
// gifts to these people always count; those to others only if made less than so many years before the death
const RECENT={CH:5,LI:2,AT:2,NL:5},RECENTNOT={CH:['child','gchild'],LI:['child','gchild','spouse'],AT:['child','gchild','spouse'],NL:['child','gchild']};
function calc(s,J){
 const mix=mixed(s),P=people(s,J),all=[...P,...named(s,[{id:'T',kind:'third',label:'Third party (friend, other)'},{id:'E',kind:'char',label:'Charity'},{id:'M',kind:'pub',label:'State, town or other public body'}])],by=Object.fromEntries(all.map(p=>[p.id,p]));
 const f=w=>partOf(s,J,w),k=f(s.wh),home=s.how==='jt'&&JOINT(s.tj||s.J||J)?0:s.home*k,ho=owners(s.aH,s.aS,by),pr=propsOf(s,J).flatMap(x=>owners(x.to,x.sp,by).map(([to,q])=>({v:x.v*f(x.w)*q,cad:cadOf(x,s.tj||J)*f(x.w)*q,to,...(x.at&&x.at!==(s.tj||J)?{at:x.at,ca:x.ca,cf:(['IT','PT','AT'].includes(x.at)&&x.cad||x.v)*f(x.w)*q}:{})}))),it=itemsOf(s).flatMap(x=>owners(x.to,x.sp,by).map(([to,q])=>({v:x.v*f(x.w)*q,k:x.k,to}))),imm=pr.reduce((a,x)=>a+x.v,0),mov=s.mov*f(s.wm)+it.reduce((a,x)=>a+x.v,0),deb=s.deb*f(s.wd);
 // the five Nordic countries count only advances, given to someone who inherits by law. ohk: the survivor's own half is known, because the couple shared everything
 const net=Math.max(0,home+imm+mov-deb),ohk=s.ohk??(s.part==='spouse'&&ASK(s,J)==='all'),gross0=home+imm+mov,hq=(J==='HU'||J==='MT')&&gross0>0&&['both','sp'].includes(lives(s))?home/gross0:0,sq=J==='SC'?scotParts(s,net,home,imm,mov,deb):null,lgN=NORD.includes(J)||MID.includes(J)?legal(P,J,s.opt,net,mix,{...s,ohk,hq}):null,heirN=lgN&&(lgN.base||lgN.sh),dons=s.dons.filter(d=>by[d.to]&&d.val>0).map(d=>({...d,...(J==='IT'&&d.nuda&&d.rev&&s.part==='spouse'?{val:d.val*(1-USU('IT',s.age)),val0:d.val}:{rev:false}),mode:d.mode==='cnt'&&J!=='DE'||J==='PT'&&d.to==='C'?'pre':d.mode,on:EAST.includes(J)?countsEA(J,d,by[d.to].kind,P):MID.includes(J)?countsMID(J,d,by[d.to].kind,heirN[d.to]>0||s.hasW&&s.will[d.to]>0,s.hasW):NORD.includes(J)?d.mode==='ord'&&heirN[d.to]>0&&(J!=='NO'||/child$/.test(by[d.to].kind)):J==='ES'?countES(s.cl||'CC',d,by[d.to].kind):J in RECENT?(d.y||0)<RECENT[J]||RECENTNOT[J].includes(by[d.to].kind):true})),D=dons.reduce((a,d)=>a+(d.on?d.val:0),0),M=SEPARATE(J)||['DE','NO','CZ','SK'].includes(J)?net:NORD.includes(J)?withAdvances(net,dons,heirN):net+D; // in England and Ireland gifts do not count towards a protected share
 // Germany: a spouse left nothing at all by the will loses the extra quarter
 const small=J==='DE'&&s.part==='spouse'&&s.hasW&&!s.frz&&regOf(s,J)==='com'&&!(s.will.C>0)&&![...pr,...it].some(x=>x.to==='C')&&!ho.some(x=>x[0]==='C')&&Object.keys(s.will).reduce((a,i)=>a+(by[i]?+s.will[i]||0:0),0)>99.99;
 // Belgium: how much of the estate comes from what the couple shared. A case split by the law of another country brings its own answer (cqs)
 const cqs=J==='BE'&&s.part==='spouse'?s.cqs??shared(s,J):0;
 const S={...s,ohk,hq,sq,cq:cqs||0,cqn:cqs===null,dreg:J==='DE'?s.frz?'ggm':({sep:'sep',uni:'ggm'})[regOf(s,J)]||'zug':''},lg=legal(P,J,s.opt,net,mix,S),rs=reserve(P,J,S,small,net,M),R=J==='DE'?pflicht(0,rs,P,net,dons):{};let sumR=0;for(const i in rs.r){if(J!=='DE')R[i]=rs.r[i]*(J==='CZ'?net+dons.reduce((a,d)=>a+(d.on&&d.to===i?d.val:0),0):M);sumR+=rs.r[i]}
 const grp=rs.grp||0;sumR=Math.max(sumR,grp);let disp=J==='DE'?Math.max(0,M-Object.values(R).reduce((a,b)=>a+b,0)):M*(1-sumR);const est={},why=[...lg.why],parts={};let restN=net;all.forEach(p=>est[p.id]=0);
 const g=groups(P),n=stirps(g.ch);let scaled=false,sumW=0,hf=0;
 const isRes=i=>i in R,free=d=>d.mode==='imp'||((CIVIL(J)||J==='PT'||J==='ES'||J==='BE')&&d.mode==='pre'),desc=i=>/^(child|gchild)$/.test(by[i].kind);
 // things that count as a part of the share of the person who gets them
 const inn={},over={},pot={},within=s.hasW&&PARTIN({J,cl:s.cl})?[[s.htp==='in'?s.aH:'',home],...propsOf(s,J).map(x=>[x.tp==='in'?x.to:'',x.v*f(x.w)]),...itemsOf(s).map(x=>[x.tp==='in'?x.to:'',x.v*f(x.w)])].filter(([i,v])=>by[i]&&v>0):[];let pool=0;
 if(s.hasW){const W={};for(const i in s.will)if(by[i]&&s.will[i]>0){W[i]=s.will[i]/100;sumW+=W[i]}
  hf=home>0?ho.reduce((a,x)=>a+(x[0]?x[1]:0),0):0;const as=home*hf+[...pr,...it].reduce((a,x)=>a+(x.to?x.v:0),0),af=as?Math.min(1,net/as):1;
  const give=(i,k,v,cad=0)=>{if(i){est[i]+=v*af;const p=parts[i]=parts[i]||{h:0,i:0,c:0,m:0,x:0,a:0};p[k]+=v*af;p.a+=v*af;p.c+=cad*af;return p}};if(home>0)for(const[i,q]of ho)give(i,'h',home*q);for(const x of pr)give(x.to,'i',x.v,x.cad);for(const x of it){const p=give(x.to,'m',x.v);if(p&&UNTAXED.includes(x.k))p.x+=x.v*af}restN=Math.max(0,net-as*af);
  const f=sumW>1.0001?(scaled=true,1/sumW):1;for(const[i,v]of within)pot[i]=(pot[i]||0)+v*af;if(Object.keys(W).length>1)for(const i in pot)if(W[i])inn[i]=pot[i];
  // worth more than the share they count in: the will has to be changed. Until then they are counted on top, for that person only, and the page says so
  for(let go=1;go;){go=0;pool=restN+Object.values(inn).reduce((a,b)=>a+b,0);for(const i in inn){const d=inn[i]-pool*W[i]*f;if(d>1){over[i]=d;go=1}}for(const i in over)delete inn[i]}
  for(const i in W)est[i]+=Math.max(0,pool*W[i]*f-(inn[i]||0));
  const rest=1-Math.min(1,sumW);if(rest>1e-6){// England: the first £322,000 comes out of the part the will leaves out, not out of the whole estate (AEA 1925, s. 49)
   const ls=J==='GB'?legal(P,J,s.opt,pool*rest,mix,S).sh:lg.sh;for(const i in ls)est[i]+=pool*rest*ls[i]}
  if(rest<=1e-4||!restN)why.length=0;if(as)why.unshift('What is left to one person is taken out first; the percentages apply to what remains.');why.unshift(rest>1e-4&&restN?'The will covers only part of the estate: the rest follows the law.':'The will decides who gets what.');
 }else{
  // collation / rapport: only when the law divides the estate
  const kidsOnly=['IE','DE','ES','LI','AT','BE','NL','NO','HU','SC','NI','GR','MT'].includes(J),lsh=lg.base||lg.sh;let co=Object.keys(lsh).filter(i=>['SC','NI','BG','EE','LT'].includes(J)?false:kidsOnly?/child/.test(by[i].kind):J!=='GB'&&(CIVIL(J)||['CH','CZ','SK','SI','HR'].includes(J)||NORD.includes(J)||n>0));const c=i=>dons.filter(d=>d.to===i&&d.mode==='ord'&&(d.on||!NORD.includes(J)&&J!=='LV')&&!(CIVIL(J)&&i==='C')&&!(J==='IE'&&by[i].kind!=='child')).reduce((a,d)=>a+d.val,0);
  // France: the spouse's part of ownership is worked out on the estate plus the advances, gifts to the spouse included. Those gifts are
  // then taken off (art. 758-6), and the spouse takes no more than what is left once the protected shares are safe (art. 758-5)
  const ord=i=>dons.filter(d=>d.to===i&&d.mode==='ord').reduce((a,d)=>a+d.val,0),q=J==='FR'&&lg.sh.C;let spC=null;
  if(q>0&&q<1){const g=ord('C'),full=q*(net+co.reduce((a,i)=>a+ord(i),0)),room=Math.max(0,net-Object.keys(R).reduce((a,i)=>a+(i==='C'?0:Math.max(0,R[i]-ord(i))),0));spC=Math.min(Math.max(0,full-g),room,net);
   if(g)why.push('What the spouse already received as a gift is taken off what they inherit by law, unless the deceased said otherwise (art. 758-6).');
   if(room<full-g-1)why.push('The spouse takes less than the share set by law, because the children\'s protected shares come first (art. 758-5).');co=co.filter(i=>i!=='C');est.C=spC}
  const any=co.some(c);
  if(any){const pool=spC!==null?net-spC:kidsOnly?net*co.reduce((a,i)=>a+lsh[i],0):net;if(kidsOnly)for(const i in lsh)if(!co.includes(i))est[i]=net*lsh[i];
   why.push(COLL[J]?COLL[J]:J==='DE'?'A gift that set a child up in life, or that the giver said should be evened out, counts as an advance among the children. It does not change what the spouse gets (§ 2050 BGB).':J==='PT'?'Gifts to children count as an advance on their share, unless the giver said otherwise (art. 2104 Civil Code).':J==='ES'?(s.cl||'CC')==='CC'?'Gifts to children count as an advance on their share, unless the giver said otherwise (art. 1035 Civil Code).':'Gifts to children count as an advance on their share, unless the giver said otherwise.':J==='IE'?'A gift that set a child up for life counts as an advance on that child\'s share, unless the deceased said otherwise. It changes how the children divide their part, not what the spouse gets (Succession Act 1965, s. 63).':J==='IT'?'Gifts to children and spouse count as an advance on their share, unless the deceased said otherwise (collazione, art. 737 Civil Code).':J==='FR'?'Gifts to heirs count as an advance on their share, except those made "hors part successorale" (rapport, art. 843).':'Gifts to heirs count as an advance on their share, unless made "par préciput" (rapport, art. 843).');
   for(;;){const S=pool+co.reduce((a,i)=>a+c(i),0),t=co.reduce((a,i)=>a+lsh[i],0),bad=co.filter(i=>lsh[i]/t*S-c(i)<-1e-6);if(!bad.length||bad.length===co.length){co.forEach(i=>est[i]=Math.max(0,lsh[i]/t*S-c(i)));break}co=co.filter(i=>!bad.includes(i));why.push('Anyone who already received more than their share takes nothing further: they are assumed to keep the gift.')}
  }else if(spC!==null)for(const i of co)est[i]=(net-spC)*lsh[i]/(1-q);
  else for(const i in lsh)est[i]=net*lsh[i]
  // Sweden: the part of the children the couple had together goes to the spouse for now, and the spouse can always reach a minimum
  if(lg.toC){est.C=0;for(const i of lg.toC){est.C+=est[i];est[i]=0}const up=seNeed(S,net)-est.C,o=net-est.C;if(up>1e-6&&o>0){for(const p of g.ch)est[p.id]*=Math.max(0,1-up/o);est.C=Math.min(net,est.C+up)}}}
 why.push(rs.why);
 if(ASK(s,J)==='time')why.unshift('What the couple bought during the marriage counts for half: the other half already belongs to the spouse. What the deceased owned before the wedding, inherited or received as a gift counts in full.');
 if(ASK(s,J)==='all')why.unshift('The couple shared everything: half counts, the other half already belongs to the spouse.');
 if(D&&J==='IE'&&s.part==='spouse')why.push('Past gifts are not added when working out the legal right share. A court can bring back gifts made in the last three years to avoid it (Succession Act 1965, s. 121).');
 else if(dons.length&&J==='DE')why.push('Gifts of the last ten years raise the protected share: they count in full in the first year and a tenth less for each year that passes. Gifts to the spouse always count (§ 2325 BGB).');
 else if(D&&J==='ES')why.push('To work out the protected share, start from the estate minus debts and add the gifts that count ('+giftArt(s.cl||'CC')+').');
 else if(J==='CZ'&&dons.some(d=>d.on))why.push(mc('CZ','What a child received as a gift in the last three years is taken off that child\'s own protected share ({0}).','1660'));
 else if(D&&!SEPARATE(J)&&!['NO','CZ','SK'].includes(J))why.push('To work out the protected share, start from the estate minus debts and add the gifts ('+(({IT:'art. 556 Civil Code',PT:'art. 2162 Civil Code',CH:'arts. 475, 527 ZGB',LI:'§§ 779, 780 ABGB',AT:'§§ 782, 783 ABGB',BE:'art. 4.153 Code civil',NL:'art. 4:67 BW',DK:'§ 47 Arveloven',SE:'§§ 6:1, 7:2 Ärvdabalken',FI:'§ 7:3 Perintökaari',IS:'art. 33 erfðalög',PL:'arts. 993, 994 Kodeks cywilny',HU:'§§ 7:80, 7:81 Ptk.',SI:'art. 28 Zakon o dedovanju',GR:'art. 1827 Αστικός Κώδικας',MT:'arts. 620, 648 Cap. 16',RO:'art. 1091 Codul civil',BG:'art. 31 Закон за наследството',LV:'arts. 425, 757 Civillikums',HR:'art. 71 Zakon o nasljeđivanju'})[J]||'art. 922')+').');
 if(CIVIL(J)&&dons.some(d=>d.nuda))why.push('A gift of the bare ownership counts here at the full value of the property on the day of the death. The use for life that the giver kept ends then, so the person who received the gift has everything (art. 922).');
 if(J==='IT'&&dons.some(d=>d.buy))why.push('A home bought in someone\'s name with the deceased\'s money is a gift of the home, not of the money (arts. 737 and 809 Civil Code; Cassazione 9282/1992 and 17604/2015). It counts at its value on the day of the death. It is not divided among the heirs: anyone left short can claim money, not a part of the home (Cassazione 11496/2010).');
 if(dons.some(d=>d.val0))why.push('Where the use for life goes on for the spouse, the gift counts for the value of the bare ownership on the day of the death (Cassazione 18211/2020). For the protected share no ruling was found: the app uses the same value.');
 if(ASK(s,J)==='every')why.unshift('The marriage contract gives everything to the survivor. It does not pass through the inheritance (arts. 1524 to 1527).');
 if(J==='IT'&&dons.some(d=>d.nuda&&!d.val0))why.push('A gift of the bare ownership counts here at the full value of the property. The use for life that the giver kept ends at death, so the person who received the gift now has everything (art. 979 Civil Code; Cassazione 14747/2016).');
 // Norway: what a will leaves to a partner of five years, or with a child in common, comes before the children's protected shares, up to 4 G
 if(J==='NO'&&s.hasW&&est.P>0&&(s.part==='p3'||mateNO(s,P))){const a=Math.min(4*NOG*kx(s),est.P,net),t=g.ch.reduce((x,p)=>x+(R[p.id]||0),0);if(t>net-a)for(const p of g.ch)R[p.id]*=(net-a)/t;R.P=a;sumR=Object.values(R).reduce((x,y)=>x+y,0)/net;disp=M*Math.max(0,1-sumR)}
 // with no will, a partner with a child in common takes 4 G first: the children are not short because of it, and a will can still take it away
 else if(J==='NO'&&!s.hasW&&est.P>0&&net>0){const t=g.ch.reduce((x,p)=>x+(R[p.id]||0),0);if(t>net-est.P)for(const p of g.ch)R[p.id]*=(net-est.P)/t}
 // what counts towards the reserved share
 const imp={};for(const i in R)imp[i]=est[i];if(grp)for(const p of g.ch)imp[p.id]=est[p.id];let q=disp;
 dons.forEach(d=>{const r=(isRes(d.to)||grp&&desc(d.to))&&J!=='IE'&&J!=='DE';if(!d.on||J==='DE'||J==='SC'){d.q=0;return}if(!r){d.q=d.val;q-=d.val}else if(free(d)){d.q=Math.min(d.val,Math.max(0,q));q-=d.q;imp[d.to]=(imp[d.to]||0)+d.val-d.q}else{d.q=0;imp[d.to]=(imp[d.to]||0)+d.val}});
 // Sweden: the children the couple had together wait behind the spouse, so what the spouse receives covers their protected shares
 const via={};if(lg.toC){const w=lg.toC.map(i=>[i,Math.max(0,R[i]-(imp[i]||0))]),t=w.reduce((a,x)=>a+x[1],0),h=Math.max(est.C,R.C||0);if(t>0&&h>0)for(const[i,x]of w){via[i]=Math.min(x,h*x/t);imp[i]+=via[i]}}
 // Norway: the protected shares can use up the whole estate, and percentages of a will have two decimals
 const tol=Math.max(2,M*(J==='NO'?1e-3:2e-4)),les={};let need=0;for(const i in R){const x=R[i]-imp[i];if(x>tol){les[i]=x;need+=x}}
 // Spain: the part kept for the descendants together. What is missing is shared by branch
 const miss={...les};let short=0;if(grp){const has=g.ch.reduce((a,p)=>a+Math.max(imp[p.id]||0,R[p.id]||0),0);short=grp*M-has;if(short>tol){const add={};spread(add,g.ch,short);for(const i in add)les[i]=(les[i]||0)+add[i];need+=short}else short=0}
 // reduction: first the estate pro rata, then the gifts from the most recent
 const fin={...est},cut=dons.map(()=>0),need0=need;
 if(need){const take=(who,most=Infinity,land=false)=>{const red={};let T=0;for(const i in est)if(who(i)){const x=isRes(i)?Math.min(fin[i],Math.max(0,imp[i]-R[i])):fin[i];if(x>0){red[i]=J==='SC'&&!land?Math.max(0,x-(parts[i]?.h||0)-(parts[i]?.i||0)):x;T+=red[i]}}
  const a=Math.min(T,need,most);if(a>0)for(const i in red){const x=red[i]/T*a;fin[i]-=x;if(isRes(i))imp[i]-=x}need-=Math.max(0,a)};
  // where a part is kept for the descendants together, outsiders give back first, down to the free part
  if(grp){const out=i=>!desc(i);take(out,Math.max(short,Object.keys(est).filter(out).reduce((a,i)=>a+est[i],0)-disp));if(need>1e-6&&!short)take(i=>i in R||out(i))}else{if(lg.toC)take(i=>i!=='C');take(()=>true);
   // Scotland: the legal rights never come out of homes and land, but the mortgage does: whoever receives the home also carries its debt
   if(J==='SC'&&need>1e-6)take(()=>true,Math.min(s.mor||0,deb),true)}
  // Hungary: everyone who received a gift gives back in proportion, whatever the order of the gifts
  const pro=J==='HU'&&need>1e-6?(()=>{const l=dons.map(d=>d.on?isRes(d.to)?Math.min(d.val,Math.max(0,imp[d.to]-R[d.to])):d.val:0),t=l.reduce((a,b)=>a+b,0);return l.map(x=>t?x*Math.min(1,need/t):0)})():null;
  for(let j=dons.length-1;j>=0&&need>1e-6;j--){if(pro){cut[j]=pro[j];need-=pro[j];if(isRes(dons[j].to))imp[dons[j].to]-=pro[j];continue}const d=dons[j],e=isRes(d.to)?Math.max(0,imp[d.to]-R[d.to]):0,x=!d.on||NORD.includes(J)||['CZ','SK'].includes(J)?0:J==='DE'?Math.max(0,Math.min(need,d.val*FADE(d)-(les[d.to]||0))):Math.min(need,isRes(d.to)?d.q+Math.min(d.val-d.q,e):grp&&desc(d.to)?0:d.val);cut[j]=x;need-=x;if(isRes(d.to))imp[d.to]-=Math.max(0,x-d.q)}
  const got=need0-need;for(const i in les)fin[i]+=les[i]/need0*got}
 const LV=lives(s),usu=s.part==='spouse'||J==='BE'&&s.part==='p3'?USU(J,s.age):0,rights=[],allU=J==='FR'&&s.part==='spouse'&&n>0&&(s.hasW?s.wusu:!mix&&s.opt!=='part')||J==='BE'&&s.part==='spouse'&&(s.hasW?s.wusu:(est.C||0)<net-1),
  hu=J==='BE'&&s.part==='p3'&&home>0&&LV==='both'?usu:0,nlc=J==='NL'&&s.part==='spouse'&&n>0&&!s.hasW?NLUSE(s.age):0;
 if(NORD.includes(J))rights.push(...rightsNord(S,J,{LV,home,net,est,n,P}));
 if(MID.includes(J))rights.push(...rightsMid(s,J,{LV,home,net,n,g}));if(EAST.includes(J))rights.push(...rightsEast(s,J,{LV,home,net,n,g,P}));if(J==='SC'||J==='NI')rights.push(...rightsUK(s,J,{home,net,n}));
 rights.push(...rightsOf(s,J,{LV,usu,home,net,est,n,allU,hu,P,D}));
 if(s.part==='spouse'&&net>0){
  if(J==='IT'&&home>0)rights.push(LV==='both'?'The spouse also has the right to live in the family home and use its furniture, whatever their share (art. 540(2) Civil Code).':LV==='else'?'The home was no longer the family\'s home, because neither of the two lived there: the app takes it that the spouse has no right to live in it (art. 540(2) Civil Code).':'The spouse probably has the right to live in the home, if it had been the couple\'s home. When the two no longer lived together, the courts disagree: Cassazione 22566/2023 says yes, earlier rulings say no (art. 540(2) Civil Code).');
  if(J==='LU'&&n&&!s.hasW&&s.opt!=='part'&&home>0)rights.push(LV==='else'?'The use of the home for life applies only to a home where the couple lived together. If this is not the case, the spouse can choose a child\'s share instead.':{t:'The spouse can use the home for life (usufruct). Rough value:',v:home*usu,x:LV==='both'?'':'This applies to a home where the couple lived together.'});
  if(J==='LU'&&n&&s.hasW&&s.wusu)rights.push({t:'The spouse can use the others\' part for life (usufruct). Rough value:',v:(net-est.C)*usu,x:'A spouse can be left the free share outright, plus the use of the rest for life (art. 1094).'});
  if(J==='FR'&&allU)rights.push({t:'The spouse can use the others\' part for life (usufruct). Rough value:',v:(net-est.C)*usu,x:s.hasW?'A spouse can be left the free share outright, plus the use of the rest for life (art. 1094-1).':''});
  if(J==='FR'&&home>0&&(LV==='alone'||LV==='else'))rights.push('The spouse can stay in the home of the deceased only if it was their own main home on the day of the death (arts. 763 and 764). Here it was not.');
  else if(J==='FR'&&home>0)rights.push('The spouse can stay in the home for free for one year (art. 763). Within that year they can ask to stay for life, unless a will made with a notary rules it out (art. 764).')}
 // Italy: a will leaves someone without a protected share the use of the home for life. If the home is worth more than the
 // free part, those with a protected share choose: carry out the will, or give up the free part (art. 550). Equal income is assumed
 let use=null;if(J==='IT'&&s.hasW&&home>0&&by[s.wuh]&&!isRes(s.wuh)&&!PUB.includes(by[s.wuh].kind)&&!parts[s.wuh]?.h){const u=USU('IT',s.wua||0),alone=!D&&all.every(p=>isRes(p.id)||est[p.id]<1);
  use={who:s.wuh,u,v:home*u,choice:Object.keys(R).length>0&&home>disp-all.reduce((a,p)=>a+(isRes(p.id)?0:est[p.id]),0)+tol,alone};
  why.push(use.choice?'The will leaves the use of the home for life. If it is worth more than the free part, those with a protected share choose together: carry out the will, or give up the free part and keep their share outright (art. 550 Civil Code). The app compares the full value of the home with the free part: it takes it that every asset yields the same.':'The will leaves the use of the home for life. It stays within the free part, so it is carried out as written (art. 550 Civil Code).')}
 // Spain: what the spouse or partner uses for life
 let life=null;if(J==='ES'&&net>0){const l=lifeES(s,g,lg.sh),who=g.sp[0]?.id;if(l){const u=esUse(s.age),own=est[who]||0,v=l.home?home*(1-(net?own/net:0))*u:l.rest?(net-own)*u:Math.max(0,Math.min(net-own,l.f*Math.min(M,net)-own/u))*u;
   if(v>1){life={who,v,f:l.f,home:!!l.home};rights.push({t:l.home?'The spouse or partner can use the home for life (usufruct). Rough value:':l.rest?'The spouse can use everything the others own for life (usufruct). Rough value:':'The spouse or partner can also use part of the estate for life (usufruct). Rough value:',v,x:l.home?'':l.rest?'This is the rule here ('+l.art+').':'The part is '+(l.f===1?'the whole estate':['1/4','1/3','1/2','2/3'].find(x=>{const[a,b]=x.split('/');return Math.abs(a/b-l.f)<1e-9})+' of the estate')+' ('+l.art+').'})}}}
 if(J==='DE'&&net>0){
  if(s.part==='spouse'&&!s.hasW&&(lg.sh.C||0)<1)rights.push('The spouse also gets the household goods and the wedding presents. Beside children, only what is needed for a normal household (§ 1932 BGB).');
  if(small)rights.push('The will leaves the spouse nothing: their protected share is worked out without the extra quarter. They can also claim half of what the couple gained during the marriage. That second amount is not calculated (§ 1371 BGB).');
  if(s.hasW&&Object.keys(R).length)rights.push('The heirs own the estate. Those with only a protected share ask the heirs for money (§ 2303 BGB).')}
 if(J==='PT'&&s.part==='spouse'&&home>0)rights.push('When the estate is divided, the spouse can ask to stay in the family home and use its furniture. If this is worth more than their part, they pay the difference (art. 2103-A Civil Code).');
 if(J==='ES'&&(s.cl==='PV')&&g.sp.length&&home>0)rights.push('The spouse or registered partner can stay in the shared home for as long as they do not marry or start living with someone else (art. 54 Basque Civil Law).');
 if(J==='ES'&&s.cl==='AR'&&s.part==='p3')rights.push('The surviving partner keeps the household goods and can stay in the home for free for one year (art. 311 Aragon Code).');
 if(J==='FR'&&s.part==='p3'&&home>0&&(LV==='both'||LV==='sp'))rights.push('The Pacs partner can stay in the shared home for free for one year, unless the will says otherwise.');
 if(J==='GB'&&net>0&&(s.part!=='none'&&s.part!=='coh'||n))rights.push('Anyone left too little can ask a court for a fair part: spouse, children, a partner of at least two years, and people the deceased supported. Normally within six months of the grant, the document that opens the estate (Inheritance Act 1975).');
 if(J==='IE'&&net>0){
  if(s.part==='spouse'&&home>0)rights.push('A spouse who lived in the home can ask to receive it as part of their share, and pay the difference if it is worth more (Succession Act 1965, s. 56).');
  if(s.hasW&&P.some(p=>p.kind==='child'))rights.push('A child of any age who was not properly provided for can ask a court for more, within six months of the grant, the document that opens the estate. The court cannot touch the spouse\'s legal right share (Succession Act 1965, s. 117).');
  if(s.part==='p3')rights.push('The partner can ask a court for a part of the estate, within six months of the grant, the document that opens the estate (Civil Partnership Act 2010, s. 194).');
  if(s.minor&&ownKids(s)>s.dk.length&&!s.hasW)rights.push('What goes to a child under 18 is looked after for them by trustees (Succession Act 1965, s. 57).')}
 const crowd=(to,sp)=>{const l=owners(to,sp,by);return s.hasW&&l.every(x=>x[0])?l.length:Object.values(est).filter(v=>v>1).length},co=Math.max(home>0?crowd(s.aH,s.aS):0,...propsOf(s,J).map(x=>x.v*f(x.w)>0?crowd(x.to,x.sp):0));
 if(co>1&&J==='FR')rights.push('Property not left to one person ends up belonging to '+co+' people together. Selling it whole normally needs everyone to agree; those holding at least two thirds can ask the court (art. 815-5-1).');
 else if(co>1&&!SEPARATE(J)&&!nlc)rights.push('Property not left to one person ends up belonging to '+co+' people together. Selling it whole needs everyone to agree, or a court to split it. A will that gives each property to one person avoids this.');
 if(J==='IT'&&s.minor&&ownKids(s)>s.dk.length)rights.push('A child under 18 does not pay the deceased\'s debts out of their own money (beneficio d\'inventario). The surviving parent manages the assets, but needs a judge\'s permission to sell property (arts. 320 and 471 Civil Code).');
 if(J==='GB'&&s.minor&&s.kids&&!s.hasW&&P.some(p=>p.kind==='child'&&lg.sh[p.id]))rights.push('Children receive their part at 18, or earlier if they marry. Until then it is looked after for them by trustees.');
 // life insurance goes straight to the person named in the policy: it is outside the estate and does not change any share
 const ins={};for(const x of s.ins||[])if(by[x.to]&&!PUB.includes(by[x.to].kind)&&x.val>0){const p=ins[x.to]=ins[x.to]||{v:0,y:0,o:0};p.v+=x.val;if(x.o70)p.o+=Math.min(x.val,x.prem||0);else p.y+=x.val}
 return{P:all,by,net,via,dkm:J==='DK'&&s.part==='spouse'&&net>0&&dkOpen(s)&&Math.min(est.C,fin.C||0,n?net-M/8:net)<dkNeed(S,net)-1,inn,over,pot,pool,use,life,ins,hf,it,all:ASK(s,J)==='every'?{v:Math.max(0,s.home+propsOf(s,J).reduce((a,x)=>a+x.v,0)+s.mov+itemsOf(s).reduce((a,x)=>a+x.v,0)-s.deb),open:mix}:null,grp,short,miss,lost:net-Object.values(est).reduce((a,b)=>a+b,0),pr,cl:s.cl||'CC',usu:allU?usu:0,hu,nlc,parts,restN,D,M,sh:lg.sh,rf:rs.r,R,disp,dispF:1-sumR,est,fin,les,dons,cut,why,rights,scaled,sumW,n,home,imm,mov,deb,k,gross:s.home+propsOf(s,J).reduce((a,x)=>a+x.v,0)}}
// Scotland: what the estate is made of, after debts. s.mor: the part of the debts that is a mortgage on the home, s.fur: the furniture inside "cash, investments, other"
function scotParts(s,net,home,imm,mov,deb){const mor=Math.min(s.mor||0,deb,home),fur=Math.min(s.fur||0,s.mov);let H=home+imm-mor,M=mov-(deb-mor);if(M<0){H+=M;M=0}H=Math.max(0,Math.min(net,H));M=net-H;return{H,M,home:['both','sp'].includes(lives(s))?Math.min(H,home-mor):0,fur:Math.min(fur,M)}}
const MAJ=[[10e3,0],[20e3,1],[30e3,2],[40e3,3],[50e3,4],[75e3,5],[100e3,6],[150e3,7],[200e3,8],[250e3,9],[380e3,12],[500e3,13],[620e3,14],[750e3,15],[870e3,16],[1e6,17],[125e4,18],[15e5,19],[175e4,20],[Infinity,22]];
const maj=v=>MAJ.find(m=>v<=m[0])[1]/10;
const DIR=['child','gchild','parent','grand'];
// what the law gives on top of the shares, for the countries added in 0.7.0
function rightsOf(s,J,{LV,usu,home,net,est,n,allU,hu,D}){const r=[],sp=s.part==='spouse',in2=home>0&&(LV==='both'||LV==='sp');if(!(net>0))return r;
 if(J==='CH'&&sp&&home>0)r.push('When the estate is divided, the spouse can ask to have the home and the household goods as part of what they receive (arts. 219, 612a ZGB).');
 if(J==='CH'&&sp&&s.reg==='com')r.push('Half of the gain of the marriage goes to the spouse before the estate is divided (art. 215 ZGB). The app counts half of what was bought during the marriage, whoever paid: enter also what the surviving spouse bought.');
 if(J==='LI'&&sp&&in2)r.push('The spouse can go on living in the home and keeps the household goods, on top of their share (§ 758 ABGB).');
 if(J==='LI'&&sp)r.push('A spouse who helped substantially to build up the fortune can have a right to twice this protected share (§ 765 ABGB). The app does not count it: ask a lawyer.');
 if(J==='AT'&&sp&&in2)r.push('The spouse can go on living in the home and keeps the household goods, on top of their share (§ 745 ABGB).');
 if(J==='AT'&&s.part==='p3'&&in2)r.push('The partner can stay in the home for one year, if the deceased was not married to someone else (§ 745 ABGB).');
 if(['LI','AT'].includes(J)&&s.hasW&&(sp||n))r.push(J==='AT'?'The heirs own the estate. Those with only a protected share ask the heirs for money, normally one year after the death (§ 765 ABGB).':'The heirs own the estate. Those with only a protected share ask the heirs for money, normally one year after the death (§ 766e ABGB).');
 if(J==='BE'&&allU)r.push({t:'The spouse can use the others\' part for life (usufruct). Rough value:',v:(net-(est.C||0))*usu,x:'The value is the one the tax office uses, by the age of the spouse.'});
 if(J==='BE'&&sp&&s.hasW&&!s.wusu)r.push('Whatever the will says, the spouse can ask to use half of the estate for life, and at least the family home and its furniture (art. 4.147 Code civil). This is not calculated.');
 if(J==='BE'&&hu)r.push({t:'The legal cohabitant can use the family home for life. Rough value:',v:home*usu,x:'The value is the one the tax office uses, by the age of the partner.'});
 if(J==='NL'&&sp&&in2&&s.hasW)r.push('The spouse can stay in the home for six months, and can ask to use the home for life if they need it for their upkeep (arts. 4:28, 4:29 BW).');
 if(J==='NL'&&s.hasW&&n)r.push('A child left with less than the protected share must ask for it within five years of the death (art. 4:85 BW).');
 return r}
const COLL={GR:'Gifts to the descendants count as an advance on their share, unless the giver said otherwise (art. 1886 Αστικός Κώδικας).',MT:'Gifts to the children count as an advance on their share, unless the giver said otherwise (art. 913 Cap. 16).',RO:'Gifts to the spouse and the descendants count as an advance on their share, unless the giver said otherwise (art. 1146 Codul civil).',LV:'What the spouse and the descendants received as a gift in the last five years counts as an advance on their share (art. 757 Civillikums).',PL:'Gifts to children and spouse count as an advance on their share, unless the giver said otherwise (art. 1039 Kodeks cywilny).',CZ:'A gift counts as an advance on the share only if the giver said so in the form of a will (§ 1663 Občanský zákoník).',SK:'What an heir received as a gift counts as an advance on their share, customary gifts aside.',HU:'Gifts to children count as an advance on their share only if the giver said so (§ 7:56 Ptk.).',SI:'Gifts to the heirs count as an advance on their share, unless the giver said otherwise (art. 46 Zakon o dedovanju).',HR:'Gifts to the heirs count as an advance on their share when another heir asks for it, unless the giver said otherwise (art. 89 Zakon o nasljeđivanju).',CH:'Gifts made as an advance count when the estate is divided. For children and grandchildren the law takes it for granted for large gifts, unless the giver said otherwise (art. 626 ZGB).',LI:'Gifts to children count as an advance on their share when another child asks for it or the giver said so (§§ 790-793 ABGB).',AT:'Gifts to children count as an advance on their share when another child asks for it or the giver said so (§§ 752, 753 ABGB).',BE:'Gifts to children count as an advance on their share, unless the giver said otherwise (art. 4.83 Code civil).',NL:'Gifts to children count as an advance on their share only if the giver said so (art. 4:229 BW).'};
// how each tax is worked out, line by line: [part, sentence, amount, what goes into the sentence]. The parts: v builds the taxed value,
// b is the taxed value, x builds the tax, t is the tax, n only says something. The v lines add up to b and the x lines to t: the tests check it
const EU=e=>({e}),PC=p=>({p}),noter=(o,i)=>(part,k,v,...a)=>{if(part==='v'||part==='x'){if(Math.abs(v)<.005)return}(o.how[i]=o.how[i]||[]).push([part,k,v,...a])};
const allow=(h,k,v,max,...a)=>{const u=Math.min(Math.max(0,v),max);h('v',k,-u,...a);return v-u},line=(h,v,q)=>h('x','{0} at {1}',v*q,EU(v),PC(q)),taxed=(h,v)=>h('b','Taxed value',v),nil=(h,k)=>h('n',k||'Exempt: no tax for this person',null);
const bandLines=(h,v,t)=>{let a=0;for(const[b,q]of t){if(v<=a)break;line(h,Math.min(v,b)-a,q);a=b}};
const itRate=k=>k==='spouse'||DIR.includes(k)?[.04,1e6]:k==='step'?[.06,0]:k==='sib'||k==='half'?[.06,1e5]:k==='nephew'||k==='rel'?[.06,0]:PUB.includes(k)?[0,0]:[.08,0];
// taxable part of what each person receives, asset by asset
function ratios(c,ch,ci,cad,no){ // cad: use the cadastral value of each property. no: leave out the items that are not taxed
const mx=no?c.it.reduce((a,x)=>a+(UNTAXED.includes(x.k)?x.v:0),0):0,gl=c.net?Math.max(0,ch+ci+c.mov-mx-c.deb)/c.net:0,P=c.parts,sum=k=>Object.values(P).reduce((a,x)=>a+x[k],0),any=sum('a'),im=sum('i'),af=any?any/([...c.pr,...c.it].reduce((a,x)=>a+(x.to?x.v:0),0)+c.home*c.hf):1;
 const loose=im?c.pr.filter(x=>!x.to).reduce((a,x)=>a+(cad?x.cad:c.imm?x.v*ci/c.imm:0),0):ci,rr=c.restN?Math.max(0,ch*(1-c.hf)+loose+c.mov-mx-(sum('m')-(no?sum('x'):0))/af-c.deb)/c.restN:0;
 return i=>{if(!any||!c.est[i])return gl;const p=P[i]||{h:0,i:0,c:0,m:0,x:0,a:0};return((c.home?p.h*ch/c.home:0)+(cad?p.c||0:c.imm?p.i*ci/c.imm:0)+p.m-(no?p.x:0)+Math.max(0,c.est[i]-p.a)*rr)/c.est[i]}}
// France: allowance, then the scale of art. 777 CGI
const step=(v,t)=>{let o=0,a=0;for(const[b,q]of t){if(v<=a)break;o+=(Math.min(v,b)-a)*q;a=b}return o};
const LINE=[[8072,.05],[12109,.1],[15932,.15],[552324,.2],[902838,.3],[1805677,.4],[Infinity,.45]],PAIR=[[8072,.05],[15932,.1],[31865,.15],[552324,.2],[902838,.3],[1805677,.4],[Infinity,.45]],SIB=[[24430,.35],[Infinity,.45]];
function frTable(k,m,rep,gift){ // [tax-free amount, bands]; m: people sharing the same represented parent
 if(PUB.includes(k)||(k==='spouse'||k==='p3')&&!gift)return null;if(k==='spouse'||k==='p3')return[80724,PAIR];
 if(DIR.includes(k))return[1e5/(k==='gchild'?m:1),LINE];if(k==='sib'||k==='half')return[15932,SIB];
 if(k==='nephew')return rep?[15932/m,SIB]:[7967,[[Infinity,.55]]];return[1594,[[Infinity,k==='rel'?.55:.6]]]}
const frDuty=(k,v,m,rep,gift)=>{const t=frTable(k,m,rep,gift);return t?step(Math.max(0,v-t[0]),t[1]):0};
// what the tax counts of a gift: without the value of the use for life the giver kept
const gifted=(J,d)=>{const v=d.val0||d.val;return d.nuda?v*(1-USU(J,d.a||0)):v},bareLine=(h,J,l)=>{const f=l.reduce((a,d)=>a+(d.val0||d.val),0),t=l.reduce((a,d)=>a+gifted(J,d),0);h('v','Only the bare ownership is taxed',t-f);return f};
const TAPER=y=>y<3?1:y<4?.8:y<5?.6:y<6?.4:y<7?.2:0;
// premiums paid after 70 that count with the inheritance, for each person
const lateFR=c=>{const ex=i=>['spouse','p3'].includes(c.by[i].kind),late=Object.entries(c.ins).filter(([i])=>!ex(i)).reduce((a,[,x])=>a+x.o,0);return i=>c.ins[i]&&!ex(i)&&late>0?c.ins[i].o*Math.max(0,late-30500)/late:0};
function taxFR(s,c,amt,o){
 // 20% off the home if it was the main home of the deceased and of the spouse, the Pacs partner or a child under 18
 const LV=lives(s),occ=LV==='both'&&(s.part==='spouse'||s.part==='p3')||(LV==='both'||LV==='alone')&&s.minor&&s.kids>0,rt=ratios(c,c.home*(occ?.8:1),c.imm),m=i=>c.P.filter(p=>p.st===c.by[i].st).length,near={},old={};
 c.dons.forEach(d=>{const t=(d.y||0)<15?near:old;t[d.to]=(t[d.to]||0)+gifted('FR',d)});
 for(const t of[near,old])for(const i in t){const k=c.by[i].kind,h=noter(o,'g'+i),mine=c.dons.filter(d=>d.to===i&&((d.y||0)<15)===(t===near)),q=frTable(k,m(i),false,true);o.don[i]=(o.don[i]||0)+frDuty(k,t[i],m(i),false,true);
  h('v',t===near?'Gifts of the last 15 years':'Older gifts',mine.reduce((a,d)=>a+d.val,0));bareLine(h,'FR',mine);if(!q)nil(h);else{const z=allow(h,'Tax-free amount: {0}',t[i],q[0],EU(q[0]));bandLines(h,z,q[1])}}
 // life insurance: €152,500 free for each person on what comes from premiums paid before the age of 70 (art. 990 I CGI); premiums paid later are taxed like the estate above €30,500 for all together (art. 757 B)
 const exF=i=>['spouse','p3'].includes(c.by[i].kind),after=lateFR(c);
 for(const i in c.ins)if(c.ins[i].y>0||exF(i)){const h=noter(o,'l'+i),v=c.ins[i].y;h('v','Life insurance',c.ins[i].v);if(exF(i)){o.ins[i]=0;nil(h);continue}h('v','Premiums paid after 70: counted with the inheritance',v-c.ins[i].v);const z=allow(h,'Tax-free amount: {0}',v,152500,EU(152500)),t=[[7e5,.2],[Infinity,.3125]];o.ins[i]=step(z,t);taxed(h,z);bandLines(h,z,t)}
 for(const i in amt)if(amt[i]>0||after(i)>0){const k=c.by[i].kind,rep=!s.hasW&&(c.sh[i]||0)>0,all=amt[i]*rt(i),v0=all*(i==='C'?1:1-c.usu),v=v0+after(i),b=near[i]||0,h=noter(o,i),q=frTable(k,m(i),rep);o.heir[i]=Math.max(0,frDuty(k,b+v,m(i),rep)-frDuty(k,b,m(i),rep));
  h('v','What this person receives',amt[i]);if(!q){nil(h);continue}h('v','The home counts for 80% of its value',all-amt[i]);h('v','Value of the use for life, which goes to the spouse or partner',v0-all);h('v','Life insurance premiums paid after 70, above the amount free for all',v-v0);h('v','Gifts of the last 15 years, added',b);
  const z=allow(h,'Tax-free amount: {0}',b+v,q[0],EU(q[0]));taxed(h,z);bandLines(h,z,q[1]);h('x','Tax already counted on those gifts',-frDuty(k,b,m(i),rep))}}
// Homes and land abroad that this country does not tax for one person. United Kingdom: nobody pays on them if the deceased was not a long-term UK resident
// (s.ltr). Spain: an heir who lives elsewhere (s.px[i].n). Ireland: the same, if the deceased too was not resident there for this tax (s.nir)
const spared=(s,i)=>UK(s.J)?s.ltr==='no':s.J==='ES'?!!s.px?.[i]?.n:s.J==='IE'?!!s.nir&&!!s.px?.[i]?.n:false;
// the part of what a person receives that comes from there, debts spread over everything: 0 to 1. After a claim the parts move with the money, as in abroad()
// .all: the same part of the whole estate, for a use for life. .out: what is left out in all, after debts
function farOf(s,c,amt){const none=()=>0;none.all=none.out=0;const l=c.pr.filter(x=>isOut(x,s.J));if(!l.length||!c.net)return none;const S0=o=>Object.values(o).reduce((a,b)=>a+b,0),move=o=>{const was=S0(o),r={};for(const i in amt)r[i]=c.est[i]>.5?o[i]*amt[i]/c.est[i]:amt[i]*was/c.net;const now=S0(r);for(const i in r)r[i]=now?r[i]*was/now:0;return r},
  a0=goes(s,c,x=>x.v,c.home,c.mov-c.it.reduce((a,x)=>a+x.v,0)),f0=goes(s,c,x=>l.includes(x)?x.v:0,0,0),A=move(a0),F=move(f0),f=i=>spared(s,i)&&A[i]>0?Math.min(1,F[i]/A[i]):0;f.all=S0(a0)?S0(f0)/S0(a0):0;f.out=f.all*c.net;return f}
const FARTXT='Homes and land abroad are left out';
// the United Kingdom taxes the estate as a whole: who receives the property abroad changes who is spared, not how much is left out
function sharedOut(s,c,amt,far){const o={},sum=x=>Object.values(x).reduce((a,b)=>a+b,0);for(const i in amt)o[i]=amt[i]*far(i);const was=sum(o);if(!was)return o;for(const i in o)o[i]=Math.min(amt[i],o[i]*far.out/was);
 const more=far.out-sum(o),room=sum(amt)-sum(o);if(more>.005&&room>0)for(const i in o)o[i]+=(amt[i]-o[i])*Math.min(1,more/room);return o}
function taxGB(s,c,amt,o){
 // a spouse who is not a long-term UK resident, when the deceased was: exempt up to £325,000, earlier gifts included (IHTA 1984, s. 18)
 const lim=s.sltr==='no'&&s.ltr!=='no',pub=i=>PUB.includes(c.by[i].kind),two=1+(s.tnrb?1:0),LIMTXT='Exempt between spouses or civil partners, up to £325,000 in all';let band=325000*two,room=lim?325000:Infinity;
 c.dons.map((d,j)=>({...d,j})).filter(d=>!pub(d.to)&&(d.to==='C'?lim:(d.y||0)<7)).sort((a,b)=>(b.y||0)-(a.y||0)||a.j-b.j).forEach(d=>{const e=d.to==='C'?Math.min(room,d.val):0,val=d.val-e;room-=e;if(d.to==='C'&&(val<.005||(d.y||0)>=7))return;
  const over=Math.max(0,val-band),h=noter(o,'g'+d.to),y=TAPER(d.y||0);h('v','Gift made {0} full years before the death',d.val,d.y||0);h('v',LIMTXT,-e);h('v','Threshold not yet used: {0}',over-val,EU(band));line(h,over,.4);h('x','Reduction for the years gone by: {0}',-over*.4*(1-y),PC(1-y));band=Math.max(0,band-val);o.don[d.to]=(o.don[d.to]||0)+over*.4*y});
 const tot=Object.values(amt).reduce((a,b)=>a+b,0);if(!tot)return;
 // u: what is taxed here of what each one receives. w: the part that is not exempt
 const P=c.parts,far=farOf(s,c,amt),left=sharedOut(s,c,amt,far),u={},w={};let ch=0,all=0,own=0,desc=0,out=0;
 for(const i in amt){u[i]=amt[i]-left[i];out+=amt[i]-u[i];w[i]=pub(i)?0:i==='C'?Math.max(0,u[i]-room):u[i];if(pub(i)||i==='C'&&w[i]<.005){w[i]=0;continue}
  ch+=w[i];all+=amt[i];own+=u[i];if(/child|^step/.test(c.by[i].kind)){const p=P[i]||{h:0,a:0};desc+=p.h+(c.restN?Math.max(0,c.est[i]-p.a)*c.home*(1-c.hf)/c.restN:0)}}
 const res=Math.min(desc,c.home),rn=Math.min(res,Math.max(0,175000*two-Math.max(0,c.net-out-2e6)/2)),char=u.E||0,base=Math.max(0,ch+char-band),rate=char>0&&char>=base*.1?.36:.4,T=Math.max(0,ch-band-rn)*rate;
 for(const i in amt)if(amt[i]>0){const h=noter(o,i);o.heir[i]=w[i]?T*w[i]/ch:0;if(pub(i)||i==='C'&&!w[i]){h('v','What this person receives',amt[i]);nil(h);continue}
  h('v','What goes to everyone who is not exempt, together',all);h('v',FARTXT,own-all);h('v',LIMTXT,ch-own);let z=allow(h,'Threshold not yet used: {0}',ch,band,EU(band));z=allow(h,'Extra threshold for the home: {0}',z,rn,EU(rn));taxed(h,z);if(rate<.4)nil(h,'At least a tenth goes to charity: the rate is 36%');line(h,z,rate);h('x','Part of this tax that falls on the others',o.heir[i]-T)}}
// Ireland: each person has one tax-free amount for each group, used up by gifts first; 33% above it
const CAT={A:420000,B:44000,C:22000},CATRATE=.33;
function taxIE(s,c,amt,o){
 const grp=(k,gift)=>k==='child'||k==='step'||k==='parent'&&!gift?'A':k==='parent'||['gchild','grand','sib','half','nephew'].includes(k)?'B':'C',ex=i=>i==='C'||PUB.includes(c.by[i].kind),due=(v,g)=>Math.max(0,v-CAT[g])*CATRATE,had={};
 // €3,000 a year from each giver is free and never counted: gifts of the same year share it. px: what we know of each person
 const per={},all={},px=i=>s.px?.[i]||{},noHome=ratios(c,0,c.imm),far=farOf(s,c,amt);c.dons.forEach(d=>{const p=per[d.to]=per[d.to]||{},y=d.y||0;p[y]=(p[y]||0)+d.val;all[d.to]=(all[d.to]||0)+d.val});
 for(const i in per)had[i]=Object.values(per[i]).reduce((a,v)=>a+Math.max(0,v-3000),0);
 const lines=(h,v,g)=>{h('n','Group {0}',null,g);const z=allow(h,'Tax-free amount: {0}',v,CAT[g],EU(CAT[g]));taxed(h,z);line(h,z,CATRATE)};
 for(const i in had){const h=noter(o,'g'+i),g=grp(c.by[i].kind,true);p=g===grp(c.by[i].kind)?px(i).p||0:0;o.don[i]=ex(i)?0:due(p+had[i],g)-due(p,g);h('v','Gifts received',all[i]);if(ex(i))nil(h);else{h('v','€3,000 a year is free',had[i]-all[i]);h('v','Received before from other people in the same group',p);lines(h,p+had[i],g);h('x','Tax on what came from the others',-due(p,g))}}
 for(const i in amt)if(amt[i]>0||c.ins[i]){const k=c.by[i].kind,g=grp(k),p=px(i).p||0,b=p+(grp(k,true)===g?had[i]||0:0),v1=px(i).h&&c.home?amt[i]*noHome(i):amt[i],vf=Math.min(v1,amt[i]*far(i)),v=v1-vf+(c.ins[i]?.v||0);o.heir[i]=ex(i)?0:due(b+v,g)-due(b,g);const h=noter(o,i);h('v','What this person receives',amt[i]);h('v','Life insurance',v-v1+vf);if(ex(i))nil(h);else{h('v','The home, exempt',v1-amt[i]);h('v',FARTXT,-vf);h('v','Gifts received before, added',b-p);h('v','Received before from other people in the same group',p);lines(h,b+v,g);h('x','Tax already counted on what came before',-due(b,g))}}}
function tax(s,J,c,amt){
 const o={heir:{},don:{},ins:{},na:{},how:{},imm:0};
 if(J==='FR')taxFR(s,c,amt,o);
 else if(UK(J))taxGB(s,c,amt,o);
 else if(J==='IE')taxIE(s,c,amt,o);
 else if(J==='DE')taxDE(s,c,amt,o);
 else if(J==='PT')taxPT(s,c,amt,o);
 else if(J==='ES')taxES(s,c,amt,o);
 else if(J==='CH')taxCH(s,c,amt,o);
 else if(J==='LI')taxLI(s,c,amt,o);
 else if(J==='AT')taxAT(s,c,amt,o);
 else if(J==='BE')taxBE(s,c,amt,o);
 else if(J==='NL')taxNL(s,c,amt,o);
 else if(J==='DK')taxDK(s,c,amt,o);
 else if(J==='SE')taxSE(s,c,amt,o);
 else if(J==='FI')taxFI(s,c,amt,o);
 else if(J==='NO')taxNO(s,c,amt,o);
 else if(J==='IS')taxIS(s,c,amt,o);
 else if(J==='PL')taxPL(s,c,amt,o);
 else if(J==='GR')taxGR(s,c,amt,o);
 else if(J==='MT')taxMT(s,c,amt,o);
 else if(J==='RO')taxRO(s,c,amt,o);
 else if(J==='BG')taxBG(s,c,amt,o);
 else if(J==='EE')taxEE(s,c,amt,o);
 else if(J==='LV')taxLV(s,c,amt,o);
 else if(J==='LT')taxLT(s,c,amt,o);
 else if(J==='CZ')taxCZ(s,c,amt,o);
 else if(J==='SK')taxSK(s,c,amt,o);
 else if(J==='HU')taxHU(s,c,amt,o);
 else if(J==='SI')taxSI(s,c,amt,o);
 else if(J==='HR')taxHR(s,c,amt,o);
 else if(J==='IT'){const ch=(s.chome||s.home)*c.k,ci=c.pr.reduce((a,x)=>a+x.cad,0),rt=ratios(c,ch,ci,true,true);
  // severe disability (Law 104/1992, art. 3(3)): €1.5 million free instead of the usual amount, at the same rate
  const rate=i=>{const[r,f]=itRate(c.by[i].kind);return[r,s.px?.[i]?.d?15e5:f]},U=c.use,homeOf=i=>c.home?(c.parts[i]?.h||0)/c.home*ch+(c.restN?Math.max(0,amt[i]-(c.parts[i]?.a||0))/c.restN*ch*(1-c.hf):0):0,bare=ratios(c,ch,ci,true);
  for(const i of new Set([...Object.keys(amt),...(U?[U.who]:[])]))if(amt[i]>0||U?.who===i){const[r,f]=rate(i),h=noter(o,i),v0=amt[i]*rt(i),vb=amt[i]*bare(i),cut=!U?0:U.who===i?homeOf(i)*U.u:Math.min(v0,homeOf(i)*U.u),v=v0-cut+(U?.who===i?ch*U.u:0);o.heir[i]=Math.max(0,v-f)*r;h('v','What this person receives',amt[i]);if(!r){nil(h);continue}h('v','Homes and land count at their cadastral value',vb-amt[i]);h('v','Cars and government bonds are not taxed',v0-vb);h('v','Value of the use for life, which goes to someone else',-cut);if(U?.who===i)h('v','Value of the use for life',ch*U.u);const z=allow(h,'Tax-free amount: {0}',v,f,EU(f));taxed(h,z);line(h,z,r)}
  // mortgage and cadastral taxes: nothing on what goes to the State or to an exempt charity
  const P=c.parts,rest=()=>{const r=Object.values(c.est).reduce((a,b)=>a+b,0);if(!r)return c.net?0:1;const ass=Object.values(P).reduce((a,x)=>a+x.a,0),e=c.est.E+c.est.M-(P.E?.a||0)-(P.M?.a||0);return r-ass>.01?1-e/(r-ass):1},
   to=i=>PUB.includes(c.by[i].kind)?0:1,hT=Object.values(P).reduce((a,x)=>a+x.h,0),dh=(hT?Object.keys(P).reduce((a,i)=>a+to(i)*P[i].h,0)/hT*c.hf:0)+(c.hf<1?(1-c.hf)*rest():0),di=c.pr.filter(x=>!x.at).reduce((a,x)=>a+x.cad*(x.to&&s.hasW?to(x.to):rest()),0);
  o.imm=(s.pc&&ch?(dh>0?400:0):ch*.03*dh)+di*.03;
  {const h=noter(o,'imm');if(s.pc&&ch)h('x','Home, first-home relief: two fixed taxes of €200',dh>0?400:0);else if(ch)line(h,ch*dh,.03);if(di)line(h,di,.03)}
  // a gift of the bare ownership is taxed without the value of the use the giver kept
  const tv=d=>gifted('IT',d),t={},taxd=c.dons.filter(d=>!d.buy);taxd.forEach(d=>t[d.to]=(t[d.to]||0)+tv(d));for(const i in t){const[r,f]=rate(i),h=noter(o,'g'+i),mine=taxd.filter(d=>d.to===i);o.don[i]=Math.max(0,t[i]-f)*r;h('v','Gifts received',mine.reduce((a,d)=>a+(d.val0||d.val),0));bareLine(h,'IT',mine);if(!r)nil(h);else{const z=allow(h,'Tax-free amount: {0}',t[i],f,EU(f));taxed(h,z);line(h,z,r)}}
  taxd.forEach(d=>{if(d.imm){o.don[d.to]+=tv(d)*.03;noter(o,'g'+d.to)('x','Taxes on passing on property: 3% of {0}',tv(d)*.03,EU(tv(d)))}})
 }else{const im=c.home+c.imm,away=propsOf(s,J).reduce((a,x)=>a+(x.at&&x.at!==J?x.v:0),0),fo=im&&c.gross>away?Math.min(1,Math.max(0,s.est-away)/(c.gross-away)):0,rt=ratios({...c,pr:c.pr.map(x=>({...x,cad:x.cad*(1-fo)})),parts:Object.fromEntries(Object.entries(c.parts).map(([i,p])=>[i,{...p,c:p.c*(1-fo)}]))},c.home*(1-fo),c.pr.reduce((a,x)=>a+x.cad,0)*(1-fo),true),ratio=rt('');
  for(const i in amt){const k=c.by[i].kind,ve=amt[i]*rt(i),v=ve+(c.ins[i]?.v||0);if(v<=0)continue;let t=0;const h=noter(o,i),up=q=>{const m=maj(q);if(m)h('x','Surcharge for the amount received: {0}',t*m/(1+m),PC(m))};
   h('v','What this person receives',amt[i]);h('v','Property outside Luxembourg is left out',ve-amt[i]);h('v','Life insurance',v-ve);
   if(c.net<=1250)nil(h,'Estate of €1,250 or less: exempt');
   else if(k==='spouse'||k==='p3')nil(h);
   else if(PUB.includes(k)){t=v*.04;taxed(h,v);line(h,v,.04)}
   else{const leg=Math.min(v,(c.sh[i]||0)*c.net*ratio),ex=v-leg;
    if(DIR.includes(k)){const a=Math.min(ex,Math.max(0,c.disp)*ratio);t=ex>1?(a*.025+(ex-a)*.05)*(1+maj(ex)):0;taxed(h,v);h('n','Share set by law: {0}, exempt',null,EU(ex>1?leg:v));if(ex>1){line(h,a,.025);line(h,ex-a,.05);up(ex)}}
    else{const b=k==='sib'||k==='half'?.06:k==='nephew'?.09:.15;t=(leg*b+ex*.15)*(1+maj(v));taxed(h,v);line(h,leg,b);line(h,ex,.15);up(v)}}
   o.heir[i]=t}
  c.dons.forEach(d=>{const k=c.by[d.to].kind,r=DIR.includes(k)?(d.mode==='ord'?.018:.024):k==='spouse'||k==='p3'||PUB.includes(k)?.048:k==='sib'||k==='half'?.06:k==='nephew'?.084:.144;const v=gifted('LU',d),h=noter(o,'g'+d.to);o.don[d.to]=(o.don[d.to]||0)+v*(r+(d.imm?.01:0));h('v','Gifts received',d.val);bareLine(h,'LU',[d]);taxed(h,v);line(h,v,r+(d.imm?.01:0))})}
 const S=x=>Object.values(x).reduce((a,b)=>a+b,0);for(const i in o.heir)noter(o,i)('t','Tax',o.heir[i]);for(const i in o.don)noter(o,'g'+i)('t','Tax',o.don[i]);for(const i in o.ins)noter(o,'l'+i)('t','Tax',o.ins[i]);if(o.imm)noter(o,'imm')('t','Tax',o.imm);o.th=S(o.heir);o.td=S(o.don);o.tl=S(o.ins);return o}
// The country of habitual residence sets the tax. Its law also divides the estate, unless the will chooses the law of a nationality
// the person holds (Reg. (EU) 650/2012, art. 22). The United Kingdom and Ireland do not apply this rule. H: the law that divides,
// S: the case as that law sees it, with the couple's property already split by the rules of the country of residence
// 'ZZ' is any country the app does not cover: as residence (s.res), as nationality or as the law chosen. Then deciding() says 'ZZ' and no share is shown
// Denmark and Iceland: no rule on choosing a law was found, except the Nordic convention, among the five countries. Norway: not for a Norwegian citizen (§ 79 arveloven)
const mayChoose=(s,at)=>!SEPARATE(at)&&!!s.sc&&(s.nat||[]).includes(s.sc)&&(at==='DK'||at==='IS'?NORD.includes(s.sc):at!=='NO'||s.sc==='NO'||!s.nat.includes('NO')),deciding=s=>{const at=s.res||s.J;return mayChoose(s,at)?s.sc:at},lawOf=s=>{const x=deciding(s);return x==='ZZ'?s.J:x};
// the same couple under another law. Where a country asks only whether two people are married, 'coh' does not exist; Belgium, Austria and the Netherlands
// give the longer or registered tie something of its own: someone who only lives together, or a partner of another kind, does not get it unasked
const ONEKIND=['IT','DE','CH','LI','SE','FI','IS','PL','HU','SC','RO','BG','EE','LT'],asPart=(p,H,J)=>p==='coh'&&ONEKIND.includes(H)?'p3':p==='p3'&&H!==J&&(['BE','AT','NL','DK','NO','CZ','SK','SI','HR','GR','MT','LV'].includes(H)||['CH','LI','AT','BE','NL',...NORD,...MID,...EAST].includes(J)&&!ONEKIND.includes(H))?'coh':p;
// the part of the estate that comes from what the couple shared; null when the regime is not known
function shared(s,J){if(s.part!=='spouse')return 0;const r=regOf(s,J);if(r==='own'||SEPARATE(J)||J==='DE'&&r==='com')return null;const p=w=>{const q=partOf(s,J,w);return[q,q<1?q:0]},L=[[s.home,s.wh],[s.mov,s.wm],...propsOf(s,J).map(x=>[x.v,x.w]),...itemsOf(s).map(x=>[x.v,x.w])].map(([v,w])=>p(w).map(q=>q*v)),d=p(s.wd).map(q=>q*s.deb),all=L.reduce((a,x)=>a+x[0],0)-d[0],c=L.reduce((a,x)=>a+x[1],0)-d[1];return all>0?Math.min(1,Math.max(0,c/all)):0}
function under(s){const J=s.J,H=lawOf(s);if(H===J)return{H,S:s};const f=w=>partOf(s,J,w),k=f(s.wh);
 return{H,S:{...s,J:H,tj:J,frz:true,lg:H==='GB'?LEGACY*RATE(s,'GB',J):0,kx:RATE(s,H,J),ohk:s.part==='spouse'&&ASK(s,J)==='all',cqs:H==='BE'?shared(s,J):undefined,part:asPart(s.part,H,J),home:s.home*k,chome:s.chome*k,imm:0,cimm:0,mov:s.mov*f(s.wm),deb:s.deb*f(s.wd),props:propsOf(s,J).map(x=>({...x,v:x.v*f(x.w),cad:x.cad*f(x.w),n:false})),items:itemsOf(s).map(x=>({...x,v:x.v*f(x.w)}))}}}
// the tax of the country of residence on shares set by another law. t.K: the estate as the tax sees it. The value of a use for life given by the other law is not counted: t.nouse
function taxFor(s,H,c,A){const J=s.J;if(H===J){const t=tax(s,J,c,A);t.K=c;return t}
 const k=calc(s,J),K={...k,est:c.est,parts:c.parts,restN:c.restN,hf:c.hf,sh:c.sh,disp:c.disp,usu:0,hu:0,nlc:0,life:null,use:null},t=tax(s,J,K,A);t.K=K;t.nouse=!!(c.usu||c.life||c.use||c.rights.some(r=>r.v));
 // Luxembourg exempts the share set by law. We did not find whether that means its own law or the chosen one: a figure is given only where both give the same
 if(J==='LU'){const o=tax(s,J,{...K,sh:k.sh,disp:k.disp},A);for(const i of new Set([...Object.keys(t.heir),...Object.keys(o.heir)]))if(Math.abs((t.heir[i]||0)-(o.heir[i]||0))>1){t.na[i]=LUWHICH;t.th-=t.heir[i]||0;delete t.heir[i];delete t.how[i]}}
 return t}
const LUWHICH='Luxembourg: the share set by law is exempt, but we did not find whether this means the share under Luxembourg law or under the chosen law. Where the two give a different tax, no figure is shown.';
// Two deaths in a row. Where does the part of the spouse or partner (X) go when they die too? Only what they received outright from
// this estate and any life insurance: what they already owned, and the taxes of the second death, are another calculation. Their own
// children inherit by law: no new will, no new marriage, same values, same country. A and t: what was received at the first death, and its tax
function second(s,J,c,A,t){const X=['C','P'].find(i=>c.by[i]);if(!s.two||!X||c.all?.open)return null;
 // by a marriage contract that gives everything to the survivor, they receive the half of the deceased. A use for life has ended, so it is not counted
 const total=(c.all?c.all.v/2:Math.max(0,A[X]||0))+(c.ins[X]?.v||0);
 // the survivor's children keep their names: map[new id] = old id
 const map={},ori=[],dk=[];for(let i=0;i<s.kids;i++)if(whose(s,i)!=='d'){ori.push('b');map['F'+ori.length]='F'+(i+1)}
 s.dk.forEach((n,i)=>{if((s.dko?.[i]||'b')!=='d'){for(let j=1;j<=n;j++)map['N'+dk.length+'.'+j]='N'+i+'.'+j;dk.push(n)}});
 const c2=calc({...s,part:'none',kids:ori.length,ori,dk,dko:[],par:0,gra:0,sib:0,half:0,ds:[],rel:false,reg:'own',liv:'alone',home:0,imm:0,cimm:0,chome:0,props:[],items:[],mov:total,deb:0,est:0,hasW:false,will:{},dons:[],ins:[],aH:'',wuh:'',two:false,mix:false,nm:null},J),who={};
 for(const n in map)who[map[n]]=c2.est[n]||0;
 return{X,total,heirs:ori.length+dk.length>0,who,again:t.heir[X]>0}}
// Germany, Spain and Portugal: the article is taken out of the sentence, so that one translation serves every law. The name
// of the law stays in its own language, because that is what one looks up. Returns the sentence with {0}, {1} and the articles
const CITE=/\((arts?\. [\w-]+ (?:Catalan Civil Code|Aragon Code|Basque Civil Law|Galician Civil Law|Balearic Compilation|Civil Code)|law \d+ Fuero Nuevo|§ \w+ (?:BGB|ErbStG)|(?:arts?\.|§§?) [\w.:-]+(?:, [\w.:-]+)* (?:ZGB|IPRG|ABGB|GrEStG|Code civil|BW|Arveloven|Boafgiftsloven|arveloven|Ärvdabalken|Perintökaari|avioliittolaki|sambolagen|erfðalög|Kodeks cywilny|Občanský zákoník|Občiansky zákonník|zákon 260\/2026|Ptk\.|Zakon o dedovanju|Zakon o nasljeđivanju|Αστικός Κώδικας|Cap\. 16|Cohabitation Act|Codul civil|Закон за наследството|Pärimisseadus|Civillikums|Civilinis kodeksas))\)/g;
const LAWNAME=[['Catalan Civil Code','Codi civil de Catalunya'],['Aragon Code','Código del Derecho Foral de Aragón'],['Basque Civil Law','Ley de Derecho Civil Vasco'],['Galician Civil Law','Ley de Derecho Civil de Galicia'],['Balearic Compilation','Compilación balear'],['Civil Code','Código Civil'],['law ','ley ']];
function uncite(k){const a=[];return[k.replace(CITE,(m,x)=>{a.push(x);return`({${a.length-1}})`}).replace(/^(The part is )(\d\/\d)/,(m,x,y)=>{a.push(y);return`${x}{${a.length-1}}`}),a,a.map(x=>LAWNAME.reduce((v,[e,n])=>v.replace(e,n),x))]}
// the source of a rule: the article named in the sentence, looked up in sources.json. c says which law the numbers belong to
function sourceOf(x,J,S){const n=(x.match(/(?:artt?\.|arts?\.|s\.|§§?|law)\s(\d+(?:[.:]\d+)*(?:-\d+)*(?:-?[A-Z]|a|e)?)/)||[])[1];if(!n)return;
 const L=S.filter(z=>z.J===J&&z.a&&(!z.c||x.includes(z.c))).sort((a,b)=>(b.c||'').length-(a.c||'').length),by=k=>L.find(z=>z.a.includes(k))||(/^\d+$/.test(k)?L.find(z=>z.a.some(r=>{const m=r.match(/^(\d+)-(\d+)$/);return m&&+m[1]<=+k&&+k<=+m[2]})):undefined);
 return by(n)||by(n.split('-')[0])}
// the smallest percentage of the will that respects each protected share, after gifts and the properties left to one person. Germany: the spouse is left something, so the larger protected share applies
function minWill(s,J){const c=calc({...s,hasW:true,will:J==='DE'?{E:99.999,C:.001}:{E:100}},J),now=calc({...s,hasW:true},J),up=(v,pool)=>Math.ceil(v/pool*1e4-1e-6)/100,w={},
  // with a percentage of the rest, the things that count as a part of that person's share would count in it, also if they do not today
  other=l=>Object.keys(s.will||{}).some(i=>now.by[i]&&s.will[i]>0&&!l.includes(i)),inn=i=>other([i])?now.pot[i]||0:0,pool=l=>now.restN+Object.keys(now.inn).reduce((a,i)=>a+(l.includes(i)?0:now.inn[i]),0)+l.reduce((a,i)=>a+inn(i),0);if(!(c.restN>0))return{w,grp:0};
 for(const i in c.R)w[i]=c.miss[i]?up(c.miss[i]+inn(i),pool([i])):0;
 // Germany: a spouse left nothing has a smaller protected share, and the children a larger one: show what is enough in both cases
 if(J==='DE'&&s.part==='spouse'){const z=calc({...s,hasW:true,will:{E:100}},J);for(const i in z.miss)if(i!=='C')w[i]=Math.max(w[i],up(z.miss[i]+inn(i),pool([i])))}
 const l=c.P.filter(p=>/^(child|gchild)$/.test(p.kind)).map(p=>p.id),g=l.reduce((a,i)=>a+(c.miss[i]||0)+inn(i),0);return{w,grp:c.grp&&c.short?up(g+c.short,pool(l)):0}}
// the will closest to the one written that leaves nobody short; null when the properties left to one person make it impossible
function mend(s,J,n=0){const c=calc({...s,hasW:true},J);if(!Object.keys(c.les).length||!(c.restN>0))return null;const w={};
 for(const i in c.fin){const x=c.parts[i],v=(c.fin[i]-(x?x.a:0)+(c.inn[i]||0))/c.pool*100;if(v<-.01)return null;if(v>.004)w[i]=c.les[i]?Math.ceil(v*100-1e-6)/100:Math.round(v*100)/100}
 const big=Object.keys(w).filter(i=>!c.les[i]).sort((a,b)=>w[b]-w[a])[0];if(big)w[big]=Math.max(0,Math.round((w[big]+100-Object.values(w).reduce((a,b)=>a+b,0))*100)/100);
 const t={...s,hasW:true,will:w};const k=calc(t,J);return!Object.keys(k.les).length&&!Object.keys(k.over).length?w:n<4?mend(t,J,n+1):null} // again, because in Germany a spouse who is left something is protected more
function maxTo(s,J,X){ // percentages that give X as much as the reserve allows. Germany: the spouse is left something, so the larger protected share applies
 const c=calc({...s,aH:'',aI:'',props:(s.props||[]).map(x=>({...x,to:''})),items:(s.items||[]).map(x=>({...x,to:''})),hasW:true,will:J==='DE'&&X!=='C'?{[X]:99.999,C:.001}:{[X]:100}},J),w={};let t=0;if(!c.net)return{[X]:100};
 for(const i in c.les)if(i!==X){const p=Math.min(100-t,Math.ceil(c.les[i]/c.net*1e4)/100);w[i]=p;t+=p}
 w[X]=Math.max(0,Math.round((100-t)*100)/100);return w}
