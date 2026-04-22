/* ════════════════════════════════════
   N-Queens Solver — script.js
   ════════════════════════════════════ */

// ── State ──────────────────────────────
let N = 8;
let animSpeed = 3;
let steps = [];       // recorded animation frames
let stepIdx = 0;
let animTimer = null;
let isPaused = false;
let isRunning = false;

const SPEEDS = { 1:600, 2:300, 3:120, 4:40, 5:8 };
const SPEED_LABELS = { 1:'Slowest', 2:'Slow', 3:'Medium', 4:'Fast', 5:'Fastest' };

const KNOWN_SOLUTIONS = { 1:1,2:0,3:0,4:2,5:10,6:4,7:40,8:92,9:352,10:724,11:2680,12:14200 };
const KNOWN_CALLS     = { 1:1,2:3,3:9,4:24,5:53,6:152,7:551,8:2057,9:8394,10:35538,11:166925,12:856189 };

// ── DOM refs ───────────────────────────
const board       = document.getElementById('chessboard');
const nSlider     = document.getElementById('n-slider');
const nDisplay    = document.getElementById('n-display');
const speedSlider = document.getElementById('speed-slider');
const speedLabel  = document.getElementById('speed-label');
const btnStart    = document.getElementById('btn-start');
const btnPause    = document.getElementById('btn-pause');
const btnReset    = document.getElementById('btn-reset');
const btnStep     = document.getElementById('btn-step');
const logBox      = document.getElementById('log-box');
const statusDot   = document.querySelector('.status-dot');
const statusText  = document.getElementById('status-text');
const progressBar = document.getElementById('progress-bar');

// stats
const statSteps      = document.getElementById('stat-steps');
const statBacktracks = document.getElementById('stat-backtracks');
const statSolutions  = document.getElementById('stat-solutions');
const statCalls      = document.getElementById('stat-calls');

// ── Tab Navigation ─────────────────────
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('panel-' + btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'complexity') drawChart();
  });
});

// ── Slider Events ──────────────────────
nSlider.addEventListener('input', () => {
  N = +nSlider.value;
  nDisplay.textContent = N;
  if (!isRunning) { resetAll(); buildBoard(); }
});

speedSlider.addEventListener('input', () => {
  animSpeed = +speedSlider.value;
  speedLabel.textContent = SPEED_LABELS[animSpeed];
  if (isRunning && !isPaused) { clearTimeout(animTimer); playAnimation(); }
});

// ── Board Builder ──────────────────────
function buildBoard(state) {
  board.innerHTML = '';
  const size = Math.min(560, Math.floor((window.innerWidth - 420) * 0.9));
  const cellSize = Math.max(28, Math.floor(size / N));
  board.style.gridTemplateColumns = `repeat(${N}, ${cellSize}px)`;

  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const cell = document.createElement('div');
      cell.classList.add('cell', (r + c) % 2 === 0 ? 'light' : 'dark');
      cell.id = `cell-${r}-${c}`;
      cell.style.width = cell.style.height = cellSize + 'px';
      cell.style.fontSize = Math.max(14, cellSize * 0.55) + 'px';
      const inner = document.createElement('span');
      inner.className = 'cell-inner';
      if (state && state[r] === c) inner.textContent = '♛';
      cell.appendChild(inner);
      board.appendChild(cell);
    }
  }
}

function setCell(r, c, cls, queen = false) {
  const cell = document.getElementById(`cell-${r}-${c}`);
  if (!cell) return;
  cell.className = 'cell ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
  if (cls) cell.classList.add(cls);
  cell.querySelector('.cell-inner').textContent = queen ? '♛' : '';
}

function clearBoard() {
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++)
      setCell(r, c, '');
}

// ── Backtracking Recorder ──────────────
function recordSolve(n) {
  const frames = [];
  const queens = new Array(n).fill(-1);
  const cols   = new Set();
  const d1     = new Set(); // row-col
  const d2     = new Set(); // row+col
  let solCount = 0, backCount = 0, callCount = 0;

  function safe(row, col) {
    return !cols.has(col) && !d1.has(row - col) && !d2.has(row + col);
  }

  function bt(row) {
    callCount++;
    if (row === n) {
      solCount++;
      frames.push({ type: 'found', queens: [...queens], sol: solCount });
      return;
    }
    for (let col = 0; col < n; col++) {
      frames.push({ type: 'try', row, col, queens: [...queens] });
      if (safe(row, col)) {
        queens[row] = col;
        cols.add(col); d1.add(row - col); d2.add(row + col);
        frames.push({ type: 'place', row, col, queens: [...queens] });
        bt(row + 1);
        queens[row] = -1;
        cols.delete(col); d1.delete(row - col); d2.delete(row + col);
        backCount++;
        frames.push({ type: 'remove', row, col, queens: [...queens] });
      } else {
        frames.push({ type: 'unsafe', row, col, queens: [...queens] });
      }
    }
  }

  bt(0);
  frames.push({ type: 'done', solutions: solCount, calls: callCount, backtracks: backCount });
  return frames;
}

// ── Animation ──────────────────────────
function applyFrame(frame) {
  const { type, row, col, queens } = frame;

  if (type === 'found') {
    clearBoard();
    frame.queens.forEach((c, r) => setCell(r, c, 'queen', true));
    addLog(`♛ Solution #${frame.sol} found!`, 'found');
    statSolutions.textContent = frame.sol;
    return;
  }
  if (type === 'done') {
    setStatus('success', `✅ Done! ${frame.solutions} solution(s) found`);
    progressBar.style.width = '100%';
    statCalls.textContent = frame.calls;
    statBacktracks.textContent = frame.backtracks;
    statSolutions.textContent = frame.solutions;
    isRunning = false;
    btnStart.disabled = false; btnStart.innerHTML = '<span class="btn-icon">▶</span> Solve Again';
    btnPause.disabled = true; btnStep.disabled = true;
    return;
  }

  // Redraw board from queens array
  clearBoard();
  queens.forEach((c, r) => { if (c >= 0) setCell(r, c, 'queen', true); });

  if (type === 'try')    { setCell(row, col, 'trying'); addLog(`Row ${row+1}: trying col ${col+1}`, ''); }
  if (type === 'place')  { setCell(row, col, 'queen', true); addLog(`✔ Placed queen at (${row+1},${col+1})`, 'place'); }
  if (type === 'unsafe') { setCell(row, col, 'unsafe'); addLog(`✘ Unsafe (${row+1},${col+1})`, 'backtrack'); }
  if (type === 'remove') { addLog(`↺ Backtrack from row ${row+1}`, 'backtrack'); statBacktracks.textContent = +statBacktracks.textContent + 1; }

  stepIdx++;
  statSteps.textContent = stepIdx;
  progressBar.style.width = (stepIdx / steps.length * 100) + '%';
}

function playAnimation() {
  if (stepIdx >= steps.length) return;
  applyFrame(steps[stepIdx]);
  if (stepIdx < steps.length && steps[stepIdx - 1]?.type !== 'done') {
    animTimer = setTimeout(playAnimation, SPEEDS[animSpeed]);
  }
}

// ── Controls ───────────────────────────
btnStart.addEventListener('click', () => {
  resetAll();
  buildBoard();
  steps = recordSolve(N);
  stepIdx = 0;
  isRunning = true; isPaused = false;
  btnStart.disabled = true;
  btnPause.disabled = false;
  btnStep.disabled = false;
  setStatus('running', `Solving N=${N} Queens...`);
  addLog(`Starting N=${N} solver...`, '');
  playAnimation();
});

btnPause.addEventListener('click', () => {
  if (isPaused) {
    isPaused = false;
    btnPause.innerHTML = '<span class="btn-icon">⏸</span> Pause';
    playAnimation();
  } else {
    isPaused = true;
    clearTimeout(animTimer);
    btnPause.innerHTML = '<span class="btn-icon">▶</span> Resume';
  }
});

btnReset.addEventListener('click', () => {
  resetAll();
  buildBoard();
});

btnStep.addEventListener('click', () => {
  if (!isPaused) {
    isPaused = true;
    clearTimeout(animTimer);
    btnPause.innerHTML = '<span class="btn-icon">▶</span> Resume';
  }
  if (stepIdx < steps.length) applyFrame(steps[stepIdx]);
});

function resetAll() {
  clearTimeout(animTimer);
  steps = []; stepIdx = 0;
  isRunning = false; isPaused = false;
  btnStart.disabled = false;
  btnStart.innerHTML = '<span class="btn-icon">▶</span> Start Solving';
  btnPause.disabled = true; btnStep.disabled = true;
  btnPause.innerHTML = '<span class="btn-icon">⏸</span> Pause';
  statSteps.textContent = '0';
  statBacktracks.textContent = '0';
  statSolutions.textContent = '0';
  statCalls.textContent = '0';
  progressBar.style.width = '0%';
  logBox.innerHTML = '<p class="log-entry hint">Press "Start Solving" to begin...</p>';
  setStatus('idle', `Ready to solve N=${N} Queens`);
}

function setStatus(type, text) {
  statusDot.className = 'status-dot ' + type;
  statusText.textContent = text;
}

function addLog(msg, cls) {
  const p = document.createElement('p');
  p.className = 'log-entry ' + cls;
  p.textContent = msg;
  logBox.appendChild(p);
  logBox.scrollTop = logBox.scrollHeight;
  if (logBox.children.length > 80) logBox.removeChild(logBox.firstChild);
}

// ── Solutions Tab ──────────────────────
document.getElementById('btn-gen-solutions').addEventListener('click', () => {
  const n = +document.getElementById('sol-n-select').value;
  const allSols = getAllSolutions(n);
  document.getElementById('sol-info').textContent = `Found ${allSols.length} solutions for N=${n}`;
  renderSolutionsGrid(allSols, n);
});

function getAllSolutions(n) {
  const sols = [];
  const queens = new Array(n).fill(-1);
  const cols = new Set(), d1 = new Set(), d2 = new Set();
  function bt(row) {
    if (row === n) { sols.push([...queens]); return; }
    for (let c = 0; c < n; c++) {
      if (!cols.has(c) && !d1.has(row-c) && !d2.has(row+c)) {
        queens[row] = c; cols.add(c); d1.add(row-c); d2.add(row+c);
        bt(row+1);
        queens[row] = -1; cols.delete(c); d1.delete(row-c); d2.delete(row+c);
      }
    }
  }
  bt(0);
  return sols;
}

function renderSolutionsGrid(sols, n) {
  const grid = document.getElementById('solutions-grid');
  grid.innerHTML = '';
  sols.forEach((queens, idx) => {
    const card = document.createElement('div');
    card.className = 'sol-mini-board';
    const miniGrid = document.createElement('div');
    miniGrid.className = 'mini-grid';
    miniGrid.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const cell = document.createElement('div');
        cell.className = 'mini-cell ' + ((r+c)%2===0?'light':'dark') + (queens[r]===c?' has-queen':'');
        cell.textContent = queens[r]===c ? '♛' : '';
        miniGrid.appendChild(cell);
      }
    }
    const label = document.createElement('div');
    label.className = 'sol-label';
    label.textContent = `#${idx+1}`;
    card.appendChild(miniGrid);
    card.appendChild(label);
    grid.appendChild(card);
  });
}

// ── Complexity Table ───────────────────
function buildComplexityTable() {
  const rows = document.getElementById('ct-rows');
  rows.innerHTML = '';
  [1,4,5,6,7,8,9,10,11,12].forEach(n => {
    const div = document.createElement('div');
    div.className = 'ct-row-item';
    div.innerHTML = `
      <span class="n-val">${n}</span>
      <span class="sol-val">${KNOWN_SOLUTIONS[n].toLocaleString()}</span>
      <span class="call-val">${KNOWN_CALLS[n].toLocaleString()}</span>
      <span>${n <= 6 ? '< 1ms' : n <= 9 ? '< 10ms' : '< 1s'}</span>
    `;
    rows.appendChild(div);
  });
}

// ── Chart ──────────────────────────────
function drawChart() {
  const canvas = document.getElementById('solutions-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth || 800, H = 300;
  canvas.width = W; canvas.height = H;

  const ns = [1,4,5,6,7,8,9,10,11,12];
  const vals = ns.map(n => KNOWN_SOLUTIONS[n]);
  const maxVal = Math.max(...vals);
  const pad = { t:20, r:20, b:50, l:60 };
  const cW = W - pad.l - pad.r, cH = H - pad.t - pad.b;

  ctx.clearRect(0,0,W,H);

  // Grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 5; i++) {
    const y = pad.t + cH - (i/5)*cH;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l+cW, y); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.font = '11px Inter';
    ctx.textAlign = 'right';
    ctx.fillText(Math.round(maxVal*i/5).toLocaleString(), pad.l-6, y+4);
  }

  // Bars
  const bW = cW / ns.length * 0.6;
  const gap = cW / ns.length;
  const grad = ctx.createLinearGradient(0,pad.t,0,pad.t+cH);
  grad.addColorStop(0,'#7c3aed'); grad.addColorStop(1,'#06b6d4');

  ns.forEach((n, i) => {
    const bH = (vals[i]/maxVal) * cH;
    const x = pad.l + i*gap + (gap-bW)/2;
    const y = pad.t + cH - bH;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, y, bW, bH, [4,4,0,0]);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '12px Inter'; ctx.textAlign = 'center';
    ctx.fillText('N='+n, x+bW/2, H-pad.b+18);

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '10px JetBrains Mono'; ctx.textAlign = 'center';
    if (bH > 18) ctx.fillText(vals[i], x+bW/2, y-4);
  });
}

// ── Learn Tab — Attack Demo ─────────────
function buildAttackDemo() {
  const demo = document.getElementById('attack-demo');
  const S = 6, qr = 2, qc = 3;
  demo.style.gridTemplateColumns = `repeat(${S},32px)`;
  for (let r = 0; r < S; r++) {
    for (let c = 0; c < S; c++) {
      const cell = document.createElement('div');
      const attacked = r===qr || c===qc || (r-c)===(qr-qc) || (r+c)===(qr+qc);
      cell.style.cssText=`width:32px;height:32px;border-radius:3px;display:flex;align-items:center;justify-content:center;font-size:1rem;`;
      if (r===qr && c===qc) { cell.style.background='rgba(245,158,11,0.35)'; cell.textContent='♛'; }
      else if (attacked)    { cell.style.background='rgba(239,68,68,0.25)'; cell.textContent='✕'; cell.style.color='rgba(239,68,68,0.6)'; cell.style.fontSize='0.6rem'; }
      else                  { cell.style.background=(r+c)%2===0?'#1e1e3a':'#12122a'; }
      demo.appendChild(cell);
    }
  }
}

// ── Learn Tab — Trace ──────────────────
const TRACE_STEPS = [
  { board:[[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]], highlight:{r:0,c:0,t:'try'},    desc:'<strong>Row 0:</strong> Try placing queen at column 0. Check safety... safe! Place queen.' },
  { board:[[0,-1,-1,-1], [-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]], highlight:{r:1,c:0,t:'unsafe'}, desc:'<strong>Row 1, Col 0:</strong> Same column as row 0 queen → <em>Unsafe</em>.' },
  { board:[[0,-1,-1,-1], [-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]], highlight:{r:1,c:1,t:'unsafe'}, desc:'<strong>Row 1, Col 1:</strong> Diagonal conflict with row 0 queen → <em>Unsafe</em>.' },
  { board:[[0,-1,-1,-1], [-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]], highlight:{r:1,c:2,t:'queen'},  desc:'<strong>Row 1, Col 2:</strong> No conflict → <em>Safe! Place queen.</em>' },
  { board:[[0,-1,-1,-1], [2,-1,-1,-1], [-1,-1,-1,-1],[-1,-1,-1,-1]], highlight:{r:2,c:0,t:'unsafe'}, desc:'<strong>Row 2:</strong> All columns 0–3 fail for row 2 → Backtrack to row 1.' },
  { board:[[0,-1,-1,-1], [-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]], highlight:{r:1,c:3,t:'queen'},  desc:'<strong>Row 1, Col 3:</strong> After backtrack → try col 3. Safe! Place queen.' },
  { board:[[0,-1,-1,-1], [3,-1,-1,-1], [1,-1,-1,-1], [-1,-1,-1,-1]], highlight:{r:3,c:2,t:'queen'},  desc:'<strong>Continuing...</strong> Row 2 → col 1, Row 3 → col 3. Valid solution found! ♛' },
  { board:[[1,-1,-1,-1], [3,-1,-1,-1], [0,-1,-1,-1], [2,-1,-1,-1]], highlight:null,                  desc:'<strong>Solution #1:</strong> Queens at columns [1,3,0,2]. The algorithm continues to find solution #2: [2,0,3,1].' },
];

let traceIdx = 0;
function renderTrace() {
  const container = document.getElementById('trace-steps');
  container.innerHTML = '';
  const step = TRACE_STEPS[traceIdx];

  const wrapper = document.createElement('div');
  wrapper.className = 'trace-step active';

  const tBoard = document.createElement('div');
  tBoard.className = 'trace-board';
  tBoard.style.gridTemplateColumns = `repeat(4,28px)`;

  step.board.forEach((row, r) => {
    for (let c = 0; c < 4; c++) {
      const cell = document.createElement('div');
      cell.className = 'trace-cell ' + ((r+c)%2===0?'light':'dark');
      if (row[0] === c) cell.classList.add('queen'), cell.textContent='♛';
      if (step.highlight && step.highlight.r===r && step.highlight.c===c) {
        cell.classList.add(step.highlight.t);
        if (step.highlight.t==='queen') cell.textContent='♛';
      }
      tBoard.appendChild(cell);
    }
  });

  const desc = document.createElement('div');
  desc.className = 'trace-desc';
  desc.innerHTML = step.desc;

  wrapper.appendChild(tBoard);
  wrapper.appendChild(desc);
  container.appendChild(wrapper);

  document.getElementById('trace-counter').textContent = `Step ${traceIdx+1} / ${TRACE_STEPS.length}`;
  document.getElementById('trace-prev').disabled = traceIdx === 0;
  document.getElementById('trace-next').disabled = traceIdx === TRACE_STEPS.length - 1;
}

document.getElementById('trace-prev').addEventListener('click', () => { if (traceIdx > 0) { traceIdx--; renderTrace(); } });
document.getElementById('trace-next').addEventListener('click', () => { if (traceIdx < TRACE_STEPS.length-1) { traceIdx++; renderTrace(); } });

// ── Init ────────────────────────────────
buildBoard();
buildComplexityTable();
buildAttackDemo();
renderTrace();
window.addEventListener('resize', () => { if (!isRunning) buildBoard(); });

function copyCode(btn) {
  const code = btn.closest('.code-block').querySelector('pre').innerText;
  navigator.clipboard.writeText(code).then(() => {
    btn.textContent = 'Copied!';
    setTimeout(() => btn.textContent = 'Copy', 1500);
  });
}
