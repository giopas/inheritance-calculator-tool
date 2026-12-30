// Records the approved results in tests/golden/cases.json: node tools/make-golden.mjs
// Run it only on purpose, and read the difference before committing it.
import {writeFileSync} from 'node:fs';
import {CASES,run} from '../tests/golden.mjs';
writeFileSync(new URL('../tests/golden/cases.json',import.meta.url),JSON.stringify(Object.fromEntries(Object.keys(CASES).map(k=>[k,Object.fromEntries(['IT','LU','FR','GB','IE'].map(J=>[J,run(k,J)]))])),null,1)+'\n');
console.log(Object.keys(CASES).length+' cases, five laws each');
