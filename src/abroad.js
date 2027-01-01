// A home or land in a country other than the one of the deceased's residence (x.at). That country taxes it, and the country of residence
// takes that tax off its own, or leaves the property out. Rules and sources: DEVELOPMENT.md, "Property in a second country".
// Only property is covered. Accounts, shares and the tax due because an heir lives elsewhere are explained, not calculated.
const AB={partner:'A partner who is not married: each country decides whether to treat them like a spouse. We did not confirm it for a couple from another country.',
 foral:'Navarre and the Basque provinces: we did not confirm which rules apply when the deceased lived abroad.',region:'Choose the region of Spain where the property is.',
 rate:'Type the exchange rate between the pound and the euro, under “Which law applies?”.',rateF:'Type the exchange rate of the Swiss franc, under “Which law applies?”.',rateK:'Type the exchange rate of the krone, krona or króna, under “Which law applies?”.',
 dk:'Denmark: homes and land there are taxed also when the deceased lived abroad. The app does not calculate this.',fi:'Finland: homes and land there are taxed also when the deceased lived abroad. The app does not calculate this.',is:'Iceland: homes and land there are taxed also when the deceased lived abroad. The app does not calculate this.',
 pl:'Poland: homes and land there can be taxed also when the deceased lived abroad. The app does not calculate this.',hu:'Hungary: homes and land there are taxed also when the deceased lived abroad. The app does not calculate this.',si:'Slovenia: homes and land there are taxed also when the deceased lived abroad. The app does not calculate this.',hr:'Croatia: homes and land there are taxed also when the deceased lived abroad. The app does not calculate this.',
 plJ:'Poland: we did not read how the tax paid abroad is taken off.',siJ:'Slovenia: we did not read how the tax paid abroad is taken off.',hrJ:'Croatia: we did not read how the tax paid abroad is taken off.',
 dkJ:'Denmark: we did not read how the tax paid abroad is taken off.',fiJ:'Finland: we did not read how the tax paid abroad is taken off.',isJ:'Iceland: a reduction for the tax paid abroad must be asked for. The app does not calculate it.',
 ch:'Switzerland: the canton where homes and land are taxes them. The app does not calculate this for someone who lived abroad.',nl:'Netherlands: for ten years after leaving, a Dutch national is taxed as if they still lived there. The app does not calculate this.',regionB:'Choose the region of Belgium where the property is.',
 chJ:'Switzerland: we did not read how the canton treats homes and land abroad. Here they are taxed like everything else, so the tax shown can be too high.',beJ:'Wallonia and Brussels: we did not read how the tax paid abroad is taken off.',nlJ:'Netherlands: we did not read how the tax paid abroad is taken off.',spouse:'Germany: the extra allowance for the spouse (up to €256,000) depends on agreements between tax offices. Where it changes the tax, no figure is shown.',
 debts:'The debts use up everything that the will does not leave to someone by name, or the whole estate. The app cannot say who receives the property abroad, and that country can still ask for its tax.',
 regionB2:'Belgium: property in more than one region is not calculated.',zz:'The app does not know the taxes of that country.',foralJ:'Navarre and the Basque provinces: we did not read how they take off the tax paid abroad.',lost:'The tax in the other country is missing, so what is taken off is missing too.'};
// these countries do not tax homes and land abroad at all
const HOMEONLY=['LU','PT','AT','LI','HU'],homeOnly=s=>HOMEONLY.includes(s.J)||UK(s.J)&&s.ltr==='no',FORALS=['NA','BI','GI','AL'],isOut=(x,J)=>!!x.at&&x.at!==J&&!(UK(x.at)&&UK(J));
// how much of each asset goes to each person, before debts. val(x): the value to use, '' for the home
function goes(s,c,val,home,mov){const as=c.home*c.hf+[...c.pr,...c.it].reduce((a,x)=>a+(x.to&&s.hasW?x.v:0),0),any=Object.values(c.parts).reduce((a,x)=>a+x.a,0),af=as?any/as:1,o={};
 for(const i in c.est){const rs=c.restN?Math.max(0,c.est[i]-(c.parts[i]?.a||0))/c.restN:0,h=c.home&&af?(c.parts[i]?.h||0)/(c.home*af):0;
  o[i]=home*(h+(1-c.hf)*rs)+mov*rs+[...c.pr,...c.it].reduce((a,x)=>a+val(x)*(x.to&&s.hasW?+(x.to===i):rs),0)}return o}
function abroad(s,S,H,c,A,t){const J=s.J,out=c.pr.filter(x=>isOut(x,J));if(!out.length||c.all?.open||s.res)return null;
 const ids=Object.keys(c.est),move=o=>{const sum=x=>Object.values(x).reduce((a,b)=>a+b,0),was=sum(o),r={};for(const i of ids)r[i]=c.est[i]>.5?o[i]*(A[i]||0)/c.est[i]:c.net?(A[i]||0)*was/c.net:0;const now=sum(r);for(const i of ids)r[i]=now?r[i]*was/now:0;return r};
 const share=(l,f=x=>x.v)=>move(goes(S,c,x=>l.includes(x)?f(x):0,0,0)),items=c.it.reduce((a,x)=>a+x.v,0),places=[];
 const all=move(goes(S,c,x=>x.v,c.home,c.mov-items));
 for(const F of[...new Set(out.map(x=>x.at))]){const l=out.filter(x=>x.at===F),B=l.reduce((a,x)=>a+x.v,0),got=share(l),r={F,B,got,tax:{},na:{},how:{},imm:0},total=Object.values(got).reduce((a,b)=>a+b,0),debts=!c.net||!(c.restN>0)&&l.some(x=>!(x.to&&s.hasW));
  // nothing left of it, or all of it goes to the State
  if(B<1||total<1&&!debts)continue;places.push(r);
  const none=m=>{for(const i of ids)if(got[i]>.5)r.na[i]=m};if(F==='ZZ'){none(AB.zz);r.why=AB.zz}
  // debts take everything that was not left to someone by name: the app cannot say who gets this property
  if(debts){r.why=AB.debts;none(AB.debts);continue}if(F==='ZZ')continue;
  // pounds in England, euros elsewhere: k turns an amount of the form into the money of that country
  const k=RATE(s,J,F)||(['SE','NO','CZ','SK'].includes(F)?1:0);if(['PL','HU','SI','HR'].includes(F)){none(AB[F.toLowerCase()]);continue}if(!k){{const m=[J,F].map(MONEYOF).filter(x=>x!=='EUR'&&!(s[RATEKEY[x]]>0))[0];none(m==='CHF'?AB.rateF:m==='GBP'?AB.rate:AB.rateK)}continue}if(F==='CH'){none(AB.ch);continue}if(['DK','FI','IS'].includes(F)){none(AB[F.toLowerCase()]);continue}if(F==='NL'){if((s.nat||[]).includes('NL')){none(AB.nl);continue}for(const i of ids)if(got[i]>.5){r.tax[i]=0;r.how[i]=k===1?[['v','Property there',got[i]],['n','The Netherlands tax only what comes from someone who lived there',null],['t','Tax',0]]:null}continue}
  let ca='';if(F==='ES'){const by={};for(const x of l){const q=has(ES_REGION,x.ca)?x.ca:'';by[q]=(by[q]||0)+x.v}ca=Object.keys(by).sort((a,b)=>by[b]-by[a])[0];if(''in by){none(AB.region);continue}if(FORALS.some(x=>x in by)){none(AB.foral);continue}r.ca=ca}
  if(F==='BE'){const by={};for(const x of l){const q=has(BEREG,x.ca)?x.ca:'';by[q]=(by[q]||0)+x.v}ca=Object.keys(by).sort((a,b)=>by[b]-by[a])[0];if(''in by){none(AB.regionB);continue}if(Object.keys(by).length>1){none(AB.regionB2);continue}r.ca=ca}
  const cad=share(l,x=>x.cf),val=Object.fromEntries(ids.map(i=>[i,got[i]*k])),px={};for(const i in s.px||{})if(s.px[i].d)px[i]={d:true};
  const s2={...s,J:F,res:'',sc:'',nat:[],frz:true,part:asPart(s.part,F,J),home:0,chome:0,imm:0,cimm:0,mov:0,deb:0,est:0,items:[],props:[{v:B*k,cad:0,w:'',to:''}],dons:[],ins:[],px,hx:false,pc:false,tnrb:false,two:false,aH:'',wuh:'',wusu:false,ca:ca||s.ca,br:ca,ltr:'',sltr:'',nir:false,dh:false,cl:'CC'};
  const c2=calc(s2,F),K={...c2,pr:ids.filter(i=>got[i]>0).map(i=>({v:val[i],cad:cad[i]*k,to:i})),est:val,parts:Object.fromEntries(ids.map(i=>[i,{h:0,i:val[i],c:cad[i]*k,m:0,x:0,a:val[i]}])),restN:0,hf:0,net:B*k,usu:0,hu:0,nlc:0,life:null,use:null,by:c.by};
  // Germany: the tax-free amount shrinks with what Germany does not tax (§ 16(2) ErbStG). Gifts of the last ten years count in what was received
  const recent=i=>c.dons.reduce((a,d)=>a+(d.to===i&&(d.y||0)<10?d.val:0),0),lim=Object.fromEntries(ids.map(i=>[i,Math.min(1,got[i]/((all[i]+recent(i))||1))])),run=(o={},q=K)=>tax({...s2,hasW:['IT','AT','BE'].includes(F)||s.hasW,lim,...o},F,q,val),z=run(),same=(a,b,m)=>{for(const i of ids)if(got[i]>.5&&Math.abs((a.heir[i]||0)-(b.heir[i]||0))>1)r.na[i]=m};
  if(F==='LU')same(z,run({},{...K,sh:c.sh,disp:c.disp*B*k/c.net}),LUWHICH);if(F==='DE')same(z,run({noVF:true}),AB.spouse);
  for(const i of ids){if(!(got[i]>.5)||r.na[i])continue;if(i==='P'){r.na[i]=AB.partner;continue}if(i in z.na){r.na[i]=z.na[i];continue}
   // treaty of 1963: for someone who lived in Spain, France takes the average rate of the whole estate (BOI-INT-CVB-ESP-20)
   if(F==='FR'&&J==='ES'){const full=(()=>{const y={heir:{},don:{},ins:{},na:{},how:{},imm:0};taxFR({...s2,hasW:s.hasW},{...K,est:A,net:c.net,parts:{},pr:[],it:[],home:0,imm:0,mov:c.net,deb:0,restN:0,sh:c2.sh},A,y);return y.heir[i]||0})(),q=A[i]>0?full/A[i]:0;
     r.tax[i]=q*got[i];r.how[i]=[['v','Property there',got[i]],['b','Taxed value',got[i]],['n','Average rate on everything this person receives: {0}',null,PC(q)],['x','{0} at {1}',q*got[i],EU(got[i]),PC(q)],['t','Tax',q*got[i]]];continue}
   r.tax[i]=(z.heir[i]||0)/k;r.how[i]=k===1?z.how[i]:null}
  r.imm=z.imm/k;r.howI=k===1?z.how.imm:null}
 if(!places.length)return null;
 // what the country of residence takes off. Luxembourg and Portugal do not tax property abroad at all
 const off={},naOff={},after=J==='FR'?lateFR(c):null,LV=lives(s),occ=LV==='both'&&(s.part==='spouse'||s.part==='p3')||(LV==='both'||LV==='alone')&&s.minor&&s.kids>0;
 if(!homeOnly(s)){const V=x=>J==='IT'?(UNTAXED.includes(x.k)?0:x.cad??x.v):x.v,g=move(goes(S,c,V,J==='IT'?(S.chome||S.home)*c.k:c.home*(J==='FR'&&occ?.8:1),c.mov-items)),gx=move(goes(S,c,V,0,c.mov-items));
  for(const i of ids){const T=t.heir[i];if(spared(s,i)||!(T>.005)||!places.some(r=>r.got[i]>.5||r.why===AB.debts))continue;const free=J==='DE'&&s.hx&&/^(spouse|child|gchild)$/.test(c.by[i].kind)||J==='IE'&&s.px?.[i]?.h,U=J==='IT'&&H===J?c.use:null,G=(free?gx:g)[i]+(J==='DE'||J==='IE'?c.ins[i]?.v||0:J==='FR'?after(i)/(1-c.usu||1):0)+(U?(U.who===i?(S.chome||S.home)*c.k*U.u:0)-U.u*(g[i]-gx[i]):0);
   if(['CH','NL','DK','FI','IS','PL','SI','HR'].includes(J)){naOff[i]=AB[J.toLowerCase()+'J'];continue}if(J==='ES'&&FORALS.includes(s.ca)){naOff[i]=AB.foralJ;continue}if(J==='BE'&&s.br!=='VL'){naOff[i]=AB.beJ;continue}
   // Spain: the tax paid abroad comes off before the discount of the region (Law 29/1987, art. 23)
   const cut=J==='ES'?-(t.how[i]||[]).filter(x=>x[1]==='Discount set by the region: {0}').reduce((a,x)=>a+x[2],0):0,full=T+cut,keep=T/full;let o=0;
   for(const r of places){if(r.why===AB.debts){naOff[i]=AB.lost;break}if(!(r.got[i]>.5))continue;const max=full*Math.min(1,G>0?r.got[i]/G:0),only=J==='FR'&&r.F==='ES'||J==='ES'&&r.F==='FR';if(only){o+=max;continue}if(i in r.na){naOff[i]=r.F==='ZZ'?AB.zz:AB.lost;break}o+=Math.min(max,r.tax[i])}
   if(!(i in naOff))off[i]=Math.min(T,o*keep)}}
 const S0=o=>Object.values(o).reduce((a,b)=>a+b,0),there=places.reduce((a,r)=>a+S0(r.tax)+r.imm,0);
 return{places,off,naOff,there,back:S0(off),missing:places.some(r=>r.why||Object.keys(r.na).length)||Object.keys(naOff).length>0}}
