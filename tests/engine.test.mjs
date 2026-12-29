import test from 'node:test';import assert from 'node:assert/strict';
import {calc,tax,maxTo,BASE as B} from './helpers.mjs';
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
// the cases of the podcast episode
{const x=(n,o,f)=>{const S={...B,mov:0,...o},q=calc(S,'IT');f(q,tax(S,'IT',q,q.est),S)};
x('1',{part:sp,kids:2,home:150e3,mov:100e3,hasW:true,will:{C:33.33,F1:25,F2:41.67}},q=>{ok('c1',q.est.F1,62500);ok('c1l',Object.keys(q.les).length,0)});
x('2',{part:'p3',kids:1,mov:5e5},q=>{ok('c2',q.est.F1,5e5);ok('c2d',q.dispF,.5)});
x('3',{part:sp,kids:2,home:250e3,mov:250e3,hasW:true,aH:'C',will:{F1:50,F2:50}},q=>{ok('c3',q.est.C,250e3);ok('c3l',Object.keys(q.les).length,0)});
x('5',{kids:2,home:300e3,imm:200e3,mov:100e3,hasW:true,aH:'F1',aI:'F2',will:{F2:100}},q=>{ok('c5',q.est.F1,3e5);ok('c5b',q.est.F2,3e5)});
x('6',{part:'p3',home:300e3,mov:100e3,chome:100e3,hasW:true,aH:'P',will:{T:100}},(q,t)=>{ok('t6P',t.heir.P,8000);ok('t6T',t.heir.T,8000)});
x('7',{home:300e3,mov:0,deb:200e3,hasW:true,aH:'T',will:{}},q=>ok('c7',q.est.T,100e3));}
// mortgage and cadastral taxes: none on what the State or a charity receives
for(const[n,o,v]of[['state',{},0],['charity all',{hasW:true,will:{E:100}},0],['charity half',{sib:1,hasW:true,will:{E:50,S1:50}},4500],['home to charity',{sib:1,imm:100e3,hasW:true,aH:'E',will:{S1:100}},3000],['child',{kids:1},9000]]){const S={...B,home:300e3,mov:200e3,...o},q=calc(S,'IT');ok('imm '+n,tax(S,'IT',q,q.est).imm,v)}
// invariants on random families
const R=n=>Math.floor(Math.random()*n);let N=0;
for(let i=0;i<40000;i++){const J=R(2)?'IT':'LU';s={...B,part:['none',sp,'p3'][R(3)],kids:R(5),dk:R(3)?[]:[1+R(3)],par:R(3),gra:R(2),sib:R(3),half:R(2),ds:R(3)?[]:[1+R(2)],rel:true,mov:R(4)?R(1e6):0,home:R(2)?R(5e5):0,imm:R(3)?0:R(3e5),chome:R(2)?R(2e5):0,est:R(3)?0:R(3e5),deb:R(3)?0:R(5e5),opt:R(2)?'usu':'part'};
 const ids=calc(s,J).P.map(p=>p.id).filter(x=>x!=='R');s.dons=[...Array(R(4))].map(()=>({to:ids[R(ids.length)],val:1+R(4e5),mode:['ord','pre','imp'][R(3)]}));
 if(R(2)){s.hasW=true;let t=100;for(let k=0;k<3;k++){const v=R(t+1);s.will[ids[R(ids.length)]]=v;t-=v}s.will={...s.will};if(R(2))s.aH=ids[R(ids.length)];if(R(2))s.aI=ids[R(ids.length)]}
 const tx=(a,c)=>{const z=tax(s,J,c,a);return[z.th,z.td,z.imm].some(v=>!isFinite(v)||v<0)};if(tx(calc(s,J).est,calc(s,J))||tx(calc(s,J).fin,calc(s,J)))N++;console.log('TAX',J,JSON.stringify(s));
 const c1=calc(s,J);const S=o=>Object.values(o).reduce((a,b)=>a+b,0);s.will={};
 const e1=Math.abs(S(c1.est)-c1.net)>1,cut=c1.cut.reduce((a,b)=>a+b,0),e2=Math.abs(S(c1.fin)-c1.net-cut)>1,neg=Object.values(c1.fin).some(v=>v<-1);
 let les=false;for(const i in c1.R){const got=c1.fin[i]+c1.dons.reduce((a,d,k)=>a+(d.to===i?d.val-c1.cut[k]:0),0);if(got<c1.R[i]-Math.max(3,c1.M*3e-4))les=true}
 if(e1||e2||neg||les){if(N++<3)console.log(J,{e1,e2,neg,les},JSON.stringify(s),c1.est,c1.fin,c1.R,c1.cut)}
 // preset
 if(i%10==0){const X=ids[R(ids.length)],w=maxTo(s,J,X),m=calc({...s,aH:'',aI:'',hasW:true,will:w},J);if(Object.keys(m.les).length&&m.net>1e4&&!m.dons.length)N++,console.log('preset les',X,J,m.les,w)}}
test('rules and the official Guichet.lu examples',()=>assert.equal(bad,0));test('40,000 random families: sums, reserves and taxes',()=>assert.equal(N,0));
