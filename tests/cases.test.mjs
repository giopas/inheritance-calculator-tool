// The cases added in 0.4.1, each with a figure worked out by hand. The families are invented
import test from 'node:test';import assert from 'node:assert/strict';import {calc,tax,second,BASE} from './helpers.mjs';
const run=(o,J)=>{const s={...structuredClone(BASE),mov:0,...o},c=calc(s,J);return{s,c,t:tax(s,J,c,c.est)}},is=(a,b,w)=>assert.ok(Math.abs(a-b)<1,`${w||''} ${a} is not ${b}`);
test('Ireland: exempt home, 3,000 a year, gifts from others in the group',()=>{
 const n={kids:1,home:6e5,mov:2e5};is(run(n,'IE').t.th,125400);is(run({...n,px:{F1:{h:true}}},'IE').t.th,0);
 // an uncle is entered as the deceased, and the nephew as the child of a brother who has died
 const u={ds:[1],mov:5e4},g=[{to:'Z0.1',val:1e4,mode:'pre',y:0},{to:'Z0.1',val:1e4,mode:'pre',y:1}];is(run({...u,dons:g},'IE').t.th,6600);is(run({...u,px:{'Z0.1':{p:3e4}}},'IE').t.th,11880);
 is(run({...u,dons:[{...g[0]},{...g[0]}]},'IE').t.th,(5e4-(44e3-17e3))*.33,'two gifts of one year share the 3,000')});
test('Italy: severe disability replaces the usual tax-free amount',()=>{is(run({kids:1,mov:17e5},'IT').t.th,28000);is(run({kids:1,mov:17e5,px:{F1:{d:true}}},'IT').t.th,8000);is(run({sib:1,mov:4e5},'IT').t.th,18000);is(run({sib:1,mov:4e5,px:{S1:{d:true}}},'IT').t.th,0)});
test('Italy: the use of the home for life, left by will',()=>{const o={part:'p3',kids:2,home:3e5,mov:2e5,hasW:true,will:{F1:50,F2:50},wuh:'P',wua:70},{c,t}=run(o,'IT');
 assert.ok(c.use.choice);is(c.disp,166667);is(c.use.v,12e4);is(t.heir.P,9600);is(t.heir.F1,0);is(c.est.P,0);assert.equal(Object.keys(c.les).length,0);
 assert.ok(!run({...o,home:15e4,mov:45e4},'IT').c.use.choice);
 // the owners are taxed on the value without the use
 is(run({part:'p3',sib:1,home:3e5,hasW:true,will:{S1:100},wuh:'P',wua:70},'IT').t.heir.S1,(18e4-1e5)*.06)});
test('Italy: a gift whose use goes on for the spouse counts for the bare ownership',()=>{const d={to:'F1',val:3e5,mode:'ord',imm:true,nuda:true,a:70},o={part:'spouse',kids:2,mov:6e5,age:75};
 is(run({...o,dons:[{...d,rev:true}]},'IT').c.D,195000);is(run({...o,dons:[d]},'IT').c.D,3e5);is(run({...o,part:'none',dons:[{...d,rev:true}]},'IT').c.D,3e5)});
test('France and Luxembourg: a gift of the bare ownership is taxed without the use',()=>{
 const a=run({kids:2,mov:4e5,dons:[{to:'F1',val:3e5,mode:'ord',imm:true,nuda:true,a:65,y:16}]},'FR');is(a.t.td,14194);
 const b=run({kids:2,mov:4e5,dons:[{to:'F1',val:4e5,mode:'ord',imm:true,nuda:true,a:65,y:16}]},'FR').c;is(b.est.F1,0);is(b.est.F2,4e5);
 is(run({kids:1,dons:[{to:'F1',val:1e6,mode:'ord',imm:true,nuda:true,a:57}]},'LU').t.td,14000,'the example on Guichet.lu')});
test('France and Luxembourg: the marriage contract gives everything to the survivor',()=>{for(const J of['FR','LU']){const o={part:'spouse',kids:2,home:5e5,mov:3e5,reg:'all'},{c,t}=run(o,J);is(c.net,0);is(c.all.v,8e5);assert.ok(!c.all.open);is(t.th,0);assert.ok(run({...o,ori:['b','d']},J).c.all.open)}
 assert.equal(run({part:'spouse',kids:2,mov:3e5,reg:'all'},'IT').c.all,null)});
test('who lived in the home changes the rights of the spouse and the French discount',()=>{const o={part:'spouse',kids:1,home:1e6,opt:'part'},fr=l=>run({...o,liv:l},'FR').t.th;assert.ok(fr('both')<fr('alone'));is(fr('alone'),fr('sp'));
 const r=(J,l)=>run({...o,opt:'usu',liv:l},J).c.rights.map(x=>x.t||x).join(' ');assert.match(r('IT','both'),/also has the right/);assert.match(r('IT','alone'),/probably/);assert.match(r('IT','else'),/no right to live/);assert.match(r('FR','else'),/Here it was not/);assert.match(r('LU','both'),/use the home for life/);assert.doesNotMatch(r('LU','else'),/^The spouse can use the home/)});
test('a home split between several people, and single items',()=>{const o={kids:2,sib:0,ds:[1],home:3e5,mov:1e5,items:[{k:'ob',v:1e4,w:'post',to:'Z0.1'}],hasW:true,aH:'*',aS:{F1:50,F2:30,T:20},will:{F1:50,F2:50}},{c}=run(o,'IT');
 is(c.est.F1,15e4+5e4);is(c.est.F2,9e4+5e4);is(c.est.T,6e4);is(c.est['Z0.1'],1e4);is(c.net,41e4);
 is(run({...o,aS:{F1:50}},'IT').c.est.F2,5e4+75e3,'the rest of the home follows the percentages');is(run({...o,aS:{F1:100,F2:100}},'IT').c.est.F1,15e4+5e4,'more than 100 is scaled down')});
test('Italy: a car and government bonds count for the shares, not for the tax',()=>{const o={part:'none',hasW:true,will:{T:100}};is(run({...o,mov:1e5,items:[{k:'car',v:2e4,to:''},{k:'gov',v:3e4,to:''},{k:'ob',v:1e4,to:''}]},'IT').t.th,11e4*.08);
 const r=run({...o,mov:1e5,items:[{k:'car',v:2e4,to:'T'}]},'IT');is(r.c.est.T,12e4);is(r.t.th,8000);is(run({...o,mov:1e5,items:[{k:'car',v:2e4,to:'T'}]},'FR').t.th,(12e4-1594)*.6)});
test('the State or a town in a will',()=>{const o={mov:3e5,hasW:true,will:{M:66.6667,T:33.3333}};const a=run(o,'IT').t;is(a.heir.M,0);is(a.heir.T,8000);for(const J of['FR','DE','ES','PT','GB','IE'])is(run(o,J).t.heir.M,0,J);is(run(o,'LU').t.heir.M,8000);
 // in England it does not count towards the 10% that lowers the rate
 is(run({mov:1e6,hasW:true,will:{M:50,T:50}},'GB').t.th,175e3*.4);is(run({mov:1e6,hasW:true,will:{E:50,T:50}},'GB').t.th,175e3*.36);
 is(run({home:2e5,hasW:true,aH:'M',will:{T:100}},'IT').t.imm,0)});
test('life insurance stays outside the estate and is taxed on its own rules',()=>{const p=(to,val,o={})=>({ins:[{to,val,...o}]});
 for(const J of['IT','LU','FR','DE','ES','PT','GB','IE','CH','LI','AT','BE','NL','DK','SE','FI','NO','IS','PL','CZ','SK','HU','SI','HR','GR','MT','RO','BG','EE','LV','LT','SC','NI'])assert.deepEqual(run({kids:2,mov:1e5,...p('T',5e5)},J).c.est,run({kids:2,mov:1e5},J).c.est);
 is(run({kids:1,...p('F1',4e5)},'FR').t.tl,49500);is(run({part:'p3',...p('P',4e5)},'FR').t.tl,0);is(run(p('T',152500+7e5+1e5),'FR').t.tl,14e4+31250);
 is(run(p('T',9e4,{o70:true,prem:5e4}),'FR').t.th,(19500-1594)*.6,'premiums after 70');
 is(run({part:'p3',...p('P',3e5)},'IE').t.th,91740);is(run({kids:1,...p('F1',5e5)},'DE').t.th,11000);for(const J of['IT','PT','GB']){const t=run(p('T',5e5),J).t;is(t.th+t.tl+t.td,0,J)}
 assert.ok('lT' in run(p('T',5e5),'ES').t.na)});
test('Italy: the use of the home left to someone who also inherits',()=>{const{t}=run({kids:1,home:3e5,chome:2e4,mov:1e4,deb:5e4,props:[{v:1e5,cad:5e4,w:'post',to:'F1'}],hasW:true,will:{T:30,F1:70},wuh:'T',wua:30},'IT');
 // cadastral value 20,000 with the use worth 90%, less the use of their own 30%: 12,600 at 8%
 is(t.heir.T,1008);is(t.heir.F1,0)});
test('two deaths in a row',()=>{const go=(o,J)=>{const r=run({two:true,...o},J);return second(r.s,J,r.c,r.c.est,r.t)};
 // only what came from this estate: a third of it in Italy. What the survivor already owned, also in an old saved family, is left out
 const w=go({part:'spouse',kids:2,mov:4e5,own2:1e5},'IT');is(w.total,133333);is(w.who.F1,66667);assert.ok(!('tax'in w));
 // a child only of the first to die gets nothing from the second, a child only of the survivor does
 const m=go({part:'spouse',kids:3,ori:['b','d','s'],mov:4e5},'IT');assert.deepEqual(Object.keys(m.who),['F1','F3']);is(m.who.F1,m.total/2);
 // half of what was shared is the survivor's already, and the use for life ends: nothing of this estate is left in either case
 is(go({part:'spouse',kids:2,home:3e5,reg:'com',wh:'post'},'FR').total,0);
 // a marriage contract that gives everything to the survivor: they receive the half of the deceased. Life insurance is added
 is(go({part:'spouse',kids:2,home:5e5,mov:3e5,reg:'all'},'FR').total,4e5);is(go({part:'spouse',kids:2,mov:3e5,ins:[{to:'C',val:5e4}]},'IT').total,15e4);
 assert.equal(go({kids:1,mov:1e5},'IT'),null);assert.equal(go({part:'spouse',mov:1e5},'IT').heirs,false)});

test('France: a gift to the spouse is taken off the quarter (arts. 758-5, 758-6)',()=>{const g=(to,val,mode='ord')=>({to,val,mode,imm:false,y:5}),r=(mov,...dons)=>calc({...structuredClone(BASE),J:'FR',part:'spouse',kids:2,opt:'part',mov,dons},'FR').est;
 for(const[x,C,F1]of[[r(3e5),75e3,112500],[r(3e5,g('C',1e5)),0,15e4],[r(3e5,g('C',6e4)),3e4,135e3],[r(3e5,g('C',3e5)),0,15e4],[r(2e5,g('F1',1e5)),75e3,12500],
  // never from the protected shares: 360,000 counts, 240,000 is protected, 60,000 is left
  [r(3e5,g('C',6e4,'pre')),6e4,12e4],[r(3e5,g('T',3e5)),0,15e4],[r(1e5,g('F1',2e5),g('F2',2e5)),1e5,0]]){assert.ok(Math.abs(x.C-C)<1,x.C+' '+C);assert.ok(Math.abs(x.F1-F1)<1,x.F1+' '+F1)}});
