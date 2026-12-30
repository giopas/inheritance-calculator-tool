import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {CASES,run} from './golden.mjs';
const G=JSON.parse(readFileSync(new URL('golden/cases.json',import.meta.url)));
for(const k of Object.keys(CASES))for(const J of['IT','LU','FR','GB','IE'])test(`${J}: ${k}`,()=>assert.deepEqual(run(k,J),G[k]?.[J]));
