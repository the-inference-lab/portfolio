// 1. Top 6-stage Backpropagation Walkthrough
const pipeline = document.querySelector('.process-diagram');
const stages = [...pipeline.querySelectorAll('.process-stages li')];
const walkthrough = [
  [
    'Turn the 3-token sequence “Bank approves loan” into two parallel prediction problems: Pos 1 predicts “approves”, Pos 2 predicts “loan”.',
    'Pos 1: Bank → approves (y₁) · Pos 2: Bank approves → loan (y₂)',
    'Shifted token roles',
  ],
  [
    'Run causal attention in parallel. Pos 1 sees only itself (100%); Pos 2 attends 33.0% to “Bank” and 67.0% to “approves”.',
    'h₁ = [1.50, 0.00] · h₂ = [0.50, 1.67]',
    'Forward pass · causal attention',
  ],
  [
    'Project both hidden states through shared W_U and score each against its shifted target with cross-entropy.',
    'L₁ = 1.278 (p₁[approves]=27.9%) · L₂ = 0.953 (p₂[loan]=38.5%) · Mean L = 1.116',
    'Forward pass · loss',
  ],
  [
    'Differentiate cross-entropy + softmax at both positions. Notice Pos 1 pushes “approves” UP (−0.361) while Pos 2 pushes “approves” DOWN (+0.248).',
    '∂L/∂z₁ = [+0.295, −0.361, +0.066] · ∂L/∂z₂ = [+0.060, +0.248, −0.307]',
    'Backward pass · output logits',
  ],
  [
    'Carry gradients through the residual highway and backward in time across Pos 2’s attention weight (a₂₁ = 33%) into Token 1’s value vector v₁.',
    '∂L/∂v₁ = [+0.115, −0.295] (Pos 1) + [+0.061, −0.020] (Pos 2) = [+0.175, −0.315]',
    'Backward pass · across attention',
  ],
  [
    'Sum gradients across all positions for every shared matrix (W_U, W_V, W_K, W_Q) and step weights down the slope.',
    'After 1 step (η = 0.5): L drops 1.116 → 0.628 · p₁(approves) 46.5% · p₂(loan) 61.2%',
    'Optimizer update complete',
  ],
];

const playBtn = document.querySelector('#process-play');
const nextBtn = document.querySelector('#process-next');
const detail = pipeline.querySelector('.process-detail');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let step = 0;
let timer = null;

function displayStage() {
  stages.forEach((stage, index) => {
    stage.classList.toggle('passed', index < step);
    if (index === step) stage.setAttribute('aria-current', 'step');
    else stage.removeAttribute('aria-current');
  });
  document.querySelector('#process-label').textContent =
    (step + 1) + ' / ' + stages.length + ' · ' + stages[step].textContent;
  document.querySelector('#process-description').textContent = walkthrough[step][0];
  document.querySelector('#process-value').textContent = walkthrough[step][1];
  document.querySelector('#process-token').textContent = walkthrough[step][2];
  nextBtn.disabled = step === stages.length - 1;
}

function pauseWalkthrough() {
  clearInterval(timer);
  timer = null;
  playBtn.textContent = step === stages.length - 1 ? 'Replay walkthrough' : 'Play walkthrough';
}

function advanceStage() {
  if (step < stages.length - 1) step++;
  displayStage();
  if (nextBtn.disabled) pauseWalkthrough();
}

function playWalkthrough() {
  if (step === stages.length - 1) step = 0;
  displayStage();
  playBtn.textContent = 'Pause';
  timer = setInterval(advanceStage, 3600);
}

playBtn.addEventListener('click', () => (timer === null ? playWalkthrough() : pauseWalkthrough()));
nextBtn.addEventListener('click', () => {
  pauseWalkthrough();
  advanceStage();
});
document.querySelector('#process-reset').addEventListener('click', () => {
  step = 0;
  pauseWalkthrough();
  displayStage();
});
document.querySelector('#process-controls').hidden = false;
detail.setAttribute('aria-live', 'polite');
displayStage();

if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        if (step === 0 && timer === null && !reducedMotion.matches) playWalkthrough();
      }
    },
    { threshold: 0.5 }
  );
  observer.observe(pipeline);
}
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) pauseWalkthrough();
});

// 2. Exact 2D Causal Transformer Backpropagation Simulator
const bpLab = document.querySelector('#bp-lab');
const lrSelect = bpLab.querySelector('#bp-lr');
const vocab = ['Bank', 'approves', 'loan'];
const INV_SQRT_2 = 1 / Math.SQRT2;

function cloneMat(m) {
  return m.map((row) => row.slice());
}

const INIT = {
  E: [
    [1.0, 0.0],
    [0.0, 1.0],
    [0.5, 0.5],
  ],
  WQ: [
    [1.0, 0.0],
    [0.0, 1.0],
  ],
  WK: [
    [1.0, 0.0],
    [0.0, 1.0],
  ],
  WV: [
    [0.5, 0.5],
    [0.0, 1.0],
  ],
  WU: [
    [1.0, 0.0],
    [0.5, 1.0],
    [0.0, 1.0],
  ],
};

let params = null;
let stepCount = 0;

function resetParams() {
  params = {
    E: cloneMat(INIT.E),
    WQ: cloneMat(INIT.WQ),
    WK: cloneMat(INIT.WK),
    WV: cloneMat(INIT.WV),
    WU: cloneMat(INIT.WU),
  };
  stepCount = 0;
}

function matvec(M, v) {
  return M.map((row) => row[0] * v[0] + row[1] * v[1]);
}

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1];
}

function softmax(xs) {
  const max = Math.max(...xs);
  const exps = xs.map((x) => Math.exp(x - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

function forwardAndBackward(p) {
  const x1 = p.E[0];
  const x2 = p.E[1];
  const q2 = matvec(p.WQ, x2);
  const k1 = matvec(p.WK, x1);
  const k2 = matvec(p.WK, x2);
  const v1 = matvec(p.WV, x1);
  const v2 = matvec(p.WV, x2);

  // Pos 1: causal mask -> attends 100% to Pos 1
  const h1 = [x1[0] + v1[0], x1[1] + v1[1]];

  // Pos 2: attends to Pos 1 and Pos 2
  const s21 = dot(q2, k1) * INV_SQRT_2;
  const s22 = dot(q2, k2) * INV_SQRT_2;
  const a2 = softmax([s21, s22]);
  const attn2 = [a2[0] * v1[0] + a2[1] * v2[0], a2[0] * v1[1] + a2[1] * v2[1]];
  const h2 = [x2[0] + attn2[0], x2[1] + attn2[1]];

  const z1 = matvec(p.WU, h1);
  const z2 = matvec(p.WU, h2);
  const p1 = softmax(z1);
  const p2 = softmax(z2);

  const L1 = -Math.log(Math.max(p1[1], 1e-12));
  const L2 = -Math.log(Math.max(p2[2], 1e-12));
  const L = 0.5 * (L1 + L2);

  // Backward pass
  const y1 = [0, 1, 0];
  const y2 = [0, 0, 1];
  const dz1 = p1.map((prob, i) => 0.5 * (prob - y1[i]));
  const dz2 = p2.map((prob, i) => 0.5 * (prob - y2[i]));

  const dWU = [0, 1, 2].map((r) => [
    dz1[r] * h1[0] + dz2[r] * h2[0],
    dz1[r] * h1[1] + dz2[r] * h2[1],
  ]);

  const dh1 = [0, 1].map((c) => p.WU[0][c] * dz1[0] + p.WU[1][c] * dz1[1] + p.WU[2][c] * dz1[2]);
  const dh2 = [0, 1].map((c) => p.WU[0][c] * dz2[0] + p.WU[1][c] * dz2[1] + p.WU[2][c] * dz2[2]);

  const dv1From1 = dh1.slice();
  const dv1From2 = [a2[0] * dh2[0], a2[0] * dh2[1]];
  const dv1 = [dv1From1[0] + dv1From2[0], dv1From1[1] + dv1From2[1]];
  const dv2 = [a2[1] * dh2[0], a2[1] * dh2[1]];

  const da21 = dot(dh2, v1);
  const da22 = dot(dh2, v2);
  const daDot = a2[0] * da21 + a2[1] * da22;
  const ds21 = a2[0] * (da21 - daDot);
  const ds22 = a2[1] * (da22 - daDot);

  const dq2 = [0, 1].map((i) => (ds21 * k1[i] + ds22 * k2[i]) * INV_SQRT_2);
  const dk1 = [0, 1].map((i) => ds21 * q2[i] * INV_SQRT_2);
  const dk2 = [0, 1].map((i) => ds22 * q2[i] * INV_SQRT_2);

  const dWV = [0, 1].map((r) => [
    dv1[r] * x1[0] + dv2[r] * x2[0],
    dv1[r] * x1[1] + dv2[r] * x2[1],
  ]);
  const dWK = [0, 1].map((r) => [
    dk1[r] * x1[0] + dk2[r] * x2[0],
    dk1[r] * x1[1] + dk2[r] * x2[1],
  ]);
  const dWQ = [0, 1].map((r) => [dq2[r] * x2[0], dq2[r] * x2[1]]);

  const dx1 = [0, 1].map(
    (c) =>
      dh1[c] +
      (p.WV[0][c] * dv1[0] + p.WV[1][c] * dv1[1]) +
      (p.WK[0][c] * dk1[0] + p.WK[1][c] * dk1[1])
  );
  const dx2 = [0, 1].map(
    (c) =>
      dh2[c] +
      (p.WV[0][c] * dv2[0] + p.WV[1][c] * dv2[1]) +
      (p.WK[0][c] * dk2[0] + p.WK[1][c] * dk2[1]) +
      (p.WQ[0][c] * dq2[0] + p.WQ[1][c] * dq2[1])
  );

  return {
    p1, p2, a2, L1, L2, L,
    dv1From1, dv1From2, dv1,
    dWU, dWV, dWK, dWQ, dx1, dx2,
  };
}

function fmtVec(v) {
  const f = (n) => (n >= 0 ? '+' : '−') + Math.abs(n).toFixed(3);
  return '[' + f(v[0]) + ', ' + f(v[1]) + ']';
}

function renderBars(container, probs, targetIdx) {
  container.replaceChildren();
  vocab.forEach((word, i) => {
    const row = document.createElement('div');
    const label = document.createElement('code');
    const track = document.createElement('span');
    const fill = document.createElement('i');
    const val = document.createElement('span');
    label.textContent = word;
    fill.style.width = (probs[i] * 100).toFixed(1) + '%';
    if (i === targetIdx) fill.className = 'target-bar';
    val.textContent = (probs[i] * 100).toFixed(1) + '%';
    track.append(fill);
    row.append(label, track, val);
    container.append(row);
  });
}

function renderBpLab() {
  const st = forwardAndBackward(params);
  document.querySelector('#bp-step').textContent = String(stepCount);
  document.querySelector('#bp-l1').textContent = st.L1.toFixed(3);
  document.querySelector('#bp-l2').textContent = st.L2.toFixed(3);
  document.querySelector('#bp-loss').textContent = st.L.toFixed(3);

  renderBars(document.querySelector('#bp-bars-1'), st.p1, 1);
  renderBars(document.querySelector('#bp-bars-2'), st.p2, 2);

  document.querySelector('#bp-v1-breakdown').textContent =
    fmtVec(st.dv1From1) +
    ' (from Pos 1)  +  ' +
    fmtVec(st.dv1From2) +
    ' (from Pos 2 via attention)  =  ' +
    fmtVec(st.dv1);
  document.querySelector('#bp-attn-readout').textContent =
    'Current Pos 2 attention weights: ' +
    (st.a2[0] * 100).toFixed(1) +
    '% on “Bank” · ' +
    (st.a2[1] * 100).toFixed(1) +
    '% on “approves”.';
}

function runSteps(n) {
  const lr = Number(lrSelect.value);
  for (let k = 0; k < n; k++) {
    const g = forwardAndBackward(params);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) params.WU[r][c] -= lr * g.dWU[r][c];
    }
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        params.WV[r][c] -= lr * g.dWV[r][c];
        params.WK[r][c] -= lr * g.dWK[r][c];
        params.WQ[r][c] -= lr * g.dWQ[r][c];
      }
    }
    for (let c = 0; c < 2; c++) {
      params.E[0][c] -= lr * g.dx1[c];
      params.E[1][c] -= lr * g.dx2[c];
    }
    stepCount++;
  }
  renderBpLab();
}

resetParams();
bpLab.querySelector('#bp-one').addEventListener('click', () => runSteps(1));
bpLab.querySelector('#bp-five').addEventListener('click', () => runSteps(5));
bpLab.querySelector('#bp-reset').addEventListener('click', () => {
  resetParams();
  renderBpLab();
});
renderBpLab();
bpLab.hidden = false;
