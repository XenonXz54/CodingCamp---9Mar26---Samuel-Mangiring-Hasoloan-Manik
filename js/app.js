/* ===== Greeting & Clock ===== */
function updateClock() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  document.getElementById('datetime').textContent = `${dateStr} — ${timeStr}`;

  const hour = now.getHours();
  let greet = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const name = localStorage.getItem('userName');
  document.getElementById('greeting').textContent = name ? `${greet}, ${name}!` : `${greet}!`;
  document.getElementById('display-name').textContent = name ? `Hi, ${name}` : 'Set your name';
}

setInterval(updateClock, 1000);
updateClock();

/* ===== Custom Name ===== */
const btnEditName = document.getElementById('btn-edit-name');
const btnSaveName = document.getElementById('btn-save-name');
const nameInputRow = document.getElementById('name-input-row');
const nameInput = document.getElementById('name-input');

btnEditName.addEventListener('click', () => {
  nameInputRow.classList.toggle('hidden');
  nameInput.value = localStorage.getItem('userName') || '';
  nameInput.focus();
});

btnSaveName.addEventListener('click', saveName);
nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') saveName(); });

function saveName() {
  const val = nameInput.value.trim();
  if (val) localStorage.setItem('userName', val);
  else localStorage.removeItem('userName');
  nameInputRow.classList.add('hidden');
  updateClock();
}

/* ===== Theme Toggle ===== */
const themeToggle = document.getElementById('theme-toggle');
const html = document.documentElement;

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
}

applyTheme(localStorage.getItem('theme') || 'light');

themeToggle.addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', next);
  applyTheme(next);
});

/* ===== Focus Timer ===== */
let timerDuration = parseInt(localStorage.getItem('timerDuration') || '25');
let timeLeft = timerDuration * 60;
let timerInterval = null;
let running = false;

const timerDisplay = document.getElementById('timer-display');
const timerMinutesInput = document.getElementById('timer-minutes');
timerMinutesInput.value = timerDuration;

function formatTime(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function renderTimer() {
  timerDisplay.textContent = formatTime(timeLeft);
}

renderTimer();

document.getElementById('btn-set-duration').addEventListener('click', () => {
  const val = parseInt(timerMinutesInput.value);
  if (!val || val < 1) return;
  timerDuration = val;
  localStorage.setItem('timerDuration', val);
  stopTimer();
  timeLeft = timerDuration * 60;
  renderTimer();
});

document.getElementById('btn-start').addEventListener('click', () => {
  if (running) return;
  running = true;
  timerInterval = setInterval(() => {
    if (timeLeft <= 0) {
      stopTimer();
      timerDisplay.textContent = '00:00';
      alert('Focus session complete!');
      return;
    }
    timeLeft--;
    renderTimer();
  }, 1000);
});

document.getElementById('btn-stop').addEventListener('click', stopTimer);

document.getElementById('btn-reset').addEventListener('click', () => {
  stopTimer();
  timeLeft = timerDuration * 60;
  renderTimer();
});

function stopTimer() {
  clearInterval(timerInterval);
  running = false;
}

/* ===== To-Do List ===== */
let todos = JSON.parse(localStorage.getItem('todos') || '[]');

function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function getSortedTodos() {
  const sort = document.getElementById('todo-sort').value;
  const copy = [...todos];
  if (sort === 'az') copy.sort((a, b) => a.text.localeCompare(b.text));
  else if (sort === 'done') copy.sort((a, b) => Number(a.done) - Number(b.done));
  return copy;
}

function renderTodos() {
  const list = document.getElementById('todo-list');
  list.innerHTML = '';
  getSortedTodos().forEach(todo => {
    const realIndex = todos.findIndex(t => t.id === todo.id);
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.done ? ' done' : '');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.addEventListener('change', () => {
      todos[realIndex].done = checkbox.checked;
      saveTodos();
      renderTodos();
    });

    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = todo.text;

    const btnEdit = document.createElement('button');
    btnEdit.className = 'btn-edit-task';
    btnEdit.textContent = '✏️';
    btnEdit.setAttribute('aria-label', 'Edit task');
    btnEdit.addEventListener('click', () => startEdit(li, realIndex, span));

    const btnDel = document.createElement('button');
    btnDel.className = 'btn-delete-task';
    btnDel.textContent = '🗑️';
    btnDel.setAttribute('aria-label', 'Delete task');
    btnDel.addEventListener('click', () => {
      todos.splice(realIndex, 1);
      saveTodos();
      renderTodos();
    });

    li.append(checkbox, span, btnEdit, btnDel);
    list.appendChild(li);
  });
}

function startEdit(li, index, span) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'todo-edit-input';
  input.value = todos[index].text;
  span.replaceWith(input);
  input.focus();

  function commitEdit() {
    const val = input.value.trim();
    if (val && val !== todos[index].text) {
      // prevent duplicate
      if (todos.some((t, i) => i !== index && t.text.toLowerCase() === val.toLowerCase())) {
        alert('A task with this name already exists.');
        input.focus();
        return;
      }
      todos[index].text = val;
      saveTodos();
    }
    renderTodos();
  }

  input.addEventListener('blur', commitEdit);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') commitEdit();
    if (e.key === 'Escape') renderTodos();
  });
}

document.getElementById('btn-add-task').addEventListener('click', addTask);
document.getElementById('todo-input').addEventListener('keydown', e => { if (e.key === 'Enter') addTask(); });
document.getElementById('todo-sort').addEventListener('change', renderTodos);

function addTask() {
  const input = document.getElementById('todo-input');
  const text = input.value.trim();
  if (!text) return;

  // prevent duplicate
  if (todos.some(t => t.text.toLowerCase() === text.toLowerCase())) {
    alert('This task already exists.');
    return;
  }

  todos.push({ id: Date.now(), text, done: false });
  saveTodos();
  renderTodos();
  input.value = '';
}

renderTodos();

/* ===== Quick Links ===== */
let links = JSON.parse(localStorage.getItem('quickLinks') || '[]');

function saveLinks() {
  localStorage.setItem('quickLinks', JSON.stringify(links));
}

function renderLinks() {
  const container = document.getElementById('links-container');
  container.innerHTML = '';
  links.forEach((link, i) => {
    const a = document.createElement('a');
    a.className = 'link-btn';
    a.href = link.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = link.name;

    const btnDel = document.createElement('button');
    btnDel.className = 'btn-delete-link';
    btnDel.textContent = '✕';
    btnDel.setAttribute('aria-label', `Remove ${link.name}`);
    btnDel.addEventListener('click', e => {
      e.preventDefault();
      links.splice(i, 1);
      saveLinks();
      renderLinks();
    });

    a.appendChild(btnDel);
    container.appendChild(a);
  });
}

document.getElementById('btn-add-link').addEventListener('click', addLink);
document.getElementById('link-url').addEventListener('keydown', e => { if (e.key === 'Enter') addLink(); });

function addLink() {
  const nameEl = document.getElementById('link-name');
  const urlEl = document.getElementById('link-url');
  const name = nameEl.value.trim();
  let url = urlEl.value.trim();
  if (!name || !url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

  links.push({ name, url });
  saveLinks();
  renderLinks();
  nameEl.value = '';
  urlEl.value = '';
}

renderLinks();
