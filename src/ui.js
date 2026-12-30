// Language: the keys are the Italian sentences, i18n.json holds [English, French]
const LOC={it:'it-IT',en:'en-GB',fr:'fr-FR'};let lang='it';const miss=window.__miss=new Set();
const _=(k,...a)=>{let x=k;if(lang!=='it'){let d=I18N[k];if(!d&&!a.length){const m=k.match(/[A-H]\d+|\d+/);if(m&&I18N[k.replace(m[0],'{0}')]){d=I18N[k.replace(m[0],'{0}')];a=[m[0]]}}if(d)x=d[lang==='en'?0:1];else if(/[a-zà-ù]{2}/i.test(k))miss.add(k)}return x.replace(/\{(\d)\}/g,(m,i)=>a[i]??m)};
const $=i=>document.getElementById(i),eur=v=>Math.round(v).toLocaleString(LOC[lang],{useGrouping:'always'})+'\u00a0'+(s.J==='GB'?'£':'€'),num=v=>+String(v).replace(/[^\d]/g,'')||0;
const pct=v=>(v*100).toLocaleString(LOC[lang],{maximumFractionDigits:1})+'%';
const frac=v=>{if(v<1e-6)return'0';if(v>1-1e-6)return _('tutto');for(let d=2;d<=144;d++){const n=Math.round(v*d);if(n&&Math.abs(v-n/d)<1e-7)return n+'/'+d}return pct(v)};
// the four laws: name, address of the view, flag-free
const LAWS=['IT','LU','FR','GB'],NAME={IT:'Italia',LU:'Lussemburgo',FR:'Francia',GB:'Inghilterra e Galles'},HASH={IT:'#italia',LU:'#lussemburgo',FR:'#francia',GB:'#inghilterra'},byHash=()=>LAWS.find(j=>HASH[j]===location.hash);
const DEF={J:'IT',part:'spouse',kids:2,dk:[],par:0,gra:0,sib:0,half:0,ds:[],rel:false,reg:'own',home:400000,imm:0,mov:200000,deb:0,chome:0,cimm:0,pc:true,est:0,age:55,opt:'usu',dons:[{to:'F1',val:100000,mode:'ord',imm:false}],hasW:false,will:{},wusu:false,act:false,aH:'',aI:'',minor:false,cs:-1,prev:null,mix:false,tnrb:false};
const KEY='eredita-v1',PK='eredita-profili-v2';let s={...structuredClone(DEF)};
const EMPTY={part:'none',kids:0,home:0,mov:0,pc:false,dons:[]};
// every loaded state (storage or a file from someone else) goes through here: known values only
const clean=(o,deep)=>{if(!o||typeof o!=='object')return null;const n={...structuredClone(DEF),...structuredClone(EMPTY)},id=v=>typeof v==='string'&&/^[CPTEFGASUNZ]\d*(\.\d)?$/.test(v)?v:'',int=(v,m)=>Math.min(m,Math.max(0,Math.floor(+v)||0)),en=(v,l)=>l.includes(v)?v:l[0],arr=(v,m)=>(Array.isArray(v)?v:[]).slice(0,m);
 n.J=en(o.J,LAWS);n.part=en(o.part,['none','spouse','p3','coh']);n.reg=en(o.reg,['own','com']);n.opt=en(o.opt,['usu','part']);
 for(const[k,m]of[['kids',8],['par',2],['gra',4],['sib',6],['half',4],['age',120]])n[k]=int(o[k],m);if(!n.age)n.age=55;
 n.dk=arr(o.dk,4).map(v=>int(v,5)||1);n.ds=arr(o.ds,3).map(v=>int(v,5)||1);
 for(const k of['home','imm','mov','deb','chome','cimm','est'])n[k]=int(o[k],1e12);
 for(const k of['rel','pc','hasW','wusu','act','minor','mix','tnrb'])n[k]=o[k]===true;
 n.dons=arr(o.dons,50).filter(d=>d&&id(d.to)).map(d=>({to:id(d.to),val:int(d.val,1e12),mode:en(d.mode,['ord','pre','imp']),imm:d.imm===true,y:int(d.y,99)}));
 n.will={};if(o.will&&typeof o.will==='object')for(const k of Object.keys(o.will).slice(0,60))if(id(k))n.will[k]=Math.min(100,Math.max(0,+o.will[k]||0));
 n.aH=id(o.aH);n.aI=id(o.aI);n.cs=Number.isInteger(o.cs)&&o.cs>=0&&o.cs<5?o.cs:-1;n.prev=!deep&&o.prev?clean(o.prev,1):null;return n};
const load=o=>{const n=clean(o);if(n)s=n};
// profiles: localStorage only; priv=true writes nothing
let cur=null,priv=false,country='',mem=null;
const read=()=>{try{const l=JSON.parse(localStorage.getItem(PK));return Array.isArray(l)?l.filter(p=>p&&typeof p.id==='string'&&typeof p.name==='string'):[]}catch{return mem||[]}};
const write=l=>{try{localStorage.setItem(PK,JSON.stringify(l));mem=null;return true}catch{mem=l;return false}};
let okSave=true;
const save=()=>{if(priv||!cur)return;const l=read(),p=l.find(x=>x.id===cur);if(p){p.s=s;p.t=Date.now();okSave=write(l)}who()};
const nameOf=()=>read().find(x=>x.id===cur)?.name||'';
function who(){$('who').textContent=priv?_('Modalità privata: niente viene salvato'):_('Profilo')+': '+nameOf()+' · '+_(okSave?'salvato in questo browser':'salvataggio non riuscito, usa Esporta')}
const STEP=[['kids','Figli viventi',8],['dk','Figli premorti con discendenti',4],['par','Genitori viventi',2],['gra','Nonni viventi',4],['sib','Fratelli e sorelle',6],['half','Fratelli con un solo genitore in comune',4],['ds','Fratelli premorti con figli',3]];
const stp=(id,l,v,sub)=>`<div class="r"><span>${sub?`<small>${l}</small>`:l}</span><div class="st"><button type="button" id="m-${id}" data-s="${id}" data-d="-1" aria-label="${_('Meno')}: ${l}">−</button><output>${v}</output><button type="button" id="p-${id}" data-s="${id}" data-d="1" aria-label="${_('Più')}: ${l}">+</button></div></div>`;
const opts=(a,v)=>a.map(([k,l])=>`<option value="${k}"${k===v?' selected':''}>${_(l)}</option>`).join('');
function form(){const J=s.J,foc=document.activeElement?.id;
 $('part').innerHTML=opts([['none','Nessuno, o divorziato'],['spouse',{IT:'Coniuge o unione civile',GB:'Coniuge o partner civile'}[J]||'Coniuge'],['p3',{IT:'Convivente',LU:'Partner registrato da 3 anni o più',FR:'Partner di Pacs',GB:'Convivente da almeno 2 anni'}[J]],...(J==='IT'?[]:[['coh',{LU:'Convivente, o partner da meno di 3 anni',FR:'Convivente',GB:'Convivente da meno di 2 anni'}[J]]])],J==='IT'&&s.part==='coh'?'p3':s.part);
 $('fam').innerHTML=STEP.map(([k,l])=>{const v=s[k],a=Array.isArray(v);return stp(k,_(l),a?v.length:v)+(a?v.map((n,i)=>stp(k+'-'+i,_(k==='dk'?'Figli di “figlio premorto {0}”':'Figli di “fratello premorto {0}”',k==='dk'?L[i]:L[7-i]),n,1)).join(''):'')}).join('');
 $('rel').checked=s.rel;$('minor').checked=s.minor;$('minR').style.display=(J==='IT'||J==='GB'||J==='FR')&&s.kids?'':'none';cases();const sp=s.part==='spouse';
 $('regR').style.display=sp&&J!=='GB'?'':'none';
 $('reg').innerHTML=opts([['own','Inserisco solo la quota del defunto'],['com','Beni in comunione: conta la metà']],s.reg);
 for(const k of['home','imm','mov','deb','chome','cimm','est'])$(k).value=s[k]?s[k].toLocaleString(LOC[lang]):'';$('age').value=s.age;
 $('pc').checked=s.pc;$('opt').value=s.opt;$('hasW').checked=s.hasW;$('act').checked=s.act;
 $('oIT').style.display=J==='IT'?'':'none';$('oLU').style.display=J==='LU'?'':'none';$('mix').checked=s.mix;$('tnrb').checked=s.tnrb;$('curr').textContent=_(J==='GB'?'Importi in sterline.':'Importi in euro.');
 $('mixR').style.display=J==='FR'&&sp&&(s.kids||s.dk.length)?'':'none';$('tnR').style.display=J==='GB'?'':'none';
 const lk=CIVIL(J)&&sp&&(s.kids||s.dk.length);$('ageR').style.display=lk?'':'none';$('optR').style.display=lk&&!s.hasW&&!(J==='FR'&&s.mix)?'':'none';
 if(lk)$('opt').innerHTML=opts(J==='FR'?[['usu','Usufrutto di tutto'],['part','1/4 in proprietà']]:[['usu','Usufrutto della casa (predefinito)'],['part','Quota di figlio, minimo 1/4']],s.opt);
 const P=calc(s,J).P,po=P.filter(p=>p.id!=='R').map(p=>[p.id,p.label]);
 s.dons=s.dons.filter(d=>po.some(p=>p[0]===d.to));
 $('dons').innerHTML=s.dons.map((d,i)=>`<div class="don"><select id="dt${i}" data-i="${i}" data-k="to" aria-label="${_('A chi')}">${opts(po,d.to)}</select><input type="text" inputmode="numeric" id="dv${i}" data-i="${i}" data-k="val" aria-label="${_('Valore')}" value="${d.val?d.val.toLocaleString(LOC[lang]):''}">${J==='GB'?'':`<select class="w" id="dm${i}" data-i="${i}" data-k="mode" aria-label="${_('Tipo di donazione')}">${opts(J==='IT'?[['ord','Ordinaria, conta nella divisione'],['pre','Con dispensa da collazione'],['imp','Con dispensa da collazione e imputazione']]:[['ord',J==='FR'?'Con rapporto (en avancement de part successorale)':'Con rapporto (en avancement d\'hoirie)'],['pre',J==='FR'?'Fuori quota (hors part successorale)':'Fuori quota (par préciput et hors part)']],CIVIL(J)&&d.mode==='imp'?'pre':d.mode)}</select>`}${J==='FR'||J==='GB'?`<label class="w yr">${_('Anni compiuti tra donazione e decesso')}<input type="text" inputmode="numeric" id="dy${i}" data-i="${i}" data-k="y" value="${d.y||0}"></label>`:''}<label class="ck"><input type="checkbox" id="di${i}" data-i="${i}" data-k="imm"${d.imm?' checked':''}> ${_('È un immobile')}</label><button type="button" class="btn" id="dx${i}" data-del="${i}">${_('Elimina')}</button></div>`).join('');
 const wp=P.filter(p=>p.id!=='R');for(const k of['aH','aI'])if(!wp.some(p=>p.id===s[k]))s[k]='';
 const asg=(k,l)=>`<div class="r"><label for="${k}">${_(l)}</label><select id="${k}">${opts([['','Segue le percentuali'],...wp.map(p=>[p.id,p.label])],s[k])}</select></div>`;
 $('will').innerHTML=!s.hasW?`<p class="s">${_('Senza testamento si applicano le quote di legge.')}</p>`:`<p class="s">${_('Scegli uno schema, oppure assegna le case e dividi il resto in percentuale. Ciò che manca a 100 segue la legge.')}</p><div class="pre"><button type="button" data-w="law">${_('Come per legge')}</button>${wp.filter(p=>/C|P|T|E/.test(p.id[0])||p.id==='F1').map(p=>`<button type="button" data-w="${p.id}">${_('Massimo a')}: ${p.kind==='third'?_('un terzo'):_(p.label)}</button>`).join('')}</div>`+asg('aH','La casa familiare va a')+asg('aI','Gli altri immobili vanno a')+`<p class="s">${_('Il resto, in percentuale:')}</p>`+wp.map(p=>`<div class="r"><label for="w-${p.id}">${_(p.label)}</label><input type="text" inputmode="decimal" id="w-${p.id}" data-p="${p.id}" value="${s.will[p.id]?String(s.will[p.id]).replace('.',lang==='en'?'.':','):''}" placeholder="0" style="flex:0 0 90px"><span style="flex:none">%</span></div>`).join('')+(lk?`<label class="ck"><input type="checkbox" id="wusu"${s.wusu?' checked':''}> ${_('In più, al coniuge l\'usufrutto di tutto il resto')}</label>`:'');
 if(foc&&$(foc))$(foc).focus({preventScroll:true})}
function tree(c,A){const v=$('tree'),W=v.clientWidth||340,g=k=>c.P.filter(p=>k.includes(p.kind));
 const me={id:'me',me:1,sh:'Defunto'},rows=[g(['parent','grand']),[...g(['sib','half','nephew']),me,...g(['spouse','p3','coh'])],g(['child','gchild'])].map((r,i)=>[i,r]).filter(x=>x[1].length);
 const H=78,gap=34;let o='',pos={};const tot=c.net||1;
 rows.forEach(([lv,r],ri)=>{const w=Math.min(132,(W-6*(r.length-1))/r.length),x0=(W-(w*r.length+6*(r.length-1)))/2,y=ri*(H+gap);r.forEach((p,i)=>pos[p.id]={x:x0+i*(w+6),y,w,p,lv})});
 const h=rows.length*(H+gap)-gap;v.setAttribute('viewBox',`0 0 ${W} ${h}`);v.setAttribute('height',h);
 const m=pos.me,ln=(d,a)=>o+=`<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${a||.45}" stroke-width="1.5"/>`;
 for(const i in pos){const q=pos[i];if(q.lv===0)ln(`M${q.x+q.w/2} ${q.y+H}v${gap/2}H${m.x+m.w/2}V${m.y}`);if(q.lv===2)ln(`M${q.x+q.w/2} ${q.y}v${-gap/2}H${m.x+m.w/2}V${m.y+H}`);if(q.p.id==='C'||q.p.id==='P')ln(`M${m.x+m.w} ${m.y+H/2-3}H${q.x}M${m.x+m.w} ${m.y+H/2+3}H${q.x}`,.9)}
 const sb=Object.values(pos).filter(q=>/sib|half|nephew/.test(q.p.kind));if(sb.length){const top=m.y-gap/4;if(m.y)sb.forEach(q=>ln(`M${q.x+q.w/2} ${q.y}V${top}H${m.x+m.w/2}V${m.y}`));else ln(`M${sb.at(-1).x+sb.at(-1).w} ${m.y+H/2}H${m.x}`)}
 for(const i in pos){const{x,y,w,p}=pos[i],a=p.me?0:(A[i]||0)/tot,on=a>1e-4,big=w>74;
  o+=`<rect x="${x+1}" y="${y+1}" width="${w-2}" height="${H-2}" rx="${p.me?H/2:8}" fill="${p.me?'#ff7d5c':on?'#f8d3e6':'none'}" stroke="${p.me?'#ff7d5c':on?'#f8d3e6':'#fff'}" stroke-opacity="${on||p.me?1:.5}" ${on||p.me?'':'stroke-dasharray="4 4"'}/>`;
  const col=p.me||on?'#3b1236':'#fff',cx=x+w/2,T=(yy,t,z,b)=>`<text x="${cx}" y="${y+yy}" text-anchor="middle" fill="${col}" font-size="${z}" font-weight="${b||500}">${t}</text>`;
  if(p.me)o+=T(44,big?_('Defunto'):'†',15,700);else{const usu=p.id==='C'&&!on&&c.rights.some(r=>r.v);o+=T(28,_(p.sh),big?14:12)+T(54,on?pct(a):usu?_('usufr.'):big?_('escluso'):'–',big?(on?20:14):12,on?700:500)}}
 v.innerHTML=o}
const TD={IT:[
 ['Quando ha effetto','Solo alla morte. Si può cambiare o revocare sempre.','Subito, e in linea di principio non si torna indietro.'],
 ['Forma','Olografo (scritto a mano, datato e firmato), pubblico o segreto.','Atto notarile con due testimoni, salvo doni di modico valore.'],
 ['Legittima','Va rispettata. Se lesa, il testamento vale finché nessuno agisce.','Entra comunque nel calcolo: donare in vita non aggira la legittima.'],
 ['Imposta','4% oltre 1 milione a testa per coniuge e linea retta; 6% oltre 100.000 € per fratelli; 6% altri parenti; 8% gli altri.','Stesse aliquote e franchigie. La franchigia della successione è autonoma: le due non si erodono.'],
 ['Casa','Imposte ipotecaria 2% e catastale 1%, o 200 € ciascuna con prima casa.','Stesse imposte. Dal 18 dicembre 2025 chi compra dal donatario non rischia più la restituzione: al legittimario spetta denaro.'],
 ['Accordi tra eredi in anticipo','Vietati (patti successori, art. 458 c.c.).','Eccezione: patto di famiglia per trasferire l\'impresa.']],
LU:[
 ['Quando ha effetto','Solo alla morte. Si può cambiare o revocare sempre.','Subito, e in linea di principio non si torna indietro.'],
 ['Forma','Olografo, autentico (notarile) o mistico.','Atto notarile. La giurisprudenza ammette il dono manuale di beni mobili.'],
 ['Riserva','Protegge solo i discendenti. Il coniuge può essere escluso.','Entra nel calcolo della riserva come in Italia.'],
 ['Imposta','Zero in linea retta entro la quota di legge, e per coniuge o partner da 3 anni. Oltre la quota di legge i figli pagano 2,5% o 5% più maggiorazione.','Si paga subito: 1,8% ai figli (2,4% se fuori quota), 4,8% al coniuge, 6% ai fratelli, 14,4% agli estranei.'],
 ['Casa','Nessuna imposta tra genitori e figli entro la quota di legge.','Più 1% di trascrizione. A Lussemburgo città può aggiungersi una sovrattassa pari al 50% dei diritti, con esenzioni tra cui le case unifamiliari.'],
 ['Tutela del coniuge','Fino alla quota disponibile in proprietà più l\'usufrutto del resto.','In alternativa, contratto matrimoniale con comunione universale e attribuzione al superstite.']],
FR:[
 ['Quando ha effetto','Solo alla morte. Si può cambiare o revocare sempre.','Subito, e in linea di principio non si torna indietro.'],
 ['Forma','Olografo, autentico (notarile) o mistico.','Atto notarile. Denaro e beni mobili possono passare con un dono manuale, da dichiarare.'],
 ['Riserva','Protegge i discendenti e, se non ce ne sono, il coniuge.','Entra comunque nel calcolo: donare in vita non aggira la riserva.'],
 ['Imposta','Zero per coniuge e partner di Pacs. Figli: 100.000 € esenti ciascuno, poi dal 5 al 45%. Fratelli: 15.932 €, poi 35 e 45%. Estranei: 60%.','Stesse aliquote. Le soglie esenti si rinnovano ogni 15 anni: 100.000 € per figlio, 80.724 € per coniuge o partner di Pacs.'],
 ['Casa','20% in meno sul valore tassabile se ci vivono anche il coniuge, il partner di Pacs o un figlio minorenne.','Donare la nuda proprietà e tenere l\'usufrutto riduce il valore tassato, secondo l\'età.'],
 ['Tutela del coniuge','Fino alla quota disponibile in proprietà più l\'usufrutto del resto, oppure 1/4 in proprietà e 3/4 in usufrutto, oppure tutto in usufrutto.','La donazione tra coniugi per il caso di morte (donation au dernier vivant) ottiene lo stesso effetto davanti al notaio.']],
GB:[
 ['Quando ha effetto','Solo alla morte. Si può cambiare o revocare sempre.','Subito, e in linea di principio non si torna indietro.'],
 ['Forma','Scritto e firmato davanti a due testimoni presenti insieme. Chi fa da testimone non può ereditare.','Per il denaro basta la consegna. Per un immobile serve un atto formale (deed) registrato.'],
 ['Quota riservata','Non esiste. Familiari e conviventi possono però chiedere al giudice una parte adeguata.','Il giudice può tenerne conto se fatta per aggirare queste richieste.'],
 ['Imposta','40% oltre 325.000 £. Altri 175.000 £ esenti se la casa va ai discendenti. Zero tra coniugi e per gli enti benefici.','Zero se si vive altri 7 anni. Prima, conta nella soglia di 325.000 £; oltre, l\'aliquota scende dal terzo anno.'],
 ['Casa','La soglia aggiuntiva si riduce se l\'eredità supera 2 milioni di sterline.','Se si continua ad abitarla senza pagare un affitto di mercato, resta tassata come eredità.'],
 ['Tutela del coniuge','Le soglie non usate dal primo coniuge passano al secondo.','Le donazioni tra coniugi residenti nel Regno Unito sono esenti.']]};
const LIM={IT:['Si possono assegnare la casa e gli altri immobili in blocco, non singoli oggetti. Nuda proprietà e usufrutti disposti per testamento, trust e assicurazioni vita non sono calcolati.','L\'ente benefico è considerato esente: vale solo per gli enti che rientrano nell\'esenzione.','La franchigia di 1,5 milioni per eredi con disabilità grave, i titoli di Stato esenti e le agevolazioni per l\'impresa non sono calcolati.','Il coniuge separato con addebito non eredita: scegli "Nessuno". Può avere solo un assegno, se già riceveva gli alimenti.','La collazione è applicata solo senza testamento.','Dal 2027 un nuovo testo unico sposta le norme fiscali senza cambiare aliquote e franchigie. Resta da controllare il testo finale della manovra 2027.'],
LU:['Si possono assegnare la casa e gli altri immobili in blocco. Non gestisce comunione universale con attribuzione integrale, società e assicurazioni vita.','I figli di un\'altra unione possono contestare i vantaggi matrimoniali che superano la disponibile tra coniugi (art. 1527).','Il valore dell\'usufrutto usa la scala per età dei diritti di registro: è indicativo.','I fratelli unilaterali sono considerati tutti dello stesso lato.','Gli immobili fuori dal Lussemburgo non pagano qui, ma di solito pagano nel Paese in cui si trovano.','La sovrattassa della città di Lussemburgo sulle donazioni non è inclusa.'],
FR:['Si possono assegnare la casa e gli altri immobili in blocco. Non gestisce comunione universale, società e assicurazioni vita.','Senza figli né genitori, metà dei beni ricevuti in eredità o dono dai genitori torna ai fratelli (art. 757-3): non è calcolato.','Se è vivo un solo genitore e mancano i fratelli, i nonni dell\'altro lato possono avere metà: non è calcolato.','Per i nipoti figli di un fratello si usa la soglia del fratello, divisa tra loro, quando ereditano per legge.','Gli eredi con disabilità e i fratelli conviventi hanno regole più favorevoli, non calcolate.','Le imposte sulle donazioni non comprendono le esenzioni speciali sul denaro, che nel 2027 cambiano.','Gli altri parenti pagano il 55% fino al quarto grado, come qui, e il 60% oltre.'],
GB:['Vale per Inghilterra e Galles. Scozia e Irlanda del Nord hanno regole diverse.','I beni posseduti insieme come joint tenants passano direttamente all\'altro proprietario: non inserirli.','Gli effetti personali vanno al coniuge oltre alle 322.000 £: qui sono compresi nel totale.','Le esenzioni sulle piccole donazioni, come le 3.000 £ l\'anno, non sono calcolate.','Aziende, terreni agricoli, trust e pensioni hanno regole proprie, non calcolate. Le pensioni entrano nell\'imposta da aprile 2027.','Tra coniugi l\'esenzione è limitata se chi riceve non risiede da tempo nel Regno Unito.']};
const CASES=[
 ['Il fratello che spende','2:42','Figlio 1 è il fratello che spende. Con 250.000 € il testamento può scendere da 83.333 a 62.500 €, non oltre. Prova a togliere il testamento.',{part:'spouse',kids:2,home:150000,mov:100000,hasW:true,will:{C:33.33,F1:25,F2:41.67}}],
 ['Conviventi con una figlia','16:35','Senza testamento va tutto alla figlia. Con un solo figlio si può lasciare al convivente fino a metà: attiva il testamento e scegli “Massimo a: Convivente”.',{part:'p3',kids:1,minor:true,home:300000,mov:200000}],
 ['Sposati, figli minorenni','31:12','La casa va intera al coniuge e il denaro ai figli: nessun immobile in comune con minorenni. Funziona solo se il denaro copre la legittima dei figli.',{part:'spouse',kids:2,minor:true,home:250000,mov:250000,hasW:true,aH:'C',will:{F1:50,F2:50}}],
 ['Sposati senza figli','31:40','Al coniuge non va tutto: 66,7%, poi 25% ai genitori e 8,3% ai fratelli. Con un testamento il coniuge può arrivare al 75%.',{part:'spouse',kids:0,par:2,sib:2,home:300000,mov:200000}],
 ['Più case, più eredi','32:59','Una casa a testa, e il denaro pareggia la differenza. Nessun immobile resta in comune.',{part:'none',kids:2,home:300000,imm:200000,mov:100000,hasW:true,aH:'F1',aI:'F2',will:{F2:100}}]
].map(([t,m,n,s])=>({t,m,n,s}));
function cases(){$('cb').innerHTML=CASES.map((c,i)=>`<button type="button" id="c${i}" data-c="${i}" aria-pressed="${s.cs===i}">${_(c.t)}</button>`).join('');$('cn').innerHTML=s.cs>=0&&CASES[s.cs]?`<div class="msg"><b>${_('Minuto')} ${CASES[s.cs].m}.</b> ${s.J!=='IT'?_('Commento riferito al diritto italiano.')+' ':''}${_(CASES[s.cs].n)}</div>${s.prev?`<button type="button" class="btn" id="cx" data-c="-1">${_('Torna ai miei dati')}</button>`:''}`:''}
const POD=[
 ['x','8:06','Per la legittima il valore degli immobili è quello del catasto','Conta il valore di mercato alla data della morte (Cass. 26011/2026). Il catasto serve solo per le imposte. Con il catasto si rischia di ledere la legittima senza accorgersene.'],
 ['x','8:40','Con la nuda proprietà il fratello non può disporre della casa','La nuda proprietà si può vendere. Inoltre la legittima non può essere gravata da pesi (art. 549) e in certi casi l\'erede può pretendere la sua quota in piena proprietà (art. 550).'],
 ['x','26:24','La beneficenza paga l\'8%','Stato, enti del Terzo settore e fondazioni o associazioni riconosciute con finalità di pubblica utilità sono esenti. L\'8% vale per amici e conviventi.'],
 ['p','30:44','Al convivente si può lasciare il 33% se ci sono figli','È il 33% con due o più figli. Con un figlio solo è il 50%, con i soli genitori il 66,7%, senza legittimari il 100%.'],
 ['p','17:32','L\'eredità del minore resta bloccata, decide il tutore','Di regola amministra il genitore superstite, anche se non sposato. Il giudice tutelare autorizza gli atti straordinari, come vendere casa. Il tutore serve se mancano entrambi i genitori.'],
 ['p','23:01','Su 500.000 euro zero tasse','Zero imposta di successione. Se c\'è una casa restano ipotecaria e catastale: 400 € con prima casa, altrimenti il 3% del valore catastale.'],
 ['p','3:58','Per chi sperpera non c\'è una soluzione completa','Manca uno strumento: l\'inabilitazione per prodigalità, decisa dal tribunale (art. 415). L\'amministrazione di sostegno, da sola, non scatta solo perché uno spende troppo.'],
 ['p','11:50','Affidare i soldi in più al figlio responsabile','L\'accordo informale non è esigibile: se lui non versa, il fratello non può pretenderlo in giudizio (art. 627).'],
 ['p','12:18','Nessuno strumento contro un figlio che maltratta i genitori','In generale è vero, ma nei casi gravi esiste l\'indegnità a succedere (art. 463).'],
 ['p','6:16','Senza figli subentrano i fratelli','Subentrano come eredi, non come legittimari. L\'episodio lo dice bene più avanti, al minuto 32:59.'],
 ['o','4:37','Coniuge e due figli: un terzo ciascuno','Corretto. Su 250.000 € fa 83.333 €, non 82.500.'],
 ['o','6:16','Con testamento: 25% disponibile e 25% a ciascun figlio','Corretto: 62.500 € su 250.000.'],
 ['o','9:36','Si tolgono i debiti e si aggiungono le donazioni','Corretto. Il denaro donato conta al valore nominale.'],
 ['o','13:33','Testamento a mano, datato e firmato, gratis','Corretto. Dopo la morte però un notaio deve pubblicarlo, e questo costa.'],
 ['o','22:32','Franchigie e aliquote: 1 milione e 4%, 100.000 e 6%, 6%, 8%','Corretto.'],
 ['o','28:23','La franchigia vale due volte, donazione e successione','Corretto: oggi le due franchigie sono autonome.'],
 ['o','32:09','Sposati senza figli: 66%, 25%, 8,33%','Corretto se ci sono sia genitori sia fratelli. Con una sola delle due categorie, a quella va un terzo.'],
 ['o','33:25','Per vendere la casa in comune serve l\'unanimità','Corretto per l\'immobile intero. La propria quota si può cedere, offrendola prima ai coeredi.']];
const pod=()=>$('pod').innerHTML=[['x','Da correggere'],['p','Da precisare'],['o','Confermato']].map(([k,l])=>`<h3>${_(l)}</h3>`+POD.filter(x=>x[0]===k).map(x=>`<div class="pv ${k}"><span>${x[1]}</span><div><b>${_(x[2])}</b><p>${_(x[3])}</p></div></div>`).join('')).join('');
let txt='';
function out(){const J=s.J,c=calc(s,J),nl=Object.keys(c.les).length,A=s.act&&nl?c.fin:c.est,t=tax(s,J,c,A),cutTo={};
 if(s.act)c.dons.forEach((d,i)=>cutTo[d.to]=(cutTo[d.to]||0)+c.cut[i]);
 for(const j of LAWS)$('j'+j).setAttribute('aria-pressed',J===j);
 tree(c,A);const nm=_({IT:'Legittima',GB:'Quota riservata'}[J]||'Riserva (réserve)');
 $('key').innerHTML=[[eur(c.net),_('Eredità netta')],[eur(c.M-c.disp),nm+(c.dispF<1?' · '+frac(1-c.dispF):'')],[eur(c.disp),_('Disponibile')+' · '+frac(c.dispF)]].map(k=>`<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join('');
 $('rT').textContent=_(!c.net&&!c.D?'Inserisci la famiglia e il patrimonio':nl?(s.act?'Dopo la riduzione, ognuno ha la sua quota':'C\'è una quota riservata lesa'):s.hasW?(J==='GB'?'Così decide il testamento':'Il testamento rispetta le quote riservate'):'Così divide la legge');
 let a='';if(c.scaled)a+=`<div class="msg bad">${_('Le percentuali sommano a {0}: le ho ridotte in proporzione a 100.',pct(c.sumW))}</div>`;
 for(const i in c.les)a+=`<div class="msg ${s.act?'':'bad'}">${_('{0}: mancano {1} rispetto alla quota riservata di {2}.',_(c.by[i].label),eur(c.les[i]),eur(c.R[i]))}</div>`;
 if(nl)a+=`<p>${_(J==='IT'?'La lesione non rende nullo il testamento o la donazione: chi è leso deve agire in riduzione, di regola entro 10 anni.':J==='FR'?'Le disposizioni restano valide finché nessuno agisce. L\'azione in riduzione va avviata entro 5 anni dal decesso, o 2 dalla scoperta, e mai oltre 10 (art. 921).':'Le disposizioni restano valide se gli eredi riservatari non reclamano la loro quota.')}</p>`;
 $('alerts').innerHTML=a;$('actR').style.display=nl?'':'none';
 const dn={};c.dons.forEach(d=>dn[d.to]=(dn[d.to]||0)+d.val);
 const list=c.P.filter(p=>A[p.id]>.5||dn[p.id]||c.R[p.id]);const mx=Math.max(1,...list.map(p=>Math.max((A[p.id]||0)+(dn[p.id]||0),c.R[p.id]||0)));
 $('res').innerHTML=(list.map(p=>{const e=A[p.id]||0,d=(dn[p.id]||0)-(cutTo[p.id]||0),r=c.R[p.id];return`<div class="p"><div class="h"><b>${_(p.label)}</b><b>${eur(e)}</b></div><div class="bar"><i style="width:${e/mx*100}%"></i><i class="d" style="left:${e/mx*100}%;width:${d/mx*100}%"></i>${r?`<u style="left:calc(${r/mx*100}% - 2px)"></u>`:''}</div><small>${c.net?_('{0} dell\'eredità',pct(e/c.net)):''}${d>.5?' · '+_('già donati {0}',eur(d)):''}${r?' · '+_('quota riservata {0}',eur(r))+' ('+frac(c.rf[p.id])+')':' · '+_('nessuna quota riservata')}</small></div>`}).join('')||(c.net?`<p>${_('Nessun erede indicato: l\'eredità va allo Stato.')}</p>`:''))+c.rights.map(r=>`<div class="msg">${typeof r==='string'?_(r):`${_(r.t)} ${eur(r.v)}${_(', che pesa sulla quota degli altri.')} ${r.x?_(r.x):''}`}</div>`).join('');
 const rows=[...Object.keys(t.heir).map(i=>[_('Successione')+': '+_(c.by[i].label),t.heir[i]]),...(J==='IT'&&t.imm?[[_('Ipotecaria e catastale sugli immobili ereditati'),t.imm]]:[]),...Object.keys(t.don).map(i=>[_('Donazioni')+': '+_(c.by[i].label),t.don[i]])];
 const sum=t.th+t.td+t.imm;$('tax').innerHTML=rows.map(r=>`<div class="tot"><span>${r[0]}</span><b>${eur(r[1])}</b></div>`).join('')+`<div class="tot"><b>${_('Totale')}</b><b>${eur(sum)}</b></div>`+(J==='GB'&&sum?`<small>${_('L\'imposta la paga di norma l\'eredità, prima della divisione. Qui è ripartita tra chi riceve beni non esenti.')}</small>`:'')+(J==='LU'&&c.dons.length?`<small>${_('I diritti di donazione valgono per atti registrati in Lussemburgo.')}</small>`:'');
 $('why').innerHTML=c.why.map(x=>`<li>${_(x)}${law(x,J)}</li>`).join('');
 $('cmp').innerHTML=LAWS.map(j=>{const S={...s,part:j==='IT'&&s.part==='coh'?'p3':s.part},k=calc({...S,hasW:false,dons:[]},j),g=[['Coniuge',['spouse']],['Figli',['child','gchild']],['Ascendenti',['parent','grand']],['Fratelli',['sib','half','nephew']],['Parenti',['rel']]].map(([l,ks])=>[l,k.P.filter(p=>ks.includes(p.kind)).reduce((a,p)=>a+(k.sh[p.id]||0),0),k.P.filter(p=>ks.includes(p.kind)).reduce((a,p)=>a+(k.rf[p.id]||0),0)]);
  const seg=(a,q)=>`<div class="seg">${a.filter(x=>x[1]>1e-6).map(x=>`<i class="${x[2]?'q':''}" style="flex:${x[1]}">${_(x[0])}<br>${frac(x[1])}</i>`).join('')}</div>`;
  return`<div><h3>${_(NAME[j])}</h3><p class="s" style="margin-bottom:0">${_('Quote di legge')}</p>${seg(g.some(x=>x[1]>0)?g.map(x=>[x[0],x[1]]):[['Stato',1]])}<p class="s" style="margin-bottom:0">${_('Quote riservate e disponibile')}</p>${seg([...g.map(x=>[x[0],x[2]]),['Disponibile',k.dispF,1]])}${s.part==='spouse'&&k.n&&s.opt!=='part'&&(j==='LU'||j==='FR'&&!s.mix)?`<small>${_(j==='LU'?'Al coniuge va l\'usufrutto della casa comune.':'Al coniuge va l\'usufrutto di tutta l\'eredità.')}</small>`:''}</div>`}).join('');
 $('tdT').textContent=_({IT:'Testamento o donazione in Italia',LU:'Testamento o donazione in Lussemburgo',FR:'Testamento o donazione in Francia',GB:'Testamento o donazione in Inghilterra e Galles'}[J]);$('td').innerHTML=TD[J].map(r=>'<tr>'+r.map((x,i)=>`<td data-l="${_(['','Testamento','Donazione'][i])}">${_(x)}</td>`).join('')+'</tr>').join('');
 $('lim').innerHTML=LIM[J].map(x=>`<li>${_(x)}</li>`).join('');
 $('dk').textContent=(nl?_('Quota lesa')+' · ':'')+_('Disponibile')+' '+eur(c.disp)+' · '+_('Imposte')+' '+eur(sum);
 txt=[_({IT:'Simulazione, diritto italiano',LU:'Simulazione, diritto lussemburghese',FR:'Simulazione, diritto francese',GB:'Simulazione, diritto inglese'}[J]),_('Eredità netta')+': '+eur(c.net),_('Disponibile')+': '+eur(c.disp)+' ('+frac(c.dispF)+')',...list.map(p=>_(p.label)+': '+eur(A[p.id]||0)+(c.R[p.id]?' ('+_('quota riservata {0}',eur(c.R[p.id]))+')':'')),_('Imposte stimate')+': '+eur(sum)].join('\n');save()}
const LEXT={IT:'Si applica la legge italiana',LU:'Si applica la legge lussemburghese',FR:'Si applica la legge francese',GB:'Si applica la legge inglese'};
const FISC={LU:'Da residente in Lussemburgo si paga lì su tutto tranne gli immobili all\'estero. L\'Italia, la Francia e il Regno Unito tassano comunque i beni situati da loro.',IT:'Da residente in Italia si paga in Italia sui beni ovunque siano. Gli altri Paesi tassano comunque almeno gli immobili situati da loro.',FR:'Da residente in Francia si paga in Francia sui beni ovunque siano, salvo convenzioni. La Francia tassa anche i beni situati lì, e chi eredita dopo aver vissuto in Francia almeno 6 degli ultimi 10 anni.',GB:'Il Regno Unito tassa i beni ovunque siano se il defunto vi ha risieduto almeno 10 degli ultimi 20 anni; altrimenti solo i beni situati lì.'};
function lex(){const r=$('resi').value,nat=LAWS.filter(j=>$('n'+j).checked),x=$('sc').value,ok=x&&nat.includes(x),l=ok?x:r,gb=r==='GB';
 const why=x&&!ok?'La scelta non vale: si può scegliere solo la legge di una propria cittadinanza.':ok?'La scelta della legge nazionale nel testamento prevale sulla residenza.':'Senza scelta valida conta la residenza abituale.';
 $('lex').innerHTML=(gb?`<h3>${_('Dipende da dove sono i beni')}</h3><p>${_('Il Regno Unito non applica il Regolamento. Per un giudice inglese i beni mobili seguono la legge del domicile, gli immobili quella del Paese in cui si trovano.')}</p><p>${_('In Italia, Francia e Lussemburgo si parte invece dal Regolamento.')} ${_(why)} ${ok?_(LEXT[l])+'.':_('La legge inglese può però rinviare a quella del Paese in cui si trova l\'immobile.')}</p>`
 :`<h3>${_(LEXT[l])}</h3><p>${_(why)} ${_('Vale per tutti i beni, ovunque siano.')} ${_('Per gli immobili in Inghilterra e Galles, un giudice inglese applica comunque la legge inglese.')}</p>`)
 +(l==='GB'?`<p>${_('Se ci sono beni in Francia, i figli esclusi possono chiedere lì la quota che la legge francese riserva loro (art. 913).')}</p>`:'')
 +`<p><b>${_('Le imposte seguono regole proprie.')}</b> ${_(FISC[r])}</p>`}
const all=()=>{form();out();srcs()};
const setJ=j=>{s.J=j;try{history.replaceState(null,'',HASH[j])}catch{}all()};
for(const j of LAWS)$('j'+j).onclick=()=>setJ(j);
$('go').onclick=e=>{e.preventDefault();$('rT').scrollIntoView({block:'start'})};
$('f').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const q=b.dataset;
 if(q.s){const[k,i]=q.s.split('-'),d=+q.d;if(i!==undefined)s[k][i]=Math.min(5,Math.max(1,s[k][i]+d));else{const m=STEP.find(x=>x[0]===k)[2];if(Array.isArray(s[k])){if(d>0&&s[k].length<m)s[k].push(1);if(d<0)s[k].pop()}else s[k]=Math.min(m,Math.max(0,s[k]+d))}all()}
 else if(q.del){s.dons.splice(+q.del,1);all()}
 else if(q.c){const n=+q.c;if(n<0){s={...structuredClone(DEF),...s.prev}}else{const prev=s.prev||(({prev,...o})=>o)(structuredClone(s));s={...structuredClone(DEF),dons:[],J:s.J,...structuredClone(CASES[n].s),cs:n,prev}}all()}
 else if(q.w){s.aH=s.aI='';s.will=q.w==='law'?Object.fromEntries(Object.entries(calc(s,s.J).sh).map(([i,v])=>[i,Math.round(v*1e4)/100])):maxTo(s,s.J,q.w);if(q.w==='C'&&CIVIL(s.J))s.wusu=true;all()}});
$('addD').onclick=()=>{s.dons.push({to:s.kids?'F1':'T',val:50000,mode:'ord',imm:false});all()};
$('reset').onclick=()=>{s={...structuredClone(DEF),J:s.J,...structuredClone(EMPTY)};all()};
$('f').addEventListener('input',e=>{const x=e.target,q=x.dataset;
 if(q.i!==undefined){const d=s.dons[+q.i];d[q.k]=q.k==='y'?Math.min(99,num(x.value)):q.k==='val'?num(x.value):q.k==='imm'?x.checked:x.value}
 else if(q.p)s.will[q.p]=Math.min(100,Math.max(0,parseFloat(x.value.replace(',','.'))||0));
 else if(x.type==='checkbox'){s[x.id]=x.checked;if(x.id==='hasW'&&!Object.keys(s.will).length)s.will=Object.fromEntries(Object.entries(calc(s,s.J).sh).map(([i,v])=>[i,Math.round(v*1e4)/100]));if(x.id!=='wusu')return all()}
 else if(x.tagName==='SELECT'){s[x.id]=x.value;return all()}
 else if(x.id)s[x.id]=num(x.value);out()});
$('f').addEventListener('focusout',e=>{const x=e.target;if(x.inputMode==='numeric'&&x.id!=='age'){const n=num(x.value);x.value=n?n.toLocaleString(LOC[lang]):''}});
$('act').onchange=()=>{s.act=$('act').checked;out()};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(txt);$('copy').textContent=_('Copiato')}catch{$('copy').textContent=_('Copia non riuscita')}setTimeout(()=>$('copy').textContent=_('Copia riepilogo'),1800)};
for(const i of['resi','sc',...LAWS.map(j=>'n'+j)])$(i).onchange=lex;
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),warn=t=>$('warn').textContent=t&&_(t);
const flag=j=>{country=j;for(const k of LAWS)$('p'+k).setAttribute('aria-pressed',j===k);if(j)warn('')};
for(const j of LAWS)$('p'+j).onclick=()=>flag(j);
const enter=()=>{document.body.classList.remove('avvio');$('resi').value=s.J;try{history.replaceState(null,'',HASH[s.J])}catch{}all();lex();who();scrollTo(0,0)};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const add=(name,st)=>{const l=read(),n={id:uid(),name,s:st,t:Date.now()};l.push(n);const ok=write(l);return{n,ok}};
const free=n=>{const l=read().map(p=>p.name);let x=n,i=2;while(l.includes(x))x=n+' '+i++;return x};
$('pnew').onclick=()=>{const n=$('pname').value.trim();if(!country)return warn('Prima scegli il Paese.');if(!n){warn('Scrivi un nome per il profilo.');return $('pname').focus()}
 s={...structuredClone(DEF),...structuredClone(EMPTY),J:country};const a=add(free(n),s);priv=false;cur=a.n.id;okSave=a.ok;$('pname').value='';enter()};
$('pname').onkeydown=e=>{if(e.key==='Enter')$('pnew').click()};
$('ppriv').onclick=()=>{if(!country)return warn('Prima scegli il Paese.');priv=true;cur=null;s={...structuredClone(DEF),...structuredClone(EMPTY),J:country};enter()};
let ask=null,ren=null;
function plist(){const l=read().sort((a,b)=>(b.t||0)-(a.t||0));$('plist').innerHTML=l.length?`<h2>${_('Profili salvati')}</h2>`+l.map(p=>{const d=new Date(+p.t||0),i=esc(p.id);return`<div class="pf">${ren===p.id?`<div class="nm"><input type="text" id="rn" maxlength="40" value="${esc(p.name)}" aria-label="${_('Nuovo nome')}"><button type="button" class="go" data-a="rs" data-id="${i}">${_('Salva nome')}</button></div>`:`<b>${esc(p.name)}</b> <span class="s">${_(NAME[p.s?.J]||'Italia')} · ${d.toLocaleDateString(LOC[lang])}</span><div class="nm"><button type="button" class="go" data-a="open" data-id="${i}">${_('Apri')}</button><button type="button" class="gh" data-a="ren" data-id="${i}">${_('Rinomina')}</button><button type="button" class="gh" data-a="exp" data-id="${i}">${_('Esporta')}</button><button type="button" class="gh" data-a="del" data-id="${i}">${_(ask===p.id?'Conferma eliminazione':'Elimina')}</button></div>`}</div>`}).join(''):''}
const show=()=>{ask=ren=null;$('pout').innerHTML='';warn('');plist();flag(country||'');document.body.classList.add('avvio');scrollTo(0,0)};
$('back').onclick=()=>{if(priv&&$('back').dataset.ok!=='1'){$('back').dataset.ok='1';$('back').textContent=_('Esci e cancella i dati');setTimeout(()=>{$('back').dataset.ok='';$('back').textContent=_('Profili e Paese')},4000);return}
 $('back').dataset.ok='';$('back').textContent=_('Profili e Paese');save();country=s.J;if(priv){priv=false;s=structuredClone(DEF)}cur=null;show()};
const dl=(async()=>window.claude?.use?await window.claude.use('downloads'):null)().catch(()=>null);
async function exp(p){const data=JSON.stringify({app:'eredita',v:1,name:p.name,s:p.s}),fn='profilo-'+(p.name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'eredita')+'.json';
 const txt=()=>{$('pout').innerHTML=`<p class="s">${_('Il download non è disponibile qui. Copia questo testo in un file con estensione .json:')}</p><textarea id="ptxt" readonly></textarea>`;$('ptxt').value=data;$('ptxt').select();$('ptxt').scrollIntoView({block:'center'})};
 if(window.claude?.use){const d=await Promise.race([dl,new Promise(r=>setTimeout(r,4000,null))]);if(!d)return txt();try{await d.save({filename:fn,data});warn('Profilo esportato. Il file contiene i dati in chiaro.')}catch{txt()}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=fn;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);warn('Profilo esportato. Il file contiene i dati in chiaro.')}
$('plist').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=b.dataset.id,l=read(),p=l.find(x=>x.id===i);if(!p)return plist();
 switch(b.dataset.a){case'open':load(p.s);priv=false;cur=i;enter();break;
 case'ren':ren=i;ask=null;plist();$('rn').focus();break;
 case'rs':{const n=$('rn').value.trim();ren=null;if(n&&n!==p.name){p.name=free(n);write(l)}plist();break}
 case'exp':exp(p);break;
 case'del':if(ask===i){ask=null;write(l.filter(x=>x.id!==i))}else ask=i;plist()}};
$('pfile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>2e5)throw 0;const o=JSON.parse(await f.text());if(o.app!=='eredita'||!o.s)throw 0;const a=add(free(String(o.name||_('Profilo importato')).slice(0,40)),clean(o.s));plist();warn(a.ok?'Profilo importato: lo trovi qui sotto.':'Importato, ma questo browser non permette di salvarlo.')}catch{warn('Questo file non è un profilo valido.')}e.target.value=''};
// Sources: each line of sources.json with its verification state
const law=(x,J)=>{const n=(x.match(/(?:artt?|s)\.\s(\d+)/)||[])[1],l=n&&SOURCES.find(z=>z.J===J&&z.a?.includes(n))?.url;return l?` <a href="${l}">${_('fonte')}</a>`:''};
const KIND={L:'Testo di legge',U:'Fonte ufficiale',S:'Fonte secondaria',D:'Da confermare'};
function srcs(){$('srcs').innerHTML=SOURCES.filter(x=>x.J===s.J||x.J==='*').map(x=>`<div class="pv ${x.k==='D'?'x':''}"><div><b>${_(x.t)}</b><p>${esc(x.ref)}${x.url?` · <a href="${esc(x.url)}">${_('Apri la fonte')}</a>`:''}</p></div><span class="tag">${_(KIND[x.k])}</span></div>`).join('');$('srcd').textContent=_('Ultimo controllo: {0}. Versione {1}.',new Date(CHECKED+'T12:00').toLocaleDateString(LOC[lang]),VERSION)}
const repText=()=>{const o=$('rtype');return['['+o.options[o.selectedIndex].text+'] '+$('rmsg').value.trim(),'','v'+VERSION+' · '+s.J+' · '+lang,...($('rinc').checked?['```json',JSON.stringify((({prev,...o})=>o)(s)),'```']:[])].join('\n')};
$('rcopy').onclick=async()=>{if(!$('rmsg').value.trim()){$('rst').textContent=_('Scrivi prima cosa non torna.');return $('rmsg').focus()}try{await navigator.clipboard.writeText(repText());$('rst').textContent=_('Copiata. Ora incollala in un messaggio a chi gestisce l\'app.')}catch{$('rout').hidden=false;$('rout').value=repText();$('rout').select();$('rst').textContent=_('Copia questo testo e invialo a chi gestisce l\'app.')}};
if(REPO){$('rgh').hidden=false;$('rgh').href=REPO+'/issues/new/choose'}
// Fixed texts of the page: remember the Italian original, then translate
const fixed=[];{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode,k=n.data.trim();if(k&&!/SCRIPT|STYLE/.test(n.parentNode.nodeName)&&!n.parentNode.closest('[data-raw]'))fixed.push([v=>n.data=n0.replace(k,()=>v),k]);const n0=n.data}
 document.querySelectorAll('[placeholder],[aria-label]').forEach(x=>{for(const a of['placeholder','aria-label'])if(x.hasAttribute(a)&&x.getAttribute(a)!=='0')fixed.push([v=>x.setAttribute(a,v),x.getAttribute(a)])})}
function setLang(l,keep){lang=LOC[l]?l:'en';document.documentElement.lang=lang;for(const[f,k]of fixed)f(_(k));document.title=_('Calcolatore eredità e legittima');
 document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));pod();
 if(document.body.classList.contains('avvio')){plist();warn('')}else{all();lex();who()}
 if(keep&&!priv)try{localStorage.setItem('eredita-lingua',lang)}catch{}}
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang,1));
const boot=d=>{{let l=d?.lang;try{l=l||localStorage.getItem('eredita-lingua')}catch{}setLang(l||(navigator.language||'en').slice(0,2).toLowerCase())}try{const old=localStorage.getItem(KEY);if(old){const c=clean(JSON.parse(old));if(!c||add(free(_('I miei dati')),c).ok)localStorage.removeItem(KEY)}}catch{}
 if(d?.s&&d.in&&(d.priv||read().some(p=>p.id===d.cur))){load(d.s);priv=!!d.priv;cur=priv?null:d.cur;return enter()}
 country=d?.country||byHash()||'';show();if(d?.nm)$('pname').value=d.nm};
addEventListener('hashchange',()=>{const j=byHash();if(!document.body.classList.contains('avvio')&&j){s.J=j;all()}});
window.claude?.hot?.snapshot?.(()=>({s,lang,cur,priv,country,in:!document.body.classList.contains('avvio'),nm:$('pname').value}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
let lw=0;const ro=new ResizeObserver(()=>{const w=$('tree').clientWidth;if(w&&w!==lw){lw=w;out()}});ro.observe($('tree'));
