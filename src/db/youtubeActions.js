// src/db/youtubeActions.js
// Збереження з YouTube: відео = тема з link, речення = записи в цій темі.
import {openDatabase} from '@/db/dbConfig';

const SECTION_NAME = 'YouTube';

const execSql = (sql, params = []) =>
  new Promise((resolve, reject) => {
    openDatabase().transaction(
      tx => {
        tx.executeSql(
          sql,
          params,
          (_, result) => resolve(result),
          (_, error) => {
            reject(error);
            return false;
          },
        );
      },
      error => reject(error),
    );
  });

const getSectionId = async () => {
  const found = await execSql(
    'SELECT id FROM sections WHERE name = ? LIMIT 1',
    [SECTION_NAME],
  );
  if (found.rows.length) return found.rows.item(0).id;

  const max = await execSql('SELECT MAX(pn) AS pn FROM sections');
  const inserted = await execSql(
    'INSERT INTO sections (name, pn) VALUES (?, ?)',
    [SECTION_NAME, (max.rows.item(0).pn || 0) + 1],
  );
  return inserted.insertId;
};

// Тему шукаємо за посиланням, тож одне відео не дає двох тем
export const saveVideo = async (videoId, title) => {
  const link = `https://www.youtube.com/watch?v=${videoId}`;
  const found = await execSql('SELECT id FROM topics WHERE link = ? LIMIT 1', [
    link,
  ]);
  if (found.rows.length) {
    return {topicId: found.rows.item(0).id, created: false};
  }

  const sectionId = await getSectionId();
  // та сама форма назви, що на сайті: РРРРММДД-назва
  const now = new Date();
  const two = n => String(n).padStart(2, '0');
  const date = `${now.getFullYear()}${two(now.getMonth() + 1)}${two(
    now.getDate(),
  )}`;
  const max = await execSql(
    'SELECT MAX(pn) AS pn FROM topics WHERE section_id = ?',
    [sectionId],
  );
  const inserted = await execSql(
    'INSERT INTO topics (name, section_id, pn, link) VALUES (?, ?, ?, ?)',
    [
      `${date}-${title || videoId}`,
      sectionId,
      (max.rows.item(0).pn || 0) + 1,
      link,
    ],
  );
  return {topicId: inserted.insertId, created: true};
};

// Як на сайті: word = переклад українською, translation = оригінал.
// items: [{original, translated}]
export const saveSentences = async (videoId, title, items) => {
  const {topicId} = await saveVideo(videoId, title);
  const rows = await execSql(
    'SELECT translation FROM words WHERE topic_id = ?',
    [topicId],
  );
  const have = new Set();
  for (let i = 0; i < rows.rows.length; i++) {
    have.add((rows.rows.item(i).translation || '').trim().toLowerCase());
  }
  const max = await execSql(
    'SELECT MAX(pn) AS pn FROM words WHERE topic_id = ?',
    [topicId],
  );
  let pn = max.rows.item(0).pn || 0;
  let added = 0;
  for (const {original, translated} of items) {
    const key = original.trim().toLowerCase();
    if (have.has(key)) continue;
    await execSql(
      'INSERT INTO words (topic_id, word, translation, know, group_key, type, img, pn) VALUES (?, ?, ?, 0, ?, ?, ?, ?)',
      [topicId, translated.trim(), original.trim(), key, 'sentence', '', ++pn],
    );
    have.add(key);
    added++;
  }
  return {added, duplicates: items.length - added};
};

export const saveSentence = (videoId, title, original, translated) =>
  saveSentences(videoId, title, [{original, translated}]);
