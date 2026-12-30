// The cases added in 0.4.1, each with a figure worked out by hand. The families are invented
import test from 'node:test';import assert from 'node:assert/strict';import {calc,tax,BASE} from './helpers.mjs';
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
