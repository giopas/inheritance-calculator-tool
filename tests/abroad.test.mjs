// Homes and land in a country other than the one of the deceased's residence: src/abroad.js
import test from 'node:test';import assert from 'node:assert/strict';import {calc,under,taxFor,abroad,AB,BASE} from './helpers.mjs';
const run=(o,act)=>{const s={...structuredClone(BASE),mov:0,...o},{H,S}=under(s),c=calc(S,H),A=act?c.fin:c.est,t=taxFor(s,H,c,A);return{s,c,A,t,x:abroad(s,S,H,c,A,t)}},is=(a,b,w,tol=1)=>assert.ok(Math.abs(a-b)<tol,`${w||''} ${a} is not ${b}`),
 at=(F,v,o={})=>({v,at:F,w:'',to:'',...o});
test('abroad: nothing changes while every property is in the country of residence',()=>{for(const J of['IT','LU','FR','DE','ES','PT','GB','IE','CH','LI','AT','BE','NL','DK','SE','FI','NO','IS','PL','CZ','SK','HU','SI','HR','GR','MT','RO','BG','EE','LV','LT','SC','NI']){const o={J,kids:2,home:3e5,mov:2e5},a=run({...o,props:[at('',1e5)]}),b=run({...o,props:[at(J,1e5)]});assert.equal(a.x,null);assert.equal(b.x,null);assert.deepEqual(a.t.heir,b.t.heir)}});
test('abroad: the credit of the examples published by the Irish Revenue',()=>{
 // no tax-free amount left. €190,000 abroad: Irish tax €62,700 on it. €200,000 abroad: €66,000, which is the most that can come off
 const r=run({J:'IE',sib:1,hasW:true,will:{S1:100},mov:25e4,props:[at('FR',19e4)],px:{S1:{p:44000}}});is(r.t.heir.S1,(25e4+19e4)*.33);is(r.x.off.S1,Math.min(62700,r.x.places[0].tax.S1));
 is(run({J:'IE',sib:1,hasW:true,will:{S1:100},mov:425e3,props:[at('FR',2e5)],px:{S1:{p:44000}}}).x.off.S1,66000)});
test('abroad: the example of the French tax office for someone who lived in Spain',()=>{const r=run({J:'ES',ca:'MD',kids:1,mov:1e4,props:[at('FR',52e4)]}).x.places[0];
 // 84,194 on 530,000, then the same average rate on 520,000. The office rounds the rate to 15.89% and gets 82,628
 is(r.tax.F1,84194.35/53e4*52e4);is(r.tax.F1,82628,'',25)});
test('abroad: Italy takes off the tax paid abroad, up to its own on that property (art. 26)',()=>{const r=run({J:'IT',kids:1,mov:15e5,props:[at('FR',5e5)]});is(r.t.heir.F1,4e4);is(r.x.places[0].tax.F1,78194.35);is(r.x.off.F1,1e4);
 // no Italian taxes on passing on a property that is not in Italy
 is(r.t.imm,0);is(run({J:'IT',kids:1,props:[at('',1e5)]}).t.imm,3000)});
test('abroad: Italy taxes a property there on its cadastral value, plus 3%',()=>{const x=run({J:'FR',sib:1,mov:1e5,props:[at('IT',4e5,{cad:2e5})]}).x.places[0];is(x.tax.S1,6000);is(x.imm,6000)});
test('abroad: France and Spain leave out what the treaty gives to the other',()=>{const r=run({J:'FR',kids:1,mov:3e5,props:[at('ES',2e5,{ca:'MD'})]});is(r.t.heir.F1,78194.35);is(r.x.off.F1,78194.35*.4);
 for(const ca of['','NA','BI'])assert.equal(run({J:'FR',kids:1,mov:3e5,props:[at('ES',2e5,{ca})]}).x.places[0].na.F1,ca?AB.foral:AB.region)});
test('abroad: Spain takes the credit before the discount of the region',()=>{const r=run({J:'ES',ca:'AN',kids:1,mov:3e6,props:[at('DE',1e6)]}),full=r.t.heir.F1/.01;is(r.x.off.F1,Math.min(full*.25,r.x.places[0].tax.F1)*.01)});
test('abroad: Germany shrinks the tax-free amount (§ 16(2)) and takes off the tax paid abroad (§ 21)',()=>{
 // half of what the child receives is in Germany: €200,000 free. 300,000 - 15,000 - 200,000 = 85,000 at 11%
 is(run({J:'IT',kids:1,mov:3e5,props:[at('DE',3e5)]}).x.places[0].tax.F1,9350);
 const r=run({J:'DE',kids:1,mov:6e5,props:[at('FR',3e5)]});is(r.t.heir.F1,72750);is(r.x.off.F1,24250)});
test('abroad: Luxembourg and Portugal do not tax property elsewhere',()=>{for(const J of['LU','PT']){const a=run({J,sib:1,mov:1e5,props:[at('DE',3e5)]}),b=run({J,sib:1,mov:1e5});is(a.t.heir.S1,b.t.heir.S1,J);assert.deepEqual(a.x.off,{});assert.ok(a.x.there>0)}
 // left by will to one person only: the other pays on what is in Luxembourg
 const w=run({J:'LU',sib:2,mov:1e5,hasW:true,will:{S2:100},props:[at('IT',1e5,{to:'S1'})]});assert.ok(!(w.t.heir.S1>0));assert.ok(w.t.heir.S2>0)});
test('abroad: pounds and euros need a rate',()=>{const o={J:'IT',sib:1,mov:1e5,props:[at('GB',8e5)]};assert.equal(run(o).x.places[0].na.S1,AB.rate);is(run({...o,gp:.85}).x.places[0].tax.S1,(8e5*.85-325e3)*.4/.85);
 is(run({J:'GB',sib:1,mov:4e5,gp:.8,props:[at('IT',2e5)]}).x.places[0].tax.S1,(2e5/.8-1e5)*.06*.8)});
test('abroad: what is not known is said, never guessed',()=>{const r=run({J:'IT',part:'p3',kids:1,hasW:true,will:{P:30,F1:70},mov:1e6,props:[at('FR',5e5),at('ZZ',5e5)]}).x;assert.equal(r.places[0].na.P,AB.partner);assert.equal(r.places[1].na.F1,AB.zz);assert.ok(r.missing);assert.equal(r.off.P,undefined)});
test('abroad: any family, any pair of countries',()=>{let z=7;const R=n=>(z=(z*48271)%2147483647)%n,L=['IT','LU','FR','DE','ES','PT','GB','IE','CH','LI','AT','BE','NL','DK','SE','FI','NO','IS','PL','CZ','SK','HU','SI','HR','GR','MT','RO','BG','EE','LV','LT','SC','NI'];
 for(let k=0;k<6000;k++){const J=L[R(8)],spouse=R(2),kids=R(3),sib=R(2),o={J,part:['none','spouse','p3'][R(3)],kids,sib,par:R(2),reg:['own','com','sep'][R(3)],home:R(3)*2e5,mov:R(4)*15e4,deb:R(3)*8e4,gp:.86,ca:['MD','AN','NA','CT'][R(4)],hx:!!R(2),two:!!R(2),nat:['FR','DE'],sc:['','FR','DE'][R(3)],
   dons:R(3)?[]:[{to:'F1',val:1e5,mode:'ord',y:R(12)}],props:[1,2,3].slice(R(3)).map(()=>({v:(1+R(9))*7e4,cad:R(2)*5e4,w:['post','pre'][R(2)],to:['','F1','S1'][R(3)],at:['',...L,'ZZ'][R(10)],ca:['MD','GA','BI',''][R(4)]})),hasW:!!R(2),will:{F1:R(60),S1:R(40)},ltr:['','yes','no'][k%3],sltr:['yes','no','dk'][k%4%3],nir:k%2>0,px:{F1:{n:k%3>0},S1:{n:k%5>1}}},r=run(o,R(2)),w=JSON.stringify(o);if(!r.x)continue;
  for(const i in r.x.off){assert.ok(r.x.off[i]>=0&&r.x.off[i]<=r.t.heir[i]+.01,w)}
  for(const p of r.x.places){const got=Object.values(p.got);assert.ok(got.every(v=>v>=0&&isFinite(v)),w);if(got.some(v=>v>0))is(got.reduce((a,b)=>a+b,0),p.B,w,2);for(const i in p.tax)assert.ok(p.tax[i]>=0&&p.tax[i]<=p.got[i]*.61+1,w);
   for(const i in p.how)if(p.how[i])is(p.how[i].filter(l=>l[0]==='x').reduce((a,l)=>a+l[2],0),p.tax[i],w)}}});
test('abroad: France lets the children of a dead sister share her allowance and her rate',()=>is(run({J:'IT',ds:[1],kids:0,props:[at('FR',2e5)]}).x.places[0].tax['Z0.1'],80387.6));
test('abroad: France counts the premiums paid after 70 when it takes off a treaty property',()=>{const r=run({J:'FR',kids:1,mov:3e5,props:[at('ES',3e5,{ca:'MD'})],ins:[{to:'F1',val:1e6,o70:true,prem:1e6}]});is(r.t.heir.F1,440478.15);is(r.x.off.F1,440478.15*3e5/(6e5+1e6-30500))});
test('abroad: debts larger than what is left never hide the other tax',()=>{const r=run({J:'IT',sib:1,mov:1e5,deb:5e5,props:[at('FR',2e5)]}).x;assert.equal(r.places[0].why,AB.debts);assert.ok(r.missing);assert.equal(r.there,0)});
test('abroad: an old Luxembourg family with the field for property abroad is not counted twice',()=>{const o={J:'LU',sib:1,home:3e5,est:2e5};is(run({...o,props:[at('',2e5)]}).t.heir.S1,39600);is(run({...o,props:[at('FR',2e5)]}).t.heir.S1,39600)});
test('abroad: Italy takes off a part of its tax in line with what it taxes, also under a chosen law and with the use of the home',()=>{
 // the tax tells what Italy counted for the child: 4% above one million, or 8% without a tax-free amount
 const fits=(o,i,rate,free)=>{const r=run(o),T=r.t.heir[i],G=T/rate+free;assert.ok(T>0);is(r.x.off[i],T*r.x.places[0].got[i]/G,'',2)};
 for(const reg of['own','com'])fits({J:'IT',sc:'FR',nat:['FR'],part:'spouse',kids:1,reg,home:2e6,mov:2e6,props:[at('FR',2e6)]},'F1',.04,1e6);
 const u={J:'IT',part:'p3',sib:1,home:6e5,mov:3e5,hasW:true,will:{S1:100},wuh:'P',wua:70,props:[at('FR',4e5)]};fits(u,'S1',.06,1e5);assert.ok(run(u).c.use)});
test('names typed by the person change the labels and nothing else',()=>{const o={J:'IT',part:'spouse',kids:2,home:3e5,mov:2e5,hasW:true,will:{T:20},props:[at('FR',2e5,{to:'F1'})]},a=run(o),b=run({...o,nm:{F1:'Anna',T:'Leo',S9:'x'}});
 assert.deepEqual(a.c.est,b.c.est);assert.deepEqual(a.t.heir,b.t.heir);assert.deepEqual(a.x.off,b.x.off);assert.deepEqual(b.c.by.F1.label,{n:'Anna'});assert.equal(b.c.by.F1.was,a.c.by.F1.label);assert.deepEqual(b.c.by.T.sh,{n:'Leo'});assert.equal(b.c.by.F2.label,a.c.by.F2.label)});
test('abroad: a part for the State is not a debt, and an empty property is not shown',()=>{const a=run({J:'IT',hasW:true,will:{T:50},mov:1e5,props:[at('FR',2e5)]}).x;is(a.places[0].tax.T,59043.6);assert.equal(a.places[0].why,undefined);
 assert.equal(run({J:'IT',mov:1e5,props:[at('FR',2e5)]}).x,null);assert.equal(run({J:'FR',part:'spouse',kids:1,reg:'all',home:3e5,mov:1e5,props:[at('IT',2e5)]}).x,null)});
test('abroad: France with the use of everything for the spouse and premiums paid after 70',()=>{const r=run({J:'FR',part:'spouse',age:65,opt:'usu',kids:1,mov:2e6,props:[at('ES',1e6,{ca:'MD'})],ins:[{to:'F1',val:1e6,o70:true,prem:1e6}]});is(r.x.off.F1,r.t.heir.F1*.6/2.7695,'',2)});
