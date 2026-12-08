// Notion-only scheduling guard. Only explicitly confirmed and bounded work slots open time.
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

export function availabilityFromNotion({calendarRows,anchors,now,checkedAt=now,days=7}){
  const t=Date.parse(now), stamp=Date.parse(checkedAt);
  if(!Number.isFinite(t)||!Number.isFinite(stamp)||stamp>t||t-stamp>10*MIN||
     !Array.isArray(calendarRows)||!Number.isInteger(days)||days<1||days>7) return undefined;
  const anchorIds=['fajr','dhuhr','asr','maghrib'].map(k=>anchors?.[k]);
  if(anchorIds.some(x=>typeof x!=='string'||!x)||new Set(anchorIds).size!==4)return undefined;
  const from=dayAt(t), first=midnight(from), limit=first+days*DAY, rows=[], opens=[];
  const seen=new Set();
  for(const r of calendarRows){
    if(!r||!r.id||seen.has(r.id))return undefined;
    seen.add(r.id);
    if(isIgnored(r))continue;
    if(r.kind==='نافذة عمل'&&r.status!=='معتمد')continue;
    if(!ordinary.has(r.kind)&&r.kind!=='نافذة عمل')return undefined;
    const {start,end,precise}=dateSpan(r);
    if(!Number.isFinite(start)||!Number.isFinite(end)||start>=end)return undefined;
    if(end<=first||start>=limit)continue;
    if(r.kind==='نافذة عمل'){
      if(!precise||dayAt(start)!==dayAt(end-1)||r.periodIds?.length!==1||!r.periodIds[0])return undefined;
      opens.push({...r,start,end,precise});
    } else rows.push({...r,start,end,precise});
  }
  const result=[];
  for(let i=0;i<days;i++){
    const start=first+i*DAY,end=start+DAY,date=dayAt(start);
    if(new Date(date+'T12:00:00Z').getUTCDay()===4){
      result.push({date,confirmed:true,windows:[],busy:[{start:0,end:1440}]});
      continue;
    }
    const today=rows.filter(r=>hit(start,end,r));
    const slots=opens.filter(r=>hit(start,end,r));
    // Missing windows or timed prayers close the rest of the preview rather than authorizing blank time.
    if(slots.length===0) break;
    const prayer=anchorIds.map(id=>today.filter(r=>r.kind==='وقت محمي'&&r.status==='معتمد'&&
      r.precise&&r.start>=start&&r.end<=end&&oneIs(r,id)));
    if(prayer.some(rs=>rs.length!==1))break;
    const [fajr,dhuhr,asr,maghrib]=prayer.map(rs=>rs[0]);
    if(fajr.end>dhuhr.start||dhuhr.end>asr.start||asr.end>maghrib.start)break;
    const busy=today.map(r=>({start:Math.max(0,Math.floor((r.start-start)/MIN)),
      end:Math.min(1440,Math.ceil((r.end-start)/MIN))}));
    const windows=slots.map(r=>({periodId:r.periodIds[0],
      start:Math.ceil((Math.max(r.start,fajr.end)-start)/MIN),
      end:Math.floor((Math.min(r.end,maghrib.start)-start)/MIN)})).filter(w=>w.end>w.start);
    if(windows.length===0) break;
    result.push({date,confirmed:true,windows,busy});
  }
  if(!result.some(x=>x.windows.length)) return undefined;
  return {from,checkedAt,busyComplete:true,days:result};
}
