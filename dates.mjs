export function easternToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone:'America/New_York', year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(now);
  const get = type => parts.find(p => p.type === type).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}
export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '0001-01-01') return false;
  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0,10) === value;
}
export function shiftDate(value, days) {
  const date = new Date(`${value}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0,10);
}
export function dateLabel(value) {
  return new Intl.DateTimeFormat('en-US', { timeZone:'UTC', weekday:'long', month:'long', day:'numeric', year:'numeric' }).format(new Date(`${value}T12:00:00Z`));
}
export const SCY = 'Short course yards';
export const LCM = 'Long course meters';
const distances = new Map([
  [SCY, /^[1-9]\d*(?:,\d{3})* yards$/],
  [LCM, /^[1-9]\d*(?:,\d{3})* meters$/]
]);
export function workoutKey(item) {
  return `${item.date}:${item.pool}`;
}
export function validateWorkouts(data, { partial = false } = {}) {
  if (!Array.isArray(data)) throw new Error('Workout data must be an array.');
  const keys = new Set();
  for (const [index, item] of data.entries()) {
    const fields = ['date','totalDistance','pool','text'];
    if (!item || typeof item !== 'object' || Array.isArray(item) ||
        Object.keys(item).length !== fields.length ||
        !fields.every(key => typeof item[key] === 'string' && item[key].trim()) ||
        !validDate(item.date) || !distances.get(item.pool)?.test(item.totalDistance) ||
        keys.has(workoutKey(item))) {
      throw new Error(`Invalid or duplicate workout at record ${index + 1}.`);
    }
    keys.add(workoutKey(item));
  }
  if (!partial) {
    for (const item of data) {
      if (item.pool === LCM && !keys.has(workoutKey({ date: item.date, pool: SCY }))) {
        throw new Error(`LCM requires an SCY workout on ${item.date}.`);
      }
    }
  }
  return data;
}
export function workoutText(item) {
  return `BillGPT\n${dateLabel(item.date)}\n${item.totalDistance} · ${item.pool}\n\n${item.text}`;
}
