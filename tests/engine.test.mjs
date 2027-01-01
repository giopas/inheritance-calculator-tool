import test from 'node:test';import assert from 'node:assert/strict';
import {CANTON,calc,tax,maxTo,minWill,mend,ES_CIVIL,ES_REGION,BASE as B} from './helpers.mjs';
let bad=0;const ok=(n,a,b)=>{const x=Math.abs(a-b)<.01;if(!x){bad++;console.log('FAIL',n,a,b)}};
const c=(o,J)=>calc({...B,...o},J);const sp='spouse';
const T=(n,o,J,sh,rf,disp)=>{const r=c(o,J);for(const i in sh)ok(n+' sh '+i,r.sh[i]||0,sh[i]);for(const i in rf)ok(n+' rf '+i,r.rf[i]||0,rf[i]);if(disp!=null)ok(n+' disp',r.dispF,disp);ok(n+' sum',Object.values(r.sh).reduce((a,b)=>a+b,0),1)};
T('it c+1',{part:sp,kids:1},'IT',{C:.5,F1:.5},{C:1/3,F1:1/3},1/3);
T('it c+2',{part:sp,kids:2},'IT',{C:1/3,F1:1/3},{C:.25,F1:.25},.25);
T('it 3',{kids:3},'IT',{F1:1/3},{F1:2/9},1/3);
T('it c+gen+fr',{part:sp,par:2,sib:1},'IT',{C:2/3,G1:.125,S1:1/12},{C:.5,G1:.125},.25);
T('it c+fr',{part:sp,sib:2},'IT',{C:2/3,S1:1/6},{C:.5},.5);
T('it gen+4fr',{par:1,sib:4},'IT',{G1:.5,S1:.125},{G1:1/3},2/3);
T('it 2gen+1fr',{par:2,sib:1},'IT',{G1:1/3,S1:1/3},{},2/3);
T('it half',{sib:1,half:1},'IT',{S1:2/3,U1:1/3},{},1);
T('it rappr',{kids:1,dk:[2]},'IT',{F1:.5,'N0.1':.25},{'N0.1':1/6},1/3);
T('lu usu',{part:sp,kids:2},'LU',{C:0,F1:.5},{F1:1/3},1/3);
T('lu part1',{part:sp,kids:1,opt:'part'},'LU',{C:.5,F1:.5},{},.5);
T('lu part4',{part:sp,kids:4,opt:'part'},'LU',{C:.25,F1:3/16},{},.25);
T('lu c',{part:sp,par:2,sib:1},'LU',{C:1,G1:0},{},1);
T('lu g+f',{par:1,sib:3},'LU',{G1:.25,S1:.25},{},1);
T('lu half',{sib:1,half:1},'LU',{S1:.75,U1:.25},{},1);
// collation: net 300, gift of 100 to F1, two children
let r=c({kids:2,mov:300,dons:[{to:'F1',val:100,mode:'ord'}]},'IT');ok('coll',r.est.F1,100);ok('coll2',r.est.F2,200);
// infringement: everything to a third party
r=c({kids:2,mov:900,hasW:true,will:{T:100}},'IT');ok('les',r.les.F1,300);ok('finT',r.fin.T,300);ok('finF',r.fin.F1,300);
// gifts are reduced from the most recent
r=c({kids:1,mov:0,dons:[{to:'T',val:5000,mode:'ord'},{to:'E',val:5000,mode:'ord'}]},'IT');ok('cut old',r.cut[0],0);ok('cut new',r.cut[1],5000);ok('fin',r.fin.F1,5000);
// LU préciput, worked by hand
r=c({kids:2,mov:300e3,dons:[{to:'F1',val:300e3,mode:'pre'}]},'LU');ok('pre B',r.fin.F2,200e3);ok('pre A',r.fin.F1,100e3);
r=c({kids:2,mov:300e3,dons:[{to:'F1',val:300e3,mode:'pre'}],hasW:true,will:{T:100}},'LU');ok('p2 A',r.fin.F1,100e3);ok('p2 B',r.fin.F2,200e3);ok('p2 T',r.fin.T,0);
// the two worked examples on Guichet.lu
let s={...B,sib:1,mov:550e3},q=calc(s,'LU');ok('g1',tax(s,'LU',q,q.est).th,79200);
s={...B,sib:2,mov:600e3,hasW:true,will:{S1:100}};q=calc(s,'LU');ok('g2',tax(s,'LU',q,q.est).th,151200);
s={...B,kids:1,mov:15e5};q=calc(s,'IT');ok('it tax',tax(s,'IT',q,q.est).th,20000);
// wills and shares worked by hand
{const x=(n,o,f)=>{const S={...B,mov:0,...o},q=calc(S,'IT');f(q,tax(S,'IT',q,q.est),S)};
x('1',{part:sp,kids:2,home:150e3,mov:100e3,hasW:true,will:{C:33.33,F1:25,F2:41.67}},q=>{ok('c1',q.est.F1,62500);ok('c1l',Object.keys(q.les).length,0)});
x('2',{part:'p3',kids:1,mov:5e5},q=>{ok('c2',q.est.F1,5e5);ok('c2d',q.dispF,.5)});
x('3',{part:sp,kids:2,home:250e3,mov:250e3,hasW:true,aH:'C',will:{F1:50,F2:50}},q=>{ok('c3',q.est.C,250e3);ok('c3l',Object.keys(q.les).length,0)});
x('5',{kids:2,home:300e3,imm:200e3,mov:100e3,hasW:true,aH:'F1',aI:'F2',will:{F2:100}},q=>{ok('c5',q.est.F1,3e5);ok('c5b',q.est.F2,3e5)});
x('6',{part:'p3',home:300e3,mov:100e3,chome:100e3,hasW:true,aH:'P',will:{T:100}},(q,t)=>{ok('t6P',t.heir.P,8000);ok('t6T',t.heir.T,8000)});
x('7',{home:300e3,mov:0,deb:200e3,hasW:true,aH:'T',will:{}},q=>ok('c7',q.est.T,100e3));}
// mortgage and cadastral taxes: none on what the State or a charity receives
for(const[n,o,v]of[['state',{},0],['charity all',{hasW:true,will:{E:100}},0],['charity half',{sib:1,hasW:true,will:{E:50,S1:50}},4500],['home to charity',{sib:1,imm:100e3,hasW:true,aH:'E',will:{S1:100}},3000],['child',{kids:1},9000]]){const S={...B,home:300e3,mov:200e3,...o},q=calc(S,'IT');ok('imm '+n,tax(S,'IT',q,q.est).imm,v)}
// France
T('fr usu',{part:sp,kids:2},'FR',{C:0,F1:.5},{F1:1/3},1/3);
T('fr mix by child',{part:sp,kids:3,ori:['b','d','b']},'FR',{C:.25,F1:.25},{F1:.25},.25);
T('fr step child is not an heir',{part:sp,kids:2,ori:['b','s']},'FR',{C:0,F1:1,F2:0},{F1:.5},.5);
T('fr dead child of the deceased only',{part:sp,kids:1,dk:[1],dko:['d']},'FR',{C:.25,F1:3/8},{F1:1/3},1/3);
T('it step child',{part:sp,kids:2,ori:['b','s']},'IT',{C:.5,F1:.5,F2:0},{C:1/3,F1:1/3},1/3);
T('it only a step child',{part:sp,kids:1,ori:['s']},'IT',{C:1,F1:0},{C:.5},.5);
T('ie only a step child',{part:sp,kids:1,ori:['s']},'IE',{C:1,F1:0},{C:.5},.5);
T('fr mix',{part:sp,kids:3,mix:true},'FR',{C:.25,F1:.25},{F1:.25},.25);
T('fr c+2p',{part:sp,par:2,sib:1},'FR',{C:.5,G1:.25,S1:0},{C:.25},.75);
T('fr c+1p',{part:sp,par:1},'FR',{C:.75,G1:.25},{},.75);
T('fr p+s',{par:1,sib:2},'FR',{G1:.25,S1:3/8},{},1);
T('fr half',{sib:1,half:1},'FR',{S1:.5,U1:.5},{},1);
{const fr=(n,o,v,k='th')=>{const S={...B,mov:0,...o},q=calc(S,'FR');ok('fr '+n,tax(S,'FR',q,q.est)[k],v)};
fr('child 200k',{kids:1,mov:2e5},18194.35); // Service-Public rounds the same example to 18,194
fr('sibling 100k',{sib:1,mov:1e5},24430*.35+(84068-24430)*.45);
fr('nephew by will',{ds:[1],mov:1e5,hasW:true,will:{'Z0.1':100}},92033*.55);
fr('friend',{mov:1e5,hasW:true,will:{T:100}},98406*.6);
fr('spouse',{part:sp,mov:5e6},0);
fr('gift recalled',{kids:1,mov:1e5,dons:[{to:'F1',val:1e5,mode:'ord',y:5}]},18194.35);
fr('gift over 15 years',{kids:1,mov:1e5,dons:[{to:'F1',val:1e5,mode:'ord',y:16}]},0);
fr('bare ownership',{part:sp,kids:1,mov:4e5,age:65},step(240000-1e5));
function step(v){return 403.6+403.7+573.45+(v-15932)*.2}}
for(const[a,v]of[[20,.9],[21,.8],[30,.8],[31,.7],[50,.6],[51,.5],[60,.5],[61,.4],[70,.4],[71,.3],[80,.3],[81,.2],[90,.2],[91,.1]])ok('usu '+a,calc({...B,part:sp,kids:1,age:a},'FR').usu,v);
// England and Wales
{const q=calc({...B,kids:1,mov:7e5,dons:[{to:'F1',val:5e4}]},'GB');ok('gb gifts stay out of the free share',q.disp,7e5)}
ok('gb no community property',calc({...B,part:sp,reg:'com',mov:4e5},'GB').net,4e5);
T('gb under legacy',{part:sp,kids:2,mov:3e5},'GB',{C:1,F1:0},{},1);
T('gb 500k',{part:sp,kids:2,mov:5e5},'GB',{C:411000/5e5,F1:44500/5e5},{},1);
T('gb no children',{part:sp,par:2,sib:2},'GB',{C:1},{},1);
T('gb parents first',{par:1,sib:2},'GB',{G1:1,S1:0},{},1);
T('gb whole blood first',{sib:1,half:2,ds:[1]},'GB',{S1:.5,'Z0.1':.5,U1:0},{},1);
{const gb=(n,o,v,k='th')=>{const S={...B,mov:0,...o},q=calc(S,'GB');ok('gb '+n,tax(S,'GB',q,q.est)[k],v)};
gb('friend',{mov:5e5,hasW:true,will:{T:100}},70000);
gb('home to child',{kids:1,home:4e5,mov:2e5},40000);
gb('two sets of bands',{kids:1,home:4e5,mov:6e5,tnrb:true},0);
gb('taper',{kids:1,home:4e5,mov:17e5},(21e5-325e3-125e3)*.4);
gb('spouse',{part:sp,mov:9e6},0);
gb('charity 10%',{mov:825e3,hasW:true,will:{E:10,T:90}},(825e3*.9-325e3)*.36);
gb('gift 4 years',{mov:0,dons:[{to:'T',val:425e3,y:4}]},100e3*.4*.6,'td');
gb('gift 8 years',{mov:325e3,kids:1,dons:[{to:'T',val:425e3,y:8}]},0);
gb('gift uses the band',{mov:1e5,kids:1,dons:[{to:'F1',val:325e3,y:1}]},40000);}
// Ireland, worked by hand from the Succession Act 1965 and the Revenue pages
const third=1/3;
T('ie c+2',{part:sp,kids:2},'IE',{C:2/3,F1:1/6},{C:third,F1:0},2/3);
T('ie c alone',{part:sp,par:2,sib:1},'IE',{C:1,G1:0},{C:.5},.5);
T('ie 3',{kids:3},'IE',{F1:third},{},1);
T('ie branch',{kids:2,dk:[3]},'IE',{F1:third,'N0.1':1/9},{},1);
T('ie grandchildren only',{dk:[2,1]},'IE',{'N0.1':third,'N1.1':third},{},1);
T('ie c+grandchildren only',{part:sp,dk:[2]},'IE',{C:2/3,'N0.1':1/6},{C:.5},.5);
T('ie parents first',{par:1,sib:2},'IE',{G1:1,S1:0},{},1);
T('ie sibling and nephews',{sib:1,ds:[3]},'IE',{S1:.5,'Z0.1':1/6},{},1);
T('ie nephews only',{ds:[2,1]},'IE',{'Z0.1':third,'Z1.1':third},{},1);
T('ie half',{sib:1,half:1},'IE',{S1:.5,U1:.5},{},1);
T('ie grandparents before others',{gra:2,rel:true},'IE',{A1:.5,R:0},{},1);
ok('ie no community property',calc({...B,part:sp,reg:'com',mov:4e5},'IE').net,4e5);
// advance: spouse 400 of 600; the children share 200 + 100 given = 150 each, so 50 and 150
{const g=o=>calc({...B,part:sp,kids:2,mov:6e5,...o},'IE'),adv=(mode,to='F1',val=1e5)=>g({dons:[{to,val,mode}]}).est;
ok('ie adv C',adv('ord').C,4e5);ok('ie adv F1',adv('ord').F1,5e4);ok('ie adv F2',adv('ord').F2,15e4);ok('ie not adv',adv('pre').F1,1e5);
ok('ie big adv F1',adv('ord','F1',5e5).F1,0);ok('ie big adv F2',adv('ord','F1',5e5).F2,2e5);ok('ie big adv C',adv('ord','F1',5e5).C,4e5);ok('ie gift to the spouse',adv('ord','C').C,4e5);
// everything to a friend: the spouse takes a third, and lifetime gifts neither add to it nor pay for it
const w=g({hasW:true,will:{T:100},dons:[{to:'C',val:1e6,mode:'ord'},{to:'T',val:1e6,mode:'ord'}]});ok('ie right',w.les.C,2e5);ok('ie right fin',w.fin.C,2e5);ok('ie right T',w.fin.T,4e5);ok('ie gifts stay',w.cut[1],0);
ok('ie enough',Object.keys(g({hasW:true,will:{C:34,T:66}}).les).length,0)}
{const ie=(n,o,v,k='th')=>{const S={...B,mov:0,...o},q=calc(S,'IE');ok('ie '+n,tax(S,'IE',q,q.est)[k],v)};
ie('child',{kids:1,mov:52e4},33000);
ie('two children',{kids:2,mov:84e4},0);
ie('parent',{par:1,mov:52e4},33000);
ie('sibling',{sib:1,mov:144e3},33000);
ie('nephew',{ds:[1],mov:144e3},33000);
ie('grandchild',{dk:[1],mov:144e3},33000);
ie('friend',{mov:122e3,hasW:true,will:{T:100}},33000);
ie('partner',{part:'p3',mov:122e3,hasW:true,will:{P:100}},33000);
ie('spouse and charity',{part:sp,mov:5e6,hasW:true,will:{C:50,E:50}},0);
ie('gift uses the amount',{kids:1,mov:4e4,dons:[{to:'F1',val:388e3,mode:'pre'}]},5000*.33); // Revenue's own example, plus the €3,000 a year that is free
ie('gift alone',{kids:1,dons:[{to:'F1',val:523e3,mode:'pre'}]},33000,'td');
ie('gift to a parent is in another group',{par:1,mov:42e4,dons:[{to:'G1',val:44e3,mode:'pre'}]},0);}
// what the comments of the example families say
{const g=(o,J)=>calc({...B,mov:5e5,...o},J),all=['IT','LU','FR','GB','IE'];
for(const J of all){const f=g({part:sp,par:1},J).est;ok('father-in-law '+J,f.G1>0,J==='IT'||J==='FR');
ok('two siblings '+J,g({part:sp,sib:2},J).est.S1>0,J==='IT');
ok('unmarried with children '+J,g({part:'p3',kids:2},J).est.P,0);ok('unmarried without '+J,g({part:'p3',par:2,sib:1},J).est.P,0);
const d=g({part:sp,kids:2,dons:[{to:'F1',val:1e5,mode:'ord',y:5}]},J).est;ok('gift '+J,d.F1<d.F2,J!=='GB');
ok('left out '+J,Object.keys(g({kids:2,hasW:true,will:{F1:100}},J).les).join()==='F2',J!=='GB'&&J!=='IE');
ok('died before '+J,g({kids:1,dk:[2]},J).est['N0.1'],125e3);
ok('home and cash '+J,Object.keys(g({part:sp,kids:2,home:25e4,mov:25e4,hasW:true,aH:'C',will:{F1:50,F2:50}},J).les).length>0,J==='LU'||J==='FR');}}
// the least each person can be left, by hand: spouse and one child a third each; with a home for the child nothing more is needed; Spain, the children's two thirds
{const m=(o,J)=>minWill({...B,mov:3e5,hasW:true,...o},J);ok('min it C',m({part:sp,kids:1},'IT').w.C,33.34);ok('min it F1',m({part:sp,kids:1,home:3e5,aH:'F1'},'IT').w.F1,0);ok('min it C left',m({part:sp,kids:1,home:3e5,aH:'F1'},'IT').w.C,66.67);
ok('min de',m({kids:1},'DE').w.F1,50);ok('min ie',m({part:sp,kids:1},'IE').w.C,33.34);ok('min gb',Object.keys(m({part:sp,kids:1},'GB').w).length,0);ok('min es each',m({kids:2},'ES').w.F1,16.67);ok('min es together',m({kids:2},'ES').grp,66.67);
const f=mend({...B,mov:3e5,part:sp,kids:1,hasW:true,will:{C:50,F1:10,E:40}},'IT');ok('mend sum',f.C+f.F1+f.E,100);ok('mend F1',f.F1,33.34)}
// invariants on random families
// every run tries other families; the number printed on failure repeats a run: SEED=123 npm test
const SEED=+process.env.SEED||Math.floor(Math.random()*2**31);let sd=SEED;const rnd=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/2**32};
const R=n=>Math.floor(rnd()*n);let N=0,TRY=0,FIX=0;
for(let i=0;i<60000;i++){const J=['IT','LU','FR','GB','IE','DE','PT','ES','ES','CH','LI','AT','BE','NL','DK','SE','FI','NO','IS','PL','CZ','SK','HU','SI','HR','GR','MT','RO','BG','EE','LV','LT','SC','NI'][R(34)],ca=Object.keys(ES_REGION)[R(20)];s={...B,ca,kt:Object.keys(CANTON)[R(26)],br:['VL','WA','BR'][R(3)],cy:R(8),cl:R(2)?Object.keys(ES_CIVIL)[R(8)]:'CC',reg:['own','com','sep','uni','all'][R(5)],liv:['both','alone','sp','else'][R(4)],wh:['','pre','half'][R(3)],wm:['','pre','half'][R(3)],props:[...Array(R(3))].map(()=>({v:R(3e5),cad:R(2)?R(1e5):0,w:['','inh','half'][R(3)],to:''})),hx:!R(2),part:['none',sp,'p3'][R(3)],kids:R(5),dk:R(3)?[]:[1+R(3)],par:R(3),gra:R(2),sib:R(3),half:R(2),ds:R(3)?[]:[1+R(2)],rel:true,skn:!R(2),nosd:!R(2),my:R(20),late:!R(2),bs:R(2)?.6:'',bo:R(2)?5:'',fur:R(3)?0:R(4e4),mor:R(3)?0:R(3e5),px:{F1:{y:!R(2),u:!R(2)},G1:{u:!R(2)},C:{u:!R(3)}},ori:[0,1,2,3].map(()=>'bbds'[R(4)]),dko:['bd'[R(2)]],mix:!R(3),tnrb:!R(3),mov:R(4)?R(1e6):0,home:R(2)?R(5e5):0,imm:R(3)?0:R(3e5),chome:R(2)?R(2e5):0,est:R(3)?0:R(3e5),deb:R(3)?0:R(5e5),opt:R(2)?'usu':'part'};
 const ids=calc(s,J).P.map(p=>p.id).filter(x=>x!=='R');s.dons=[...Array(R(4))].map(()=>({to:ids[R(ids.length)],val:1+R(4e5),y:R(20),mode:['ord','pre','imp','cnt'][R(4)]}));
 if(R(2)){s.hasW=true;let t=100;for(let k=0;k<3;k++){const v=R(t+1);s.will[ids[R(ids.length)]]=v;t-=v}s.will={...s.will};if(R(2))s.aH=ids[R(ids.length)];if(R(2))s.aI=ids[R(ids.length)];s.props.forEach(p=>{if(R(2))p.to=ids[R(ids.length)]})}
 const tx=(a,c)=>{const z=tax(s,J,c,a);return[z.th,z.td,z.imm].some(v=>!isFinite(v)||v<0)};if(tx(calc(s,J).est,calc(s,J))||tx(calc(s,J).fin,calc(s,J))){N++;console.log('TAX',J,JSON.stringify(s))}
 // one point less counts only when it is worth more than the few euros the app always allows for rounding
 // the minimum shown next to each percentage is enough, and one point less is not; the remedy leaves nobody short
 if(s.hasW&&i%6==0){const m=minWill(s,J),t=Object.values(m.w).reduce((a,b)=>a+b,0),k=calc(s,J);
  if(t<=100&&k.restN>1e4&&!m.grp){const w={...m.w,E:Math.round((100-t)*100)/100},run=x=>Object.keys(calc({...s,will:x},J).les);TRY++;if(run(w).length)N++,console.log('MIN',J,JSON.stringify(s),w,run(w));
   const q=Object.keys(m.w).find(i=>m.w[i]>1);if(q&&J!=='DE'&&k.restN/100>Math.max(3,k.M*(J==="NO"?2e-3:3e-4))&&!run({...w,[q]:m.w[q]-1,E:w.E+1}).includes(q))N++,console.log('MIN too high',J,q,JSON.stringify(s),w)}
  if(Object.keys(k.les).length&&k.restN>1e4&&!s.aH&&!(s.aI&&s.imm)&&!s.props.some(p=>p.to)&&!s.dons.length){FIX++;if(!mend(s,J))N++,console.log('MEND',J,JSON.stringify(s),k.les)}}
 const c1=calc(s,J);const S=o=>Object.values(o).reduce((a,b)=>a+b,0);s.will={};
 const e1=Math.abs(S(c1.est)-c1.net)>1,cut=c1.cut.reduce((a,b)=>a+b,0),e2=Math.abs(S(c1.fin)-c1.net-cut)>1,neg=Object.values(c1.fin).some(v=>v<-1);
 let les=false;for(const i in c1.R){const got=c1.fin[i]+(c1.via[i]||0)+(J==='IE'?0:1)*c1.dons.reduce((a,d,k)=>a+(d.to===i?d.val-c1.cut[k]:0),0);if(got<c1.R[i]-Math.max(3,c1.M*(J==="NO"?2e-3:3e-4)))les=true}
 if(e1||e2||neg||les){if(N++<3)console.log(J,{e1,e2,neg,les},JSON.stringify(s),c1.est,c1.fin,c1.R,c1.cut)}
 // preset
 if(i%10==0){const X=ids[R(ids.length)],w=maxTo(s,J,X),m=calc({...s,aH:'',aI:'',props:s.props.map(p=>({...p,to:''})),hasW:true,will:w},J);if(Object.keys(m.les).length&&m.net>1e4&&!m.dons.length&&!m.dkm)N++,console.log('preset les',X,J,m.les,w)}}
test('rules and the official Guichet.lu examples',()=>assert.equal(bad,0));test('60,000 random families under thirty-three laws: sums, reserves and taxes',()=>{assert.equal(N,0,'SEED='+SEED);assert.ok(TRY>500&&FIX>100,TRY+' '+FIX)});
test('the small example under each gift is what the app really calculates, in every country that asks the question',()=>{const M={IT:['ord','pre','imp'],LU:['ord','pre'],FR:['ord','pre'],DE:['ord','pre','cnt'],ES:['ord','pre'],PT:['ord','pre'],IE:['ord','pre']};
 for(const J in M)for(const mode of M[J]){const c=calc({part:'none',dk:[],par:0,gra:0,sib:0,half:0,ds:[],rel:false,reg:'own',home:0,imm:0,deb:0,chome:0,cimm:0,est:0,age:55,opt:'usu',hasW:false,will:{},aH:'',cl:'CC',ca:'MD',kids:2,mov:1e5,dons:[{to:'F1',val:5e4,mode,imm:false,y:3}]},J);assert.ok(Math.abs(c.est.F1-(mode==='ord'?25e3:5e4))<1&&Math.abs(c.est.F2-(mode==='ord'?75e3:5e4))<1,J+' '+mode)}});
