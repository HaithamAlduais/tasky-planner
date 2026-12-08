// Pure reconciliation for the personal Tasky agenda; no connector or writes.
const prefix = "tasky-free:v1:";
const time = value => typeof value === "number" ? value : Date.parse(value);
const overlap = (a, b) => a.start < b.end && b.start < a.end;
const finiteInterval = r => Number.isFinite(r.start) && Number.isFinite(r.end) && r.start < r.end;
const validDay = d => typeof d === "string" && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(d);

export function changes({ result, current, from, through, now, complete }) {
  if (complete !== true || !validDay(from) || !validDay(through) || through < from ||
      !Number.isFinite(time(now)) || result?.mode !== "preview" || result.persisted !== false ||
      result.calendarReadThrough !== through || !Array.isArray(result.guardConflicts) ||
      result.guardConflicts.length || !Array.isArray(result.plan?.days) ||
      !Array.isArray(current)) {
    return { ok: false, reason: "unverified", updates: [] };
  }
  const startNow = time(now);
  const owned = new Map();
  const busy = [];
  for (const row of current) {
    const item = { ...row, start: time(row.start), end: time(row.end) };
    if (!finiteInterval(item) || !validDay(item.day) || !item.id) {
      return { ok: false, reason: "invalid-calendar-row", updates: [] };
    }
    const editable = typeof item.key === "string" && item.key.startsWith(prefix) &&
      item.kind === "task" && item.status === "proposed" && item.start >= startNow &&
      item.day >= from && item.day <= through;
    if (!editable) {
      busy.push(item);
      continue;
    }
    if (owned.has(item.key)) return { ok: false, reason: "duplicate-owned-row", updates: [] };
    owned.set(item.key, item);
  }
  const wanted = new Map();
  for (const day of result.plan.days) {
    if (!validDay(day.date) || day.date < from || day.date > through || !Array.isArray(day.bookings)) {
      return { ok: false, reason: "unverified-grid", updates: [] };
    }
    for (const row of day.bookings) {
      if (!row.taskId || row.day !== day.date) return { ok: false, reason: "invalid-booking", updates: [] };
      const item = { taskId: row.taskId, title: row.taskTitle, day: day.date,
        start: time(row.startsAt), end: time(row.endsAt), key: prefix + JSON.stringify([row.taskId, row.startsAt]) };
      if (!finiteInterval(item)) return { ok: false, reason: "invalid-booking", updates: [] };
      if (item.start < startNow) continue; // Historical rows are never moved or retired.
      if (wanted.has(item.key) || busy.some(b => overlap(item, b)) ||
          [...wanted.values()].some(b => overlap(item, b))) {
        return { ok: false, reason: "protected-or-duplicate", updates: [] };
      }
      wanted.set(item.key, item);
    }
  }
  const create = [], update = [], retire = [];
  for (const [key, row] of wanted) {
    const old = owned.get(key);
    if (!old) create.push(row);
    else if (row.end !== old.end || row.title !== old.title) update.push({ id: old.id, ...row });
  }
  for (const [key, row] of owned) if (!wanted.has(key)) retire.push({ id: row.id, key });
  return { ok: true, create, update, retire };
}
