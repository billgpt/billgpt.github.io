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
export function validateWorkouts(data) {
  if (!Array.isArray(data)) throw new Error('Workout data must be an array.');
  const dates = new Set();
  for (const [index, item] of data.entries()) {
    const fields = ['date','totalDistance','pool','text'];
    if (!item || typeof item !== 'object' || Array.isArray(item) ||
        Object.keys(item).length !== fields.length ||
        !fields.every(key => typeof item[key] === 'string' && item[key].trim()) ||
        !validDate(item.date) || dates.has(item.date) ||
        item.pool !== 'Short course yards' || !/^[1-9]\d*(?:,\d{3})* yards$/.test(item.totalDistance)) {
      throw new Error(`Invalid or duplicate workout at record ${index + 1}.`);
    }
    dates.add(item.date);
  }
  return data;
}
export function workoutText(item) {
  return `Masters Workouts\n${dateLabel(item.date)}\n${item.totalDistance} · ${item.pool}\n\n${item.text}`;
}
