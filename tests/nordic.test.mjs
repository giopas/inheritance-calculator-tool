// Denmark, Sweden, Finland, Norway and Iceland, worked out by hand from the law. Invented families
import test from 'node:test';import assert from 'node:assert/strict';import {calc,tax,BASE,taxFor,under,mayChoose} from './helpers.mjs';
const run=(J,o,n)=>calc({...BASE,mov:o.mov??n??1e6,...o,J},J),near=(a,b,m='',e=.6)=>assert.ok(Math.abs((a||0)-b)<e,`${m}: ${a} instead of ${b}`),is=(o,x,m='',e)=>{for(const k in x)near(o[k],x[k],m+' '+k,e)};
const T=(J,o)=>{const s={...BASE,...o,J},c=calc(s,J);return[tax(s,J,c,c.est),c]};
test('Denmark: shares by law',()=>{is(run('DK',{part:'spouse',kids:2}).est,{C:5e5,F1:25e4,F2:25e4});is(run('DK',{part:'spouse',par:2,sib:1}).est,{C:1e6,G1:0});is(run('DK',{par:1,sib:1}).est,{G1:5e5,S1:5e5});is(run('DK',{gra:3}).est,{A1:25e4,A2:25e4,A3:5e5});is(run('DK',{kids:1,dk:[2]}).est,{F1:5e5,'N0.1':25e4})});
test('Denmark: protected share is a quarter of the share by law',()=>{is(run('DK',{part:'spouse',kids:2}).R,{C:125e3,F1:62500,F2:62500});const c=run('DK',{part:'spouse',kids:1,hasW:true,will:{E:100}});is(c.les,{C:125e3,F1:125e3});is(c.fin,{E:75e4})});
test('Denmark: only an advance counts, and it changes the spouse\'s share too',()=>{is(run('DK',{part:'spouse',kids:2,dons:[{to:'F1',val:2e5,mode:'ord'}]}).est,{C:6e5,F1:1e5,F2:3e5});is(run('DK',{part:'spouse',kids:2,dons:[{to:'F1',val:2e5,mode:'pre'}]}).est,{C:5e5,F1:25e4,F2:25e4})});
test('Denmark: in a small estate the spouse reaches DKK 980,000, counting their own half',()=>{const o={part:'spouse',kids:1,reg:'com'};
 // the couple has 1,000,000: own half 500,000, so 480,000 of the estate of 500,000
 const c=run('DK',{...o,mov:1e6});is(c.est,{C:48e4,F1:2e4});is(c.R,{C:48e4,F1:5e3});assert.equal(c.dkm,false);
 is(run('DK',{...o,kids:2,mov:13e5}).est,{C:33e4,F1:16e4,F2:16e4});is(run('DK',{...o,mov:8e5}).est,{C:4e5,F1:0});
 // from 1,306,667 half of the estate is enough; insurance paid to the spouse counts too; the app does not know what they own under "own"
 is(run('DK',{...o,mov:14e5}).est,{C:35e4,F1:35e4});is(run('DK',{...o,mov:1e6,ins:[{to:'C',val:1e5}]}).est,{C:38e4,F1:12e4});is(run('DK',{...o,mov:5e5,reg:'own'}).est,{C:25e4,F1:25e4})});
test('Denmark: with a will or an advance the fixed amount gives no figure where it matters',()=>{const o={part:'spouse',kids:1,reg:'com',mov:1e6},m=x=>run('DK',{...o,...x}).dkm;
 assert.equal(m({hasW:true,will:{F1:100}}),true);assert.equal(m({hasW:true,will:{C:100}}),true);assert.equal(m({dons:[{to:'F1',val:1e5,mode:'ord'}]}),true);assert.equal(m({dons:[{to:'F1',val:1e5,mode:'pre'}]}),false);
 assert.equal(m({mov:3e6,hasW:true,will:{F1:100}}),false);assert.equal(m({mov:12e5,hasW:true,will:{C:100}}),false);assert.equal(m({kids:0,hasW:true,will:{T:100}}),true);assert.equal(m({kids:0,hasW:true,will:{C:100}}),false)});
test('Denmark: estate duty',()=>{ // 1,403,700 to one child: 15% of 1,000,000
 near(T('DK',{mov:1403700,kids:1})[0].heir.F1,15e4);
 // spouse exempt; the children share one tax-free amount: 15% of 1,000,000 - 403,700 = 89,445
 const[t]=T('DK',{mov:2e6,part:'spouse',kids:2});is(t.heir,{C:0,F1:44722.5,F2:44722.5});
 // friend: 15% of 596,300 = 89,445, then 25% of 910,555
 near(T('DK',{mov:1e6,hasW:true,will:{T:100}})[0].heir.T,89445+227638.75);near(T('DK',{mov:1e6,sib:1})[0].heir.S1,89445);near(T('DK',{mov:405700,kids:1})[0].heir.F1,0);near(T('DK',{mov:1e6,hasW:true,will:{E:100}})[0].heir.E,0)});
test('Denmark: gift duty by calendar year',()=>{const g=(to,o)=>T('DK',{kids:1,sib:1,gra:1,part:'p3',dons:[{to,val:183000,mode:'pre',y:2},{to,val:5e4,mode:'pre',y:3}],...o})[0];near(g('F1').don.F1,15e3);near(g('S1').don.S1,15e3);near(g('A1').don.A1,36250);near(g('P').don.P,15e3);assert.ok(g('T').na.gT)});
test('Sweden: the spouse before common children',()=>{is(run('SE',{part:'spouse',kids:2}).est,{C:1e6,F1:0});is(run('SE',{part:'spouse',kids:2,ori:['b','d']}).est,{C:5e5,F1:0,F2:5e5});is(run('SE',{part:'spouse',kids:1,ori:['d']}).est,{C:0,F1:1e6});is(run('SE',{kids:2}).est,{F1:5e5});is(run('SE',{part:'spouse',sib:2}).est,{C:1e6})});
test('Sweden: four price base amounts, counting the survivor\'s own half',()=>{ // couple has 200,000: own half 100,000, so 138,400 more, but the estate is 100,000
 const o={part:'spouse',kids:1,ori:['d'],reg:'com'};is(run('SE',{...o,mov:2e5}).est,{C:1e5,F1:0});is(run('SE',{...o,mov:3e5}).est,{C:88400,F1:61600});is(run('SE',{...o,mov:1e6}).est,{C:0,F1:5e5});
 const c=run('SE',{...o,mov:3e5,hasW:true,will:{F1:100}});is(c.les,{C:88400});is(c.fin,{F1:61600,C:88400})});
test('Sweden: protected share, the tax agency\'s example',()=>{ // estate 500,000, will 400,000 to charity, one common child: 150,000 back at once, 100,000 waits behind the spouse
 const c=run('SE',{part:'spouse',kids:1,mov:5e5,hasW:true,will:{E:80,C:20}});is(c.R,{F1:25e4});is(c.les,{F1:15e4});is(c.fin,{E:25e4,F1:15e4,C:1e5});
 assert.deepEqual(run('SE',{part:'spouse',kids:2,hasW:true,will:{C:100}}).les,{});is(run('SE',{part:'spouse',kids:2,ori:['b','d'],hasW:true,will:{C:100}}).les,{F2:25e4})});
test('Sweden: advances',()=>{ // F1 (of the deceased only) had 200,000: 1,200,000 in two halves; the part of the common child goes to the spouse
 is(run('SE',{part:'spouse',kids:2,ori:['d','b'],dons:[{to:'F1',val:2e5,mode:'ord'}]}).est,{F1:4e5,C:6e5,F2:0});is(run('SE',{part:'spouse',kids:2,ori:['d','b'],dons:[{to:'F2',val:2e5,mode:'ord'}]}).est,{F1:6e5,C:4e5})});
test('Sweden and Norway: no tax',()=>{for(const J of['SE','NO']){const[t]=T(J,{mov:5e6,kids:2,part:'spouse',dons:[{to:'F1',val:1e6,mode:'ord'}]});assert.equal(t.th+t.td,0)}});
test('Finland: shares and protected shares',()=>{is(run('FI',{part:'spouse',kids:2}).est,{C:0,F1:5e5});is(run('FI',{part:'spouse',par:2}).est,{C:1e6});is(run('FI',{part:'spouse',kids:2}).R,{F1:25e4,F2:25e4});is(run('FI',{kids:2,dons:[{to:'F1',val:2e5,mode:'ord'}]}).est,{F1:4e5,F2:6e5})});
test('Finland: inheritance tax',()=>{ // 100,000 to a child: 2,800 + 13% of 40,000
 near(T('FI',{mov:1e5,kids:1})[0].heir.F1,8000);near(T('FI',{mov:29999,kids:1})[0].heir.F1,0);near(T('FI',{mov:3e4,kids:1})[0].heir.F1,100);near(T('FI',{mov:1e5,sib:1})[0].heir.S1,7000+.29*4e4);
 near(T('FI',{mov:2e5,part:'spouse'})[0].heir.C,2800+.13*5e4);near(T('FI',{mov:1e5,hasW:true,will:{E:100}})[0].heir.E,0);
 near(T('FI',{mov:1e5,part:'p3',hasW:true,will:{P:100}})[0].heir.P,18600);near(T('FI',{mov:1e5,part:'p3',kids:1,hasW:true,will:{P:100}})[0].heir.P,8000)});
test('Finland: the spouse stays in the home, the child is taxed on less',()=>{ // home 200,000, spouse aged 60: 5% x 9 = 45%, 90,000 off; 110,000 left: 2,800 + 13% of 50,000
 near(T('FI',{mov:0,home:2e5,part:'spouse',kids:1,age:60,liv:'both'})[0].heir.F1,9300);near(T('FI',{mov:0,home:2e5,part:'spouse',kids:1,age:60,liv:'else'})[0].heir.F1,21000)});
test('Finland: gifts',()=>{ // 57,500 to a child two years before: 4,500 + 12% of 2,500 = 4,800; added to 100,000: 2,800 + 13% of 97,500 = 15,475, less 4,800
 const[t]=T('FI',{mov:1e5,kids:1,dons:[{to:'F1',val:57500,mode:'pre',y:2}]});near(t.don.F1,4800);near(t.heir.F1,10675);
 const[u]=T('FI',{mov:1e5,kids:1,dons:[{to:'F1',val:57500,mode:'pre',y:5}]});near(u.heir.F1,8000);
 // two gifts within three years count together: 10,000 then 20,000. 30,000: 1,500 + 10% of 5,000 = 2,000 in all
 near(T('FI',{mov:1e5,kids:1,dons:[{to:'F1',val:1e4,mode:'pre',y:9},{to:'F1',val:2e4,mode:'pre',y:7}]})[0].don.F1,2000)});
const G=136549;
test('Norway: the spouse takes a quarter, at least 4 G',()=>{is(run('NO',{part:'spouse',kids:2,mov:4e6}).est,{C:1e6,F1:15e5});is(run('NO',{part:'spouse',kids:1,mov:1e6}).est,{C:4*G,F1:1e6-4*G});is(run('NO',{part:'spouse',kids:1,mov:5e5}).est,{C:5e5,F1:0});is(run('NO',{part:'spouse',par:2,mov:4e6}).est,{C:2e6,G1:1e6});is(run('NO',{part:'spouse',sib:1,mov:1e6}).est,{C:6*G,S1:1e6-6*G});is(run('NO',{part:'spouse',gra:2}).est,{C:1e6})});
test('Norway: a partner with a child in common takes 4 G first',()=>{is(run('NO',{part:'p3',kids:1,mov:2e6}).est,{P:4*G,F1:2e6-4*G});is(run('NO',{part:'coh',kids:1,mov:2e6}).est,{P:4*G});is(run('NO',{part:'p3',kids:1,ori:['d'],mov:2e6}).est,{P:0,F1:2e6})});
test('Norway: protected shares',()=>{is(run('NO',{kids:2,mov:3e6}).R,{F1:1e6,F2:1e6});is(run('NO',{kids:1,mov:9e6}).R,{F1:15*G});is(run('NO',{part:'spouse',kids:1,mov:1e6}).R,{C:4*G,F1:1e6-4*G});
 // partner of five years, children of the deceased only: the will leaves everything to the partner. The child has 2/3, the partner the rest, here more than 4 G
 is(run('NO',{part:'p3',kids:1,ori:['d'],mov:3e6,hasW:true,will:{P:100}}).fin,{P:1e6,F1:2e6});is(run('NO',{part:'p3',kids:1,ori:['d'],mov:9e5,hasW:true,will:{P:100}}).fin,{P:4*G,F1:9e5-4*G});is(run('NO',{part:'coh',kids:1,ori:['d'],mov:9e5,hasW:true,will:{P:100}}).fin,{P:3e5,F1:6e5})});
test('Norway: an advance changes only the division among the children',()=>is(run('NO',{part:'spouse',kids:2,mov:4e6,dons:[{to:'F1',val:1e6,mode:'ord'}]}).est,{C:1e6,F1:1e6,F2:2e6}));
test('Iceland: shares and protected shares',()=>{is(run('IS',{part:'spouse',kids:2,mov:9e6}).est,{C:3e6,F1:3e6});is(run('IS',{part:'spouse',kids:2,mov:9e6}).R,{C:2e6,F1:2e6,F2:2e6});is(run('IS',{part:'spouse',mov:9e6}).R,{C:6e6});is(run('IS',{par:1}).R,{G1:0})});
test('Iceland: tax',()=>{near(T('IS',{mov:27141619,kids:2})[0].heir.F1,1e6);near(T('IS',{mov:7e6,kids:1})[0].heir.F1,0);
 const[t]=T('IS',{mov:3e7,kids:1,part:'spouse'});assert.ok(t.na.F1);assert.equal(t.heir.C,0);near(T('IS',{mov:3e7,kids:1,dons:[{to:'F1',val:1e6,mode:'ord'}]})[0].don.F1,1e5);assert.ok(T('IS',{mov:3e7,kids:1,dons:[{to:'F1',val:1e6,mode:'pre'}]})[0].na.gF1)});
test('fixed sums follow the typed rate when another country taxes',()=>{const s={...BASE,J:'FI',nat:['NO'],sc:'NO',part:'spouse',kids:1,mov:1e5,nop:10},{H,S}=under(s),c=calc(S,H);assert.equal(H,'NO');near(c.est.C,4*G/10);near(taxFor(s,H,c,c.est).heir.C,0)});
test('choosing the law',()=>{const m=(at,nat,sc)=>mayChoose({nat,sc},at);assert.equal(m('DK',['FR'],'FR'),false);assert.equal(m('DK',['SE'],'SE'),true);assert.equal(m('NO',['NO','FR'],'FR'),false);assert.equal(m('NO',['FR'],'FR'),true);assert.equal(m('FI',['FR'],'FR'),true)});
test('Norway: a partner with a child in common takes 4 G first, and the children are not short because of it',()=>{const r=calc({...BASE,part:'p3',kids:2,mov:500000},'NO');near(r.est.P,500000);assert.deepEqual(Object.values(r.les).filter(x=>x>1),[]);const q=calc({...BASE,part:'p3',kids:2,mov:2000000,hasW:true,will:{T:100}},'NO');assert.ok(q.les.F1>1&&q.les.F2>1)});
test('comparing without an exchange rate leaves the fixed sums of Norway and Sweden out',()=>{const r=calc({...BASE,part:'spouse',sib:2,mov:500000,nofix:true},'NO');near(r.sh.C,.5);assert.equal(r.R.C||0,0);near(calc({...BASE,part:'spouse',kids:2,mov:500000,nofix:true},'NO').dispF,1/3)});
test('Sweden: the four price base amounts protect the spouse also without children, and the text says so',()=>{const r=run('SE',{part:'spouse',mov:300000,reg:'com',hasW:true,will:{T:100}});near(r.R.C,238400-150000);assert.match(r.why.join(' '),/Only the spouse is protected here/)});
