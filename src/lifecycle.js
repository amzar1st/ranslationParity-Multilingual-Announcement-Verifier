export const TERMINAL_FAILURES=new Set(['CANCELED','CANCELLED','UNDETERMINED','LEADER_TIMEOUT','VALIDATORS_TIMEOUT']);
export function transactionState(tx){
 const status=String(tx?.statusName||tx?.status||'PENDING').toUpperCase();
 const receipts=tx?.consensus_data?.leader_receipt;
 const receipt=Array.isArray(receipts)?receipts.find(r=>r.mode==='leader')||receipts[0]:receipts;
 const execution=tx?.execution_result??receipt?.execution_result;
 const code=execution?.result;
 const name=String(typeof execution==='string'?execution:execution?.result_name||'').toUpperCase();
 const failed=TERMINAL_FAILURES.has(status)||['ERROR','REVERT','VM_ERROR','INTERNAL_ERROR'].includes(name)||(typeof code==='number'&&code!==0);
 if(failed) return {phase:'failed',status,terminal:true,message:'The transaction did not complete successfully. Inspect its execution receipt.'};
 if(status==='FINALIZED' && !(name==='SUCCESS'||name==='RETURN'||code===0))return {phase:'unverified',status,terminal:true,message:'Finalized consensus, but execution success could not be verified. Inspect the receipt before continuing.'};
 if(status==='FINALIZED')return {phase:'finalized',status,terminal:true,message:'Finalized by the network. Verify the expected contract state below.'};
 if(status==='ACCEPTED')return {phase:'accepted',status,terminal:false,message:'Accepted by consensus; waiting for finalization.'};
 return {phase:'pending',status,terminal:false,message:'The network is processing this transaction.'};
}
export async function trackTransaction({hash,getTransaction,onUpdate,signal,interval=4000,maxAttempts=90,delay=ms=>new Promise(r=>setTimeout(r,ms))}){
 if(!/^0x[0-9a-fA-F]{64}$/.test(hash))throw new Error('Enter a 32-byte transaction hash.');
 for(let i=0;i<maxAttempts;i++){
  if(signal?.aborted)return {phase:'stopped',terminal:false};
  const tx=await getTransaction(hash);const state=transactionState(tx);onUpdate({...state,hash,receipt:tx});
  if(state.terminal)return state;
  await delay(interval);
 }
 const state={phase:'timeout',terminal:false,message:'Tracking timed out. The transaction may still finalize; resume tracking to check again.'};onUpdate({...state,hash});return state;
}
export function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
