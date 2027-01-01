// Who lived where, and the draft will without leftovers. The expected numbers are worked out by hand.
import test from 'node:test';import assert from 'node:assert/strict';
import {calc,tax,under,taxFor,abroad,draftOf,toSettle,asWill,fraction,missing,BASE} from './helpers.mjs';
const run=o=>{const s={...structuredClone(BASE),mov:0,nm:{},px:{},props:[],items:[],ins:[],nat:[],sb:{},how:'me',...o},{H,S}=under(s),c=calc(S,H),t=taxFor(s,H,c,c.est);return{s,S,H,c,t,x:abroad(s,S,H,c,c.est,t),d:draftOf(s,H,c)}},is=(a,b,w)=>assert.ok(Math.abs((a||0)-b)<1,`${w||''} ${a} is not ${b}`);
const adds=t=>{for(const i in t.heir)if(t.how[i])is(t.how[i].filter(l=>l[0]==='x').reduce((a,l)=>a+l[2],0),t.heir[i],i);for(const i in t.don)is(t.how['g'+i].filter(l=>l[0]==='x').reduce((a,l)=>a+l[2],0),t.don[i],'g'+i);
 for(const i in t.how){const v=t.how[i].filter(l=>l[0]==='v').reduce((a,l)=>a+l[2],0),b=t.how[i].find(l=>l[0]==='b');if(b&&i[0]!=='g')is(v,b[2],i+' base')}};
// £100,000 in the bank and a home in Portugal worth €500,000, at 0.85
const PT={J:'GB',kids:1,gp:.85,mov:1e5,props:[{v:425e3,at:'PT',w:'',to:''}]};
test('United Kingdom: a home abroad is taxed only if the deceased was a long-term resident',()=>{for(const ltr of['','yes'])is(run({...PT,ltr}).t.heir.F1,8e4);const r=run({...PT,ltr:'no'});is(r.t.heir.F1,0);is(r.x.back,0);adds(r.t);
 // with more cash the home there still uses none of the threshold: 500,000 - 325,000 = 175,000 at 40%
 const m=run({...PT,mov:5e5,ltr:'no'});is(m.t.heir.F1,7e4);adds(m.t);is(run({...PT,mov:5e5}).t.heir.F1,24e4);
 // debts are spread: 60,000 on 600,000 takes a tenth off both parts
 is(run({...PT,mov:6e5-425e3+425e3,deb:102500,ltr:'no'}).t.heir.F1,(6e5*.9-325e3)*.4);
 // the extra threshold for the home shrinks above £2 million: what is abroad does not count
 is(run({J:'GB',kids:1,home:5e5,mov:1e6,props:[{v:2e6,at:'FR',w:'',to:''}],ltr:'no'}).t.heir.F1,(15e5-5e5)*.4);
 // left by name to one child: only that child is spared
 const n=run({...PT,kids:2,mov:1e6,hasW:true,will:{F1:50,F2:50},props:[{v:4e5,at:'PT',w:'',to:'F1'}],ltr:'no'});is(n.t.heir.F1,n.t.heir.F2);is(n.t.th,(1e6-325e3)*.4);adds(n.t)});
test('United Kingdom: up to £325,000 to a spouse who is not a long-term resident',()=>{const o={J:'GB',part:'spouse',mov:1e6,hasW:true,will:{C:100}};is(run(o).t.th,0);const a=run({...o,sltr:'no'});is(a.t.heir.C,(1e6-325e3-325e3)*.4);adds(a.t);is(run({...o,sltr:'dk'}).t.th,0);is(run({...o,sltr:'no',ltr:'no'}).t.th,0);
 // a gift of 100,000 twenty years before counts towards the limit, and is not taxed itself
 const g=run({...o,sltr:'no',dons:[{to:'C',val:1e5,mode:'ord',y:20}]});is(g.t.heir.C,(1e6-225e3-325e3)*.4);is(g.t.td,0);
 // 800,000 two years before: 325,000 exempt, 325,000 in the threshold, 150,000 taxed. Nothing is left for the million
 const b=run({...o,sltr:'no',dons:[{to:'C',val:8e5,mode:'ord',y:2}]});is(b.t.don.C,6e4);is(b.t.heir.C,4e5);adds(b.t);
 const k=run({...o,kids:1,will:{C:50,F1:50},sltr:'no'});is(k.t.heir.C+k.t.heir.F1,(5e5+175e3-325e3)*.4);is(k.t.heir.C/k.t.heir.F1,175/500);adds(k.t)});
test('Spain: an heir who lives elsewhere pays only on what is in Spain',()=>{const o={J:'ES',ca:'EX',cl:'CC',kids:2,mov:4e5,props:[{v:4e5,at:'IT',w:'',to:''}]},a=run(o),b=run({...o,px:{F1:{n:true}}}),c=run({...o,props:[]});is(b.t.heir.F2,a.t.heir.F2);is(b.t.heir.F1,c.t.heir.F1);adds(b.t);assert.equal(b.x.off.F1,undefined);
 assert.ok(missing(a.s,'ES').some(x=>/every heir is counted as living in Spain/.test(x)));assert.ok(!missing(b.s,'ES').some(x=>/every heir is counted as living/.test(x)));is(run({...c.s,px:{F1:{n:true}}}).t.heir.F1,c.t.heir.F1)});
test('Ireland: only what is there, if neither the deceased nor the heir counts as resident',()=>{const o={J:'IE',kids:1,mov:5e5,props:[{v:5e5,at:'FR',w:'',to:''}]};is(run(o).t.heir.F1,(1e6-42e4)*.33);is(run({...o,px:{F1:{n:true}}}).t.heir.F1,(1e6-42e4)*.33);is(run({...o,nir:true}).t.heir.F1,(1e6-42e4)*.33);
 const r=run({...o,nir:true,px:{F1:{n:true}}});is(r.t.heir.F1,8e4*.33);adds(r.t);assert.equal(r.x.off.F1,undefined)});
test('United Kingdom: debts are spread over the whole estate, whoever receives the home abroad',()=>{const o={J:'GB',kids:2,mov:12e5,deb:6e5,ltr:'no'};// 1,000,000 net, a quarter of it abroad: 750,000 - 325,000 = 425,000 at 40%
 is(run({...o,props:[{v:4e5,at:'PT',w:'',to:''}]}).t.th,17e4);const r=run({...o,hasW:true,will:{F1:50,F2:50},props:[{v:4e5,at:'PT',w:'',to:'F1'}]});is(r.t.th,17e4);assert.ok(r.t.heir.F2<r.t.heir.F1);adds(r.t);
 // the one who gets the home there receives less than what is left out: the rest goes to the other
 is(run({J:'GB',kids:2,mov:0,deb:1e6,ltr:'no',hasW:true,will:{F2:100},props:[{v:2e6,at:'',w:'',to:'F1'},{v:12e5,at:'PT',w:'',to:''}]}).t.th,(22e5*20/32-325e3)*.4)});
test('Spain: a use for life and a claim follow the property abroad too',()=>{const px={C:{n:true},F1:{n:true}};for(const ca of['AS','EX','MD','CT']){const o={J:'ES',ca,cl:'CC',part:'spouse',kids:1,mov:1e6},a=run({...o,px,props:[{v:5e6,at:'IT',w:'',to:''}]}),b=run(o);is(a.t.heir.C,b.t.heir.C,ca);is(a.t.heir.F1,b.t.heir.F1,ca);adds(a.t)}
 const s={...structuredClone(BASE),J:'ES',ca:'CT',cl:'CC',kids:1,mov:0,px,props:[{v:1e6,at:'IT',w:'',to:''}],hasW:true,will:{T:100}},c=calc(s,'ES');is(taxFor(s,'ES',c,c.fin).heir.F1,0);
 assert.ok(missing({...s,px:{F2:{n:true}}},'ES',['F1','T']).some(x=>/every heir is counted/.test(x)))});
test('the answers change nothing in the other countries, nor when everything is at home',()=>{const px={F1:{n:true},F2:{n:true}};for(const J of['IT','LU','FR','DE','ES','PT','GB','IE','CH','LI','AT','BE','NL','DK','SE','FI','NO','IS'])for(const at of['',...(['ES','GB','IE'].includes(J)?[]:['FR'])]){const o={J,kids:2,home:3e5,mov:6e5,props:[{v:2e5,at,w:'',to:''}]};assert.deepEqual(run(o).t,run({...o,px,ltr:'no',nir:true}).t,J+at)}});
// the parts written in the draft, as numbers
const LAWS=[['IT'],['LU'],['FR'],['DE'],['ES','CC'],['ES','CT'],['ES','AR'],['ES','NA'],['ES','PV'],['ES','GA'],['ES','IB'],['PT'],['GB'],['IE'],['CH'],['LI'],['AT'],['BE']];
const parts=l=>l.a[0].list.map(x=>{const q=x.a[1];return q.q??q.n.split('/').reduce((a,b)=>a/b)});
test('a will that follows the law gives away the whole estate in the draft, for any family',()=>{let even=0,thirds=0;for(const[J,cl]of LAWS)for(const part of['none','spouse'])for(let kids=0;kids<=11;kids++)for(const[par,sib]of[[0,0],[2,3],[1,0]]){const o={J,part,kids,par,sib,mov:1e6,...(cl?{cl,ca:'MD'}:{})},b=run(o);if(b.c.lost>1||!Object.keys(b.c.sh).length)continue;const will=asWill(b.c.sh),r=run({...o,hasW:true,will}),w=JSON.stringify([o,will]),tot=Object.values(will).reduce((a,x)=>a+x,0);
  const sh=Object.values(b.c.sh).reduce((a,x)=>a+x,0);if(Math.abs(sh-1)>1e-9)continue;
  assert.ok(Math.abs(tot-100)<1e-6,w);assert.ok(!r.c.scaled,w);if(!Object.keys(b.c.les).length&&!b.c.usu&&J!=='ES')assert.ok(Object.values(r.c.les).every(v=>v<1),w+JSON.stringify(r.c.les));assert.ok(!toSettle(r.s,r.H,r.c,r.d).some(x=>/everything else/.test(x[0].k)),w);
  const l=r.d.lines.find(x=>x.t==='rest').c;assert.equal(l.length,1,w);if(/equal parts/.test(l[0].k)){even++;continue}if(!l[0].a[0].list?.[0]?.a?.[1])continue;const p=parts(l[0]);if(p.some(x=>Math.abs(x-1/3)<1e-9))thirds++;assert.ok(Math.abs(p.reduce((a,x)=>a+x,0)-1)<1e-9,w)}assert.ok(even>50&&thirds>5,even+' '+thirds)});
test('typed percentages stay as typed',()=>{const o={J:'IT',kids:3,mov:3e5,hasW:true},r=run({...o,will:{F1:33.33,F2:33.33,F3:33.33}}),l=r.d.lines.find(x=>x.t==='rest').c;assert.deepEqual(parts(l[0]),[.3333,.3333,.3333]);assert.match(l[1].k,/missing from 100%/);assert.ok(toSettle(r.s,r.H,r.c,r.d).some(x=>/not fully given/.test(x[0].k)));
 assert.deepEqual(parts(run({...o,will:{F1:50,F2:25,F3:25}}).d.lines.find(x=>x.t==='rest').c[0]),[.5,.25,.25]);assert.match(run({...o,will:{F1:40,F2:40,F3:40}}).d.lines.find(x=>x.t==='rest').c[0].k,/equal parts/)});
test('a share is a fraction only when it is one',()=>{assert.deepEqual(fraction(2/9),[2,9]);assert.deepEqual(fraction(.25),[1,4]);assert.equal(fraction(.3220001234567),null);assert.deepEqual(asWill({C:.66123456,F1:.169382721,F2:.169382719}),{C:66.12,F1:16.94,F2:16.94})});
test('the draft cancels earlier wills only when asked',()=>{for(const[J,cl]of LAWS)for(const pw of['','no','all','some']){const r=run({J,kids:2,mov:1e5,hasW:true,will:{F1:50,F2:50},pw,...(cl?{cl,ca:'MD'}:{})}),t=JSON.stringify(r.d.lines),l=toSettle(r.s,r.H,r.c,r.d).map(x=>x[0].k);assert.equal(t.includes('I cancel every will'),pw==='all',J+pw);assert.equal(l.some(x=>/whether you have made other wills/.test(x)),pw==='',J+pw);assert.equal(l.some(x=>/want to keep an earlier will/.test(x)),pw==='some',J+pw)}});
