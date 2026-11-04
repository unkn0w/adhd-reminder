const input = document.getElementById('task');
const every = document.getElementById('every');
const everyLabel = document.getElementById('every-label');
const show = document.getElementById('show');
const showLabel = document.getElementById('show-label');
const color = document.getElementById('color');
const menubarOnly = document.getElementById('menubar-only');
const button = document.querySelector('button');

function coIle(sec) {
  sec = Number(sec);
  if (sec < 60) return `co ${sec} sekund`;
  const minutes = sec / 60;
  if (sec % 60 === 0) {
    if (minutes === 1) return 'co minutę';
    if (minutes < 5) return `co ${minutes} minuty`;
    return `co ${minutes} minut`;
  }
  return `co ${Math.floor(minutes)} min ${sec % 60} s`;
}

function przez(sec) {
  sec = Number(sec);
  if (sec === 1) return 'przez sekundę';
  const last = sec % 10;
  const teen = sec % 100;
  if (last >= 2 && last <= 4 && (teen < 12 || teen > 14)) return `przez ${sec} sekundy`;
  return `przez ${sec} sekund`;
}

every.addEventListener('input', () => {
  everyLabel.textContent = coIle(every.value);
});
show.addEventListener('input', () => {
  showLabel.textContent = przez(show.value);
});
menubarOnly.addEventListener('change', async () => {
  const on = menubarOnly.checked;
  try {
    await tiny.api.call('setMenubarOnly', { on });
  } catch (err) {
    menubarOnly.checked = !on;
  }
});

let saving = false;

document.getElementById('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  saving = true;
  button.disabled = true;
  try {
    await tiny.api.call('setWork', {
      text: input.value,
      every: Number(every.value),
      show: Number(show.value),
      color: color.value,
    });
    button.textContent = 'Zapisano';
    await new Promise((r) => setTimeout(r, 700));
    await tiny.win.hide({ app: false });
    button.textContent = 'Pracuj!';
  } catch (err) {
    button.textContent = 'Nie wyszło, spróbuj jeszcze raz';
  }
  button.disabled = false;
  saving = false;
});

window.addEventListener('focus', () => {
  if (!saving) button.textContent = 'Pracuj!';
  input.focus();
});

tiny.api.call('getSettings').then((settings) => {
  input.value = settings?.task || '';
  every.value = String(settings?.every || 300);
  show.value = String(settings?.show || 4);
  color.value = settings?.color || '#1c1c1e';
  menubarOnly.checked = !!settings?.menubarOnly;
  everyLabel.textContent = coIle(every.value);
  showLabel.textContent = przez(show.value);
  input.focus();
});
