import { workoutBlocks } from './workout-format.mjs';
import { easternToday, validDate, shiftDate, dateLabel, validateWorkouts, workoutText } from './dates.mjs';
const $ = id => document.getElementById(id);
let current = null;
let request = 0;
function syncNavigation() {
  const today = easternToday();
  $('date').max = today;
  $('selected-date').textContent = validDate($('date').value) ? dateLabel($('date').value).replace(/^[^,]+, /, '') : 'Select date';
  $('next').disabled = !validDate($('date').value) || $('date').value >= today;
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
  $('workout').hidden = $('copy').hidden = $('total').hidden = $('retry').hidden = true;
  $('metadata').textContent = $('distance').textContent = $('status').textContent = $('copy-status').textContent = '';
  $('result').setAttribute('aria-busy', 'false');
  if (!validDate(date) || date > easternToday()) {
    $('date-message').textContent = 'Choose today or an earlier date.';
    return;
  }
  $('manual-copy').hidden = true;
  $('date-message').textContent = '';
  $('copy-status').textContent = '';
  $('workout-date').textContent = dateLabel(date);
  $('metadata').textContent = '';
  $('distance').textContent = '';
  $('total').hidden = true;
  $('workout').hidden = $('copy').hidden = true;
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
    current = workouts.find(workout => workout.date === date) || null;
    if (!current) {
      $('status').textContent = 'No workout is available for this date. Try an earlier day.';
      return;
    }
    $('status').textContent = '';
    $('distance').textContent = current.totalDistance;
    $('metadata').textContent = current.pool;
    $('total').textContent = `Total: ${current.totalDistance}`;
    $('total').hidden = false;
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
  } catch {
    if (id === request) {
      $('status').textContent = 'Could not load workouts. Please try again.';
      $('retry').hidden = false;
    }
  } finally {
    if (id === request) $('result').setAttribute('aria-busy', 'false');
  }
}
function fromLocation() {
  const requested = new URL(location.href).searchParams.get('date');
  const today = easternToday();
  const acceptable = requested && validDate(requested) && requested <= today;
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
$('next').addEventListener('click', () => { const next = shiftDate($('date').value, 1); if (next <= easternToday()) select(next); });
$('retry').addEventListener('click', () => show());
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
