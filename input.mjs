// Verified placement only: this module does not infer availability from blank/routine fields.
import { preview } from './tasky-engine.mjs';
import { changes } from './bridge.mjs';
const zone='Asia/Riyadh';
const weekday=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const kind = new Set(['العمل','العلم','الهوايات']);
const eligible = new Set(['في الطابور','قيد التنفيذ']);
const blocked = s=>s==='ألغيت'||s==='باكلوج'||s==='التقاط';
const dayOK=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const dayOf=v=>new Intl.DateTimeFormat('en-CA',{timeZone:zone,day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(v));
const dayPlus=(v,n)=>new Date(Date.parse(v+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
const minutes=(v)=>Number.isInteger(v)&&v>=0&&v<=1440;
const eachUnique=(xs)=>new Set(xs.map(x=>x.id)).size===xs.length && xs.every(x=>typeof x.id==='string'&&x.id.length>0);
function deadline(value) {
  if (dayOK(value)) return value;
  if(typeof value==='string'&&value.includes('T')&&Number.isFinite(Date.parse(value)))return dayOf(value);
  return undefined;
}
function pos(x){return Number.isFinite(x.position)?x.position:Number.MAX_SAFE_INTEGER;}

// observation must come from an explicitly verified source, not Notion blanks or a test fixture.
export function makeInput(snapshot, observation, now) {
  if(!Number.isFinite(Date.parse(now))||!dayOK(observation?.from)||
     observation.from!==dayOf(now)||observation?.busyComplete!==true||!Array.isArray(observation.days)||
     observation.days.length<1||observation.days.length>7||
     ['tasks','goals','milestones','periods'].some(k=>!Array.isArray(snapshot?.[k])||!eachUnique(snapshot[k]))) {
    throw new Error('unverified data or horizon');
  }
  const periods=new Map(snapshot.periods.map(x=>[x.id,x]));
  const modeDays=observation.days;
  const overrides={}; const busy=[];
  for (const [i,day] of modeDays.entries()) {
    if (day.date!==dayPlus(observation.from,i)||day.confirmed!==true||!Array.isArray(day.windows)||
        !Array.isArray(day.busy)) throw new Error('unverified day');
    const dow=new Date(day.date+'T00:00:00Z').getUTCDay();
    const blocks=[];
    for (const w of day.windows) {
      const p=periods.get(w.periodId);
      if(dow===4||!p||!Array.isArray(p.days)||!p.days.includes(weekday[dow])||
         !Array.isArray(p.allowed)||p.kind!=='مرنة'||!minutes(w.start)||!minutes(w.end)||w.start>=w.end) throw new Error('window not eligible');
      const categoryIds=p.allowed.filter(x=>kind.has(x));
      if(!categoryIds.length) continue;
      // Source confirms that prayer, family and any fixed commitment exclusions were resolved.
      blocks.push({id:w.periodId+'-'+w.start,kind:'work',start:w.start,end:w.end,categoryIds});
    }
    for(const row of day.busy) {
      if(!minutes(row.start)||!minutes(row.end)||row.start>=row.end)throw new Error('invalid protection interval');
      busy.push({day:day.date,start:row.start,end:row.end});
    }
    overrides[day.date]={blocks};
  }
  const goals=new Map(snapshot.goals.map(x=>[x.id,x]));
  const stages=new Map(snapshot.milestones.map(x=>[x.id,x]));
  const rows=new Map(snapshot.tasks.map(x=>[x.id,x]));
  const issues=[];
  const candidates=new Map(snapshot.tasks.filter(x=>x.status==='تم'||eligible.has(x.status)).map(x=>[x.id,x]));
  function reject(task, why) {
    candidates.delete(task.id);
    issues.push({id:task.id,why});
  }
  for(const t of candidates.values()) {
    if(t.status==='تم') continue;
    const links=Array.isArray(t.goals)?t.goals:[];
    const sts=Array.isArray(t.milestones)?t.milestones:[];
    if(!t.title?.trim()||!kind.has(t.category)||!Number.isInteger(t.minutes)||t.minutes<=0||
       (t.doneMinutes!=null&&(!Number.isInteger(t.doneMinutes)||t.doneMinutes<0||t.doneMinutes>t.minutes))||
       links.length!==1||goals.get(links[0])?.status!=='نشط'||sts.length>1||
       (sts.length===1&&!stages.get(sts[0])?.goals?.includes(links[0]))||
       !Array.isArray(t.depends)||t.depends.length>1) reject(t,'incomplete or ambiguous task');
  }
  let changed;
  do {
    changed=false;
    for(const t of candidates.values()) {
      if(t.status==='تم'||!t.depends?.length)continue;
      const [before]=t.depends;
      if(before===t.id||!candidates.has(before)||blocked(rows.get(before)?.status)) {
        reject(t,'prerequisite not available');
        changed=true;
      }
    }
  } while (changed);
  // No existing proposal is retired solely on the basis of a malformed or incomplete read.
  const plannerTasks=[...candidates.values()].sort((a,b)=>pos(a)-pos(b)||a.id.localeCompare(b.id)).map(t=>({
    id:t.id,title:t.title,completed:t.status==='تم',categoryId:t.category,minutes:t.minutes??0,
    doneMinutes:t.doneMinutes??0,priority:[1,2,3,4].includes(t.priority)?t.priority:3,
    due:deadline(t.deadline),goalId:t.goals?.[0],milestoneId:t.milestones?.[0],dependsOn:t.depends?.[0],
  }));
  const state={settings:{timeZone:zone,workDays:[0,1,2,3,4,5,6],
    schedules:{work:[],rest:[]},overrides},categories:[...kind].map(id=>({id,days:[0,1,2,3,4,5,6],split:false})),
    goals:snapshot.goals.map(g=>({id:g.id,title:g.title,due:deadline(g.due),
      milestones:snapshot.milestones.filter(m=>m.goals?.includes(g.id)).sort((a,b)=>pos(a)-pos(b)||a.id.localeCompare(b.id)).map(m=>({id:m.id,title:m.title}))})),
    tasks:plannerTasks};
  return {input:{from:observation.from,now,days:modeDays.length,calendarReadThrough:modeDays.at(-1).date,busy,state},issues};
}

export function planWithVerifiedInputs(snapshot, observation, current, now) {
  const {input,issues}=makeInput(snapshot,observation,now);
  if(issues.length) return {ok:false,reason:'input needs review',issues,updates:[]};
  const result=preview(input);
  const lookup=new Map(snapshot.tasks.map(x=>[x.id,x]));
  const goals=new Map(snapshot.goals.map(x=>[x.id,x]));
  for(const day of result.plan.days) for(const b of day.bookings) {
    const t=lookup.get(b.taskId);
    const caps=[t?.deadline,goals.get(t?.goals?.[0])?.due].filter(v=>typeof v==='string'&&v.includes('T'));
    if(caps.some(v=>!Number.isFinite(Date.parse(v))||b.endsAt>Date.parse(v)))return {ok:false,reason:'would miss precise deadline',updates:[]};
  }
  const diff=changes({result,current,from:input.from,through:input.calendarReadThrough,now,complete:true});
  if(!diff.ok)return diff;
  const linker=r=>({...r,link:lookup.get(r.taskId)?.link});
  return {...diff,create:diff.create.map(linker),update:diff.update.map(linker)};
}
