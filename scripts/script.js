'use strict';

const pwd = document.getElementById('pwd');
const visBtn = document.getElementById('vis-btn');
const eyeIcon = document.getElementById('eye-icon');
const meterFill = document.getElementById('meter-fill');
const strengthLabel = document.getElementById('strength-label');
const entropyLabel = document.getElementById('entropy-label');
const crackLabel = document.getElementById('crack-label');
const lenLabel = document.getElementById('len-label');
const tipText = document.getElementById('tip-text');
const tipBox = document.getElementById('tip-box');
const copyBtn = document.getElementById('copy-btn');
const genBtn = document.getElementById('gen-btn');

const rules = {
  len: document.getElementById('r-len'),
  upper: document.getElementById('r-upper'),
  lower: document.getElementById('r-lower'),
  num: document.getElementById('r-num'),
  sym: document.getElementById('r-sym'),
  norepeat: document.getElementById('r-norepeat'),
};

const COLORS = {
  weak: '#e85d5d',
  fair: '#e8a23a',
  good: '#3ecf9a',
  strong: '#2bd4a0',
};

const TIPS = {
  empty:
    '<span>Ready when you are.</span> Use a mix of length and character types — or tap Generate for a strong random password.',
  weak:
    '<span>Weak.</span> Add uppercase, numbers, and symbols. Avoid predictable words and sequences.',
  fair:
    '<span>Getting there.</span> Aim for 12+ characters and sprinkle in special characters.',
  good:
    '<span>Decent.</span> A bit more length or unpredictability will move this into strong territory.',
  strong:
    '<span>Strong password.</span> Long, varied, and hard to guess — store it in a password manager.',
};

/** ~10^10 guesses/sec — illustrative only (see footer). */
const GUESSES_PER_SEC = 1e10;

function calcEntropy(p) {
  let pool = 0;
  if (/[a-z]/.test(p)) pool += 26;
  if (/[A-Z]/.test(p)) pool += 26;
  if (/[0-9]/.test(p)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(p)) pool += 32;
  return pool > 0 ? Math.round(p.length * Math.log2(pool)) : 0;
}

function estimateCrackSeconds(entropyBits) {
  if (entropyBits <= 0) return 0;
  const combinations = Math.pow(2, entropyBits);
  return combinations / 2 / GUESSES_PER_SEC;
}

function formatCrackTime(seconds) {
  if (!seconds || !Number.isFinite(seconds)) return '—';
  if (seconds < 1e-6) return '< 1 μs';
  if (seconds < 1) return '< 1 second';
  if (seconds < 60) return `~${Math.round(seconds)} sec`;
  if (seconds < 3600) return `~${Math.round(seconds / 60)} min`;
  if (seconds < 86400) return `~${Math.round(seconds / 3600)} hours`;
  if (seconds < 86400 * 365) return `~${Math.round(seconds / 86400)} days`;
  if (seconds < 86400 * 365 * 1e6) return `~${(seconds / (86400 * 365)).toPrecision(2)} years`;
  return 'Billions of years+';
}

function checkRules(p) {
  return {
    len: p.length >= 12,
    upper: /[A-Z]/.test(p),
    lower: /[a-z]/.test(p),
    num: /[0-9]/.test(p),
    sym: /[^a-zA-Z0-9]/.test(p),
    norepeat: !/(.)\1{2,}/.test(p),
  };
}

function getLevel(score) {
  if (score <= 2) return 'weak';
  if (score <= 4) return 'fair';
  if (score <= 5) return 'good';
  return 'strong';
}

function setLevelClasses(el, level, prefix) {
  el.classList.remove('level-weak', 'level-fair', 'level-good', 'level-strong');
  if (level) el.classList.add(prefix + level);
}

function randomInt(max) {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % max;
}

function generatePassword(length = 18) {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const nums = '23456789';
  const sym = '!@#$%&*-_=+?';
  const all = upper + lower + nums + sym;
  const required = [upper[randomInt(upper.length)], lower[randomInt(lower.length)], nums[randomInt(nums.length)], sym[randomInt(sym.length)]];
  const out = required.slice();
  while (out.length < length) {
    out.push(all[randomInt(all.length)]);
  }
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.join('');
}

function render(p) {
  const empty = !p;

  strengthLabel.className = 'strength-pill';
  tipBox.className = 'tip-box';
  meterFill.className = 'meter-fill';

  if (empty) {
    meterFill.style.width = '0%';
    strengthLabel.textContent = 'No password';
    entropyLabel.textContent = '—';
    crackLabel.textContent = '—';
    lenLabel.textContent = '0';
    tipText.innerHTML = TIPS.empty;
    Object.values(rules).forEach((r) => r.classList.remove('pass'));
    return;
  }

  const checks = checkRules(p);
  const score = Object.values(checks).filter(Boolean).length;
  const level = getLevel(score);
  const entropy = calcEntropy(p);
  const crackSec = estimateCrackSeconds(entropy);

  Object.entries(checks).forEach(([key, pass]) => {
    rules[key].classList.toggle('pass', pass);
  });

  const pct = { weak: 25, fair: 50, good: 75, strong: 100 }[level];
  meterFill.style.width = pct + '%';

  setLevelClasses(strengthLabel, level, 'level-');
  setLevelClasses(meterFill, level, 'level-');
  setLevelClasses(tipBox, level, 'level-');

  strengthLabel.textContent = level.charAt(0).toUpperCase() + level.slice(1);
  entropyLabel.textContent = '~' + entropy + ' bits';
  crackLabel.textContent = formatCrackTime(crackSec);
  lenLabel.textContent = String(p.length);
  tipText.innerHTML = TIPS[level];
}

pwd.addEventListener('input', () => render(pwd.value));

visBtn.addEventListener('click', () => {
  const isHidden = pwd.type === 'password';
  pwd.type = isHidden ? 'text' : 'password';
  visBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
  visBtn.setAttribute('aria-pressed', isHidden ? 'true' : 'false');
  eyeIcon.innerHTML = isHidden
    ? `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>`
    : `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`;
});

function flashCopied(btn) {
  const prev = btn.innerHTML;
  btn.classList.add('copied');
  btn.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg> Copied';
  setTimeout(() => {
    btn.classList.remove('copied');
    btn.innerHTML = prev;
  }, 2000);
}

copyBtn.addEventListener('click', () => {
  if (!pwd.value) return;
  const doCopy = () => {
    flashCopied(copyBtn);
  };
  navigator.clipboard.writeText(pwd.value).then(doCopy).catch(() => {
    const ta = document.createElement('textarea');
    ta.value = pwd.value;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    doCopy();
  });
});

genBtn.addEventListener('click', () => {
  pwd.value = generatePassword(18);
  pwd.dispatchEvent(new Event('input'));
  pwd.focus();
});

render('');
