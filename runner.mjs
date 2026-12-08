import { planWithVerifiedInputs } from './input.mjs';
const ryday = v => new Intl.DateTimeFormat('en-CA',{
  timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit',
}).format(new Date(v));

// Submit a delta only after a confirmed live read, a protected-time snapshot, and a generation check.
// The callback returns a new authoritative observation; no synthetic or static fallback.
export async function reconcileLive({reader,writer,observe,isCurrent,now=new Date().toISOString(),run=planWithVerifiedInputs}) {
  if(![reader?.snapshot,writer?.active,observe,isCurrent].every(x=>typeof x==='function')) {
    return {state:'unconfigured',writes:0};
  }
  const obs=await observe();
  const t=Date.parse(now),checked=Date.parse(obs?.checkedAt);
  if(!Number.isFinite(checked)||checked>t||t-checked>10*60_000||obs?.busyComplete!==true||
    !Array.isArray(obs.days)||obs.days.length===0) return {state:'availability-unverified',writes:0};
  const snapshot=await reader.snapshot();
  const live=await writer.active();
  const current=live.map(row=>{
    const day=ryday(row.start);
    return {...row,day,kind:'task',status:row.status==='مقترح'?'proposed':'manual'};
  });
  const delta=run(snapshot,obs,current,now);
  if(delta?.ok!==true)return {state:'held-by-guard',writes:0};
  const proposedCount=delta.create.length+delta.update.length+delta.retire.length;
  if(proposedCount>40)return {state:'change-limit',writes:0};
  let writes=0;
  for(const [key,method] of [['create','insert'],['update','replace'],['retire','retire']]) {
    for(const x of delta[key]) {
      if(!await isCurrent())return {state:'superseded',writes};
      // If an individual write fails, stop. Next run fully re-reads Notion before it decides again.
      await writer[method](x);
      writes++;
    }
  }
  return {state:'reconciled',writes};
}
