// Germany, Portugal and Spain, property regimes and separate properties. The expected numbers are worked out by hand from the articles named.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {calc,tax,esOne,deDuty,missing,ES_CIVIL,ES_REGION,BASE,FILES} from './helpers.mjs';
const near=(a,b,m)=>assert.ok(Math.abs((a||0)-b)<.01,`${m}: ${a} instead of ${b}`);
const run=(o,J)=>{const s={...BASE,mov:120e3,...o},c=calc(s,J);return{c,t:tax(s,J,c,c.est)}};
const sp='spouse',com={reg:'com',wm:'mine',wh:'mine'};
const cases=(J,list)=>{for(const[name,o,sh,R]of list)test(`${J}: ${name}`,()=>{const{c}=run(o,J);for(const i in sh)near(c.sh[i],sh[i],name+' share '+i);near(Object.values(c.sh).reduce((a,b)=>a+b,0),1,name+' sum');for(const i in R||{})near(c.R[i],R[i]*c.net,name+' protected '+i)})};
cases('DE',[
 ['spouse and two children, default regime (§§ 1931, 1371, 2303)',{part:sp,kids:2,...com},{C:1/2,F1:1/4},{C:1/4,F1:1/8}],
 ['separate property and one child: half each (§ 1931)',{part:sp,kids:1,reg:'sep'},{C:1/2,F1:1/2},{C:1/4}],
 ['separate property and two children: a third each (§ 1931)',{part:sp,kids:2,reg:'sep'},{C:1/3,F1:1/3}],
 ['separate property and three children: a quarter (§ 1931)',{part:sp,kids:3,reg:'sep'},{C:1/4,F1:1/4}],
 ['spouse and both parents (§§ 1931, 1371)',{part:sp,par:2,...com},{C:3/4,G1:1/8},{G1:1/16}],
 ['spouse and one sibling, parents dead (§§ 1925, 1931)',{part:sp,sib:1,...com},{C:3/4,S1:1/4},{S1:0}],
 ['one parent, one sibling: half each (§ 1925)',{par:1,sib:1},{G1:1/2,S1:1/2}],
 ['sibling and half-sibling (§ 1925)',{sib:1,half:1},{S1:3/4,U1:1/4}],
 ['a child who died is replaced by their children (§ 1924)',{kids:1,dk:[2]},{F1:1/2,'N0.1':1/4}]]);
cases('PT',[
 ['spouse and two children: a third each (art. 2139)',{part:sp,kids:2},{C:1/3,F1:1/3},{C:2/9,F1:2/9}],
 ['spouse and five children: never under a quarter (art. 2139)',{part:sp,kids:5},{C:1/4,F1:3/20}],
 ['spouse and one parent (arts. 2142, 2161)',{part:sp,par:1},{C:2/3,G1:1/3},{C:4/9,G1:2/9}],
 ['spouse and siblings: all to the spouse (arts. 2141, 2158)',{part:sp,sib:2},{C:1,S1:0},{C:1/2}],
 ['only child (art. 2159)',{kids:1},{F1:1},{F1:1/2}],
 ['unmarried partner and two children',{part:'p3',kids:2},{F1:1/2,P:0},{F1:1/3}],
 ['sibling and half-sibling (art. 2146)',{sib:1,half:1},{S1:2/3,U1:1/3}]]);
const es=(cl,list)=>cases('ES',list.map(([n,o,...x])=>[cl+' '+n,{...o,cl},...x]));
es('CC',[['spouse and two children (arts. 932, 808)',{part:sp,kids:2},{C:0,F1:1/2},{F1:1/6}],['spouse and both parents (arts. 935, 809)',{part:sp,par:2},{G1:1/2},{G1:1/6}],['spouse and siblings (art. 944)',{part:sp,sib:2},{C:1}],['sibling and half-sibling (art. 949)',{sib:1,half:1},{S1:2/3,U1:1/3}]]);
es('CT',[['children (arts. 442-1, 451-5)',{kids:2},{F1:1/2},{F1:1/8}],['partner before parents (art. 442-3)',{part:'p3',par:2},{P:1,G1:0}],['half-siblings count the same',{sib:1,half:1},{S1:1/2}]]);
es('NA',[['spouse before parents, symbolic protection (laws 304, 267)',{part:sp,par:2},{C:1},{G1:0}]]);
es('PV',[['spouse before parents (art. 114)',{part:sp,par:1},{C:1}]]);
es('AR',[['parents before the spouse',{part:sp,par:1},{G1:1,C:0}]]);
es('GA',[['children: a quarter together (art. 243)',{kids:2},{F1:1/2},{F1:1/8}]]);
es('IB',[['up to four children: a third (art. 42)',{kids:4},{F1:1/4},{F1:1/12}],['five children: a half (art. 42)',{kids:5},{F1:1/5},{F1:1/10}]]);
test('Spain: the part the spouse uses for life',()=>{for(const[cl,o,f]of[['CC',{kids:2},1/3],['CC',{par:1},1/2],['GA',{kids:1},1/4],['PV',{kids:1},1/2],['IB',{kids:1},1/2],['EF',{par:1},2/3]]){const{c}=run({part:sp,...o,cl},'ES');near(c.life.f,f,cl)}assert.ok(!run({part:'p3',kids:1,cl:'CC'},'ES').c.life)});
test('Spain: a part for the children together can go to one of them, but not to a friend',()=>{const g=(cl,w)=>run({kids:2,mov:9e5,cl,hasW:true,will:w},'ES').c;
 assert.deepEqual(Object.keys(g('AR',{F1:100}).les),[]);assert.equal(g('AR',{F1:100}).short||0,0);near(g('AR',{T:100}).fin.T,45e4,'Aragon');near(g('PV',{T:100}).fin.T,6e5,'Basque Country');near(g('CC',{T:100}).fin.T,3e5,'Civil Code');near(g('NA',{T:100}).fin.T,9e5,'Navarre');
 near(g('CC',{F1:100}).fin.F2,15e4,'the strict third')});
test('German tax: bands, cap just above a band, tax-free amounts (§§ 16, 17, 19 ErbStG)',()=>{for(const[v,k,x]of[[75000,1,5250],[75100,1,5300],[100000,1,11000],[300000,1,33000],[100000,2,20000],[6e6,3,18e5]])near(deDuty(v,k),x,v+' class '+k);
 near(run({kids:1,mov:515e3},'DE').t.th,11000,'child, 400,000 free and 15,000 of costs');near(run({part:sp,mov:771e3,...com},'DE').t.th,0,'spouse, 756,000 free and costs')});
test('Portuguese tax: 10%, nothing for close family, 0.8% on gifts of property',()=>{near(run({sib:1},'PT').t.th,12e3,'sibling');near(run({part:sp,kids:2},'PT').t.th,0,'close family');near(run({kids:1,dons:[{to:'F1',val:1e5,mode:'pre',imm:true}]},'PT').t.td,800,'property to a child');near(run({sib:1,dons:[{to:'S1',val:1e5,mode:'pre',imm:true}]},'PT').t.td,10800,'property to a sibling')});
// 800,000 to one child of 30, of which a home worth 200,000: the comparison published by REAF for 2026.
// Aragon is a hundredth of its 2026 figure (55,466.81), because the discount is 99% from 2027. Catalonia differs by 2.60 because REAF rounds a percentage.
test('Spanish tax: the published comparison of the regions',()=>{for(const[ca,x]of Object.entries({AS:103135.48,AR:554.67,CT:44566.88,CM:31759.23,NA:17000,BI:3150,GI:3150,AL:3150,MC:1640.49,RI:1587.96,MD:1586.04,VC:1263.88,CL:810.19,EX:268.37,CN:134.23,AN:0,IB:0,CB:0,GA:0}))near(esOne(ca,'child',8e5,8e5,2e5,1,1),x,ca)});
test('Spanish tax: some regions worked out by hand from their tables',()=>{near(esOne('NA','spouse',35e4,35e4,0,0,1),800,'Navarre, spouse');near(esOne('BI','child',5e5,5e5,0,1,1),1500,'Bizkaia, child');near(esOne('AN','child',9e5,9e5,0,1,1),0,'Andalusia, child');near(esOne('AS','child',3e5,3e5,0,1,1),0,'Asturias, child')});
test('every Spanish region gives a finite tax for everyone, or says it is missing',()=>{for(const ca in ES_REGION)for(const cl in ES_CIVIL)for(const o of[{part:sp,kids:2},{part:'p3',kids:1},{sib:1,half:1},{ds:[2]},{par:2},{rel:true}]){const{c,t}=run({...o,mov:6e5,ca,cl},'ES');assert.ok(Number.isFinite(t.th)&&t.th>=0,ca+cl);for(const i in c.est)if(c.est[i]>1&&!/^[ER]$/.test(i))assert.ok(i in t.heir||i in t.na,`${ca} ${cl} ${i}`)}});
test('what is not known is said, never guessed',()=>{const step={kids:1,part:sp,ori:['s'],hasW:true,will:{F1:100}};for(const[J,o]of[['PT',step],['ES',{...step,ca:'IB'}],['ES',{part:'p3',cl:'CT',ca:'CT'}],['ES',{kids:1,dons:[{to:'F1',val:1e4,mode:'ord'}]}]]){const{t}=run(o,J);assert.ok(Object.keys(t.na).length,J+JSON.stringify(o));for(const x of Object.values(t.na))assert.ok(missing({...o},J).includes(x),x)}
 for(const J of['IT','LU','FR','GB','IE'])assert.deepEqual(missing({},J),[])});
test('assets from before the wedding count in full, those bought during it for half',()=>{const a={part:sp,kids:1,home:3e5,mov:1e5,props:[{v:2e5,cad:0,w:'dur',to:''}],reg:'com'},n=(o,J)=>calc({...BASE,...a,...o},J).net;
 for(const J of['IT','LU','FR','ES','PT']){near(n({wh:'pre',wm:'dur'},J),45e4,J+' before');near(n({wh:'dur',wm:'dur'},J),3e5,J+' during');near(n({wh:'inh',wm:'inh'},J),5e5,J+' inherited');near(n({reg:'sep',wh:'mine',wm:'mine',props:[]},J),4e5,J+' separate');near(n({reg:'sep',wh:'half',wm:'mine',props:[]},J),25e4,J+' half each')}
 near(n({wh:'pre',wm:'dur'},'GB'),6e5,'England: enter only the deceased\'s part');near(n({reg:'uni'},'FR'),3e5,'everything shared');near(n({part:'none',wh:'dur',wm:'dur'},'IT'),6e5,'no spouse, no regime')});
test('each property can go to a different person',()=>{for(const J of['IT','LU','FR','GB','IE','DE','PT','ES','CH','LI','AT','BE','NL','DK','SE','FI','NO','IS','PL','CZ','SK','HU','SI','HR','GR','MT','RO','BG','EE','LV','LT','SC','NI']){const c=calc({...BASE,mov:1e5,kids:2,hasW:true,will:{F1:50,F2:50},props:[{v:2e5,cad:0,w:'',to:'F1'},{v:3e5,cad:0,w:'',to:'F2'}]},J);near(c.est.F1,25e4,J);near(c.est.F2,35e4,J)}});
test('a property entered the old way gives the same result as the new one',()=>{for(const J of['IT','LU','FR','GB','IE']){const o={...BASE,mov:1e5,kids:2,hasW:true,will:{F1:100}},a=calc({...o,imm:2e5,cimm:9e4,aI:'F2'},J),b=calc({...o,props:[{v:2e5,cad:9e4,w:'',to:'F2'}]},J);assert.deepEqual(a.est,b.est);assert.deepEqual(tax({...o},J,a,a.est),tax({...o},J,b,b.est))}});
const src=FILES.map(f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8')).join('\n'),{sourceOf}=new Function(src+';return{sourceOf}')(),S=JSON.parse(readFileSync(new URL('../sources.json',import.meta.url)));
test('every article named in the rules of Germany, Portugal and Spain has its source',()=>{for(const[f,J]of[['law-de.js','DE'],['law-pt.js','PT'],['law-es.js','ES']])for(const m of readFileSync(new URL('../src/'+f,import.meta.url),'utf8').matchAll(/\(((?:arts?\. [\w-]+ (?:Catalan Civil Code|Aragon Code|Basque Civil Law|Galician Civil Law|Balearic Compilation|Civil Code)|law \d+ Fuero Nuevo|§ \w+ BGB))\)/g))assert.ok(sourceOf(m[1],J,S)?.url,m[1])});
test('each country says which couples inherit, and has a source for couples formed abroad',()=>{const U=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8'),C=new Function(U.match(/const COUPLE=\{[^]*?\]\};/)[0]+'return COUPLE')();
 for(const J of['IT','LU','FR','GB','IE','DE','PT','ES','CH','LI','AT','BE','NL','DK','SE','FI','NO','IS','PL','CZ','SK','HU','SI','HR','GR','MT','RO','BG','EE','LV','LT','SC','NI']){assert.ok(C[J].length>1,J);assert.match(C[J].join(' '),/same sex/,J);assert.match(C[J].join(' '),/abroad/,J);assert.ok(S.some(x=>x.J===J&&/^Couples/.test(x.t)),J)}});
