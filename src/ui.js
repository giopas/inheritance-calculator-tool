// Language: the keys are the English sentences, i18n.json holds [Italian, French]
const LOC={it:'it-IT',en:'en-GB',fr:'fr-FR'},SPEAKS={IT:'it',LU:'fr',FR:'fr',GB:'en'};let lang='en';const miss=window.__miss=new Set();
const _=(k,...a)=>{let x=k;if(lang!=='en'){let d=I18N[k];if(!d&&!a.length){const m=k.match(/[A-H]\d+|\d+/);if(m&&I18N[k.replace(m[0],'{0}')]){d=I18N[k.replace(m[0],'{0}')];a=[m[0]]}}if(d)x=d[lang==='it'?0:1];else if(/[a-zà-ù]{2}/i.test(k))miss.add(k)}return x.replace(/\{(\d)\}/g,(m,i)=>a[i]??m)};
const $=i=>document.getElementById(i),eur=v=>Math.round(v).toLocaleString(LOC[lang],{useGrouping:'always'})+'\u00a0'+(s.J==='GB'?'£':'€'),num=v=>+String(v).replace(/[^\d]/g,'')||0;
const pct=v=>(v*100).toLocaleString(LOC[lang],{maximumFractionDigits:1})+'%';
const frac=v=>{if(v<1e-6)return'0';if(v>1-1e-6)return _('all');for(let d=2;d<=144;d++){const n=Math.round(v*d);if(n&&Math.abs(v-n/d)<1e-7)return n+'/'+d}return pct(v)};
// the four laws: name, address of the view, flag-free
const LAWS=['IT','LU','FR','GB'],NAME={IT:'Italy',LU:'Luxembourg',FR:'France',GB:'England and Wales'},HASH={IT:'#italy',LU:'#luxembourg',FR:'#france',GB:'#england'},byHash=()=>LAWS.find(j=>HASH[j]===location.hash);
const DEF={J:'IT',part:'spouse',kids:2,dk:[],par:0,gra:0,sib:0,half:0,ds:[],rel:false,reg:'own',home:400000,imm:0,mov:200000,deb:0,chome:0,cimm:0,pc:true,est:0,age:55,opt:'usu',dons:[{to:'F1',val:100000,mode:'ord',imm:false}],hasW:false,will:{},wusu:false,act:false,aH:'',aI:'',minor:false,cs:-1,prev:null,mix:false,tnrb:false};
// PK holds the profiles; the older names are read once, so nobody loses a profile
const PK='inheritance-profiles',OLD_PK='eredita-profili-v2',KEY='eredita-v1',APPS=['inheritance-calculator-tool','eredita'];let s={...structuredClone(DEF)};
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
function who(){$('who').textContent=priv?_('Private mode: nothing is saved'):_('Profile')+': '+nameOf()+' · '+_(okSave?'saved in this browser':'could not be saved, use Export')}
const STEP=[['kids','Living children',8],['dk','Children who died leaving descendants',4],['par','Living parents',2],['gra','Living grandparents',4],['sib','Brothers and sisters',6],['half','Half-siblings',4],['ds','Siblings who died leaving children',3]];
const stp=(id,l,v,sub)=>`<div class="r"><span>${sub?`<small>${l}</small>`:l}</span><div class="st"><button type="button" id="m-${id}" data-s="${id}" data-d="-1" aria-label="${_('Less')}: ${l}">−</button><output>${v}</output><button type="button" id="p-${id}" data-s="${id}" data-d="1" aria-label="${_('More')}: ${l}">+</button></div></div>`;
const opts=(a,v)=>a.map(([k,l])=>`<option value="${k}"${k===v?' selected':''}>${_(l)}</option>`).join('');
function form(){const J=s.J,foc=document.activeElement?.id;
 $('part').innerHTML=opts([['none','Nobody, or divorced'],['spouse',{IT:'Spouse or civil union',GB:'Spouse or civil partner'}[J]||'Spouse'],['p3',{IT:'Unmarried partner',LU:'Registered partner for 3 years or more',FR:'Pacs partner',GB:'Living together for at least 2 years'}[J]],...(J==='IT'?[]:[['coh',{LU:'Unmarried partner, or registered for under 3 years',FR:'Unmarried partner',GB:'Living together for less than 2 years'}[J]]])],J==='IT'&&s.part==='coh'?'p3':s.part);
 $('fam').innerHTML=STEP.map(([k,l])=>{const v=s[k],a=Array.isArray(v);return stp(k,_(l),a?v.length:v)+(a?v.map((n,i)=>stp(k+'-'+i,_(k==='dk'?'Children of “deceased child {0}”':'Children of “deceased sibling {0}”',k==='dk'?L[i]:L[7-i]),n,1)).join(''):'')}).join('');
 $('rel').checked=s.rel;$('minor').checked=s.minor;$('minR').style.display=(J==='IT'||J==='GB'||J==='FR')&&s.kids?'':'none';cases();const sp=s.part==='spouse';
 $('regR').style.display=sp&&J!=='GB'?'':'none';
 $('reg').innerHTML=opts([['own','I enter only the deceased\'s share'],['com','Community property: half counts']],s.reg);
 for(const k of['home','imm','mov','deb','chome','cimm','est'])$(k).value=s[k]?s[k].toLocaleString(LOC[lang]):'';$('age').value=s.age;
 $('pc').checked=s.pc;$('opt').value=s.opt;$('hasW').checked=s.hasW;$('act').checked=s.act;
 $('oIT').style.display=J==='IT'?'':'none';$('oLU').style.display=J==='LU'?'':'none';$('mix').checked=s.mix;$('tnrb').checked=s.tnrb;$('curr').textContent=_(J==='GB'?'Amounts in pounds.':'Amounts in euros.');
 $('mixR').style.display=J==='FR'&&sp&&(s.kids||s.dk.length)?'':'none';$('tnR').style.display=J==='GB'?'':'none';
 const lk=CIVIL(J)&&sp&&(s.kids||s.dk.length);$('ageR').style.display=lk?'':'none';$('optR').style.display=lk&&!s.hasW&&!(J==='FR'&&s.mix)?'':'none';
 if(lk)$('opt').innerHTML=opts(J==='FR'?[['usu','Life interest in everything'],['part','1/4 outright']]:[['usu','Usufruct of the home (default)'],['part','A child\'s share, minimum 1/4']],s.opt);
 const P=calc(s,J).P,po=P.filter(p=>p.id!=='R').map(p=>[p.id,p.label]);
 s.dons=s.dons.filter(d=>po.some(p=>p[0]===d.to));
 $('dons').innerHTML=s.dons.map((d,i)=>`<div class="don"><select id="dt${i}" data-i="${i}" data-k="to" aria-label="${_('To whom')}">${opts(po,d.to)}</select><input type="text" inputmode="numeric" id="dv${i}" data-i="${i}" data-k="val" aria-label="${_('Value')}" value="${d.val?d.val.toLocaleString(LOC[lang]):''}">${J==='GB'?'':`<select class="w" id="dm${i}" data-i="${i}" data-k="mode" aria-label="${_('Type of gift')}">${opts(J==='IT'?[['ord','Ordinary, counts in the division'],['pre','Exempt from collation'],['imp','Exempt from collation and from the reserved share']]:[['ord',J==='FR'?'Counted against the share (en avancement de part successorale)':'Brought into account (en avancement d\'hoirie)'],['pre',J==='FR'?'On top of the share (hors part successorale)':'On top of the share (par préciput et hors part)']],CIVIL(J)&&d.mode==='imp'?'pre':d.mode)}</select>`}${J==='FR'||J==='GB'?`<label class="w yr">${_('Full years between gift and death')}<input type="text" inputmode="numeric" id="dy${i}" data-i="${i}" data-k="y" value="${d.y||0}"></label>`:''}<label class="ck"><input type="checkbox" id="di${i}" data-i="${i}" data-k="imm"${d.imm?' checked':''}> ${_('It is real estate')}</label><button type="button" class="btn" id="dx${i}" data-del="${i}">${_('Delete')}</button></div>`).join('');
 const wp=P.filter(p=>p.id!=='R');for(const k of['aH','aI'])if(!wp.some(p=>p.id===s[k]))s[k]='';
 const asg=(k,l)=>`<div class="r"><label for="${k}">${_(l)}</label><select id="${k}">${opts([['','Follows the percentages'],...wp.map(p=>[p.id,p.label])],s[k])}</select></div>`;
 $('will').innerHTML=!s.hasW?`<p class="s">${_('Without a will, the statutory shares apply.')}</p>`:`<p class="s">${_('Pick a template, or assign the properties and split the rest by percentage. Whatever is missing from 100 follows the law.')}</p><div class="pre"><button type="button" data-w="law">${_('As the law provides')}</button>${wp.filter(p=>/C|P|T|E/.test(p.id[0])||p.id==='F1').map(p=>`<button type="button" data-w="${p.id}">${_('Maximum to')}: ${p.kind==='third'?_('a third party'):_(p.label)}</button>`).join('')}</div>`+asg('aH','The family home goes to')+asg('aI','Other property goes to')+`<p class="s">${_('The rest, by percentage:')}</p>`+wp.map(p=>`<div class="r"><label for="w-${p.id}">${_(p.label)}</label><input type="text" inputmode="decimal" id="w-${p.id}" data-p="${p.id}" value="${s.will[p.id]?String(s.will[p.id]).replace('.',lang==='en'?'.':','):''}" placeholder="0" style="flex:0 0 90px"><span style="flex:none">%</span></div>`).join('')+(lk?`<label class="ck"><input type="checkbox" id="wusu"${s.wusu?' checked':''}> ${_('In addition, usufruct of everything else to the spouse')}</label>`:'');
 if(foc&&$(foc))$(foc).focus({preventScroll:true})}
function tree(c,A){const v=$('tree'),W=v.clientWidth||340,g=k=>c.P.filter(p=>k.includes(p.kind));
 const me={id:'me',me:1,sh:'Deceased'},rows=[g(['parent','grand']),[...g(['sib','half','nephew']),me,...g(['spouse','p3','coh'])],g(['child','gchild'])].map((r,i)=>[i,r]).filter(x=>x[1].length);
 const H=78,gap=34;let o='',pos={};const tot=c.net||1;
 rows.forEach(([lv,r],ri)=>{const w=Math.min(132,(W-6*(r.length-1))/r.length),x0=(W-(w*r.length+6*(r.length-1)))/2,y=ri*(H+gap);r.forEach((p,i)=>pos[p.id]={x:x0+i*(w+6),y,w,p,lv})});
 const h=rows.length*(H+gap)-gap;v.setAttribute('viewBox',`0 0 ${W} ${h}`);v.setAttribute('height',h);
 const m=pos.me,ln=(d,a)=>o+=`<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${a||.45}" stroke-width="1.5"/>`;
 for(const i in pos){const q=pos[i];if(q.lv===0)ln(`M${q.x+q.w/2} ${q.y+H}v${gap/2}H${m.x+m.w/2}V${m.y}`);if(q.lv===2)ln(`M${q.x+q.w/2} ${q.y}v${-gap/2}H${m.x+m.w/2}V${m.y+H}`);if(q.p.id==='C'||q.p.id==='P')ln(`M${m.x+m.w} ${m.y+H/2-3}H${q.x}M${m.x+m.w} ${m.y+H/2+3}H${q.x}`,.9)}
 const sb=Object.values(pos).filter(q=>/sib|half|nephew/.test(q.p.kind));if(sb.length){const top=m.y-gap/4;if(m.y)sb.forEach(q=>ln(`M${q.x+q.w/2} ${q.y}V${top}H${m.x+m.w/2}V${m.y}`));else ln(`M${sb.at(-1).x+sb.at(-1).w} ${m.y+H/2}H${m.x}`)}
 for(const i in pos){const{x,y,w,p}=pos[i],a=p.me?0:(A[i]||0)/tot,on=a>1e-4,big=w>74;
  o+=`<rect x="${x+1}" y="${y+1}" width="${w-2}" height="${H-2}" rx="${p.me?H/2:8}" fill="${p.me?'#ff7d5c':on?'#f8d3e6':'none'}" stroke="${p.me?'#ff7d5c':on?'#f8d3e6':'#fff'}" stroke-opacity="${on||p.me?1:.5}" ${on||p.me?'':'stroke-dasharray="4 4"'}/>`;
  const col=p.me||on?'#3b1236':'#fff',cx=x+w/2,T=(yy,t,z,b)=>`<text x="${cx}" y="${y+yy}" text-anchor="middle" fill="${col}" font-size="${z}" font-weight="${b||500}">${t}</text>`;
  if(p.me)o+=T(44,big?_('Deceased'):'†',15,700);else{const usu=p.id==='C'&&!on&&c.rights.some(r=>r.v);o+=T(28,_(p.sh),big?14:12)+T(54,on?pct(a):usu?_('usufr.'):big?_('excluded'):'–',big?(on?20:14):12,on?700:500)}}
 v.innerHTML=o}
const TD={IT:[
 ['When it takes effect','Only on death. It can always be changed or revoked.','Immediately, and in principle it cannot be undone.'],
 ['Form','Holographic (handwritten, dated and signed), public or secret.','Notarial deed with two witnesses, except for gifts of modest value.'],
 ['Reserved share (legittima)','It must be respected. If infringed, the will stands until someone brings a claim.','It still counts: lifetime gifts do not get around the reserved share.'],
 ['Tax','4% above 1 million each for spouse and direct line; 6% above €100,000 for siblings; 6% other relatives; 8% everyone else.','Same rates and allowances. The inheritance allowance is separate: neither erodes the other.'],
 ['Home','Mortgage tax 2% and cadastral tax 1%, or €200 each with first-home relief.','Same taxes. Since 18 December 2025, someone who buys from the recipient no longer risks having to return the property: the protected heir is owed money.'],
 ['Advance agreements between heirs','Prohibited (succession agreements, art. 458 Civil Code).','Exception: the family pact for passing on a business.']],
LU:[
 ['When it takes effect','Only on death. It can always be changed or revoked.','Immediately, and in principle it cannot be undone.'],
 ['Form','Handwritten, notarial or sealed.','Notarial deed. Case law accepts manual gifts of movable property.'],
 ['Reserve','Protects descendants only. The spouse can be excluded.','Counts towards the reserve, as in Italy.'],
 ['Tax','Zero in the direct line within the statutory share, and for a spouse or partner of 3 years. Beyond the statutory share, children pay 2.5% or 5% plus a surcharge.','Paid straight away: 1.8% to children (2.4% if on top of their share), 4.8% to a spouse, 6% to siblings, 14.4% to unrelated people.'],
 ['Home','No tax between parents and children within the statutory share.','Plus 1% transcription duty. In Luxembourg City a surcharge of 50% of the duties may apply, with exemptions including single-family houses.'],
 ['Protecting the spouse','Up to the disposable share outright plus the usufruct of the rest.','Alternatively, a marriage contract with universal community and allocation to the survivor.']],
FR:[
 ['When it takes effect','Only on death. It can always be changed or revoked.','Immediately, and in principle it cannot be undone.'],
 ['Form','Handwritten, notarial or sealed.','Notarial deed. Cash and movable items can be handed over directly (don manuel), and must be declared.'],
 ['Reserve','Protects descendants and, if there are none, the spouse.','Still counts: giving in one\'s lifetime does not get around the reserved share.'],
 ['Tax','Zero for a spouse or Pacs partner. Children: €100,000 tax-free each, then 5 to 45%. Siblings: €15,932, then 35 and 45%. Unrelated people: 60%.','Same rates. The tax-free amounts renew every 15 years: €100,000 per child, €80,724 for a spouse or Pacs partner.'],
 ['Home','20% off the taxable value if the spouse, Pacs partner or a minor child also lives there.','Giving the bare ownership and keeping the life interest lowers the taxed value, depending on age.'],
 ['Protecting the spouse','Up to the free share outright plus a life interest in the rest, or 1/4 outright and 3/4 as a life interest, or a life interest in everything.','A gift between spouses that takes effect on death (donation au dernier vivant) has the same effect, before a notary.']],
GB:[
 ['When it takes effect','Only on death. It can always be changed or revoked.','Immediately, and in principle it cannot be undone.'],
 ['Form','In writing and signed before two witnesses present together. A witness cannot inherit under it.','Cash only has to be handed over. Property needs a registered deed.'],
 ['Reserved share','There is none. Family and partners can still ask the court for reasonable provision.','The court can take it into account if it was made to defeat such claims.'],
 ['Tax','40% above £325,000. Up to £175,000 more is tax-free if the home goes to descendants. Zero between spouses and for charities.','Zero if you live 7 more years. Before that it uses up the £325,000 threshold; above it, the rate falls from the third year.'],
 ['Home','The extra threshold shrinks if the estate is above £2 million.','If you go on living there without paying a market rent, it is still taxed as part of the estate.'],
 ['Protecting the spouse','Thresholds not used by the first spouse pass to the second.','Gifts between spouses resident in the United Kingdom are exempt.']]};
const LIM={IT:['The home and other property can be assigned as blocks, not single items. Bare ownership and usufruct left by will, trusts and life insurance are not calculated.','The charity is treated as exempt: this holds only for bodies covered by the exemption.','The 1.5 million allowance for severely disabled heirs, exempt government bonds and business reliefs are not calculated.','A spouse found at fault in a legal separation does not inherit: choose "Nobody". They may only get an allowance if already receiving maintenance.','Collation is applied only when there is no will.','From 2027 a new consolidated act moves the tax rules without changing rates or allowances. The final text of the 2027 budget law still has to be checked.'],
LU:['The home and other property can be assigned as blocks. Universal community with full allocation, companies and life insurance are not handled.','Children from another union can challenge matrimonial advantages exceeding what spouses may leave each other (art. 1527).','The value of the usufruct uses the age scale for registration duties: it is indicative.','Half-siblings are all assumed to be on the same side.','Property outside Luxembourg is not taxed here, but usually is in the country where it is located.','Luxembourg City\'s surcharge on gifts is not included.'],
FR:['The home and the other property can each be assigned as a block. Universal community of property, companies and life insurance are not handled.','With no children or parents, half of the assets inherited or received from the parents goes back to the siblings (art. 757-3): this is not calculated.','If only one parent is alive and there are no siblings, grandparents on the other side may get half: this is not calculated.','For nephews and nieces who inherit by law, the sibling\'s tax-free amount is used, divided among them.','Heirs with a disability and siblings who lived together have more favourable rules, which are not calculated.','Gift tax does not include the special exemptions for cash, which change in 2027.','Other relatives pay 55% up to the fourth degree, as here, and 60% beyond.'],
GB:['This covers England and Wales. Scotland and Northern Ireland have different rules.','Assets held together as joint tenants pass straight to the other owner: leave them out.','Personal belongings go to the spouse on top of the £322,000: here they are part of the total.','Exemptions for small gifts, such as the £3,000 a year, are not calculated.','Businesses, farmland, trusts and pensions have their own rules, not calculated here. Pensions become taxable from April 2027.','The spouse exemption is limited if the one receiving is not a long-term UK resident.']};
const CASES=[
 ['The brother who overspends','2:42','Child 1 is the brother who overspends. With €250,000 the will can go down from €83,333 to €62,500, no further. Try removing the will.',{part:'spouse',kids:2,home:150000,mov:100000,hasW:true,will:{C:33.33,F1:25,F2:41.67}}],
 ['Unmarried couple with a daughter','16:35','Without a will, everything goes to the daughter. With one child, up to half can be left to the partner: turn on the will and choose “Maximum to: Unmarried partner”.',{part:'p3',kids:1,minor:true,home:300000,mov:200000}],
 ['Married, children under 18','31:12','The home goes entirely to the spouse and the cash to the children, so no property is co-owned with minors. It works only if the cash covers the children\'s reserved share.',{part:'spouse',kids:2,minor:true,home:250000,mov:250000,hasW:true,aH:'C',will:{F1:50,F2:50}}],
 ['Married without children','31:40','The spouse does not get everything: 66.7%, then 25% to the parents and 8.3% to the siblings. With a will the spouse can reach 75%.',{part:'spouse',kids:0,par:2,sib:2,home:300000,mov:200000}],
 ['Several homes, several heirs','32:59','One home each, and the cash evens out the difference. No property is co-owned.',{part:'none',kids:2,home:300000,imm:200000,mov:100000,hasW:true,aH:'F1',aI:'F2',will:{F2:100}}]
].map(([t,m,n,s])=>({t,m,n,s}));
function cases(){$('cb').innerHTML=CASES.map((c,i)=>`<button type="button" id="c${i}" data-c="${i}" aria-pressed="${s.cs===i}">${_(c.t)}</button>`).join('');$('cn').innerHTML=s.cs>=0&&CASES[s.cs]?`<div class="msg"><b>${_('Minute')} ${CASES[s.cs].m}.</b> ${s.J!=='IT'?_('This comment refers to Italian law.')+' ':''}${_(CASES[s.cs].n)}</div>${s.prev?`<button type="button" class="btn" id="cx" data-c="-1">${_('Back to my data')}</button>`:''}`:''}
const POD=[
 ['x','8:06','For the reserved share, property is valued at its cadastral value','Market value on the date of death counts (Cass. 26011/2026). Cadastral value is only for taxes. Using it risks infringing the reserved share without noticing.'],
 ['x','8:40','With bare ownership, the brother cannot dispose of the home','Bare ownership can be sold. The reserved share also cannot be burdened (art. 549), and in some cases the heir can demand it in full ownership (art. 550).'],
 ['x','26:24','Charities pay 8%','The State, registered third-sector bodies and recognised public-benefit foundations or associations are exempt. The 8% applies to friends and unmarried partners.'],
 ['p','30:44','An unmarried partner can be left 33% if there are children','It is 33% with two or more children. With one child it is 50%, with only parents 66.7%, with no protected heirs 100%.'],
 ['p','17:32','A minor\'s inheritance is frozen and a guardian decides','As a rule the surviving parent manages it, even if unmarried. The guardianship judge authorises exceptional acts, such as selling a home. A guardian is needed if both parents are missing.'],
 ['p','23:01','No tax at all on €500,000','No inheritance tax. If there is a home, mortgage and cadastral taxes remain: €400 with first-home relief, otherwise 3% of cadastral value.'],
 ['p','3:58','There is no complete solution for someone who squanders','One tool is missing: partial incapacitation for prodigality, ordered by a court (art. 415). A support administrator is not appointed merely because someone overspends.'],
 ['p','11:50','Entrust the extra money to the responsible child','The informal agreement is not enforceable: if they do not pay, the brother cannot claim it in court (art. 627).'],
 ['p','12:18','No tool against a child who mistreats their parents','Generally true, but in serious cases a person can be declared unworthy to inherit (art. 463).'],
 ['p','6:16','Without children, siblings step in','They step in as heirs, not as protected heirs. The episode says so correctly later, at 32:59.'],
 ['o','4:37','Spouse and two children: one third each','Correct. On €250,000 that is €83,333, not €82,500.'],
 ['o','6:16','With a will: 25% disposable and 25% to each child','Correct: €62,500 out of €250,000.'],
 ['o','9:36','Debts are deducted and gifts added','Correct. Gifts of cash count at face value.'],
 ['o','13:33','A handwritten will, dated and signed, is free','Correct. After death, however, a notary must publish it, which costs money.'],
 ['o','22:32','Allowances and rates: 1 million and 4%, 100,000 and 6%, 6%, 8%','Correct.'],
 ['o','28:23','The allowance applies twice, for gifts and for inheritance','Correct: the two allowances are now independent.'],
 ['o','32:09','Married without children: 66%, 25%, 8.33%','Correct if there are both parents and siblings. With only one of the two groups, it takes one third.'],
 ['o','33:25','Selling a co-owned home needs unanimity','Correct for the whole property. You can sell your own share, offering it to the co-heirs first.']];
const pod=()=>$('pod').innerHTML=[['x','To correct'],['p','Needs nuance'],['o','Confirmed']].map(([k,l])=>`<h3>${_(l)}</h3>`+POD.filter(x=>x[0]===k).map(x=>`<div class="pv ${k}"><span>${x[1]}</span><div><b>${_(x[2])}</b><p>${_(x[3])}</p></div></div>`).join('')).join('');
let txt='';
function out(){const J=s.J,c=calc(s,J),nl=Object.keys(c.les).length,A=s.act&&nl?c.fin:c.est,t=tax(s,J,c,A),cutTo={};
 if(s.act)c.dons.forEach((d,i)=>cutTo[d.to]=(cutTo[d.to]||0)+c.cut[i]);
 for(const j of LAWS)$('j'+j).setAttribute('aria-pressed',J===j);
 tree(c,A);const nm=_({IT:'Reserved share (legittima)',GB:'Reserved share'}[J]||'Reserve (réserve)');
 $('key').innerHTML=[[eur(c.net),_('Net estate')],[eur(c.M-c.disp),nm+(c.dispF<1?' · '+frac(1-c.dispF):'')],[eur(c.disp),_('Freely disposable')+' · '+frac(c.dispF)]].map(k=>`<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join('');
 $('rT').textContent=_(!c.net&&!c.D?'Enter the family and the estate':nl?(s.act?'After the claim, everyone has their share':'A reserved share is infringed'):s.hasW?(J==='GB'?'This is what the will says':'The will respects the reserved shares'):'This is how the law divides it');
 let a='';if(c.scaled)a+=`<div class="msg bad">${_('The percentages add up to {0}: they have been scaled down to 100.',pct(c.sumW))}</div>`;
 for(const i in c.les)a+=`<div class="msg ${s.act?'':'bad'}">${_('{0}: {1} short of the reserved share of {2}.',_(c.by[i].label),eur(c.les[i]),eur(c.R[i]))}</div>`;
 if(nl)a+=`<p>${_(J==='IT'?'The infringement does not void the will or the gift: the heir concerned must bring a claim, as a rule within 10 years.':J==='FR'?'The provisions stand until someone acts. The claim must be started within 5 years of the death, or 2 years of discovery, and never after 10 (art. 921).':'The provisions stay valid if the protected heirs do not claim their share.')}</p>`;
 $('alerts').innerHTML=a;$('actR').style.display=nl?'':'none';
 const dn={};c.dons.forEach(d=>dn[d.to]=(dn[d.to]||0)+d.val);
 const list=c.P.filter(p=>A[p.id]>.5||dn[p.id]||c.R[p.id]);const mx=Math.max(1,...list.map(p=>Math.max((A[p.id]||0)+(dn[p.id]||0),c.R[p.id]||0)));
 $('res').innerHTML=(list.map(p=>{const e=A[p.id]||0,d=(dn[p.id]||0)-(cutTo[p.id]||0),r=c.R[p.id];return`<div class="p"><div class="h"><b>${_(p.label)}</b><b>${eur(e)}</b></div><div class="bar"><i style="width:${e/mx*100}%"></i><i class="d" style="left:${e/mx*100}%;width:${d/mx*100}%"></i>${r?`<u style="left:calc(${r/mx*100}% - 2px)"></u>`:''}</div><small>${c.net?_('{0} of the estate',pct(e/c.net)):''}${d>.5?' · '+_('{0} already given',eur(d)):''}${r?' · '+_('reserved share {0}',eur(r))+' ('+frac(c.rf[p.id])+')':' · '+_('no reserved share')}</small></div>`}).join('')||(c.net?`<p>${_('No heir entered: the estate goes to the State.')}</p>`:''))+c.rights.map(r=>`<div class="msg">${typeof r==='string'?_(r):`${_(r.t)} ${eur(r.v)}${_(', which burdens the others\' share.')} ${r.x?_(r.x):''}`}</div>`).join('');
 const rows=[...Object.keys(t.heir).map(i=>[_('Inheritance')+': '+_(c.by[i].label),t.heir[i]]),...(J==='IT'&&t.imm?[[_('Mortgage and cadastral taxes on inherited property'),t.imm]]:[]),...Object.keys(t.don).map(i=>[_('Gifts')+': '+_(c.by[i].label),t.don[i]])];
 const sum=t.th+t.td+t.imm;$('tax').innerHTML=rows.map(r=>`<div class="tot"><span>${r[0]}</span><b>${eur(r[1])}</b></div>`).join('')+`<div class="tot"><b>${_('Total')}</b><b>${eur(sum)}</b></div>`+(J==='GB'&&sum?`<small>${_('The estate normally pays the tax before it is divided. Here it is split among those receiving non-exempt assets.')}</small>`:'')+(J==='LU'&&c.dons.length?`<small>${_('Gift duties apply to deeds registered in Luxembourg.')}</small>`:'');
 $('why').innerHTML=c.why.map(x=>`<li>${_(x)}${law(x,J)}</li>`).join('');
 $('cmp').innerHTML=LAWS.map(j=>{const S={...s,part:j==='IT'&&s.part==='coh'?'p3':s.part},k=calc({...S,hasW:false,dons:[]},j),g=[['Spouse',['spouse']],['Children',['child','gchild']],['Ascendants',['parent','grand']],['Siblings',['sib','half','nephew']],['Relatives',['rel']]].map(([l,ks])=>[l,k.P.filter(p=>ks.includes(p.kind)).reduce((a,p)=>a+(k.sh[p.id]||0),0),k.P.filter(p=>ks.includes(p.kind)).reduce((a,p)=>a+(k.rf[p.id]||0),0)]);
  const seg=(a,q)=>`<div class="seg">${a.filter(x=>x[1]>1e-6).map(x=>`<i class="${x[2]?'q':''}" style="flex:${x[1]}">${_(x[0])}<br>${frac(x[1])}</i>`).join('')}</div>`;
  return`<div><h3>${_(NAME[j])}</h3><p class="s" style="margin-bottom:0">${_('Statutory shares')}</p>${seg(g.some(x=>x[1]>0)?g.map(x=>[x[0],x[1]]):[['State',1]])}<p class="s" style="margin-bottom:0">${_('Reserved and disposable shares')}</p>${seg([...g.map(x=>[x[0],x[2]]),['Freely disposable',k.dispF,1]])}${s.part==='spouse'&&k.n&&s.opt!=='part'&&(j==='LU'||j==='FR'&&!s.mix)?`<small>${_(j==='LU'?'The spouse gets the usufruct of the shared home.':'The spouse gets a life interest in the whole estate.')}</small>`:''}</div>`}).join('');
 $('tdT').textContent=_({IT:'Will or gift in Italy',LU:'Will or gift in Luxembourg',FR:'Will or gift in France',GB:'Will or gift in England and Wales'}[J]);$('td').innerHTML=TD[J].map(r=>'<tr>'+r.map((x,i)=>`<td data-l="${_(['','Will','Gift'][i])}">${_(x)}</td>`).join('')+'</tr>').join('');
 $('lim').innerHTML=LIM[J].map(x=>`<li>${_(x)}</li>`).join('');
 $('dk').textContent=(nl?_('Share infringed')+' · ':'')+_('Freely disposable')+' '+eur(c.disp)+' · '+_('Taxes')+' '+eur(sum);
 txt=[_({IT:'Simulation, Italian law',LU:'Simulation, Luxembourg law',FR:'Simulation, French law',GB:'Simulation, English law'}[J]),_('Net estate')+': '+eur(c.net),_('Freely disposable')+': '+eur(c.disp)+' ('+frac(c.dispF)+')',...list.map(p=>_(p.label)+': '+eur(A[p.id]||0)+(c.R[p.id]?' ('+_('reserved share {0}',eur(c.R[p.id]))+')':'')),_('Estimated taxes')+': '+eur(sum)].join('\n');save()}
const LEXT={IT:'Italian law applies',LU:'Luxembourg law applies',FR:'French law applies',GB:'English law applies'};
const FISC={LU:'A person resident in Luxembourg is taxed there on everything except property abroad. Italy, France and the United Kingdom still tax the assets located there.',IT:'A person resident in Italy is taxed in Italy on assets everywhere. The other countries still tax at least the property located there.',FR:'A person resident in France is taxed there on assets everywhere, unless a treaty says otherwise. France also taxes assets located there, and heirs who lived in France for at least 6 of the last 10 years.',GB:'The United Kingdom taxes assets everywhere if the deceased was resident there for at least 10 of the last 20 years; otherwise only assets located there.'};
function lex(){const r=$('resi').value,nat=LAWS.filter(j=>$('n'+j).checked),x=$('sc').value,ok=x&&nat.includes(x),l=ok?x:r,gb=r==='GB';
 const why=x&&!ok?'The choice is not valid: you can only choose the law of a nationality you hold.':ok?'Choosing your national law in the will overrides residence.':'Without a valid choice, habitual residence counts.';
 $('lex').innerHTML=(gb?`<h3>${_('It depends on where the assets are')}</h3><p>${_('The United Kingdom does not apply the Regulation. For an English court, movable assets follow the law of the domicile, and property follows the law of the country where it is.')}</p><p>${_('In Italy, France and Luxembourg the starting point is the Regulation.')} ${_(why)} ${ok?_(LEXT[l])+'.':_('English law may in turn refer to the law of the country where the property is.')}</p>`
 :`<h3>${_(LEXT[l])}</h3><p>${_(why)} ${_('It covers all assets, wherever they are.')} ${_('For property in England and Wales, an English court applies English law anyway.')}</p>`)
 +(l==='GB'?`<p>${_('If there are assets in France, children left out can claim there the share French law reserves to them (art. 913).')}</p>`:'')
 +`<p><b>${_('Taxes follow their own rules.')}</b> ${_(FISC[r])}</p>`}
const all=()=>{form();out();srcs()};
// choosing a law also sets its language, so names and references match the legal texts
const setJ=j=>{s.J=j;try{history.replaceState(null,'',HASH[j])}catch{}setLang(SPEAKS[j])};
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
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(txt);$('copy').textContent=_('Copied')}catch{$('copy').textContent=_('Copy failed')}setTimeout(()=>$('copy').textContent=_('Copy summary'),1800)};
for(const i of['resi','sc',...LAWS.map(j=>'n'+j)])$(i).onchange=lex;
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),warn=t=>$('warn').textContent=t&&_(t);
const flag=(j,pick)=>{country=j;if(pick)setLang(SPEAKS[j]);for(const k of LAWS)$('p'+k).setAttribute('aria-pressed',j===k);if(j)warn('')};
for(const j of LAWS)$('p'+j).onclick=()=>flag(j,1);
const enter=()=>{document.body.classList.remove('starting');$('resi').value=s.J;try{history.replaceState(null,'',HASH[s.J])}catch{}setLang(SPEAKS[s.J]);scrollTo(0,0)};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const add=(name,st)=>{const l=read(),n={id:uid(),name,s:st,t:Date.now()};l.push(n);const ok=write(l);return{n,ok}};
const free=n=>{const l=read().map(p=>p.name);let x=n,i=2;while(l.includes(x))x=n+' '+i++;return x};
$('pnew').onclick=()=>{const n=$('pname').value.trim();if(!country)return warn('Choose the country first.');if(!n){warn('Enter a name for the profile.');return $('pname').focus()}
 s={...structuredClone(DEF),...structuredClone(EMPTY),J:country};const a=add(free(n),s);priv=false;cur=a.n.id;okSave=a.ok;$('pname').value='';enter()};
$('pname').onkeydown=e=>{if(e.key==='Enter')$('pnew').click()};
$('ppriv').onclick=()=>{if(!country)return warn('Choose the country first.');priv=true;cur=null;s={...structuredClone(DEF),...structuredClone(EMPTY),J:country};enter()};
let ask=null,ren=null;
function plist(){const l=read().sort((a,b)=>(b.t||0)-(a.t||0));$('plist').innerHTML=l.length?`<h2>${_('Saved profiles')}</h2>`+l.map(p=>{const d=new Date(+p.t||0),i=esc(p.id);return`<div class="pf">${ren===p.id?`<div class="nm"><input type="text" id="rn" maxlength="40" value="${esc(p.name)}" aria-label="${_('New name')}"><button type="button" class="go" data-a="rs" data-id="${i}">${_('Save name')}</button></div>`:`<b>${esc(p.name)}</b> <span class="s">${_(NAME[p.s?.J]||'Italy')} · ${d.toLocaleDateString(LOC[lang])}</span><div class="nm"><button type="button" class="go" data-a="open" data-id="${i}">${_('Open')}</button><button type="button" class="gh" data-a="ren" data-id="${i}">${_('Rename')}</button><button type="button" class="gh" data-a="exp" data-id="${i}">${_('Export')}</button><button type="button" class="gh" data-a="del" data-id="${i}">${_(ask===p.id?'Confirm deletion':'Delete')}</button></div>`}</div>`}).join(''):''}
const show=()=>{ask=ren=null;$('pout').innerHTML='';warn('');plist();flag(country||'');document.body.classList.add('starting');scrollTo(0,0)};
$('back').onclick=()=>{if(priv&&$('back').dataset.ok!=='1'){$('back').dataset.ok='1';$('back').textContent=_('Leave and erase data');setTimeout(()=>{$('back').dataset.ok='';$('back').textContent=_('Profiles and country')},4000);return}
 $('back').dataset.ok='';$('back').textContent=_('Profiles and country');save();country=s.J;if(priv){priv=false;s=structuredClone(DEF)}cur=null;show()};
const dl=(async()=>window.claude?.use?await window.claude.use('downloads'):null)().catch(()=>null);
async function exp(p){const data=JSON.stringify({app:APPS[0],v:1,name:p.name,s:p.s}),fn='profile-'+(p.name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'inheritance')+'.json';
 const txt=()=>{$('pout').innerHTML=`<p class="s">${_('Downloads are not available here. Copy this text into a file ending in .json:')}</p><textarea id="ptxt" readonly></textarea>`;$('ptxt').value=data;$('ptxt').select();$('ptxt').scrollIntoView({block:'center'})};
 if(window.claude?.use){const d=await Promise.race([dl,new Promise(r=>setTimeout(r,4000,null))]);if(!d)return txt();try{await d.save({filename:fn,data});warn('Profile exported. The file is not encrypted.')}catch{txt()}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=fn;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);warn('Profile exported. The file is not encrypted.')}
$('plist').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=b.dataset.id,l=read(),p=l.find(x=>x.id===i);if(!p)return plist();
 switch(b.dataset.a){case'open':load(p.s);priv=false;cur=i;enter();break;
 case'ren':ren=i;ask=null;plist();$('rn').focus();break;
 case'rs':{const n=$('rn').value.trim();ren=null;if(n&&n!==p.name){p.name=free(n);write(l)}plist();break}
 case'exp':exp(p);break;
 case'del':if(ask===i){ask=null;write(l.filter(x=>x.id!==i))}else ask=i;plist()}};
$('pfile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>2e5)throw 0;const o=JSON.parse(await f.text());if(!APPS.includes(o.app)||!o.s)throw 0;const a=add(free(String(o.name||_('Imported profile')).slice(0,40)),clean(o.s));plist();warn(a.ok?'Profile imported: you will find it below.':'Imported, but this browser does not allow saving it.')}catch{warn('This file is not a valid profile.')}e.target.value=''};
// Sources: each line of sources.json with its verification state
const law=(x,J)=>{const n=(x.match(/(?:artt?|arts?|s)\.\s(\d+)/)||[])[1],l=n&&SOURCES.find(z=>z.J===J&&z.a?.includes(n))?.url;return l?` <a href="${l}">${_('source')}</a>`:''};
const KIND={L:'Legal text',U:'Official source',S:'Secondary source',D:'To be confirmed'};
function srcs(){$('srcs').innerHTML=SOURCES.filter(x=>x.J===s.J||x.J==='*').map(x=>`<div class="pv ${x.k==='D'?'x':''}"><div><b>${_(x.t)}</b><p>${esc(x.ref)}${x.url?` · <a href="${esc(x.url)}">${_('Open the source')}</a>`:''}</p></div><span class="tag">${_(KIND[x.k])}</span></div>`).join('');$('srcd').textContent=_('Last checked: {0}. Version {1}.',new Date(CHECKED+'T12:00').toLocaleDateString(LOC[lang]),VERSION)}
const repText=()=>{const o=$('rtype');return['['+o.options[o.selectedIndex].text+'] '+$('rmsg').value.trim(),'','v'+VERSION+' · '+s.J+' · '+lang,...($('rinc').checked?['```json',JSON.stringify((({prev,...o})=>o)(s)),'```']:[])].join('\n')};
$('rcopy').onclick=async()=>{if(!$('rmsg').value.trim()){$('rst').textContent=_('First write what looks wrong.');return $('rmsg').focus()}try{await navigator.clipboard.writeText(repText());$('rst').textContent=_('Copied. Now paste it into a message to whoever runs the app.')}catch{$('rout').hidden=false;$('rout').value=repText();$('rout').select();$('rst').textContent=_('Copy this text and send it to whoever runs the app.')}};
if(REPO){$('rgh').hidden=false;$('rgh').href=REPO+'/issues/new/choose'}
// Fixed texts of the page: remember the English original, then translate
const fixed=[];{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode,k=n.data.trim();if(k&&!/SCRIPT|STYLE/.test(n.parentNode.nodeName)&&!n.parentNode.closest('[data-raw]'))fixed.push([v=>n.data=n0.replace(k,()=>v),k]);const n0=n.data}
 document.querySelectorAll('[placeholder],[aria-label]').forEach(x=>{for(const a of['placeholder','aria-label'])if(x.hasAttribute(a)&&x.getAttribute(a)!=='0')fixed.push([v=>x.setAttribute(a,v),x.getAttribute(a)])})}
function setLang(l){lang=LOC[l]?l:'en';document.documentElement.lang=lang;for(const[f,k]of fixed)f(_(k));document.title=_('Inheritance and forced heirship calculator');
 document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));pod();
 if(document.body.classList.contains('starting')){plist();warn('')}else{all();lex();who()}}
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
const boot=d=>{setLang(d?.lang||(navigator.language||'en').slice(0,2).toLowerCase());try{const o=localStorage.getItem(OLD_PK);if(o&&!localStorage.getItem(PK))localStorage.setItem(PK,o);localStorage.removeItem(OLD_PK);localStorage.removeItem('eredita-lingua')}catch{}try{const old=localStorage.getItem(KEY);if(old){const c=clean(JSON.parse(old));if(!c||add(free(_('My data')),c).ok)localStorage.removeItem(KEY)}}catch{}
 if(d?.s&&d.in&&(d.priv||read().some(p=>p.id===d.cur))){load(d.s);priv=!!d.priv;cur=priv?null:d.cur;enter();if(d.lang)setLang(d.lang);return}
 country=d?.country||byHash()||'';show();if(d?.nm)$('pname').value=d.nm};
addEventListener('hashchange',()=>{const j=byHash();if(!document.body.classList.contains('starting')&&j)setJ(j)});
window.claude?.hot?.snapshot?.(()=>({s,lang,cur,priv,country,in:!document.body.classList.contains('starting'),nm:$('pname').value}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
let lw=0;const ro=new ResizeObserver(()=>{const w=$('tree').clientWidth;if(w&&w!==lw){lw=w;out()}});ro.observe($('tree'));
