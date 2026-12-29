import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/engine.js',import.meta.url),'utf8');
export const {calc,tax,maxTo,legal,reserve}=new Function(src+';return{calc,tax,maxTo,legal,reserve}')();
export const BASE={part:'none',kids:0,dk:[],par:0,gra:0,sib:0,half:0,ds:[],rel:false,reg:'own',home:0,imm:0,mov:1200,deb:0,chome:0,cimm:0,pc:false,est:0,age:55,opt:'usu',dons:[],hasW:false,will:{},wusu:false,aH:'',aI:'',minor:false};
