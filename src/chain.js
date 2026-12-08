import {createClient} from 'genlayer-js';
import {studionet} from 'genlayer-js/chains';
import {CONFIG} from './config.js';
export const client=createClient({chain:studionet,endpoint:CONFIG.rpc});
export async function read(functionName,args=[]){
 if(!CONFIG.address)throw new Error('Deployment is not configured.');
 const value=await client.readContract({address:CONFIG.address,functionName,args,transactionHashVariant:'latest-final'});
 return typeof value==='string'?JSON.parse(value):value;
}
export const getTransaction=hash=>client.getTransaction({hash});
