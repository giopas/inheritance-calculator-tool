// Bare ownership and use for life in Italy. The numbers below are copied from the published tables, not computed.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {calc,tax,BASE} from './helpers.mjs';
const {LIFE,LIFENUM,USU}=new Function(readFileSync(new URL('../src/engine.js',import.meta.url),'utf8')+';return{LIFE,LIFENUM,USU}')();
const T=[[0,20,38,27.94,95],[21,30,36,26.47,90],[31,40,34,25,85],[41,45,32,23.52,80],[46,50,30,22.05,75],[51,53,28,20.58,70],[54,56,26,19.11,65],[57,60,24,17.64,60],[61,63,22,16.17,55],[64,66,20,14.7,50],[67,69,18,13.23,45],[70,72,16,11.76,40],[73,75,14,10.29,35],[76,78,12,8.82,30],[79,82,10,7.35,25],[83,86,8,5.88,20],[87,92,6,4.41,15],[93,99,4,2.94,10]];
test('the Italian table by age: percentages, numbers of 2026 and of 2027',()=>{assert.equal(LIFE.length,T.length);T.forEach(([a,z,n26,n27,p],i)=>{assert.equal(LIFE[i][1],p);assert.equal(LIFENUM(p,2.5),n26);assert.equal(LIFENUM(p,3.4),n27);assert.ok(Math.abs(n27*3.4-p)<.05);for(const x of[a,z])assert.equal(USU('IT',x),p/100)})});
const run=(o,J='IT')=>{const s={...BASE,mov:0,...o},c=calc(s,J);return{c,t:tax(s,J,c,c.est)}};
test('a gift of the bare ownership changes the tax, not the shares',()=>{const g=(o)=>({part:'spouse',kids:2,mov:400000,dons:[{to:'F1',val:200000,mode:'ord',imm:true,...o}]});
 const full=run(g({})),bare=run(g({nuda:true,a:70}));assert.deepEqual(bare.c.est,full.c.est);assert.deepEqual(bare.c.R,full.c.R);assert.ok(Math.abs(full.t.td-6000)<1e-6);assert.ok(Math.abs(bare.t.td-3600)<1e-6)});
test('the tax-free amount is compared with the value of the bare ownership',()=>{const o={kids:1,mov:1,dons:[{to:'F1',val:2e6,mode:'ord',imm:false,nuda:true,a:65}]};assert.ok(run(o).t.td<1e-6);o.dons[0].a=80;assert.ok(Math.abs(run(o).t.td-2e4)<1e-6)});
test('England and Ireland take no notice of it; Luxembourg and France tax only the bare ownership, and the shares stay the same',()=>{for(const J of['LU','FR','GB','IE']){const d={to:'F1',val:9e5,mode:'ord',imm:true,y:1},a=run({kids:2,mov:5e5,dons:[d]},J),b=run({kids:2,mov:5e5,dons:[{...d,nuda:true,a:80}]},J);assert.deepEqual(a.c.est,b.c.est);if(J==='GB'||J==='IE'){assert.deepEqual(a.t,b.t);assert.deepEqual(a.c.why,b.c.why)}else assert.ok(b.t.td<a.t.td)}});

// a home bought in a child's name: 400,000 left, home worth 200,000, spouse aged 68 (use for life 45%)
test('a home bought in a child\'s name counts as a gift of the home and pays no gift tax in Italy',()=>{const g=(o,J)=>run({part:'spouse',kids:2,mov:400000,age:68,dons:[{to:'F1',val:200000,mode:'ord',imm:true,y:5,nuda:true,a:60,buy:true,...o}]},J),near=(a,b)=>assert.ok(Math.abs(a-b)<1,a+' '+b);
 let x=g({});near(x.c.est.F1||0,0);near(x.c.est.C,200000);near(x.c.est.F2,200000);assert.equal(x.t.td,0);
 x=g({hf:true});near(x.c.est.F1,30000);near(x.c.est.C,185000);near(x.c.est.F2,185000);assert.equal(x.t.td,0); // 200,000 less half of 45%
 x=g({rev:true});near(x.c.est.F1,60000);near(x.c.est.C,170000);assert.equal(x.t.td,0); // 200,000 less 45%
 // a normal gift of the same home does pay; half a use counts only for a home bought
 const n=run({part:'spouse',kids:2,mov:400000,age:68,dons:[{to:'F1',val:200000,mode:'ord',imm:true,y:5,nuda:true,a:60,hf:true}]});assert.ok(n.t.td>0);near(n.c.est.F1||0,0);
 // the other countries count it as an ordinary gift
 for(const J of['LU','FR','DE','ES','PT','GB','IE']){const a=g({hf:true},J),b=g({buy:false},J);assert.deepEqual(a.c.est,b.c.est,J);assert.deepEqual(a.t.td,b.t.td,J)}});
