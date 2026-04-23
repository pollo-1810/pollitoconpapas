/* ═══ XP Portfolio — Core Engine ═══ */
var zIdx = 100, wins = {}, winId = 0, soundOn = true;

/* ── Boot sequence ── */
window.addEventListener('DOMContentLoaded', function () {
  setTimeout(function () {
    document.getElementById('boot-screen').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
    playSound('startup');
  }, 3200);

  document.getElementById('login-btn').onclick = function () {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('desktop').classList.remove('hidden');
    document.getElementById('taskbar').classList.remove('hidden');
    playSound('logon');
    initDesktop();
  };

  setInterval(updateClock, 1000);
  updateClock();

  document.addEventListener('click', function (e) {
    var sm = document.getElementById('start-menu');
    var sb = document.getElementById('start-btn');
    if (!sm.classList.contains('hidden') && !sm.contains(e.target) && !sb.contains(e.target)) {
      sm.classList.add('hidden');
    }
    var ctx = document.getElementById('ctx-menu');
    if (!ctx.contains(e.target)) ctx.classList.add('hidden');
  });

  document.getElementById('desktop').addEventListener('contextmenu', function (e) {
    e.preventDefault();
    var ctx = document.getElementById('ctx-menu');
    ctx.innerHTML = '<div class="ctx-item" onclick="location.reload()">Refresh</div><div class="ctx-sep"></div><div class="ctx-item" onclick="openApp(\'about\')">Properties</div>';
    ctx.style.left = e.clientX + 'px';
    ctx.style.top = e.clientY + 'px';
    ctx.classList.remove('hidden');
  });

  // Start menu app clicks
  document.querySelectorAll('.sm-app-item, .sm-right-item').forEach(function (el) {
    el.onclick = function () {
      var app = this.dataset.app;
      if (app) openApp(app);
      document.getElementById('start-menu').classList.add('hidden');
    };
  });

  document.getElementById('sm-shutdown').onclick = function () {
    document.getElementById('start-menu').classList.add('hidden');
    document.getElementById('shutdown-overlay').classList.remove('hidden');
  };
  document.getElementById('sm-logoff').onclick = function () {
    document.getElementById('start-menu').classList.add('hidden');
    doShutdown('logoff');
  };
});

function updateClock() {
  var d = new Date();
  var h = d.getHours(), m = d.getMinutes();
  var ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  document.getElementById('clock').textContent = h + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
}

/* ── Desktop icons ── */
var desktopApps = [
  { id: 'about', icon: '👤', label: 'About Me' },
  { id: 'resume', icon: '📄', label: 'Resume' },
  { id: 'projects', icon: '💼', label: 'My Projects' },
  { id: 'skills', icon: '⚡', label: 'Skills' },
  { id: 'contact', icon: '✉️', label: 'Contact' },
  { id: 'minesweeper', icon: '💣', label: 'Minesweeper' },
  { id: 'solitaire', icon: '🃏', label: 'Solitaire' },
  { id: 'mediaplayer', icon: '🎵', label: 'Media Player' },
  { id: 'notepad', icon: '📝', label: 'Notepad' },
  { id: 'paint', icon: '🎨', label: 'Paint' },
  { id: 'ie', icon: '🌐', label: 'Internet Explorer' },
  { id: 'mycomputer', icon: '🖥️', label: 'My Computer' }
];

function initDesktop() {
  var container = document.getElementById('desktop-icons');
  container.innerHTML = '';
  desktopApps.forEach(function (a) {
    var d = document.createElement('div');
    d.className = 'desk-icon';
    d.innerHTML = '<div class="ico">' + a.icon + '</div><div class="lbl">' + a.label + '</div>';
    d.ondblclick = function () { openApp(a.id); };
    d.onclick = function (e) {
      document.querySelectorAll('.desk-icon').forEach(function (x) { x.classList.remove('selected'); });
      d.classList.add('selected');
    };
    container.appendChild(d);
  });
}

/* ── Start menu ── */
function toggleStartMenu(e) {
  e && e.stopPropagation();
  var sm = document.getElementById('start-menu');
  sm.classList.toggle('hidden');
  playSound('click');
}

/* ── Shutdown ── */
function doShutdown(type) {
  document.getElementById('shutdown-overlay').classList.add('hidden');
  if (type === 'restart' || type === 'off') {
    document.getElementById('desktop').classList.add('hidden');
    document.getElementById('taskbar').classList.add('hidden');
    document.getElementById('start-menu').classList.add('hidden');
    playSound('shutdown');
    setTimeout(function () { location.reload(); }, 2000);
  } else if (type === 'logoff') {
    document.getElementById('desktop').classList.add('hidden');
    document.getElementById('taskbar').classList.add('hidden');
    document.getElementById('start-menu').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
  }
}
function closeShutdown() { document.getElementById('shutdown-overlay').classList.add('hidden'); }

/* ── Window Manager ── */
function createWindow(title, icon, w, h, contentHTML) {
  winId++;
  var id = 'win-' + winId;
  var x = 60 + (winId % 6) * 30;
  var y = 40 + (winId % 6) * 25;
  zIdx++;

  var win = document.createElement('div');
  win.className = 'xp-window focused';
  win.id = id;
  win.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;z-index:' + zIdx;

  win.innerHTML = '<div class="win-titlebar">' +
    '<span class="win-title-icon">' + icon + '</span>' +
    '<span class="win-title-text">' + title + '</span>' +
    '<div class="win-controls">' +
    '<button class="win-ctrl-btn btn-min" onclick="minimizeWin(\'' + id + '\')">−</button>' +
    '<button class="win-ctrl-btn btn-max" onclick="maximizeWin(\'' + id + '\')">□</button>' +
    '<button class="win-ctrl-btn btn-close" onclick="closeWin(\'' + id + '\')">✕</button>' +
    '</div></div>' +
    '<div class="win-body">' + contentHTML + '</div>' +
    '<div class="win-statusbar">Ready</div>' +
    '<div class="win-resize"></div>';

  document.getElementById('windows-container').appendChild(win);
  wins[id] = { el: win, title: title, icon: icon, minimized: false, maximized: false, prev: null };
  focusWin(id);
  addTaskbarBtn(id, icon, title);
  initDrag(win);
  initResize(win);
  playSound('open');
  return id;
}

function focusWin(id) {
  Object.keys(wins).forEach(function (k) { wins[k].el.classList.remove('focused'); });
  if (wins[id]) {
    zIdx++;
    wins[id].el.style.zIndex = zIdx;
    wins[id].el.classList.add('focused');
    // update taskbar
    document.querySelectorAll('.tb-win').forEach(function (b) { b.classList.remove('active'); });
    var tb = document.querySelector('.tb-win[data-id="' + id + '"]');
    if (tb) tb.classList.add('active');
  }
}

function minimizeWin(id) {
  if (!wins[id]) return;
  wins[id].el.style.display = 'none';
  wins[id].minimized = true;
  var tb = document.querySelector('.tb-win[data-id="' + id + '"]');
  if (tb) tb.classList.remove('active');
}

function maximizeWin(id) {
  if (!wins[id]) return;
  var w = wins[id];
  if (w.maximized) {
    w.el.style.left = w.prev.x + 'px'; w.el.style.top = w.prev.y + 'px';
    w.el.style.width = w.prev.w + 'px'; w.el.style.height = w.prev.h + 'px';
    w.maximized = false;
  } else {
    w.prev = { x: w.el.offsetLeft, y: w.el.offsetTop, w: w.el.offsetWidth, h: w.el.offsetHeight };
    w.el.style.left = '0'; w.el.style.top = '0';
    w.el.style.width = '100%'; w.el.style.height = 'calc(100vh - 30px)';
    w.maximized = true;
  }
  focusWin(id);
}

function closeWin(id) {
  if (!wins[id]) return;
  wins[id].el.remove();
  delete wins[id];
  var tb = document.querySelector('.tb-win[data-id="' + id + '"]');
  if (tb) tb.remove();
  playSound('close');
}

function addTaskbarBtn(id, icon, title) {
  var btn = document.createElement('div');
  btn.className = 'tb-win active';
  btn.dataset.id = id;
  btn.innerHTML = icon + ' ' + title;
  btn.onclick = function () {
    if (wins[id].minimized) {
      wins[id].el.style.display = 'flex';
      wins[id].minimized = false;
      focusWin(id);
    } else if (wins[id].el.classList.contains('focused')) {
      minimizeWin(id);
    } else {
      focusWin(id);
    }
  };
  document.getElementById('taskbar-wins').appendChild(btn);
}

/* ── Dragging ── */
function initDrag(win) {
  var bar = win.querySelector('.win-titlebar');
  var ox, oy, sx, sy;
  bar.onmousedown = function (e) {
    if (e.target.classList.contains('win-ctrl-btn')) return;
    focusWin(win.id);
    ox = e.clientX; oy = e.clientY;
    sx = win.offsetLeft; sy = win.offsetTop;
    var onMove = function (e2) {
      win.style.left = (sx + e2.clientX - ox) + 'px';
      win.style.top = (sy + e2.clientY - oy) + 'px';
    };
    var onUp = function () { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp); };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };
  win.onmousedown = function () { focusWin(win.id); };
}

function initResize(win) {
  var handle = win.querySelector('.win-resize');
  handle.onmousedown = function (e) {
    e.preventDefault(); e.stopPropagation();
    var sx = e.clientX, sy = e.clientY, sw = win.offsetWidth, sh = win.offsetHeight;
    var onMove = function (e2) {
      win.style.width = Math.max(300, sw + e2.clientX - sx) + 'px';
      win.style.height = Math.max(200, sh + e2.clientY - sy) + 'px';
    };
    var onUp = function () { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp); };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };
}

/* ── Sound engine (Web Audio API) ── */
var audioCtx;
function getAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}
function beep(freq, dur, type, vol) {
  if (!soundOn) return;
  try {
    var ctx = getAudio(), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.value = vol || 0.08;
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + dur);
  } catch (e) { }
}
function playSound(name) {
  if (!soundOn) return;
  if (name === 'startup') {
    [440, 554, 659, 880].forEach(function (f, i) { setTimeout(function () { beep(f, .6, 'sine', .06); }, i * 180); });
  } else if (name === 'logon') {
    [523, 659, 784].forEach(function (f, i) { setTimeout(function () { beep(f, .3, 'sine', .05); }, i * 150); });
  } else if (name === 'click') { beep(800, .05, 'square', .04); }
  else if (name === 'open') { beep(600, .1, 'sine', .04); beep(900, .1, 'sine', .03); }
  else if (name === 'close') { beep(400, .1, 'sine', .04); }
  else if (name === 'error') { beep(200, .3, 'square', .06); }
  else if (name === 'shutdown') {
    [784, 659, 523, 392].forEach(function (f, i) { setTimeout(function () { beep(f, .5, 'sine', .05); }, i * 200); });
  }
}

document.getElementById('tray-vol').onclick = function () {
  soundOn = !soundOn;
  this.textContent = soundOn ? '🔊' : '🔇';
};

/* ═══ APP DEFINITIONS ═══ */
function openApp(id) {
  playSound('click');
  document.getElementById('start-menu').classList.add('hidden');
  switch (id) {
    case 'about': openAbout(); break;
    case 'resume': openResume(); break;
    case 'projects': openProjects(); break;
    case 'skills': openSkills(); break;
    case 'contact': openContact(); break;
    case 'minesweeper': openMinesweeper(); break;
    case 'solitaire': openSolitaire(); break;
    case 'mediaplayer': openMediaPlayer(); break;
    case 'notepad': openNotepad(); break;
    case 'paint': openPaint(); break;
    case 'ie': openIE(); break;
    case 'mycomputer': openMyComputer(); break;
    case 'mydocuments': openProjects(); break;
  }
}

/* ── About Me ── */
function openAbout() {
  var html = '<div class="app-content">' +
    '<div style="display:flex;gap:16px;align-items:flex-start;margin-bottom:12px">' +
    '<div style="font-size:64px;background:#e8eef8;border:2px solid #bbc;border-radius:8px;padding:8px;line-height:1">🧑‍💻</div>' +
    '<div>' +
    '<h2 style="margin-bottom:4px;border:none">Arturo Padilla</h2>' +
    '<div style="color:#0054e3;font-size:12px;font-weight:600;margin-bottom:8px">Financial Analyst &amp; Data Professional | San Diego, CA</div>' +
    '<div style="background:#eef2ff;border:1px solid #aac;border-radius:4px;padding:8px;font-size:11px;line-height:1.6">' +
    'Data-driven Financial Analyst with 8+ years turning analysis into budgets, forecasts, and decisions across SaaS, healthcare, nonprofits, and education. ' +
    'Adept at bridging finance and technology using advanced tools (Python, SQL, Tableau) to partner with cross-functional teams and translate complex data insights for all stakeholders.' +
    '</div></div></div>' +
    '<div style="border-top:1px solid #ccc;padding-top:10px">' +
    '<h2>System Properties</h2>' +
    '<table style="width:100%;border-collapse:collapse;font-size:11px">' +
    '<tr><td style="padding:4px;color:#555;width:140px">Name:</td><td><b>Arturo Padilla</b></td></tr>' +
    '<tr><td style="padding:4px;color:#555">Role:</td><td>Program Financial Analyst (FP&amp;A)</td></tr>' +
    '<tr><td style="padding:4px;color:#555">Location:</td><td>San Diego, CA</td></tr>' +
    '<tr><td style="padding:4px;color:#555">Experience:</td><td>8+ years in Finance &amp; Data</td></tr>' +
    '<tr><td style="padding:4px;color:#555">Education:</td><td>M.S. Data Science | B.A. Finance</td></tr>' +
    '<tr><td style="padding:4px;color:#555">Certification:</td><td>CPA Candidate | Data Analytics Cert (USD)</td></tr>' +
    '<tr><td style="padding:4px;color:#555">Status:</td><td style="color:green;font-weight:bold">● Open to Opportunities</td></tr>' +
    '</table></div></div>';
  createWindow('About Arturo Padilla', '👤', 520, 400, html);
}

/* ── Resume ── */
function openResume() {
  var toolbar = '<div class="win-toolbar" style="position:relative;z-index:1">' +
    '<button onclick="window.print()">🖨️ Print</button>' +
    '<button onclick="alert(\'Email artpadilla18@outlook.com to request a copy!\')">💾 Request PDF</button></div>';
  var body = '<div style="font-family:Arial,sans-serif;max-width:700px;margin:0 auto;padding:20px;font-size:11px;line-height:1.5">';
  body += '<div style="text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:10px">';
  body += '<h1 style="font-size:20px;margin:0;font-family:Arial">ARTURO PADILLA</h1>';
  body += '<div style="color:#333;margin-top:4px">📞 805.342.8910 &nbsp;|&nbsp; 📧 artpadilla18@outlook.com &nbsp;|&nbsp; 📍 San Diego, CA</div>';
  body += '</div>';
  body += '<h2 style="font-size:12px;text-transform:uppercase;border-bottom:1px solid #333;margin:10px 0 6px;letter-spacing:1px">Background</h2>';
  body += '<p>Data-driven Financial Analyst with 8+ years turning analysis into budgets, forecasts, and decisions across SaaS, healthcare, nonprofits, and education. Adept at bridging finance and technology using Python, SQL, and Tableau to translate complex data insights for all stakeholders.</p>';
  body += '<h2 style="font-size:12px;text-transform:uppercase;border-bottom:1px solid #333;margin:10px 0 6px;letter-spacing:1px">Skills</h2>';
  body += '<p><b>Financial:</b> Financial Modeling, Budgeting &amp; Forecasting ($15M+), Variance Analysis, FP&amp;A, Cost Optimization, KPIs, Month-End Close, AR &amp; Revenue Recognition (ASC 606)</p>';
  body += '<p><b>Languages:</b> Python, SQL, R, VBA &nbsp;|&nbsp; <b>BI &amp; Data:</b> Tableau, Power BI, Advanced Excel &nbsp;|&nbsp; <b>ERP:</b> Oracle, NetSuite, Avalara, Zuora, FloQast, Salesforce, Jira, Anaplan</p>';
  body += '<h2 style="font-size:12px;text-transform:uppercase;border-bottom:1px solid #333;margin:10px 0 6px;letter-spacing:1px">Experience</h2>';
  body += '<p><b>Program Financial Analyst</b> — TURN Behavioral Services <span style="float:right">Nov 2023–Present | San Diego, CA</span></p>';
  body += '<p style="color:#444">FP&amp;A partner for $144M annual budget across 4 divisions and 20 sites supporting 150+ staff.</p>';
  body += '<ul style="margin:4px 0 8px 16px;color:#333">';
  body += '<li>Built driver-based rolling 12-month forecast, improving forecast accuracy by 17%</li>';
  body += '<li>Rebuilt month-end reporting using Power Query &amp; Power BI, saving ~22 hours/month</li>';
  body += '<li>Reduced billing rework and payment adjustments by ~35% through data standardization</li>';
  body += '</ul>';
  body += '<p><b>Project Manager, Tax Research &amp; Content</b> — Avalara (formerly TTR) <span style="float:right">Aug 2021–Aug 2023 | Remote</span></p>';
  body += '<ul style="margin:4px 0 8px 16px;color:#333">';
  body += '<li>Led full technical integration post-acquisition; retired legacy tools, rolled out Jira/Confluence</li>';
  body += '<li>Established first formal Agile (Scrum/Kanban) framework for the team</li>';
  body += '<li>Shortened average cycle time for tax content updates by ~20%</li>';
  body += '</ul>';
  body += '<p><b>Indirect Tax Consultant (Contract)</b> — Client: Blackline via Vaco <span style="float:right">Aug 2021–Jul 2022 | Remote</span></p>';
  body += '<ul style="margin:4px 0 8px 16px;color:#333">';
  body += '<li>Managed complex multi-state (SALT) and international (VAT) audits with zero penalties</li>';
  body += '<li>Led tax automation system implementation, reducing manual workload by ~20 hrs/month</li>';
  body += '</ul>';
  body += '<p><b>AppFolio</b> — Senior Tax Accountant → Tax Accountant → Billing Specialist <span style="float:right">Aug 2017–Aug 2021</span></p>';
  body += '<ul style="margin:4px 0 8px 16px;color:#333">';
  body += '<li>Led end-to-end Avalara + Zuora billing integration, automating tax across all jurisdictions</li>';
  body += '<li>Owned indirect tax compliance, month-end close, and journal entries for SaaS business</li>';
  body += '<li>Managed AR, collections, and revenue recognition (ASC 606) for SaaS clients</li>';
  body += '</ul>';
  body += '<p><b>Educational Media Technician / Project Analyst</b> — Hueneme Elementary School District <span style="float:right">Sep 2014–Aug 2017</span></p>';
  body += '<ul style="margin:4px 0 8px 16px;color:#333">';
  body += '<li>Project coordinator for 8-year Science/Math/History curriculum district rollout</li>';
  body += '</ul>';
  body += '<h2 style="font-size:12px;text-transform:uppercase;border-bottom:1px solid #333;margin:10px 0 6px;letter-spacing:1px">Education</h2>';
  body += '<p>🎓 <b>M.S. Data Science</b> — National University, San Diego, CA | Nov 2021</p>';
  body += '<p>🎓 <b>B.A. Finance</b> — National University, San Diego, CA | Jul 2019</p>';
  body += '<p>📜 <b>Certificate, Data Analytics &amp; Visualizations</b> — University of San Diego | Dec 2024</p>';
  body += '<p>📋 <b>CPA Candidate</b> (In Progress)</p>';
  body += '</div>';
  createWindow('Resume — Arturo Padilla', '📄', 680, 520, toolbar + body);
}

/* ── Projects ── */
function openProjects() {
  var html = '<div class="explorer-layout">' +
    '<div class="explorer-sidebar">' +
    '<div style="font-size:10px;text-transform:uppercase;color:#666;padding:4px 8px;margin-bottom:4px">Folders</div>' +
    '<div class="folder active" onclick="filterProjects(\'all\',this)">📁 All Projects</div>' +
    '<div class="folder" onclick="filterProjects(\'web\',this)">🌐 Web Apps</div>' +
    '<div class="folder" onclick="filterProjects(\'tools\',this)">🔧 Tools</div>' +
    '<div class="folder" onclick="filterProjects(\'design\',this)">🎨 Design</div>' +
    '</div>' +
    '<div class="explorer-main" id="projects-main">' + buildProjectCards('all') + '</div>' +
    '</div>';
  createWindow('My Projects', '💼', 620, 400, html);
}

var projectsData = [
  { cat: 'web', icon: '🌐', name: 'XP Portfolio', desc: 'This very portfolio — a Windows XP desktop running in the browser with working apps, sounds, and drag-and-drop windows.', link: '#' },
  { cat: 'tools', icon: '📊', name: 'Earthquake Trends Dashboard', desc: 'Interactive Tableau dashboard analyzing earthquake trends and patterns across the United States — magnitude, frequency, and geographic distribution.', link: 'https://public.tableau.com/app/profile/art.padilla/viz/AnalyzingEarthquakeTrendsandPatternsintheUS/Dashboard1' },
  { cat: 'tools', icon: '📁', name: 'Financial Analytics Portfolio', desc: 'Collection of financial modeling, data analysis, and FP&A projects showcasing Python, SQL, and Excel work built throughout my career.', link: 'https://drive.google.com/drive/folders/1IHgFFriCUaoJHMMMvrFUf7tJL8NcNmmU' },
  { cat: 'web', icon: '🛒', name: 'E-Commerce App', desc: 'Full-stack shopping platform with cart, payments integration, and admin dashboard.', link: '#' },
  { cat: 'tools', icon: '🔧', name: 'CLI Dev Tool', desc: 'Command-line utility to scaffold and manage project templates faster.', link: '#' },
  { cat: 'design', icon: '🎨', name: 'Design System', desc: 'Component library and design tokens built with accessibility in mind.', link: '#' },
  { cat: 'web', icon: '📊', name: 'Data Dashboard', desc: 'Real-time analytics dashboard with interactive charts and live data feeds.', link: '#' },
  { cat: 'tools', icon: '🤖', name: 'Automation Scripts', desc: 'Collection of Python scripts to automate repetitive development workflows.', link: '#' }
];

function buildProjectCards(cat) {
  return projectsData.filter(function (p) { return cat === 'all' || p.cat === cat; }).map(function (p) {
    var linkHtml = p.link === '#'
      ? '<a href="#" onclick="event.preventDefault();alert(\'Link coming soon!\')">🔗 View Project</a>'
      : '<a href="' + p.link + '" target="_blank" rel="noopener">🔗 View Project ↗</a>';
    return '<div class="project-card"><h3>' + p.icon + ' ' + p.name + '</h3>' +
      '<p>' + p.desc + '</p>' +
      linkHtml +
      '</div>';
  }).join('');
}

function filterProjects(cat, el) {
  document.querySelectorAll('.explorer-sidebar .folder').forEach(function (f) { f.classList.remove('active'); });
  el.classList.add('active');
  var main = document.getElementById('projects-main');
  if (main) main.innerHTML = buildProjectCards(cat);
}

/* ── Skills ── */
function openSkills() {
  var skills = [
    { ico: '🐍', name: 'Python' }, { ico: '🗃️', name: 'SQL' },
    { ico: '📊', name: 'R' }, { ico: '⚙️', name: 'VBA' },
    { ico: '📈', name: 'Tableau' }, { ico: '📉', name: 'Power BI' },
    { ico: '📋', name: 'Excel' }, { ico: '🔷', name: 'Google Suite' },
    { ico: '🗄️', name: 'NetSuite' }, { ico: '🧾', name: 'Oracle' },
    { ico: '💸', name: 'Avalara' }, { ico: '🔁', name: 'Zuora' },
    { ico: '🏁', name: 'FloQast' }, { ico: '☁️', name: 'Salesforce' },
    { ico: '🎯', name: 'Jira' }, { ico: '📐', name: 'Anaplan' }
  ];
  var html = '<div class="app-content">' +
    '<h2>Technical Skills</h2>' +
    '<p style="color:#555;margin-bottom:12px">Languages, BI tools, and ERP systems I work with daily:</p>' +
    '<div class="skills-grid">' +
    skills.map(function (s) { return '<div class="skill-card"><span class="sk-ico">' + s.ico + '</span>' + s.name + '</div>'; }).join('') +
    '</div>' +
    '<h2 style="margin-top:16px">Finance &amp; Analytical Expertise</h2>' +
    '<ul style="margin-top:8px;color:#333">' +
    '<li>Financial Modeling &amp; FP&amp;A</li>' +
    '<li>Budgeting &amp; Forecasting ($15M+ budgets)</li>' +
    '<li>Variance Analysis &amp; KPI Reporting</li>' +
    '<li>Revenue Recognition (ASC 606) &amp; Deferred Revenue</li>' +
    '<li>SALT / International Tax (VAT) Compliance</li>' +
    '<li>Month-End &amp; Year-End Close Processes</li>' +
    '<li>Agile / Scrum / Kanban Project Management</li>' +
    '</ul>' +
    '</div>';
  createWindow('Skills — Arturo Padilla', '⚡', 500, 420, html);
}

/* ── Contact ── */
function openContact() {
  // Substack logo SVG (orange circle with white S)
  var substackLogo = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="vertical-align:middle"><rect width="24" height="24" rx="4" fill="#FF6719"/><path d="M19.5 7H4.5V8.85H19.5V7ZM4.5 10.8V17.5L12 14.05L19.5 17.5V10.8H4.5ZM19.5 9.85H4.5V11.7H19.5V9.85Z" fill="white"/></svg>';
  var html = '<div class="app-content">' +
    '<h2>Get In Touch</h2>' +
    '<p style="margin-bottom:12px;color:#555">Reach out through any of the channels below:</p>' +
    '<div class="contact-item"><span class="c-ico">📧</span><span class="c-label">Email:</span><a href="mailto:artpadilla18@outlook.com">artpadilla18@outlook.com</a></div>' +
    '<div class="contact-item"><span class="c-ico">📞</span><span class="c-label">Phone:</span><span>805.342.8910</span></div>' +
    '<div class="contact-item"><span class="c-ico">📍</span><span class="c-label">Location:</span><span>San Diego, CA</span></div>' +
    '<div class="contact-item"><span class="c-ico">💼</span><span class="c-label">LinkedIn:</span><a href="#" onclick="alert(\'Add your LinkedIn URL here!\');">linkedin.com/in/arturopadilla</a></div>' +
    '<div class="contact-item"><span class="c-ico" style="display:flex;align-items:center">' + substackLogo + '</span><span class="c-label" style="margin-left:10px">Substack:</span><a href="https://artpadilla18.substack.com/" target="_blank">artpadilla18.substack.com</a></div>' +
    '<div class="contact-item"><span class="c-ico">🌐</span><span class="c-label">Portfolio:</span><a href="#">You\'re already here! 😄</a></div>' +
    '<div style="margin-top:20px;background:#eef4ff;border:1px solid #aac;border-radius:6px;padding:12px;font-size:11px;color:#333">' +
    '<b>💡 Currently:</b> Open to new FP&amp;A, Financial Analyst, and data-focused opportunities. CPA candidate with 8+ years experience. Let\'s connect!' +
    '</div></div>';
  createWindow('Contact — Arturo Padilla', '✉️', 460, 380, html);
}

/* ── My Computer ── */
function openMyComputer() {
  var html = '<div class="app-content">' +
    '<h2>My Computer</h2>' +
    '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:12px;text-align:center">' +
    '<div ondblclick="openApp(\'projects\')" style="cursor:pointer;padding:8px;border-radius:4px" onmouseenter="this.style.background=\'#eef\'" onmouseleave="this.style.background=\'\'"><div style="font-size:36px">💼</div><div style="font-size:10px">Projects (C:)</div></div>' +
    '<div ondblclick="openApp(\'resume\')" style="cursor:pointer;padding:8px;border-radius:4px" onmouseenter="this.style.background=\'#eef\'" onmouseleave="this.style.background=\'\'"><div style="font-size:36px">📄</div><div style="font-size:10px">Resume (D:)</div></div>' +
    '<div ondblclick="openApp(\'skills\')" style="cursor:pointer;padding:8px;border-radius:4px" onmouseenter="this.style.background=\'#eef\'" onmouseleave="this.style.background=\'\'"><div style="font-size:36px">⚡</div><div style="font-size:10px">Skills (E:)</div></div>' +
    '<div ondblclick="openApp(\'contact\')" style="cursor:pointer;padding:8px;border-radius:4px" onmouseenter="this.style.background=\'#eef\'" onmouseleave="this.style.background=\'\'"><div style="font-size:36px">✉️</div><div style="font-size:10px">Contact (F:)</div></div>' +
    '</div></div>';
  createWindow('My Computer', '🖥️', 420, 280, html);
}

/* ── Notepad ── */
function openNotepad() {
  var html = '<textarea class="notepad-area" spellcheck="true" placeholder="Type here...">Welcome to Arturo\'s Portfolio!\n\nFeel free to type your notes here.\nThis is a fully functional notepad.\n\n- Double-click desktop icons to open apps\n- Drag windows by their title bars\n- Resize windows from the bottom-right corner\n- Right-click the desktop for options\n- Click 🔊 in the taskbar to toggle sounds\n\nEnjoy exploring! 🎉</textarea>';
  createWindow('Notepad', '📝', 480, 340, html);
}

/* ── Internet Explorer ── */
function openIE() {
  var html = '<div class="ie-bar">' +
    '<button>◀</button><button>▶</button><button>🔄</button>' +
    '<input id="ie-addr" type="text" value="https://arturopadilla.dev" />' +
    '<button onclick="ieNavigate()">Go</button>' +
    '</div>' +
    '<div class="ie-content" id="ie-body">' +
    '<br><h2 style="color:#003399;font-size:28px;margin-bottom:8px">🌐 arturopadilla.dev</h2>' +
    '<p style="color:#555;font-size:14px;margin-bottom:20px">Welcome to Arturo Padilla\'s corner of the internet.</p>' +
    '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:16px">' +
    '<div onclick="openApp(\'about\')" style="cursor:pointer;background:#f0f5ff;border:1px solid #aac;border-radius:8px;padding:12px 20px;font-size:12px;color:#003399">👤 About Me</div>' +
    '<div onclick="openApp(\'projects\')" style="cursor:pointer;background:#f0f5ff;border:1px solid #aac;border-radius:8px;padding:12px 20px;font-size:12px;color:#003399">💼 Projects</div>' +
    '<div onclick="openApp(\'contact\')" style="cursor:pointer;background:#f0f5ff;border:1px solid #aac;border-radius:8px;padding:12px 20px;font-size:12px;color:#003399">✉️ Contact</div>' +
    '</div>' +
    '<p style="color:#bbb;font-size:10px;margin-top:24px">Internet Explorer 6.0 — This page is best viewed at 800×600</p>' +
    '</div>';
  createWindow('Internet Explorer', '🌐', 560, 400, html);
}

function ieNavigate() {
  var addr = document.getElementById('ie-addr');
  var body = document.getElementById('ie-body');
  if (addr && body) {
    body.innerHTML = '<br><p style="color:#c00">🔒 Security Warning: This site requires Internet Explorer 6.0 or higher.</p>' +
      '<p style="color:#666;margin-top:8px;font-size:11px">Just kidding — real links coming soon! 😄</p>';
  }
}

/* ── Minesweeper ── */
var msGame = {};
function openMinesweeper() {
  var html = '<div style="background:#c0c0c0;height:100%;padding:6px">' +
    '<div class="ms-header"><div class="ms-counter" id="ms-mines">010</div>' +
    '<div class="ms-face" id="ms-face" onclick="initMS(9,9,10)">😊</div>' +
    '<div class="ms-timer" id="ms-timer">000</div></div>' +
    '<div id="ms-board"></div>' +
    '<div style="margin-top:6px;font-size:10px;color:#444;display:flex;gap:8px">' +
    '<button onclick="initMS(9,9,10)" style="font-size:10px;padding:1px 6px">Beginner</button>' +
    '<button onclick="initMS(16,16,40)" style="font-size:10px;padding:1px 6px">Intermediate</button>' +
    '<button onclick="initMS(16,30,99)" style="font-size:10px;padding:1px 6px">Expert</button>' +
    '</div></div>';
  createWindow('Minesweeper', '💣', 260, 320, html);
  setTimeout(function () { initMS(9, 9, 10); }, 100);
}

function initMS(rows, cols, mines) {
  var g = msGame;
  g.rows = rows; g.cols = cols; g.totalMines = mines;
  g.board = []; g.revealed = []; g.flagged = []; g.started = false; g.over = false; g.won = false;
  g.minesLeft = mines; g.timeElapsed = 0;
  clearInterval(g.timer);
  for (var r = 0; r < rows; r++) {
    g.board[r] = []; g.revealed[r] = []; g.flagged[r] = [];
    for (var c = 0; c < cols; c++) { g.board[r][c] = 0; g.revealed[r][c] = false; g.flagged[r][c] = false; }
  }
  var el = document.getElementById('ms-face'); if (el) el.textContent = '😊';
  var me = document.getElementById('ms-mines'); if (me) me.textContent = pad3(mines);
  var te = document.getElementById('ms-timer'); if (te) te.textContent = '000';
  renderMS();
}

function placeMines(rows, cols, mines, sr, sc) {
  var placed = 0;
  while (placed < mines) {
    var r = Math.floor(Math.random() * rows), c = Math.floor(Math.random() * cols);
    if (msGame.board[r][c] !== -1 && !(r === sr && c === sc)) {
      msGame.board[r][c] = -1; placed++;
    }
  }
  for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
    if (msGame.board[r][c] === -1) continue;
    var cnt = 0;
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
      var nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && msGame.board[nr][nc] === -1) cnt++;
    }
    msGame.board[r][c] = cnt;
  }
}

function revealMS(r, c) {
  var g = msGame;
  if (g.over || g.revealed[r][c] || g.flagged[r][c]) return;
  if (!g.started) {
    g.started = true;
    placeMines(g.rows, g.cols, g.totalMines, r, c);
    g.timer = setInterval(function () {
      g.timeElapsed++;
      var te = document.getElementById('ms-timer');
      if (te) te.textContent = pad3(Math.min(g.timeElapsed, 999));
    }, 1000);
  }
  g.revealed[r][c] = true;
  if (g.board[r][c] === -1) {
    g.over = true; clearInterval(g.timer);
    var fe = document.getElementById('ms-face'); if (fe) fe.textContent = '😵';
    renderMS(); return;
  }
  if (g.board[r][c] === 0) {
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
      var nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < g.rows && nc >= 0 && nc < g.cols && !g.revealed[nr][nc]) revealMS(nr, nc);
    }
  }
  checkWinMS();
}

function checkWinMS() {
  var g = msGame, unrevealed = 0;
  for (var r = 0; r < g.rows; r++) for (var c = 0; c < g.cols; c++)
    if (!g.revealed[r][c] && g.board[r][c] !== -1) unrevealed++;
  if (unrevealed === 0) {
    g.won = true; g.over = true; clearInterval(g.timer);
    var fe = document.getElementById('ms-face'); if (fe) fe.textContent = '😎';
    alert('You win! 🎉');
  }
}

function renderMS() {
  var g = msGame, b = document.getElementById('ms-board');
  if (!b) return;
  var colors = ['', '#00f', '#080', '#f00', '#008', '#800', '#088', '#000', '#888'];
  b.style.display = 'inline-grid';
  b.style.gridTemplateColumns = 'repeat(' + g.cols + ',24px)';
  b.innerHTML = '';
  for (var r = 0; r < g.rows; r++) for (var c = 0; c < g.cols; c++) {
    var cell = document.createElement('div');
    cell.className = 'ms-cell';
    (function (rr, cc) {
      cell.onclick = function () { revealMS(rr, cc); renderMS(); };
      cell.oncontextmenu = function (e) {
        e.preventDefault();
        if (!g.revealed[rr][cc]) {
          g.flagged[rr][cc] = !g.flagged[rr][cc];
          g.minesLeft += g.flagged[rr][cc] ? -1 : 1;
          var me = document.getElementById('ms-mines');
          if (me) me.textContent = pad3(g.minesLeft);
          renderMS();
        }
      };
    })(r, c);
    if (g.flagged[r][c] && !g.revealed[r][c]) { cell.textContent = '🚩'; }
    else if (!g.revealed[r][c]) { /* hidden */ }
    else {
      cell.classList.add('revealed');
      if (g.board[r][c] === -1) { cell.textContent = '💣'; cell.classList.add('mine'); }
      else if (g.board[r][c] > 0) { cell.textContent = g.board[r][c]; cell.style.color = colors[g.board[r][c]]; }
    }
    b.appendChild(cell);
  }
}

function pad3(n) { return ('000' + n).slice(-3); }

/* ── Media Player ── */
function openMediaPlayer() {
  var tracks = ['🎵 Never Gonna Give You Up — Rick Astley', '🎵 All Star — Smash Mouth', '🎵 My Heart Will Go On — Celine Dion', '🎵 Mr. Brightside — The Killers', '🎵 Bohemian Rhapsody — Queen'];
  var bars = Array.from({ length: 20 }, function (_, i) { return '<div class="mp-bar" style="animation-delay:' + (i * 0.08) + 's;animation-duration:' + (0.4 + Math.random() * 0.5) + 's"></div>'; }).join('');
  var tracklist = tracks.map(function (t, i) { return '<div onclick="mpSelectTrack(this,\'' + t + '\')" style="padding:4px 8px;cursor:pointer;font-size:11px;color:#0f0;border-bottom:1px solid #1a1a2e" onmouseenter="this.style.background=\'#0a2a0a\'" onmouseleave="this.style.background=\'\'">' + t + '</div>'; }).join('');
  var html = '<div class="mp-container">' +
    '<div class="mp-vis" id="mp-vis">' + bars + '</div>' +
    '<div class="mp-track" id="mp-track">' + tracks[0] + '</div>' +
    '<div class="mp-controls">' +
    '<button onclick="mpPlay()">⏮</button><button onclick="mpPlay()">⏪</button>' +
    '<button id="mp-play-btn" onclick="mpPlay()">▶ Play</button>' +
    '<button onclick="mpPlay()">⏩</button><button onclick="mpPlay()">⏭</button>' +
    '</div>' +
    '<div style="background:#0d0d20;overflow:auto;max-height:100px">' + tracklist + '</div>' +
    '</div>';
  createWindow('Windows Media Player', '🎵', 360, 340, html);
}

var mpPlaying = false;
function mpPlay() {
  mpPlaying = !mpPlaying;
  var btn = document.getElementById('mp-play-btn');
  var vis = document.getElementById('mp-vis');
  if (btn) btn.textContent = mpPlaying ? '⏸ Pause' : '▶ Play';
  if (vis) vis.querySelectorAll('.mp-bar').forEach(function (b) { b.style.animationPlayState = mpPlaying ? 'running' : 'paused'; });
  if (mpPlaying) playSound('open');
}

function mpSelectTrack(el, name) {
  document.querySelectorAll('.mp-container div[onclick]').forEach(function (e) { e.style.fontWeight = ''; });
  el.style.fontWeight = 'bold';
  var tr = document.getElementById('mp-track');
  if (tr) tr.textContent = name;
}

/* ── Paint ── */
function openPaint() {
  var html = '<div class="paint-container">' +
    '<div class="paint-toolbar">' +
    '<button id="pt-pencil" class="paint-tool-btn active" title="Pencil" onclick="paintSetTool(\'pencil\')">&#9998;</button>' +
    '<button id="pt-brush" class="paint-tool-btn" title="Brush" onclick="paintSetTool(\'brush\')">&#9679;</button>' +
    '<button id="pt-line" class="paint-tool-btn" title="Line" onclick="paintSetTool(\'line\')">&#8726;</button>' +
    '<button id="pt-rect" class="paint-tool-btn" title="Rectangle" onclick="paintSetTool(\'rect\')">&#9645;</button>' +
    '<button id="pt-ellipse" class="paint-tool-btn" title="Ellipse" onclick="paintSetTool(\'ellipse\')">&#9898;</button>' +
    '<button id="pt-fill" class="paint-tool-btn" title="Fill" onclick="paintSetTool(\'fill\')">&#9618;</button>' +
    '<button id="pt-eraser" class="paint-tool-btn" title="Eraser" onclick="paintSetTool(\'eraser\')">&#10006;</button>' +
    '<button id="pt-clear" class="paint-tool-btn" title="Clear" onclick="paintClear()" style="font-size:10px">CLR</button>' +
    '<span class="paint-size-label">Size:</span>' +
    '<button class="paint-size-btn" onclick="paintSetSize(2)">S</button>' +
    '<button class="paint-size-btn" onclick="paintSetSize(5)">M</button>' +
    '<button class="paint-size-btn" onclick="paintSetSize(12)">L</button>' +
    '<div class="paint-colors" id="paint-colors"></div>' +
    '</div>' +
    '<div class="paint-canvas-wrap"><canvas id="paint-canvas" width="600" height="400"></canvas></div>' +
    '<div class="paint-statusbar"><span id="paint-pos">X: 0, Y: 0</span><span id="paint-tool-label">Tool: Pencil</span><span id="paint-color-preview" style="display:inline-block;width:14px;height:14px;border:1px solid #555;background:#000;vertical-align:middle"></span></div>' +
    '</div>';
  var id = createWindow('Paint', '\ud83c\udfa8', 680, 520, html);
  setTimeout(function () { initPaint(); }, 80);
}

var paint = { tool: 'pencil', color: '#000000', size: 3, drawing: false, snapshot: null, sx: 0, sy: 0 };
var paintColors = ['#000000', '#808080', '#c0c0c0', '#ffffff', '#ff0000', '#800000', '#ff8000', '#804000',
  '#ffff00', '#808000', '#00ff00', '#008000', '#00ffff', '#008080', '#0000ff', '#000080',
  '#ff00ff', '#800080', '#ff80ff', '#0080ff', '#00bfff', '#ff69b4'];

function initPaint() {
  var canvas = document.getElementById('paint-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // color swatches
  var colorDiv = document.getElementById('paint-colors');
  if (colorDiv) {
    colorDiv.innerHTML = '';
    paintColors.forEach(function (c) {
      var s = document.createElement('div');
      s.className = 'paint-swatch';
      s.style.background = c;
      s.title = c;
      s.onclick = function () {
        paint.color = c;
        var prev = document.getElementById('paint-color-preview');
        if (prev) prev.style.background = c;
      };
      colorDiv.appendChild(s);
    });
  }

  // mouse events
  canvas.onmousedown = function (e) {
    paint.drawing = true;
    var r = canvas.getBoundingClientRect();
    paint.sx = e.clientX - r.left;
    paint.sy = e.clientY - r.top;
    ctx.strokeStyle = paint.tool === 'eraser' ? '#ffffff' : paint.color;
    ctx.fillStyle = paint.color;
    ctx.lineWidth = paint.size;
    if (paint.tool === 'fill') { paintFloodFill(ctx, Math.round(paint.sx), Math.round(paint.sy), paint.color); paint.drawing = false; return; }
    if (paint.tool === 'pencil' || paint.tool === 'brush' || paint.tool === 'eraser') {
      ctx.beginPath(); ctx.moveTo(paint.sx, paint.sy);
    } else {
      paint.snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    }
  };

  canvas.onmousemove = function (e) {
    var r = canvas.getBoundingClientRect();
    var x = e.clientX - r.left, y = e.clientY - r.top;
    var pos = document.getElementById('paint-pos');
    if (pos) pos.textContent = 'X: ' + Math.round(x) + ', Y: ' + Math.round(y);
    if (!paint.drawing) return;
    ctx.strokeStyle = paint.tool === 'eraser' ? '#ffffff' : paint.color;
    ctx.lineWidth = paint.size;
    if (paint.tool === 'pencil' || paint.tool === 'eraser') {
      ctx.lineTo(x, y); ctx.stroke();
    } else if (paint.tool === 'brush') {
      ctx.beginPath(); ctx.arc(x, y, paint.size, 0, Math.PI * 2); ctx.fillStyle = paint.color; ctx.fill();
    } else if (paint.snapshot) {
      ctx.putImageData(paint.snapshot, 0, 0);
      ctx.beginPath();
      if (paint.tool === 'line') { ctx.moveTo(paint.sx, paint.sy); ctx.lineTo(x, y); ctx.stroke(); }
      else if (paint.tool === 'rect') { ctx.strokeRect(paint.sx, paint.sy, x - paint.sx, y - paint.sy); }
      else if (paint.tool === 'ellipse') {
        ctx.ellipse((paint.sx + x) / 2, (paint.sy + y) / 2, Math.abs(x - paint.sx) / 2, Math.abs(y - paint.sy) / 2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  };

  canvas.onmouseup = canvas.onmouseleave = function () { paint.drawing = false; ctx.beginPath(); };
}

function paintSetTool(t) {
  paint.tool = t;
  document.querySelectorAll('.paint-tool-btn').forEach(function (b) { b.classList.remove('active'); });
  var btn = document.getElementById('pt-' + t);
  if (btn) btn.classList.add('active');
  var lbl = document.getElementById('paint-tool-label');
  if (lbl) lbl.textContent = 'Tool: ' + t.charAt(0).toUpperCase() + t.slice(1);
}

function paintSetSize(s) { paint.size = s; }

function paintClear() {
  var canvas = document.getElementById('paint-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function paintFloodFill(ctx, x, y, fillColor) {
  var canvas = ctx.canvas;
  var imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  var data = imageData.data;
  var idx = (y * canvas.width + x) * 4;
  var tr = data[idx], tg = data[idx + 1], tb = data[idx + 2], ta = data[idx + 3];
  var fc = hexToRgb(fillColor);
  if (!fc || (tr === fc.r && tg === fc.g && tb === fc.b)) return;
  var stack = [[x, y]];
  while (stack.length) {
    var p = stack.pop(), px = p[0], py = p[1];
    if (px < 0 || py < 0 || px >= canvas.width || py >= canvas.height) continue;
    var i = (py * canvas.width + px) * 4;
    if (data[i] === tr && data[i + 1] === tg && data[i + 2] === tb && data[i + 3] === ta) {
      data[i] = fc.r; data[i + 1] = fc.g; data[i + 2] = fc.b; data[i + 3] = 255;
      stack.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

function hexToRgb(hex) {
  var r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return r ? { r: parseInt(r[1], 16), g: parseInt(r[2], 16), b: parseInt(r[3], 16) } : null;
}

/* ── Solitaire ── */
var sol = {};
var solSuits = ['\u2665', '\u2666', '\u2663', '\u2660'];
var solRedSuits = ['\u2665', '\u2666'];
var solRanks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

function openSolitaire() {
  var html = '<div class="sol-container" id="sol-root">' +
    '<div class="sol-top-row" id="sol-top"></div>' +
    '<div class="sol-tableau" id="sol-tableau"></div>' +
    '</div>';
  createWindow('Solitaire', '\ud83c\udccf', 560, 480, html);
  setTimeout(function () { initSolitaire(); }, 80);
}

function initSolitaire() {
  // build deck
  var deck = [];
  solSuits.forEach(function (suit) {
    solRanks.forEach(function (rank, i) {
      deck.push({ suit: suit, rank: rank, value: i + 1, red: solRedSuits.indexOf(suit) >= 0, faceUp: false });
    });
  });
  // shuffle
  for (var i = deck.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
  }
  sol.stock = deck.slice(28);
  sol.waste = [];
  sol.foundations = [[], [], [], []];
  sol.tableau = [];
  var di = 0;
  for (var col = 0; col < 7; col++) {
    sol.tableau[col] = [];
    for (var row = 0; row <= col; row++) {
      var card = deck[di++];
      card.faceUp = (row === col);
      sol.tableau[col].push(card);
    }
  }
  sol.selected = null;
  renderSolitaire();
}

function renderSolitaire() {
  var topEl = document.getElementById('sol-top');
  var tabEl = document.getElementById('sol-tableau');
  if (!topEl || !tabEl) return;

  // Stock
  var stockEl = '<div class="sol-card-slot" style="cursor:pointer" onclick="solDrawStock()" title="Draw">' +
    (sol.stock.length > 0 ? '<div class="sol-card face-down" style="cursor:pointer"></div>' :
      '<div style="color:rgba(255,255,255,.4);font-size:22px;text-align:center;padding-top:24px">&#8635;</div>') +
    '</div>';

  // Waste
  var wasteTop = sol.waste.length > 0 ? sol.waste[sol.waste.length - 1] : null;
  var wasteEl = '<div class="sol-card-slot" onclick="solSelectWaste()">' +
    (wasteTop ? solCardHTML(wasteTop, sol.selected && sol.selected.src === 'waste') : '') +
    '</div>';

  // Foundations
  var foundEl = sol.foundations.map(function (f, fi) {
    var top = f.length > 0 ? f[f.length - 1] : null;
    return '<div class="sol-card-slot" onclick="solMoveToFoundation(' + fi + ')" style="cursor:pointer">' +
      (top ? solCardHTML(top, false) : '<div style="color:rgba(255,255,255,.3);font-size:20px;text-align:center;padding-top:28px">' + solSuits[fi] + '</div>') +
      '</div>';
  }).join('');

  topEl.innerHTML = stockEl + wasteEl + '<div style="flex:1"></div>' + foundEl;

  // Tableau
  tabEl.innerHTML = sol.tableau.map(function (col, ci) {
    var inner = col.map(function (card, idx) {
      var isSelected = sol.selected && sol.selected.src === 'tableau' && sol.selected.col === ci && sol.selected.idx === idx;
      return solCardHTML(card, isSelected);
    }).join('');
    return '<div class="sol-stack" onclick="solClickTableau(' + ci + ', event)">' +
      (col.length === 0 ? '<div class="sol-card-slot"></div>' : inner) + '</div>';
  }).join('');

  // Win check
  var won = sol.foundations.every(function (f) { return f.length === 13; });
  if (won) {
    tabEl.innerHTML = '<div class="sol-win-msg" style="width:100%;padding-top:60px">🎉 You Win! Congratulations! 🎉<br><br>' +
      '<button onclick="initSolitaire()" style="font-size:14px;padding:8px 20px;cursor:pointer">Play Again</button></div>';
  }
}

function solCardHTML(card, selected) {
  if (!card.faceUp) return '<div class="sol-card face-down"></div>';
  var cls = 'sol-card ' + (card.red ? 'red' : 'black') + (selected ? ' selected' : '');
  var style = selected ? 'style="box-shadow:0 0 0 3px #ffff00,2px 2px 8px rgba(0,0,0,.5);transform:translateY(-4px)"' : '';
  return '<div class="' + cls + '" ' + style + '>' +
    '<div>' + card.rank + '</div>' +
    '<div class="suit">' + card.suit + '</div>' +
    '<div style="position:absolute;bottom:3px;right:4px;font-size:9px">' + card.rank + '</div>' +
    '</div>';
}

function solDrawStock() {
  if (sol.stock.length > 0) {
    var card = sol.stock.pop();
    card.faceUp = true;
    sol.waste.push(card);
  } else {
    // reset
    sol.stock = sol.waste.reverse();
    sol.stock.forEach(function (c) { c.faceUp = false; });
    sol.waste = [];
  }
  sol.selected = null;
  renderSolitaire();
}

function solSelectWaste() {
  if (sol.waste.length === 0) return;
  sol.selected = { src: 'waste', card: sol.waste[sol.waste.length - 1] };
  renderSolitaire();
}

function solClickTableau(ci, e) {
  // figure out which card was clicked by index from click target chain
  var stack = e.currentTarget;
  var cards = stack.querySelectorAll('.sol-card:not(.face-down)');
  var clickedIdx = -1;
  var allCards = stack.querySelectorAll('.sol-card');
  // Try to find clicked card element
  var target = e.target;
  while (target && target !== stack) {
    var idx = Array.from(allCards).indexOf(target);
    if (idx >= 0) { clickedIdx = idx; break; }
    target = target.parentElement;
  }

  if (sol.selected) {
    // try to drop
    var moved = solTryDrop(ci);
    if (!moved) {
      // select new
      if (clickedIdx >= 0 && sol.tableau[ci][clickedIdx] && sol.tableau[ci][clickedIdx].faceUp) {
        sol.selected = { src: 'tableau', col: ci, idx: clickedIdx };
      } else {
        sol.selected = null;
      }
    }
  } else {
    if (clickedIdx >= 0 && sol.tableau[ci][clickedIdx] && sol.tableau[ci][clickedIdx].faceUp) {
      sol.selected = { src: 'tableau', col: ci, idx: clickedIdx };
    } else if (sol.tableau[ci].length > 0 && !sol.tableau[ci][sol.tableau[ci].length - 1].faceUp) {
      // flip top face-down
      sol.tableau[ci][sol.tableau[ci].length - 1].faceUp = true;
    }
  }
  renderSolitaire();
}

function solTryDrop(targetCol) {
  if (!sol.selected) return false;
  var cards = [];
  if (sol.selected.src === 'waste') {
    cards = [sol.waste[sol.waste.length - 1]];
  } else {
    cards = sol.tableau[sol.selected.col].slice(sol.selected.idx);
  }
  if (cards.length === 0) return false;
  var card = cards[0];
  var col = sol.tableau[targetCol];
  var topCard = col.length > 0 ? col[col.length - 1] : null;

  var valid = false;
  if (!topCard) {
    valid = (card.value === 13); // King on empty
  } else if (topCard.faceUp) {
    valid = (topCard.value === card.value + 1) && (topCard.red !== card.red);
  }

  if (valid) {
    if (sol.selected.src === 'waste') {
      sol.waste.pop();
    } else {
      sol.tableau[sol.selected.col].splice(sol.selected.idx);
      // flip new top
      var srcCol = sol.tableau[sol.selected.col];
      if (srcCol.length > 0 && !srcCol[srcCol.length - 1].faceUp) srcCol[srcCol.length - 1].faceUp = true;
    }
    cards.forEach(function (c) { col.push(c); });
    sol.selected = null;
    renderSolitaire();
    return true;
  }
  return false;
}

function solMoveToFoundation(fi) {
  var card = null, src = null;
  if (sol.selected && sol.selected.src === 'waste') {
    card = sol.waste[sol.waste.length - 1]; src = 'waste';
  } else if (sol.selected && sol.selected.src === 'tableau') {
    var col = sol.tableau[sol.selected.col];
    if (sol.selected.idx === col.length - 1) { card = col[col.length - 1]; src = 'tableau'; }
  } else {
    // try auto-move from waste
    if (sol.waste.length > 0) { card = sol.waste[sol.waste.length - 1]; src = 'waste'; }
  }
  if (!card) return;
  var f = sol.foundations[fi];
  var topF = f.length > 0 ? f[f.length - 1] : null;
  var valid = (!topF && card.value === 1) || (topF && topF.suit === card.suit && topF.value === card.value - 1);
  if (valid) {
    if (src === 'waste') sol.waste.pop();
    else {
      var col2 = sol.tableau[sol.selected.col];
      col2.pop();
      if (col2.length > 0 && !col2[col2.length - 1].faceUp) col2[col2.length - 1].faceUp = true;
    }
    f.push(card);
    sol.selected = null;
    renderSolitaire();
  }
}
