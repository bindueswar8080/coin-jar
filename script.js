/* ===================================================
   MY SAVINGS JAR - Main Script
   =================================================== */

// ===== STATE =====
let state = {
  balance: 0,
  goal: 10000,
  transactions: [],
  achievements: [],
  theme: 'pink',
  currency: '₹',
  soundEnabled: true,
};

const ACHIEVEMENTS = [
  { id: 'a1', name: 'Tiny Saver', icon: '🌱', threshold: 500, desc: 'Saved your first ₹500!' },
  { id: 'a2', name: 'Bronze Saver', icon: '🥉', threshold: 1000, desc: 'Hit ₹1,000 in savings!' },
  { id: 'a3', name: 'Silver Saver', icon: '🥈', threshold: 5000, desc: 'Reached ₹5,000!' },
  { id: 'a4', name: 'Gold Saver', icon: '🥇', threshold: 10000, desc: 'You saved ₹10,000!' },
  { id: 'a5', name: 'Diamond Saver', icon: '💎', threshold: 25000, desc: 'Incredible! ₹25,000 saved!' },
  { id: 'a6', name: 'Money Master', icon: '👑', threshold: 50000, desc: 'Master level: ₹50,000!' },
  { id: 'a7', name: 'Savings Legend', icon: '🏆', threshold: 100000, desc: 'Legend status: ₹1,00,000!' },
];

const QUOTES = [
  "Every coin counts. 🪙",
  "Small savings build big dreams. 🌟",
  "Save today, enjoy tomorrow. ☀️",
  "Financial freedom starts with one rupee. 💪",
  "A penny saved is a penny earned. 💰",
  "Don't spend what's left after saving. Save what's left after spending. 🏦",
  "The habit of saving is itself an education. 📚",
  "Wealth is not about having money, it's about managing it. ✨",
  "Little drops of water make the mighty ocean. 🌊",
  "Your future self will thank you for saving today. 🙏",
];

// ===== CALENDAR STATE =====
let calYear = new Date().getFullYear();
let calMonth = new Date().getMonth();

// ===== CHART INSTANCES =====
let charts = {};

// ===== INIT =====
window.addEventListener('DOMContentLoaded', () => {
  loadState();
  initBgCoins();
  initSparkles();
  updateDateTime();
  setInterval(updateDateTime, 1000);
  refreshQuote();
  setTheme(state.theme, false);
  applySettings();
  updateJar();
  updateGoalUI();
  renderDashboard();
  renderAchievements();
  renderCalendar();
  setupNavigation();

  // Hide loading screen
  setTimeout(() => {
    const ls = document.getElementById('loading-screen');
    ls.style.opacity = '0';
    setTimeout(() => ls.remove(), 500);
  }, 1800);

  // Scroll-to-top visibility
  window.addEventListener('scroll', () => {
    const btn = document.getElementById('scroll-top');
    btn.classList.toggle('visible', window.scrollY > 200);
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'a') { e.preventDefault(); openModal('add-money-modal'); }
    if (e.ctrlKey && e.key === 'e') { e.preventDefault(); openModal('spend-money-modal'); }
    if (e.key === 'Escape') { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); }
  });

  // Set default dates
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('add-date').value = today;
  document.getElementById('spend-date').value = today;
});

// ===== LOCAL STORAGE =====
function saveState() {
  localStorage.setItem('mySavingsJar', JSON.stringify(state));
}
function loadState() {
  const raw = localStorage.getItem('mySavingsJar');
  if (raw) {
    try { Object.assign(state, JSON.parse(raw)); } catch(e) {}
  }
}

// ===== NAVIGATION =====
function setupNavigation() {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const page = link.dataset.page;
      navigateTo(page);
      // Close mobile menu
      document.getElementById('nav-links').classList.remove('open');
    });
  });
  document.getElementById('hamburger').addEventListener('click', () => {
    document.getElementById('nav-links').classList.toggle('open');
  });
}
function navigateTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.querySelector('[data-page="' + page + '"]').classList.add('active');
  // Lazy init charts
  if (page === 'analytics') initCharts();
  if (page === 'transactions') renderTransactions();
  if (page === 'calendar') renderCalendar();
  if (page === 'dashboard') renderDashboard();
  if (page === 'achievements') renderAchievements();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== DATE TIME =====
function updateDateTime() {
  const now = new Date();
  document.getElementById('current-date').textContent = now.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  document.getElementById('current-time').textContent = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

// ===== QUOTE =====
function refreshQuote() {
  const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  const el = document.getElementById('quote-text');
  el.style.opacity = '0';
  setTimeout(() => { el.textContent = q; el.style.opacity = '1'; el.style.transition = 'opacity 0.4s'; }, 200);
}

// ===== THEME =====
function setTheme(theme, save = true) {
  document.documentElement.setAttribute('data-theme', theme);
  state.theme = theme;
  document.querySelectorAll('.theme-btn').forEach(b => b.classList.toggle('active', b.dataset.theme === theme));
  // Update jar gradient colors after a tick (so CSS vars have updated)
  setTimeout(() => {
    const s = getComputedStyle(document.documentElement);
    const c1 = s.getPropertyValue('--jar-fill-color2').trim();
    const c2 = s.getPropertyValue('--jar-fill-color').trim();
    const g = document.getElementById('jarFillGrad');
    if (g) {
      g.children[0].setAttribute('stop-color', c1);
      g.children[1].setAttribute('stop-color', c2);
    }
  }, 50);
  if (save) saveState();
}

// ===== CURRENCY =====
function changeCurrency(val) {
  state.currency = val;
  saveState();
  updateJar();
  updateGoalUI();
  renderDashboard();
  renderTransactions();
  toast('Currency changed to ' + val, 'success');
}
function fmt(n) {
  return state.currency + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

// ===== SETTINGS APPLY =====
function applySettings() {
  const cs = document.getElementById('currency-select');
  if (cs) cs.value = state.currency;
  const sg = document.getElementById('settings-goal');
  if (sg) sg.value = state.goal;
  const st = document.getElementById('sound-toggle');
  if (st) st.checked = state.soundEnabled;
  document.querySelectorAll('.theme-btn').forEach(b => b.classList.toggle('active', b.dataset.theme === state.theme));
}
function saveGoalFromSettings() {
  const val = parseFloat(document.getElementById('settings-goal').value);
  if (!val || val <= 0) { toast('Enter a valid goal amount', 'error'); return; }
  state.goal = val;
  saveState();
  updateGoalUI();
  renderDashboard();
  toast('Goal updated to ' + fmt(val), 'success');
}
function toggleSound(val) {
  state.soundEnabled = val;
  saveState();
}

// ===== JAR SVG =====
function updateJar() {
  const pct = state.goal > 0 ? Math.min(state.balance / state.goal, 1) : 0;
  const maxHeight = 207; // jar interior height in SVG units (from y=45 to y=252)
  const fillHeight = pct * maxHeight;
  const fillY = 252 - fillHeight;

  const fill = document.getElementById('jar-fill');
  if (fill) {
    fill.setAttribute('y', fillY);
    fill.setAttribute('height', fillHeight);
  }

  // Text inside jar
  const balText = document.getElementById('jar-balance-text');
  const pctText = document.getElementById('jar-pct-text');
  if (balText) balText.textContent = fmt(state.balance);
  if (pctText) pctText.textContent = Math.round(pct * 100) + '%';

  // Draw static coins at bottom
  drawJarCoins(pct);
}

function drawJarCoins(pct) {
  const coinsEl = document.getElementById('jar-coins');
  if (!coinsEl) return;
  coinsEl.innerHTML = '';
  const count = Math.min(Math.floor(pct * 18), 18);
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / 5);
    const col = i % 5;
    const cx = 60 + col * 18;
    const cy = 238 - row * 12;
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    circle.setAttribute('cx', cx);
    circle.setAttribute('cy', cy);
    circle.setAttribute('rx', '9');
    circle.setAttribute('ry', '5');
    circle.setAttribute('fill', '#ffd166');
    circle.setAttribute('opacity', '0.85');
    coinsEl.appendChild(circle);
  }
}

// ===== GOAL UI =====
function updateGoalUI() {
  const pct = state.goal > 0 ? Math.min(state.balance / state.goal, 1) : 0;
  const pctNum = Math.round(pct * 100);
  const remaining = Math.max(state.goal - state.balance, 0);
  const circumference = 314;
  const offset = circumference - pct * circumference;

  const cf = document.getElementById('circle-fill');
  if (cf) cf.style.strokeDashoffset = offset;
  const cp = document.getElementById('circle-pct-text');
  if (cp) cp.textContent = pctNum + '%';
  const lp = document.getElementById('linear-progress');
  if (lp) lp.style.width = pctNum + '%';
  const gs = document.getElementById('goal-saved-amount');
  if (gs) gs.textContent = fmt(state.balance);
  const gt = document.getElementById('goal-target-amount');
  if (gt) gt.textContent = fmt(state.goal);
  const gr = document.getElementById('goal-remaining');
  if (gr) gr.textContent = fmt(remaining);
}

// ===== ADD MONEY =====
function addMoney() {
  const amount = parseFloat(document.getElementById('add-amount').value);
  const date = document.getElementById('add-date').value;
  const category = document.getElementById('add-category').value;
  const notes = document.getElementById('add-notes').value;
  if (!amount || amount <= 0) { toast('Enter a valid amount', 'error'); return; }
  if (!date) { toast('Select a date', 'error'); return; }

  const txn = { id: Date.now(), type: 'income', amount, date, time: new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}), category, notes: notes || '' };
  state.transactions.unshift(txn);
  state.balance += amount;
  saveState();

  animateCoinDrop();
  updateJar();
  updateGoalUI();
  renderDashboard();
  checkAchievements();
  if (state.balance >= state.goal && state.goal > 0) launchConfetti();

  closeModal('add-money-modal');
  document.getElementById('add-amount').value = '';
  document.getElementById('add-notes').value = '';
  toast('Added ' + fmt(amount) + ' to your jar! 🪙', 'success');
  playSound('coin');
}

// ===== SPEND MONEY =====
function spendMoney() {
  const amount = parseFloat(document.getElementById('spend-amount').value);
  const date = document.getElementById('spend-date').value;
  const category = document.getElementById('spend-category').value;
  const notes = document.getElementById('spend-notes').value;
  if (!amount || amount <= 0) { toast('Enter a valid amount', 'error'); return; }
  if (amount > state.balance) { toast('Not enough savings! 😅', 'error'); return; }

  const txn = { id: Date.now(), type: 'expense', amount, date, time: new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}), category, notes: notes || '' };
  state.transactions.unshift(txn);
  state.balance -= amount;
  if (state.balance < 0) state.balance = 0;
  saveState();

  updateJar();
  updateGoalUI();
  renderDashboard();
  closeModal('spend-money-modal');
  document.getElementById('spend-amount').value = '';
  document.getElementById('spend-notes').value = '';
  toast('Spent ' + fmt(amount) + ' from your jar.', 'error');
  playSound('spend');
}

// ===== SET GOAL =====
function setGoal() {
  const val = parseFloat(document.getElementById('goal-amount').value);
  if (!val || val <= 0) { toast('Enter a valid goal', 'error'); return; }
  state.goal = val;
  saveState();
  updateGoalUI();
  updateJar();
  renderDashboard();
  closeModal('goal-modal');
  document.getElementById('goal-amount').value = '';
  const sg = document.getElementById('settings-goal');
  if (sg) sg.value = val;
  toast('Goal set to ' + fmt(val) + '! 🎯', 'success');
}

// ===== TRANSACTIONS =====
function renderTransactions() {
  const search = (document.getElementById('txn-search').value || '').toLowerCase();
  const filterType = document.getElementById('txn-filter-type').value;
  const sort = document.getElementById('txn-sort').value;

  let list = [...state.transactions];
  if (filterType !== 'all') list = list.filter(t => t.type === filterType);
  if (search) list = list.filter(t => (t.category + t.notes + t.amount + t.date).toLowerCase().includes(search));
  if (sort === 'oldest') list.sort((a,b) => a.id - b.id);
  else if (sort === 'highest') list.sort((a,b) => b.amount - a.amount);
  else if (sort === 'lowest') list.sort((a,b) => a.amount - b.amount);
  else list.sort((a,b) => b.id - a.id);

  const tbody = document.getElementById('txn-tbody');
  const empty = document.getElementById('txn-empty');
  tbody.innerHTML = '';

  if (list.length === 0) {
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';

  list.forEach(t => {
    const tr = document.createElement('tr');
    tr.className = t.type === 'income' ? 'txn-income' : 'txn-expense';
    const sign = t.type === 'income' ? '+' : '-';
    tr.innerHTML = `
      <td>${t.date}</td>
      <td>${t.time || ''}</td>
      <td>${sign}${fmt(t.amount)}</td>
      <td>${t.category}</td>
      <td><span class="badge-${t.type}">${t.type === 'income' ? 'Income' : 'Expense'}</span></td>
      <td>${t.notes || '—'}</td>
      <td>
        <button class="btn-icon edit" onclick="editTxn('${t.id}')"><i class="fas fa-edit"></i></button>
        <button class="btn-icon del" onclick="deleteTxn('${t.id}')"><i class="fas fa-trash"></i></button>
      </td>`;
    tbody.appendChild(tr);
  });
}

function editTxn(id) {
  const txn = state.transactions.find(t => t.id == id);
  if (!txn) return;
  document.getElementById('edit-txn-id').value = id;
  document.getElementById('edit-amount').value = txn.amount;
  document.getElementById('edit-notes-field').value = txn.notes;
  openModal('edit-txn-modal');
}
function saveEditTxn() {
  const id = document.getElementById('edit-txn-id').value;
  const txn = state.transactions.find(t => t.id == id);
  if (!txn) return;
  const newAmount = parseFloat(document.getElementById('edit-amount').value);
  if (!newAmount || newAmount <= 0) { toast('Invalid amount', 'error'); return; }
  const diff = newAmount - txn.amount;
  if (txn.type === 'income') state.balance += diff;
  else state.balance -= diff;
  if (state.balance < 0) state.balance = 0;
  txn.amount = newAmount;
  txn.notes = document.getElementById('edit-notes-field').value;
  saveState();
  updateJar(); updateGoalUI(); renderDashboard(); renderTransactions();
  closeModal('edit-txn-modal');
  toast('Transaction updated!', 'success');
}
function deleteTxn(id) {
  const txn = state.transactions.find(t => t.id == id);
  if (!txn) return;
  if (!confirm('Delete this transaction?')) return;
  if (txn.type === 'income') state.balance -= txn.amount;
  else state.balance += txn.amount;
  if (state.balance < 0) state.balance = 0;
  state.transactions = state.transactions.filter(t => t.id != id);
  saveState();
  updateJar(); updateGoalUI(); renderDashboard(); renderTransactions();
  toast('Transaction deleted.', 'error');
}

// ===== EXPORT =====
function exportCSV() {
  const rows = [['Date','Time','Amount','Category','Type','Notes']];
  state.transactions.forEach(t => rows.push([t.date, t.time||'', t.amount, t.category, t.type, t.notes]));
  const csv = rows.map(r => r.map(x => '"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n');
  download('savings-transactions.csv', csv, 'text/csv');
  toast('CSV exported!', 'success');
}
function exportPDF() {
  window.print();
}
function download(name, content, mime) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type: mime }));
  a.download = name; a.click();
}
function exportData() {
  download('savings-jar-backup.json', JSON.stringify(state, null, 2), 'application/json');
  toast('Data exported!', 'success');
}
function importData(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const data = JSON.parse(ev.target.result);
      Object.assign(state, data);
      saveState(); applySettings(); setTheme(state.theme, false);
      updateJar(); updateGoalUI(); renderDashboard(); renderTransactions(); renderAchievements(); renderCalendar();
      toast('Data imported successfully!', 'success');
    } catch(err) { toast('Invalid file format', 'error'); }
  };
  reader.readAsText(file);
  e.target.value = '';
}
function confirmReset() {
  if (confirm('This will delete ALL your data permanently. Are you sure?')) {
    localStorage.removeItem('mySavingsJar');
    Object.assign(state, { balance:0, goal:10000, transactions:[], achievements:[], theme:'pink', currency:'₹', soundEnabled:true });
    saveState(); setTheme('pink'); applySettings();
    updateJar(); updateGoalUI(); renderDashboard(); renderTransactions(); renderAchievements();
    toast('All data has been reset.', 'error');
  }
}

// ===== DASHBOARD =====
function renderDashboard() {
  const today = new Date().toISOString().split('T')[0];
  const now = new Date();
  const weekAgo = new Date(now - 7*86400000).toISOString().split('T')[0];
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];

  const income = state.transactions.filter(t => t.type === 'income');
  const expenses = state.transactions.filter(t => t.type === 'expense');

  const todaySavings = income.filter(t => t.date === today).reduce((s,t) => s + t.amount, 0);
  const weekSavings = income.filter(t => t.date >= weekAgo).reduce((s,t) => s + t.amount, 0);
  const monthSavings = income.filter(t => t.date >= monthStart).reduce((s,t) => s + t.amount, 0);
  const totalExp = expenses.reduce((s,t) => s + t.amount, 0);
  const pct = state.goal > 0 ? Math.min(state.balance / state.goal * 100, 100).toFixed(1) : 0;

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('db-total-savings', fmt(state.balance));
  set('db-today', fmt(todaySavings));
  set('db-week', fmt(weekSavings));
  set('db-month', fmt(monthSavings));
  set('db-expenses', fmt(totalExp));
  set('db-remaining', fmt(Math.max(state.goal - state.balance, 0)));
  set('db-pct', pct + '%');
  set('db-txn-count', state.transactions.length);
}

// ===== CALENDAR =====
function renderCalendar() {
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  document.getElementById('cal-month-label').textContent = monthNames[calMonth] + ' ' + calYear;

  const grid = document.getElementById('cal-grid');
  grid.innerHTML = '';
  const today = new Date();
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

  // Transaction map by date
  const txnMap = {};
  state.transactions.forEach(t => {
    if (!txnMap[t.date]) txnMap[t.date] = { income: 0, expense: 0 };
    if (t.type === 'income') txnMap[t.date].income += t.amount;
    else txnMap[t.date].expense += t.amount;
  });

  // Previous month filler
  const prevDays = new Date(calYear, calMonth, 0).getDate();
  for (let i = firstDay - 1; i >= 0; i--) {
    const cell = document.createElement('div');
    cell.className = 'cal-cell other-month';
    cell.textContent = prevDays - i;
    grid.appendChild(cell);
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = calYear + '-' + String(calMonth+1).padStart(2,'0') + '-' + String(d).padStart(2,'0');
    const cell = document.createElement('div');
    cell.className = 'cal-cell';
    if (today.getDate() === d && today.getMonth() === calMonth && today.getFullYear() === calYear) cell.classList.add('today');
    cell.textContent = d;
    if (txnMap[dateStr]) {
      const dot = document.createElement('div');
      const { income, expense } = txnMap[dateStr];
      dot.className = 'cal-dot ' + (income > 0 && expense > 0 ? 'both' : income > 0 ? 'income' : 'expense');
      cell.appendChild(dot);
    }
    cell.addEventListener('click', () => showCalDayDetail(dateStr, d));
    grid.appendChild(cell);
  }

  // Next month filler
  const totalCells = firstDay + daysInMonth;
  const remainder = totalCells % 7;
  if (remainder > 0) {
    for (let i = 1; i <= 7 - remainder; i++) {
      const cell = document.createElement('div');
      cell.className = 'cal-cell other-month';
      cell.textContent = i;
      grid.appendChild(cell);
    }
  }
}

function changeCalMonth(dir) {
  calMonth += dir;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  if (calMonth > 11) { calMonth = 0; calYear++; }
  renderCalendar();
  document.getElementById('cal-day-detail').style.display = 'none';
}

function showCalDayDetail(dateStr, day) {
  const detail = document.getElementById('cal-day-detail');
  const title = document.getElementById('cal-detail-title');
  const content = document.getElementById('cal-detail-content');
  const txns = state.transactions.filter(t => t.date === dateStr);
  title.textContent = 'Transactions on ' + dateStr;
  if (txns.length === 0) {
    content.innerHTML = '<p style="color:var(--text-light);font-weight:700;">No transactions on this day.</p>';
  } else {
    content.innerHTML = txns.map(t => `
      <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--glass-border)">
        <span>${t.category}</span>
        <span style="font-weight:900;color:${t.type==='income'?'var(--success)':'var(--danger)'}">${t.type==='income'?'+':'-'}${fmt(t.amount)}</span>
        <span style="color:var(--text-light);font-size:0.85rem">${t.notes||''}</span>
      </div>`).join('');
  }
  detail.style.display = 'block';
}

// ===== ANALYTICS =====
function initCharts() {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const currentYear = new Date().getFullYear();

  // Monthly savings
  const monthlySavings = new Array(12).fill(0);
  const monthlyExpenses = new Array(12).fill(0);
  state.transactions.forEach(t => {
    const d = new Date(t.date);
    if (d.getFullYear() === currentYear) {
      if (t.type === 'income') monthlySavings[d.getMonth()] += t.amount;
      else monthlyExpenses[d.getMonth()] += t.amount;
    }
  });

  // Category breakdown
  const catMap = {};
  state.transactions.forEach(t => {
    if (t.type === 'income') catMap[t.category] = (catMap[t.category] || 0) + t.amount;
  });

  // Growth (running balance)
  const sorted = [...state.transactions].sort((a,b) => a.id - b.id);
  let running = 0;
  const growthLabels = [];
  const growthData = [];
  sorted.slice(-20).forEach(t => {
    running += t.type === 'income' ? t.amount : -t.amount;
    growthLabels.push(t.date.slice(5));
    growthData.push(Math.max(running, 0));
  });

  const defaults = { responsive: true, animation: { duration: 1000 }, plugins: { legend: { labels: { font: { family: 'Nunito', weight: '700' }, color: getComputedStyle(document.documentElement).getPropertyValue('--text').trim() } } } };

  destroyChart('chart-monthly');
  charts['monthly'] = new Chart(document.getElementById('chart-monthly'), {
    type: 'bar',
    data: { labels: months, datasets: [{ label: 'Savings', data: monthlySavings, backgroundColor: 'rgba(255,107,157,0.7)', borderRadius: 8 }, { label: 'Expenses', data: monthlyExpenses, backgroundColor: 'rgba(239,71,111,0.5)', borderRadius: 8 }] },
    options: { ...defaults, scales: { x: { ticks: { color: 'var(--text-light)' } }, y: { ticks: { color: 'var(--text-light)' } } } },
  });

  destroyChart('chart-income-expense');
  const totalIncome = state.transactions.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0);
  const totalExpense = state.transactions.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);
  charts['ie'] = new Chart(document.getElementById('chart-income-expense'), {
    type: 'doughnut',
    data: { labels: ['Income','Expenses'], datasets: [{ data: [totalIncome, totalExpense], backgroundColor: ['rgba(6,214,160,0.8)','rgba(239,71,111,0.8)'], borderWidth: 0, hoverOffset: 8 }] },
    options: { ...defaults },
  });

  destroyChart('chart-category');
  charts['cat'] = new Chart(document.getElementById('chart-category'), {
    type: 'pie',
    data: { labels: Object.keys(catMap), datasets: [{ data: Object.values(catMap), backgroundColor: ['#ff6b9d','#c77dff','#ffd166','#06d6a0','#00b4d8','#f77f00','#9b5de5'], borderWidth: 0, hoverOffset: 8 }] },
    options: { ...defaults },
  });

  destroyChart('chart-growth');
  charts['growth'] = new Chart(document.getElementById('chart-growth'), {
    type: 'line',
    data: { labels: growthLabels, datasets: [{ label: 'Balance', data: growthData, borderColor: 'var(--primary)', backgroundColor: 'rgba(255,107,157,0.1)', tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: 'var(--primary)' }] },
    options: { ...defaults, scales: { x: { ticks: { color: 'var(--text-light)' } }, y: { ticks: { color: 'var(--text-light)' } } } },
  });
}

function destroyChart(id) {
  const canvas = document.getElementById(id);
  const existing = Chart.getChart(canvas);
  if (existing) existing.destroy();
}

// ===== ACHIEVEMENTS =====
function checkAchievements() {
  ACHIEVEMENTS.forEach(a => {
    if (!state.achievements.includes(a.id) && state.balance >= a.threshold) {
      state.achievements.push(a.id);
      saveState();
      showAchievementPopup(a);
      renderAchievements();
    }
  });
}
function renderAchievements() {
  const grid = document.getElementById('achievements-grid');
  if (!grid) return;
  grid.innerHTML = '';
  ACHIEVEMENTS.forEach(a => {
    const unlocked = state.achievements.includes(a.id);
    const card = document.createElement('div');
    card.className = 'ach-card' + (unlocked ? ' unlocked' : '');
    card.innerHTML = `
      <div class="ach-badge">${a.icon}</div>
      <div class="ach-name">${a.name}</div>
      <div class="ach-threshold">${fmt(a.threshold)}</div>
      <div class="ach-desc" style="font-size:0.78rem;color:var(--text-light);margin-top:6px">${a.desc}</div>
      ${!unlocked ? '<div class="ach-locked">🔒</div>' : ''}`;
    grid.appendChild(card);
  });
}
function showAchievementPopup(a) {
  const popup = document.getElementById('achievement-popup');
  document.getElementById('ach-popup-icon').textContent = a.icon;
  document.getElementById('ach-popup-name').textContent = a.name;
  document.getElementById('ach-popup-desc').textContent = a.desc;
  popup.classList.add('show');
  setTimeout(() => popup.classList.remove('show'), 4000);
}

// ===== ANIMATIONS =====
function initBgCoins() {
  const container = document.getElementById('bg-coins');
  const emojis = ['🪙','💰','💵','✨','⭐','💎'];
  for (let i = 0; i < 18; i++) {
    const el = document.createElement('div');
    el.className = 'bg-coin';
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = Math.random() * 100 + 'vw';
    el.style.animationDuration = (8 + Math.random() * 14) + 's';
    el.style.animationDelay = (Math.random() * 12) + 's';
    el.style.fontSize = (1 + Math.random() * 1.5) + 'rem';
    container.appendChild(el);
  }
}

function initSparkles() {
  const container = document.getElementById('jar-sparkles');
  if (!container) return;
  const positions = [[10,20],[150,30],[180,120],[20,180],[160,240],[100,10]];
  positions.forEach(([x,y],i) => {
    const s = document.createElement('div');
    s.className = 'sparkle';
    s.textContent = ['✨','⭐','💫','🌟'][i % 4];
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    s.style.animationDelay = (i * 0.3) + 's';
    container.appendChild(s);
  });
}

function animateCoinDrop() {
  const wrapper = document.querySelector('.jar-wrapper');
  if (!wrapper) return;
  wrapper.classList.remove('jar-shake');
  void wrapper.offsetWidth;
  wrapper.classList.add('jar-shake');

  const fallingLayer = document.getElementById('falling-coins');
  if (!fallingLayer) return;
  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      const coin = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
      coin.setAttribute('cx', 70 + Math.random() * 60);
      coin.setAttribute('cy', 50);
      coin.setAttribute('rx', '8');
      coin.setAttribute('ry', '5');
      coin.setAttribute('fill', '#ffd166');
      coin.setAttribute('opacity', '0.9');
      coin.style.animation = 'fallDrop 0.7s ease forwards';
      fallingLayer.appendChild(coin);
      setTimeout(() => coin.remove(), 800);
    }, i * 100);
  }
  setTimeout(() => wrapper.classList.remove('jar-shake'), 600);
}

// ===== CONFETTI =====
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  const pieces = [];
  const colors = ['#ff6b9d','#ffd166','#c77dff','#06d6a0','#00b4d8','#f77f00'];
  for (let i = 0; i < 200; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      w: 8 + Math.random() * 8,
      h: 4 + Math.random() * 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      angle: Math.random() * Math.PI * 2,
      vx: (Math.random() - 0.5) * 4,
      vy: 2 + Math.random() * 4,
      va: (Math.random() - 0.5) * 0.2,
    });
  }
  let frame = 0;
  function drawConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
      ctx.restore();
      p.x += p.vx; p.y += p.vy; p.angle += p.va;
    });
    frame++;
    if (frame < 180) requestAnimationFrame(drawConfetti);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  drawConfetti();
  toast('🎉 Goal Reached! Congratulations!', 'success');
}

// ===== SOUND =====
function playSound(type) {
  if (!state.soundEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    if (type === 'coin') {
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.1);
    } else {
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.15);
    }
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
  } catch(e) {}
}

// ===== MODAL =====
function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}
// Close on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});

// ===== TOAST =====
function toast(msg, type = 'success') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.innerHTML = (type === 'success' ? '✅ ' : '❌ ') + msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}
