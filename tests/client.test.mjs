import test from 'node:test';import assert from 'node:assert/strict';
import {prepare,publicUrl,revisionDiff} from '../src/validation.js';
import {transactionState,trackTransaction,escapeHtml} from '../src/lifecycle.js';
test('safe composer validates IDs, language URLs and revision locks',()=>{
 const v={id:'forum',title:'Forum',en:'https://example.org/en',es:'https://example.org/es',revision:'1'};
 assert.deepEqual(prepare('register',v),['forum','Forum',v.en,v.es]);assert.deepEqual(prepare('revise',v),['forum',1,v.en,v.es]);assert.deepEqual(prepare('compare',v),['forum',1]);
 for(const bad of [{id:'<script>'},{en:v.es},{revision:'1.5'},{revision:'0'}])assert.throws(()=>prepare(bad.revision?'compare':'register',{...v,...bad}));
 for(const url of ['http://example.org','https://u:p@example.org','https://127.0.0.1','https://x.local/a'])assert.throws(()=>publicUrl(url));
});
test('execution failure is distinct from finalized consensus',()=>{
 assert.equal(transactionState({statusName:'FINALIZED',consensus_data:{leader_receipt:[{mode:'leader',execution_result:'ERROR'}]}}).phase,'failed');
 assert.equal(transactionState({statusName:'ACCEPTED'}).terminal,false);
 assert.equal(transactionState({statusName:'FINALIZED',consensus_data:{leader_receipt:[{mode:'leader',execution_result:'SUCCESS'}]}}).phase,'finalized');
 assert.equal(transactionState({statusName:'CANCELED'}).phase,'failed');
});
test('tracker handles pending, accepted, finalized without writing',async()=>{
 const states=['PENDING','ACCEPTED','FINALIZED'],seen=[];let i=0;
 const result=await trackTransaction({hash:'0x'+'a'.repeat(64),getTransaction:async()=>({statusName:states[i++],consensus_data:{leader_receipt:[{mode:'leader',execution_result:'SUCCESS'}]}}),onUpdate:s=>seen.push(s.phase),delay:async()=>{}});
 assert.deepEqual(seen,['pending','accepted','finalized']);assert.equal(result.terminal,true);
});
test('timeout preserves unknown outcome; no retry write',async()=>{
 const seen=[];const result=await trackTransaction({hash:'0x'+'a'.repeat(64),getTransaction:async()=>({statusName:'PENDING'}),onUpdate:s=>seen.push(s.phase),maxAttempts:1,delay:async()=>{}});assert.equal(result.phase,'timeout');assert.equal(result.terminal,false);
});
test('XSS escaped; revision fingerprints compare both languages',()=>{
 assert.equal(escapeHtml('<script>"&'), '&lt;script&gt;&quot;&amp;');
 const a={evidence:{en:{sha256:'a'},es:{sha256:'b'}}},b={evidence:{en:{sha256:'a'},es:{sha256:'c'}}};assert.deepEqual(revisionDiff(a,b).map(x=>x.changed),[false,true]);
});

test('finalized without an execution receipt is unverified',()=>{assert.equal(transactionState({statusName:'FINALIZED'}).phase,'unverified');});
