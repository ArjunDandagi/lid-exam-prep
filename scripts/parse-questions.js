#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const outPath = path.join(__dirname, '../data/questions.json');
const input = fs.readFileSync(path.join(__dirname, '../test.md'), 'utf8');
const lines = input.split('\n');

const topics = {
  1: 'Grundrechte & Meinungsfreiheit',
  2: 'Grundrechte & Meinungsfreiheit',
  3: 'Staatsaufbau & Parlamentssystem',
  4: 'Staatsaufbau & Parlamentssystem',
  5: 'Parteien, Wahlen & EU',
  6: 'Parteien, Wahlen & EU',
  7: 'Demokratie & Parlament',
  8: 'Demokratie & Parlament',
  9: 'Gesellschaft, Bildung & Arbeitsrecht',
  10: 'Gesellschaft, Bildung & Arbeitsrecht',
  11: 'Jugendschutz, Tarifrecht & Wirtschaft',
  12: 'Jugendschutz, Tarifrecht & Wirtschaft',
  13: 'Deutsche Geschichte 1871–1945',
  14: 'Deutsche Geschichte 1871–1945',
  15: 'Nachkriegszeit, EU & Migration',
  16: 'Nachkriegszeit, EU & Migration',
  17: 'Bundeswehr, Recht & Datenschutz',
  18: 'Bundeswehr, Recht & Datenschutz',
  19: 'Umwelt, Soziales & EU-Institutionen',
  20: 'Umwelt, Soziales & EU-Institutionen',
  21: 'Verfassung, Kultur & Geografie',
  22: 'Verfassung, Kultur & Geografie',
  23: 'Geschichte DDR & Bildungssystem',
  24: 'Geschichte DDR & Bildungssystem',
  25: 'Sozialversicherung & Gleichstellung',
  26: 'Sozialversicherung & Gleichstellung',
  27: 'Familienrecht & Eigentumsrecht',
  28: 'Familienrecht & Eigentumsrecht',
  29: 'Verbraucherrecht & Kommunalverwaltung',
  30: 'Verbraucherrecht & Kommunalverwaltung',
  31: 'Berlin-spezifische Fragen',
};

const sets = [];
let currentSet = null;
let currentQuestion = null;

function loadExistingTranslations() {
  if (!fs.existsSync(outPath)) return { sets: new Map(), questions: new Map(), options: new Map() };

  const existing = JSON.parse(fs.readFileSync(outPath, 'utf8'));
  const translations = {
    sets: new Map(),
    questions: new Map(),
    options: new Map(),
  };

  for (const set of existing.sets || []) {
    if (set.translation) translations.sets.set(set.id, set.translation);

    for (const question of set.questions || []) {
      if (question.translation) translations.questions.set(question.id, question.translation);

      for (const option of question.options || []) {
        if (option.translation) {
          translations.options.set(`${question.id}:${option.letter}`, option.translation);
        }
      }
    }
  }

  return translations;
}

function flushQuestion() {
  if (!currentQuestion || !currentSet) return;
  currentSet.questions.push(currentQuestion);
  currentQuestion = null;
}

function flushSet() {
  flushQuestion();
  if (currentSet && currentSet.questions.length > 0) {
    sets.push(currentSet);
  }
  currentSet = null;
}

for (const line of lines) {
  const setMatch = line.match(/^📅 SET (\d+) — (.+)$/);
  if (setMatch) {
    flushSet();
    const setNum = parseInt(setMatch[1], 10);
    const subtitle = setMatch[2];
    currentSet = {
      id: setNum,
      title: `Set ${setNum}`,
      subtitle,
      topic: topics[setNum] || 'Allgemein',
      questions: [],
    };
    continue;
  }

  const qMatch = line.match(/^(\d+)\.\s+(.+)$/);
  if (qMatch && currentSet) {
    flushQuestion();
    currentQuestion = {
      id: parseInt(qMatch[1], 10),
      text: qMatch[2].trim(),
      options: [],
      correct: null,
    };
    continue;
  }

  const optMatch = line.match(/^(✅\s+)?([A-D])\)\s+(.+)$/);
  if (optMatch && currentQuestion) {
    const isCorrect = !!optMatch[1];
    const letter = optMatch[2];
    const text = optMatch[3].trim();
    currentQuestion.options.push({ letter, text });
    if (isCorrect) currentQuestion.correct = letter;
    continue;
  }

  if (line.startsWith('📚 Quick Reference')) break;
}

flushSet();

const translations = loadExistingTranslations();
for (const set of sets) {
  const setTranslation = translations.sets.get(set.id);
  if (setTranslation) set.translation = setTranslation;

  for (const question of set.questions) {
    const questionTranslation = translations.questions.get(question.id);
    if (questionTranslation) question.translation = questionTranslation;

    for (const option of question.options) {
      const optionTranslation = translations.options.get(`${question.id}:${option.letter}`);
      if (optionTranslation) option.translation = optionTranslation;
    }
  }
}

if (sets.length !== 31) {
  console.error(`Expected 31 sets, got ${sets.length}`);
  process.exit(1);
}

for (const set of sets) {
  if (set.questions.length !== 10) {
    console.error(`Set ${set.id} has ${set.questions.length} questions (expected 10)`);
    process.exit(1);
  }
  for (const q of set.questions) {
    if (!q.correct || q.options.length !== 4) {
      console.error(`Question ${q.id} invalid: correct=${q.correct}, options=${q.options.length}`);
      process.exit(1);
    }
  }
}

const output = {
  title: 'Leben in Deutschland (LiD) – Berlin',
  description: '310 Questions · 31 Daily Practice Sets',
  sets,
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(output, null, 2));
console.log(`Parsed ${sets.length} sets, ${sets.reduce((n, s) => n + s.questions.length, 0)} questions → ${outPath}`);
