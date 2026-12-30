import {readFileSync} from 'node:fs';
export const FILES=['engine.js','law-de.js','law-pt.js','law-es-tables.js','law-es.js','abroad.js','will.js'];
const src=FILES.map(f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8')).join('\n');
export const {calc,tax,second,owners,under,deciding,taxFor,maxTo,minWill,mend,legal,reserve,esOne,deDuty,missing,abroad,AB,ES_CIVIL,ES_REGION,goods,draftOf,toSettle,moves,notesOf,noteSource,NOTE,NOTES,WILLIN,WILLFORM}=new Function(src+';return{calc,tax,second,owners,under,deciding,taxFor,maxTo,minWill,mend,legal,reserve,esOne,deDuty,missing,abroad,AB,ES_CIVIL,ES_REGION,goods,draftOf,toSettle,moves,notesOf,noteSource,NOTE,NOTES,WILLIN,WILLFORM}')();
export const BASE={part:'none',kids:0,dk:[],par:0,gra:0,sib:0,half:0,ds:[],rel:false,reg:'own',home:0,imm:0,mov:1200,deb:0,chome:0,cimm:0,pc:false,est:0,age:55,opt:'usu',dons:[],hasW:false,will:{},wusu:false,aH:'',aI:'',minor:false};
