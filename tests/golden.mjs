// Invented families, each solved under every law. The approved results are in golden/cases.json.
import {calc,tax,BASE} from './helpers.mjs';
// the laws, and for Spain each set of civil rules with a region that uses it
export const LAWS={IT:{},LU:{},FR:{},GB:{},IE:{},DE:{},PT:{},ES:{ca:'MD',cl:'CC'},'ES-CT':{ca:'CT',cl:'CT'},'ES-AR':{ca:'AR',cl:'AR'},'ES-NA':{ca:'NA',cl:'NA'},'ES-PV':{ca:'BI',cl:'PV'},'ES-GA':{ca:'GA',cl:'GA'},'ES-IB':{ca:'IB',cl:'IB'},'ES-EF':{ca:'IB',cl:'EF'},CH:{kt:'ZH'},'CH-GE':{kt:'GE'},'CH-SO':{kt:'SO'},LI:{},AT:{},BE:{br:'VL'},'BE-WA':{br:'WA'},'BE-BR':{br:'BR'},NL:{},DK:{},SE:{},FI:{},NO:{},IS:{},PL:{},CZ:{},SK:{},'SK-27':{skn:true},HU:{},SI:{},HR:{},GR:{},MT:{},RO:{},'RO-late':{late:true},BG:{my:12,bs:.7,bo:5},'BG-4':{my:4,bs:.7,bo:5},EE:{},LV:{},LT:{},SC:{},NI:{}};
const est={home:300000,mov:200000};
export const CASES={
 'spouse and one child':{...est,part:'spouse',kids:1},
 'spouse and two children':{...est,part:'spouse',kids:2},
 'spouse and four children, child share':{...est,part:'spouse',kids:4,opt:'part'},
 'spouse, two parents, one sibling':{...est,part:'spouse',par:2,sib:1},
 'spouse alone':{...est,part:'spouse'},
 'partner and one child':{...est,part:'p3',kids:1},
 'three children, one died leaving two':{...est,kids:2,dk:[2]},
 'one parent and three siblings':{...est,par:1,sib:3},
 'siblings and half-siblings':{...est,sib:2,half:1},
 'nephews only':{...est,ds:[2,1]},
 'nobody':{...est},
 'debts above assets, old gift':{home:100000,deb:200000,kids:2,dons:[{to:'T',val:90000,mode:'ord',imm:false}]},
 'gift to one child':{...est,part:'spouse',kids:2,dons:[{to:'F1',val:150000,mode:'ord',imm:true}]},
 'gift on top of the share':{...est,kids:2,dons:[{to:'F1',val:400000,mode:'pre',imm:false}]},
 'everything to a friend':{...est,part:'spouse',kids:2,hasW:true,will:{T:100}},
 'half to a charity':{...est,kids:3,hasW:true,will:{E:50}},
 'home to the spouse, cash to the children':{home:250000,mov:250000,part:'spouse',kids:2,hasW:true,aH:'C',will:{F1:50,F2:50}},
 'three million to a sibling':{mov:3e6,sib:2,hasW:true,will:{S1:100}},
 'children from another union':{...est,part:'spouse',kids:2,mix:true},
 'large estate, home to the children':{home:9e5,mov:16e5,kids:2},
 'gifts made 4 and 16 years before':{...est,kids:1,sib:1,dons:[{to:'S1',val:2e5,mode:'ord',y:16},{to:'F1',val:4e5,mode:'ord',y:4}]},
 'two sets of allowances':{home:6e5,mov:6e5,kids:1,tnrb:true},
 'home given, use kept for life':{part:'spouse',kids:2,mov:400000,dons:[{to:'F1',val:200000,mode:'ord',imm:true,nuda:true,a:70}]},
 'bare ownership to a friend':{part:'spouse',kids:2,mov:100000,dons:[{to:'T',val:300000,mode:'ord',imm:true,nuda:true,a:80}]},
 'children of one, of the other and of both':{...est,part:'spouse',kids:3,ori:['b','d','s']},
 'home left to the spouse\'s child':{...est,part:'spouse',kids:2,ori:['b','s'],hasW:true,aH:'F2',will:{C:50,F1:50}},
 'large gift and legacy to the spouse\'s child':{mov:12e5,part:'spouse',kids:1,ori:['s'],hasW:true,will:{F1:50,C:50},dons:[{to:'F1',val:1e5,mode:'ord',y:4}]},
 'legacy to the child of an unmarried partner':{mov:5e5,part:'p3',kids:2,ori:['d','s'],hasW:true,will:{F1:60,F2:40}},
 'property abroad':{home:200000,imm:300000,est:300000,part:'none',sib:1},
 'home before the wedding, the rest during it':{part:'spouse',kids:2,reg:'com',home:300000,wh:'pre',mov:100000,wm:'dur',props:[{v:200000,cad:0,w:'dur',to:''}]},
 'separate property, home owned half each':{part:'spouse',kids:1,reg:'sep',home:300000,wh:'half',mov:100000,wm:'mine'},
 'everything shared':{part:'spouse',par:2,reg:'uni',home:300000,mov:100000},
 'one property to each child':{part:'spouse',kids:2,mov:300000,hasW:true,will:{C:100},props:[{v:200000,cad:0,w:'',to:'F1'},{v:150000,cad:0,w:'',to:'F2'}]}
};
const r=o=>Object.fromEntries(Object.entries(o).filter(([,v])=>Math.abs(v)>.005).map(([k,v])=>[k,Math.round(v*100)/100]));
// amounts in kroner and krónur are larger: the fixed sums of these laws would otherwise swallow every estate
const UP={DK:10,SE:10,NO:10,IS:100,PL:4,CZ:25,HU:400,RO:5},big=(o,k)=>k===1?o:{...o,...Object.fromEntries(['home','imm','mov','deb','est'].filter(x=>o[x]).map(x=>[x,o[x]*k])),...(o.dons?{dons:o.dons.map(d=>({...d,val:d.val*k}))}:{}),...(o.props?{props:o.props.map(d=>({...d,v:d.v*k}))}:{})};
export function run(k,L){const J=L.slice(0,2),s={...BASE,mov:0,...big(CASES[k],UP[J]||1),...LAWS[L]},c=calc(s,J),t=tax(s,J,c,c.est);
 return{reserved:r(c.R),disposable:Math.round(c.disp*100)/100,receives:r(c.est),short:r(c.les),afterClaim:r(c.fin),tax:Math.round((t.th+t.td+t.imm)*100)/100,...(Object.keys(t.na||{}).length?{taxMissing:Object.keys(t.na)}:{}),...(c.life?{lifeUse:Math.round(c.life.v*100)/100}:{})}}
