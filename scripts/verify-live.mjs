/** Read-only evidence collector. Never signs, submits or retries a write. */
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {client,read} from '../src/chain.js';import {CONFIG} from '../src/config.js';import {transactionState} from '../src/lifecycle.js';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const canonical=x=>{if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';if(x&&typeof x==='object')return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';return JSON.stringify(x).replace(/[\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));};
const code=await client.getContractCode(CONFIG.address);assert.equal(sha(code),sha(fs.readFileSync('contracts/ranslationparity.py')),'Deployed code differs');
const info=await read('get_info');assert.equal(info.name,'ranslationParity');
const announcement=await read('get_announcement',[CONFIG.demo]);const revisions=[];
for(let n=1;n<=announcement.revision_count;n++){
 const r=await read('get_revision',[CONFIG.demo,n]);assert.equal(sha(canonical(r.evidence)),r.evidence_hash);
 if(r.report){assert.equal(r.report.evidence_hash,r.evidence_hash);assert.equal(r.report.findings.length,5);
 for(const f of r.report.findings)for(const lang of ['en','es'])for(const ref of f[lang])assert.ok(r.evidence[lang].paragraphs[ref.paragraph-1].includes(ref.quote),'Ungrounded quote');}
 revisions.push(r);
}
assert.equal(revisions[0].report?.outcome,'MATERIAL_DIFFERENCE');
assert.ok(revisions[0].report.findings.slice(1).every(f=>f.outcome==='CONSISTENT'));
assert.ok(revisions[1]?.report,'Corrected revision report is missing');
if(revisions[1]?.report)assert.equal(revisions[1].report.outcome,'CONSISTENT');
assert.equal(revisions[0].evidence.en.sha256,revisions[1].evidence.en.sha256);
assert.notEqual(revisions[0].evidence.es.sha256,revisions[1].evidence.es.sha256);
const inputs=JSON.parse(fs.readFileSync('docs/transactions.json'));const transactions=[];
for(const input of inputs){const tx=await client.getTransaction({hash:input.hash});const state=transactionState(tx);assert.equal(tx.statusName,'FINALIZED');assert.equal(state.phase,input.expectFailure?'failed':'finalized');assert.notEqual(tx.leader_only,true);const receipt=tx.consensus_data?.leader_receipt;transactions.push({...input,status:tx.statusName,phase:state.phase,from:tx.from_address,to:tx.to_address,leaderOnly:tx.leader_only,execution:(Array.isArray(receipt)?receipt.find(r=>r.mode==='leader'):receipt)?.execution_result,error:(Array.isArray(receipt)?receipt.find(r=>r.mode==='leader'):receipt)?.genvm_result?.stderr?.trim().split('\n').at(-1)||null,votes:tx.last_round?.validator_votes_name,explorer:`${CONFIG.explorer}/transactions/${input.hash}`});}
const manifest={project:CONFIG.name,network:CONFIG.network,chainId:CONFIG.chainId,contract:CONFIG.address,explorer:`${CONFIG.explorer}/address/${CONFIG.address}`,studio:`${CONFIG.studio}/contracts?import-contract=${CONFIG.address}`,verifiedAt:new Date().toISOString(),sourceSha256:sha(code),checks:{sourceMatches:true,hashesMatch:true,quotesGrounded:true,transactionsFinalized:true,normalConsensus:true},transactions};
fs.mkdirSync('docs/evidence',{recursive:true});fs.writeFileSync('public/deployment.json',JSON.stringify(manifest,null,2)+'\n');fs.writeFileSync('docs/evidence/revisions.json',JSON.stringify({announcement,revisions},null,2)+'\n');console.log(JSON.stringify({checks:manifest.checks,revisions:revisions.map(r=>({revision:r.revision,outcome:r.report?.outcome})),transactions:transactions.map(t=>({method:t.method,status:t.status,phase:t.phase}))},null,2));
