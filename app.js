import { workoutBlocks } from './workout-format.mjs';
import { easternToday, validDate, shiftDate, dateLabel, validateWorkouts, workoutText, SCY, LCM } from './dates.mjs';
const $ = id => document.getElementById(id);
const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const latestDate = () => localPreview ? '9999-12-31' : easternToday();
let current = null;
let variants = new Map();
let request = 0;
function syncNavigation() {
  const latest = latestDate();
  $('date').max = latest;
  $('selected-date').textContent = validDate($('date').value) ? dateLabel($('date').value).replace(', ', ' ') : 'Select date';
  $('next').disabled = !validDate($('date').value) || $('date').value >= latest;
  $('previous').disabled = !validDate($('date').value) || $('date').value <= '0001-01-01';
}
function select(value, updateUrl = true) {
  $('date').value = value;
  syncNavigation();
  show(updateUrl);
}
async function show(updateUrl = true) {
  syncNavigation();
  const date = $('date').value;
  const id = ++request;
  current = null;
  variants.clear();
  $('pool-switch').hidden = $('manual-copy').hidden = $('workout').hidden = $('copy').hidden = $('retry').hidden = true;
  $('metadata').textContent = $('distance').textContent = $('status').textContent = $('copy-status').textContent = '';
  $('result').setAttribute('aria-busy', 'false');
  if (!validDate(date) || date > latestDate()) {
    $('date-message').textContent = localPreview ? 'Choose a valid date.' : 'Choose today or an earlier date.';
    return;
  }
  $('date-message').textContent = '';
  $('workout-date').textContent = dateLabel(date);
  $('status').textContent = 'Loading workout…';
  $('result').setAttribute('aria-busy', 'true');
  const url = new URL(location.href);
  url.searchParams.set('date', date);
  if (updateUrl && url.href !== location.href) history.pushState(null, '', url);
  try {
    const response = await fetch('./data/workouts.json', { cache:'no-cache' });
    if (!response.ok) throw new Error('Unable to load data');
    const workouts = validateWorkouts(await response.json());
    if (id !== request) return;
    variants = new Map(workouts.filter(row => row.date === date).map(row => [row.pool, row]));
    if (!variants.has(SCY)) {
      $('status').textContent = localPreview ? 'No workout is available for this date.' : 'No workout is available for this date. Try an earlier day.';
      return;
    }
    renderWorkout(SCY);
  } catch {
    if (id === request) {
      $('status').textContent = 'Could not load workouts. Please try again.';
      $('retry').hidden = false;
    }
  } finally {
    if (id === request) $('result').setAttribute('aria-busy', 'false');
  }
}
function renderWorkout(pool) {
  if (!variants.has(pool) || current === variants.get(pool)) return;
  current = variants.get(pool);
  $('pool-switch').hidden = !variants.has(LCM);
  $('scy').setAttribute('aria-pressed', pool === SCY);
  $('lcm').setAttribute('aria-pressed', pool === LCM);
  $('manual-copy').hidden = true;
  $('copy-status').textContent = $('status').textContent = '';
  $('distance').textContent = current.totalDistance;
  $('metadata').textContent = 'Adjust intervals as needed.';
  const blocks = workoutBlocks(current.text).map(lines => {
    const block = document.createElement('div');
    block.className = 'workout-set';
    for (const line of lines) {
      const element = document.createElement('div');
      element.className = 'workout-line';
      element.style.marginInlineStart = `${line.indent * 0.25}em`;
      const content = document.createElement(line.heading ? 'strong' : 'span');
      content.textContent = line.text;
      element.append(content);
      block.append(element);
    }
    return block;
  });
  $('workout').replaceChildren(...blocks);
  $('workout').hidden = $('copy').hidden = false;
}
function fromLocation() {
  const requested = new URL(location.href).searchParams.get('date');
  const today = easternToday();
  const acceptable = requested && validDate(requested) && requested <= latestDate();
  select(acceptable ? requested : today, false);
  if (!acceptable) {
    const url = new URL(location.href);
    url.searchParams.set('date', today);
    history.replaceState(null, '', url);
    if (requested) $('date-message').textContent = 'That date is unavailable. Showing today in Eastern time.';
  }
}
$('date-form').addEventListener('submit', event => { event.preventDefault(); show(); });
$('date').addEventListener('click', () => { try { $('date').showPicker(); } catch { /* Native date editing remains available. */ } });
$('date').addEventListener('change', () => select($('date').value));
$('previous').addEventListener('click', () => select(shiftDate($('date').value, -1)));
$('next').addEventListener('click', () => { const next = shiftDate($('date').value, 1); if (next <= latestDate()) select(next); });
$('retry').addEventListener('click', () => show());
$('scy').addEventListener('click', () => renderWorkout(SCY));
$('lcm').addEventListener('click', () => renderWorkout(LCM));
$('copy').addEventListener('click', async () => {
  if (!current) return;
  const item = current;
  try {
    await navigator.clipboard.writeText(workoutText(item));
    if (current === item) $('copy-status').textContent = 'Workout copied.';
  } catch {
    if (current !== item) return;
    $('manual-copy').value = workoutText(item);
    $('manual-copy').hidden = false;
    $('manual-copy').focus();
    $('manual-copy').select();
    $('copy-status').textContent = 'Clipboard access is unavailable. Copy the selected text below; it includes the complete workout and indentation.';
  }
});
window.addEventListener('popstate', fromLocation);
window.addEventListener('focus', syncNavigation);
document.addEventListener('visibilitychange', syncNavigation);
setInterval(syncNavigation, 30000);
fromLocation();
