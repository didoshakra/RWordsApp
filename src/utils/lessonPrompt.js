// src/utils/lessonPrompt.js
// Збирає текстовий промпт для діалогу за уроком: тема, слова, правила.
// Результат передається в будь-якого асистента (через системне «Поділитися»).

const MAX_WORDS = 40; // ліміт слів у промпті
const MAX_RULE_ROWS = 30; // ліміт рядків таблиці одного правила

const LANG_NAMES = {
  'en-GB': 'англійська (британська)',
  'en-US': 'англійська (американська)',
  'uk-UA': 'українська',
  'de-DE': 'німецька',
  'pl-PL': 'польська',
  'fr-FR': 'французька',
  'es-ES': 'іспанська',
  'it-IT': 'італійська',
};

const langName = code => LANG_NAMES[code] || code || 'англійська';

// content_json = {columns: [...], rows: [[...], ...]} -> текстова таблиця
const ruleToText = rule => {
  let content;
  try {
    content = JSON.parse(rule.content_json);
  } catch (e) {
    return '(не вдалося прочитати правило)';
  }
  const columns = content?.columns || [];
  const rows = content?.rows || [];
  const lines = [];
  if (columns.length) lines.push(columns.join(' | '));
  rows.slice(0, MAX_RULE_ROWS).forEach(r => lines.push(r.join(' | ')));
  if (rows.length > MAX_RULE_ROWS) {
    lines.push(`... (ще рядків: ${rows.length - MAX_RULE_ROWS})`);
  }
  return lines.join('\n');
};

// Слова: перевага невивченим (know = 0), не більше MAX_WORDS.
// Рядок: «слово мовою практики — переклад» (колонка translation = мова практики).
const wordsToLines = words => {
  const unknown = words.filter(w => !w.know);
  const pool = unknown.length > 0 ? unknown : words;
  return pool.slice(0, MAX_WORDS).map(w => {
    const word = (w.word || '').trim();
    const translation = (w.translation || '').trim();
    return word && translation
      ? `${translation} — ${word}`
      : word || translation;
  });
};

export const buildLessonPrompt = ({
  lesson,
  words = [],
  rules = [],
  practiceLang = 'en-GB',
}) => {
  const parts = [];

  parts.push(
    `Ти мій співрозмовник для практики мови: ${langName(practiceLang)}.`,
    'Веди розмову за темою нижченаведеного уроку, ставлячи короткі запитання й чекаючи моїх відповідей.',
    "Використовуй слова зі списку й спонукай мене їх вживати. Якщо роблю помилку, виправляй м'яко: дай правильний варіант і коротко поясни українською, за потреби з посиланням на правило. Після пояснення продовжуй розмову.",
    'Говори простими реченнями рівня мого уроку. Починай першим із короткого привітання й першого запитання.',
    '',
    `УРОК: ${lesson.title || ''}`,
  );

  if (lesson.description && lesson.description.trim()) {
    parts.push(`Опис: ${lesson.description.trim()}`);
  }

  const wordLines = wordsToLines(words);
  if (wordLines.length > 0) {
    parts.push('', 'СЛОВА (слово мовою практики — переклад):');
    wordLines.forEach(l => parts.push(`- ${l}`));
  }

  if (rules.length > 0) {
    parts.push('', 'ПРАВИЛА:');
    rules.forEach(rule => {
      parts.push('', `Правило: ${rule.title || ''}`, ruleToText(rule));
    });
  }

  return parts.join('\n');
};
