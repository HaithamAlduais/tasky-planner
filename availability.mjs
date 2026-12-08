// Notion-only scheduling guard. Work opens only after a verified same-day morning completion.
const MIN=60000, DAY=1440*MIN, SHIFT=3*60*MIN;
const dayAt=t=>new Date(t+SHIFT).toISOString().slice(0,10);
const midnight=d=>Date.parse(d+'T00:00:00+03:00');
const exactDay=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(midnight(s))&&dayAt(midnight(s))===s;
const instant=s=>typeof s==='string'&&/T\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)$/.test(s)?Date.parse(s):NaN;
const ordinary=new Set(['التزام','وقت محمي','عادة','مهمة']);
const isIgnored=r=>r.status==='معاينة تجريبية'||r.status==='منتهي'||(r.kind==='مهمة'&&r.status==='مقترح');
const hit=(start,end,row)=>row.start<end&&start<row.end;
function dateSpan(r){
  if(exactDay(r.start)&&(!r.end||exactDay(r.end))) {
    return {start:midnight(r.start),end:midnight(r.end??r.start)+DAY,precise:false};
  }
  const start=instant(r.start);
  const end=r.end?instant(r.end):dayAtIfValid(start);
  return {start,end,precise:!!r.end};
}
function dayAtIfValid(t){return Number.isFinite(t)?midnight(dayAt(t))+DAY:NaN;}
const oneIs=(r,id)=>Array.isArray(r.periodIds)&&r.periodIds.length===1&&r.periodIds[0]===id;

export function availabilityFromNotion({calendarRows,anchors,now,checkedAt=now}){
  const t=Date.parse(now), stamp=Date.parse(checkedAt);
  if(!Number.isFinite(t)||!Number.isFinite(stamp)||stamp>t||t-stamp>10*MIN||
     !Array.isArray(calendarRows))return undefined;
  const prayerKeys=['fajr','dhuhr','asr','maghrib'];
  const keys=[...prayerKeys,'morning','work'];
  const anchorIds=keys.map(k=>anchors?.[k]);
  if(anchorIds.some(x=>typeof x!=='string'||!x)||new Set(anchorIds).size!==keys.length)return undefined;
  const from=dayAt(t), first=midnight(from), limit=first+DAY, rows=[], completed=[];
  // Thursday is protected for family even if the morning is marked complete.
  if(new Date(from+'T12:00:00Z').getUTCDay()===4)return undefined;
  const seen=new Set();
  for(const r of calendarRows){
    if(!r||!r.id||seen.has(r.id))return undefined;
    seen.add(r.id);
    const morning=r.kind==='عادة'&&oneIs(r,anchors.morning);
    if(morning&&r.status==='منتهي'){
      const {start,end,precise}=dateSpan(r);
      if(!precise||!Number.isFinite(start)||!Number.isFinite(end)||start>=end)return undefined;
      if(start>=first&&start<limit){
        if(end>t||end>=limit)return undefined;
        completed.push({start,end});
      }
      continue;
    }
    if(isIgnored(r))continue;
    if(!ordinary.has(r.kind))return undefined;
    const {start,end,precise}=dateSpan(r);
    if(!Number.isFinite(start)||!Number.isFinite(end)||start>=end)return undefined;
    if(end<=first||start>=limit)continue;
    // An unfinished morning row is never proof of completion. If an existing row is still open,
    // its time remains busy; one missing end conservatively blocks the rest of its day.
    rows.push({...r,start,end,precise});
  }
  if(completed.length!==1)return undefined;
  const prayer=prayerKeys.map(k=>rows.filter(r=>r.kind==='وقت محمي'&&r.status==='معتمد'&&
    r.precise&&r.start>=first&&r.end<=limit&&oneIs(r,anchors[k])));
  if(prayer.some(rs=>rs.length!==1))return undefined;
  const [fajr,dhuhr,asr,maghrib]=prayer.map(rs=>rs[0]);
  if(fajr.end>dhuhr.start||dhuhr.end>asr.start||asr.end>maghrib.start)return undefined;
  const start=Math.ceil((Math.max(t,completed[0].end,fajr.end)-first)/MIN),
    end=Math.floor((maghrib.start-first)/MIN);
  if(end<=start)return undefined;
  const busy=rows.filter(r=>hit(first,limit,r)).map(r=>({start:Math.max(0,Math.floor((r.start-first)/MIN)),
    end:Math.min(1440,Math.ceil((r.end-first)/MIN))}));
  return {from,checkedAt,busyComplete:true,days:[{date:from,confirmed:true,
    windows:[{periodId:anchors.work,start,end}],busy}]};
}
