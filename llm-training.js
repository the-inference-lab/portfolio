// 1. Top 8-stage training walkthrough
const pipeline = document.querySelector('.process-diagram');
const stages = [...pipeline.querySelectorAll('.process-stages li')];
const walkthrough = [
  [
    'Filter, deduplicate, and balance web text, code, books, and technical documents into a high-signal corpus.',
    'Raw crawls → cleaned, deduplicated domain mixture (trillions of tokens)',
    'Random initialization',
  ],
  [
    'Tokenize documents into integer IDs and pack them into fixed-length context windows with shifted next-token targets.',
    'The ·bank ·approved ·the → targets: ·bank ·approved ·the ·loan',
    'Random initialization',
  ],
  [
    'Run the transformer over all positions in parallel under a causal mask to score every vocabulary token at every step.',
    '4 positions → 4 × |V| logits in one parallel pass',
    'Pretraining · forward pass',
  ],
  [
    'Measure cross-entropy loss −ln p(target) across every position in the batch and average it into one scalar.',
    'p(·loan) = 14.0% → loss = 1.97 nats (perplexity 7.1)',
    'Pretraining · measuring error',
  ],
  [
    'Apply the chain rule backwards from logits through FFNs, attention heads, and embeddings to obtain ∂L/∂W for every weight.',
    '∂L/∂z = p − y · residual paths carry gradients cleanly to early layers',
    'Pretraining · backpropagation',
  ],
  [
    'Clip extreme gradients and update weights with AdamW along a warmup-and-decay learning-rate schedule across thousands of GPUs.',
    'W ← W − η · AdamW(grad) · repeated for millions of steps → Base model',
    'Base language model',
  ],
  [
    'Fine-tune on curated dialogues with prompt tokens masked, then align helpfulness and safety with RLHF or DPO preference pairs.',
    'SFT (assistant loss only) → DPO / RLHF (widen chosen vs. rejected margin)',
    'Preference-aligned model',
  ],
  [
    'Sample reasoning rollouts on verifiable tasks—math, unit-tested code, tool calls—and reinforce traces that pass objective checks.',
    'Group rollouts + verifier pass/fail + KL anchor → Aligned assistant',
    'Aligned assistant model',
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

// 2. Interactive Gradient Step Lab
const gradLab = document.querySelector('#grad-lab');
const lrSelect = gradLab.querySelector('#learning-rate');
const gradBars = gradLab.querySelector('#grad-bars');
const gradRows = gradLab.querySelector('#grad-rows');
const candidates = [
  { token: '·loan', target: 1 },
  { token: '·transfer', target: 0 },
  { token: '·payment', target: 0 },
];
const initialLogits = [0.0, 1.5, 0.5];
let logits = [...initialLogits];
let gradStepCount = 0;

function softmax(scores) {
  const maximum = Math.max(...scores);
  const weights = scores.map((score) => Math.exp(score - maximum));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map((weight) => weight / total);
}

function renderGradLab() {
  const probs = softmax(logits);
  const targetProb = probs[0];
  const loss = -Math.log(Math.max(targetProb, 1e-12));
  const perplexity = Math.exp(loss);

  document.querySelector('#grad-step').textContent = String(gradStepCount);
  document.querySelector('#grad-loss').textContent = loss.toFixed(3) + ' nats';
  document.querySelector('#grad-ppl').textContent = perplexity.toFixed(2);
  document.querySelector('#grad-prob').textContent = (targetProb * 100).toFixed(1) + '%';

  gradBars.replaceChildren();
  gradRows.replaceChildren();

  candidates.forEach((candidate, i) => {
    const p = probs[i];
    const grad = p - candidate.target;

    // Probability bar row
    const row = document.createElement('div');
    const label = document.createElement('code');
    const track = document.createElement('span');
    const fill = document.createElement('i');
    const value = document.createElement('span');
    label.textContent = candidate.token;
    fill.style.width = (p * 100).toFixed(2) + '%';
    if (candidate.target === 1) fill.className = 'target-bar';
    value.textContent = (p * 100).toFixed(1) + '%';
    track.append(fill);
    row.append(label, track, value);
    gradBars.append(row);

    // Table row
    const tr = gradRows.insertRow();
    if (candidate.target === 1) tr.className = 'target-row';
    const cells = [
      candidate.token,
      logits[i].toFixed(2),
      (p * 100).toFixed(1) + '%',
      String(candidate.target),
      (grad >= 0 ? '+' : '−') + Math.abs(grad).toFixed(3),
    ];
    cells.forEach((text, colIndex) => {
      const cell = colIndex === 0 ? document.createElement('th') : document.createElement('td');
      if (colIndex === 0) cell.scope = 'row';
      cell.textContent = text;
      tr.append(cell);
    });
  });
}

function takeGradSteps(count) {
  const lr = Number(lrSelect.value);
  for (let s = 0; s < count; s++) {
    const probs = softmax(logits);
    logits = logits.map((z, i) => z - lr * (probs[i] - candidates[i].target));
    gradStepCount++;
  }
  renderGradLab();
}

gradLab.querySelector('#grad-one').addEventListener('click', () => takeGradSteps(1));
gradLab.querySelector('#grad-five').addEventListener('click', () => takeGradSteps(5));
gradLab.querySelector('#grad-reset').addEventListener('click', () => {
  logits = [...initialLogits];
  gradStepCount = 0;
  renderGradLab();
});
renderGradLab();
gradLab.hidden = false;

// 3. Interactive Training Stages Comparison Lab
const stageLab = document.querySelector('#stage-lab');
const stageTabs = [...stageLab.querySelectorAll('[role="tab"]')];
const stageData = {
  base: {
    objective: 'Unmasked next-token cross-entropy over web, book, and code corpora.',
    learned: 'Broad financial vocabulary and textbook structure, but no habit of stopping to answer a user directly.',
    output:
      'A. +4.5%  B. −4.5%  C. −2.1%  D. +2.1%  Question 14: Calculate the Macaulay duration of a 10-year 6% semi-annual coupon bond priced at par…',
  },
  sft: {
    objective: 'Next-token cross-entropy on curated dialogues, masked to assistant tokens only.',
    learned: 'How to recognize a question, give a direct explanation, and terminate cleanly at the end of a turn.',
    output:
      'When interest rates rise, bond prices fall. For a 5-year zero-coupon bond, the modified duration is close to 5 years, so a 1 percentage point increase in yield causes the price to drop by roughly 5%.',
  },
  pref: {
    objective: 'DPO or RLHF pairwise preference optimization with a KL anchor to the SFT reference.',
    learned: 'Precision, concise structure, and noting key caveats—such as discounting the duration approximation and convexity.',
    output:
      'It falls by roughly 4.6%–4.8%. A 5-year zero-coupon bond has a Macaulay duration of 5 years and a modified duration of 5 / 1.05 ≈ 4.76. Multiplying by a +1% yield shift gives −4.76% (and positive convexity softens the drop slightly).',
  },
  rlvr: {
    objective: 'Group-relative reinforcement learning against verifiable numerical checks.',
    learned: 'Explicit step-by-step calculation, self-checking exact pricing formulas, and verifying the estimate before answering.',
    output:
      'Exact check: at 5%, P₀ = 1 / 1.05⁵ ≈ 0.7835. At 6%, P₁ = 1 / 1.06⁵ ≈ 0.7473. Percentage change = (0.7473 − 0.7835) / 0.7835 = −4.63%. Modified duration (−5 / 1.05 = −4.76%) is close; positive convexity reduces the actual drop to −4.63%.',
  },
};

function renderStage(key) {
  const info = stageData[key];
  stageTabs.forEach((tab) => {
    const active = tab.dataset.stage === key;
    tab.setAttribute('aria-selected', String(active));
  });
  document.querySelector('#stage-objective').textContent = info.objective;
  document.querySelector('#stage-learned').textContent = info.learned;
  document.querySelector('#stage-output').textContent = info.output;
}

stageTabs.forEach((tab) => {
  tab.addEventListener('click', () => renderStage(tab.dataset.stage));
});
renderStage('base');
stageLab.hidden = false;
