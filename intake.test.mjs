import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { acceptNotice } from './intake.mjs';
const uid = n => '00000000-0000-4000-8000-' + String(n).padStart(12,'0');
const config={ workspace:uid(1), subscription:uid(2), integration:uid(3), sources:[uid(4)], signingSecret:'synthetic-test-only' };
const date='2026-12-09T01:15:00Z';
const baseline={ id:uid(5), workspace_id:config.workspace, subscription_id:config.subscription,
  integration_id:config.integration, type:'page.properties_updated', timestamp:date,
  entity:{ type:'page', id:uid(6) }, data:{ parent:{type:'data_source',id:uid(4)} } };
const sign = b => 'sha256='+createHmac('sha256',config.signingSecret).update(b).digest('hex');
const notices = () => { const queued=new Set(); return async ({id})=>{ if(queued.has(id))return false; queued.add(id);return true; }; };
const invoke = (payload, recordAndQueue, overrides={})=>{
  const bytes=Buffer.from(JSON.stringify(payload));
  return acceptNotice({bytes,signature:sign(bytes),config,recordAndQueue,now:Date.parse(date),...overrides});
};
test('authenticated edit in scope queues one refresh even with a retried notice',async()=>{
  const recorder=notices();
  assert.deepEqual(await invoke(baseline,recorder),{code:204,queued:true});
  assert.deepEqual(await invoke(baseline,recorder),{code:204,queued:false});
});
test('signed delete with no parent refreshes only allowed sources via callback',async()=>{
  assert.deepEqual(await invoke({...baseline,type:'page.deleted',data:undefined},notices()),{code:204,queued:true});
});
test('a tampered body or unsigned bootstrap token cannot trigger a work read',async()=>{
  assert.equal((await invoke({...baseline,id:uid(7)},notices(),{signature:sign(Buffer.from(JSON.stringify(baseline)))})).code,401);
  assert.equal((await invoke({verification_token:'never-accept-as-job'},notices(),{signature:null})).code,401);
});
test('other workspace and out-of-scope source make no work request',async()=>{
  const never = async ()=>{ throw new Error('must not be called'); };
  assert.equal((await invoke({...baseline,workspace_id:uid(7)},never)).code,403);
  assert.deepEqual(await invoke({...baseline,data:{parent:{type:'data_source',id:uid(7)}}},never),{code:204,queued:false});
});
test('durable queue failure is retryable',async()=>{
  assert.equal((await invoke(baseline,async()=>{ throw new Error('temporary'); })).code,503);
});
