const STORAGE_KEY = 'lid-practice-scores';

let data = null;
let currentSet = null;
let currentIndex = 0;
let answers = [];
let showEnglish = false;

const app = document.getElementById('app');
const btnHome = document.getElementById('btn-home');

btnHome.addEventListener('click', () => showHome());

function getScores() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveScore(setId, score) {
  const scores = getScores();
  const prev = scores[setId];
  if (!prev || score > prev) scores[setId] = score;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function assetUrl(path) {
  return new URL(path, window.location.href).toString();
}

function getTranslation(item, field = 'text') {
  return item.translation?.[field] || '';
}

function renderInlineTranslation(text) {
  if (!text) return '';

  return `<span class="inline-translation${showEnglish ? ' is-visible' : ''}" lang="en">${escapeHtml(text)}</span>`;
}

function renderEnglishSwitch(id) {
  return `
    <label class="english-switch">
      <span>English</span>
      <input type="checkbox" id="${id}" ${showEnglish ? 'checked' : ''}>
      <span class="switch-track" aria-hidden="true"></span>
    </label>
  `;
}

function bindEnglishSwitch(id, rerender) {
  document.getElementById(id).addEventListener('change', (event) => {
    showEnglish = event.target.checked;
    rerender();
  });
}

async function init() {
  app.innerHTML = '<div class="loading">Fragen werden geladen…</div>';
  try {
    const res = await fetch(assetUrl('data/questions.json'));
    data = await res.json();
    showHome();
  } catch {
    app.innerHTML = '<div class="loading">Fehler beim Laden. Bitte starte einen lokalen Server (z.B. <code>npx serve .</code>).</div>';
  }
}

function showHome() {
  btnHome.classList.add('hidden');
  const scores = getScores();
  const completed = Object.keys(scores).length;

  app.innerHTML = `
    <div class="view-tools">
      ${renderEnglishSwitch('switch-home-english')}
    </div>
    <section class="hero">
      <h2>Tägliches Üben</h2>
      <p>Wähle ein Set mit 10 Fragen. Antworten werden erst nach allen Fragen mit Lösung und Punktestand angezeigt.</p>
      <div class="stats-bar">
        <div class="stat"><div class="stat-value">31</div><div class="stat-label">Sets</div></div>
        <div class="stat"><div class="stat-value">310</div><div class="stat-label">Fragen</div></div>
        <div class="stat"><div class="stat-value">${completed}</div><div class="stat-label">Abgeschlossen</div></div>
      </div>
    </section>
    <div class="deck-grid">
      ${data.sets.map((set) => {
        const score = scores[set.id];
        const isBerlin = set.id === 31;
        return `
          <button type="button" class="deck-card${isBerlin ? ' berlin' : ''}" data-set-id="${set.id}">
            <div class="deck-card-top">
              <span class="deck-number">${isBerlin ? '🇩🇪 Berlin' : `Set ${set.id}`}</span>
              ${score != null ? `<span class="deck-score-badge done">${score}/10</span>` : ''}
            </div>
            <div class="deck-title">
              ${escapeHtml(set.subtitle)}
              ${renderInlineTranslation(getTranslation(set, 'subtitle'))}
            </div>
            <div class="deck-topic">
              ${escapeHtml(set.topic)}
              ${renderInlineTranslation(getTranslation(set, 'topic'))}
            </div>
            <div class="deck-meta">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              10 Fragen
            </div>
          </button>
        `;
      }).join('')}
    </div>
  `;

  app.querySelectorAll('.deck-card').forEach((card) => {
    card.addEventListener('click', () => startQuiz(parseInt(card.dataset.setId, 10)));
  });

  bindEnglishSwitch('switch-home-english', showHome);
}

function startQuiz(setId) {
  currentSet = data.sets.find((s) => s.id === setId);
  currentIndex = 0;
  answers = [];
  btnHome.classList.remove('hidden');
  renderQuestion();
}

function renderQuestion() {
  const q = currentSet.questions[currentIndex];
  const total = currentSet.questions.length;
  const progress = ((currentIndex) / total) * 100;
  const selected = answers[currentIndex];

  app.innerHTML = `
    <div class="quiz-header">
      <div class="quiz-set-info">
        <div>
          <span class="quiz-set-label">${escapeHtml(currentSet.title)} · ${escapeHtml(currentSet.topic)}</span>
          ${renderInlineTranslation(getTranslation(currentSet, 'topic'))}
        </div>
        <div class="quiz-header-actions">
          <span class="quiz-counter">Frage ${currentIndex + 1} von ${total}</span>
          ${renderEnglishSwitch('switch-question-english')}
        </div>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width: ${progress}%"></div>
      </div>
    </div>
    <div class="question-card">
      <div class="question-number">Frage ${q.id}</div>
      <div class="question-text">
        ${escapeHtml(q.text)}
        ${renderInlineTranslation(getTranslation(q))}
      </div>
      <div class="options">
        ${q.options.map((opt) => `
          <button type="button" class="option${selected === opt.letter ? ' selected' : ''}" data-letter="${opt.letter}">
            <span class="option-letter">${opt.letter}</span>
            <span class="option-copy">
              <span>${escapeHtml(opt.text)}</span>
              ${renderInlineTranslation(getTranslation(opt))}
            </span>
          </button>
        `).join('')}
      </div>
      <div class="quiz-nav">
        ${currentIndex < total - 1
          ? `<button type="button" class="btn btn-primary" id="btn-next" ${selected ? '' : 'disabled style="opacity:0.5;cursor:not-allowed"'}>Weiter</button>`
          : `<button type="button" class="btn btn-primary" id="btn-finish" ${selected ? '' : 'disabled style="opacity:0.5;cursor:not-allowed"'}>Ergebnis anzeigen</button>`
        }
      </div>
    </div>
  `;

  app.querySelectorAll('.option').forEach((btn) => {
    btn.addEventListener('click', () => selectAnswer(btn.dataset.letter));
  });

  const nextBtn = document.getElementById('btn-next');
  const finishBtn = document.getElementById('btn-finish');
  bindEnglishSwitch('switch-question-english', renderQuestion);
  if (nextBtn) nextBtn.addEventListener('click', () => { currentIndex++; renderQuestion(); });
  if (finishBtn) finishBtn.addEventListener('click', showResults);
}

function selectAnswer(letter) {
  answers[currentIndex] = letter;
  renderQuestion();
}

function showResults() {
  const questions = currentSet.questions;
  let correct = 0;
  const review = questions.map((q, i) => {
    const userAnswer = answers[i];
    const isCorrect = userAnswer === q.correct;
    if (isCorrect) correct++;
    const userOpt = q.options.find((o) => o.letter === userAnswer);
    const correctOpt = q.options.find((o) => o.letter === q.correct);
    return { q, userAnswer, userOpt, correctOpt, isCorrect };
  });

  saveScore(currentSet.id, correct);

  const pct = Math.round((correct / questions.length) * 100);
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (pct / 100) * circumference;
  const ringClass = pct >= 80 ? 'excellent' : pct >= 60 ? 'good' : 'needs-work';

  let message = 'Weiter üben!';
  if (pct === 100) message = 'Perfekt! Alle Antworten richtig.';
  else if (pct >= 80) message = 'Sehr gut! Fast alles richtig.';
  else if (pct >= 60) message = 'Gut gemacht — noch etwas üben.';
  else message = 'Nicht aufgeben — wiederhole dieses Set.';

  app.innerHTML = `
    <section class="results-hero">
      <div class="score-ring">
        <svg viewBox="0 0 120 120">
          <circle class="score-ring-bg" cx="60" cy="60" r="54"/>
          <circle class="score-ring-fill ${ringClass}" cx="60" cy="60" r="54"
            stroke-dasharray="${circumference}"
            stroke-dashoffset="${offset}"/>
        </svg>
        <div class="score-value">
          <span class="number">${correct}/${questions.length}</span>
          <span class="label">${pct}%</span>
        </div>
      </div>
      <h2 class="results-title">${escapeHtml(currentSet.title)} abgeschlossen</h2>
      <p class="results-message">${message}</p>
      <div class="results-actions">
        <button type="button" class="btn btn-primary" id="btn-retry">Nochmal üben</button>
        <button type="button" class="btn btn-ghost" id="btn-back">Alle Sets</button>
      </div>
    </section>
    <div class="review-heading">
      <h3>Antworten & Lösungen</h3>
      ${renderEnglishSwitch('switch-results-english')}
    </div>
    <div class="review-list">
      ${review.map(({ q, userAnswer, userOpt, correctOpt, isCorrect }, i) => `
        <div class="review-item ${isCorrect ? 'correct' : 'incorrect'}">
          <div class="review-header">
            <span class="review-q-num">Frage ${q.id}</span>
            <span class="review-status ${isCorrect ? 'ok' : 'fail'}">${isCorrect ? '✓ Richtig' : '✗ Falsch'}</span>
          </div>
          <div class="review-question">
            ${escapeHtml(q.text)}
            ${renderInlineTranslation(getTranslation(q))}
          </div>
          <div class="review-answers">
            <div class="review-answer-row yours ${isCorrect ? '' : 'wrong'}">
              <strong>Deine Antwort:</strong> ${userOpt ? `${userOpt.letter}) ${escapeHtml(userOpt.text)}${renderInlineTranslation(getTranslation(userOpt))}` : '—'}
            </div>
            ${!isCorrect ? `
              <div class="review-answer-row correct-ans">
                <strong>Richtige Antwort:</strong> ${correctOpt.letter}) ${escapeHtml(correctOpt.text)}${renderInlineTranslation(getTranslation(correctOpt))}
              </div>
            ` : ''}
          </div>
        </div>
      `).join('')}
    </div>
  `;

  document.getElementById('btn-retry').addEventListener('click', () => startQuiz(currentSet.id));
  document.getElementById('btn-back').addEventListener('click', showHome);
  bindEnglishSwitch('switch-results-english', showResults);
}

init();
