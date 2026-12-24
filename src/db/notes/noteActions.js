// db/notes/noteActions.js
//
// react-native-sqlite-2 працює через callback-based транзакції:
//   db.transaction(tx => tx.executeSql(sql, params, onSuccess, onError))
// Тут це обгорнуто в проміси, щоб решта коду могла просто await-ити.
// Підключення (openDatabase) — спільне з dbConfig.js.
//
// Синхронізація: у note_themes і notes є uuid, origin ('app' | 'site'),
// updated_at, deleted_at, synced_at.
//  - Правити й видаляти можна лише записи з origin = 'app'.
//  - Видалення: якщо запис ніколи не відправляли (synced_at IS NULL) —
//    справжній DELETE; якщо відправляли — лише позначка deleted_at.
import {openDatabase} from '@/db/dbConfig';
import {generateUuid} from '@/db/uuid';

// ─── Низькорівнева проміс-обгортка над executeSql ──────────────────────────
const runSql = (sql, params = []) => {
  const db = openDatabase();
  return new Promise((resolve, reject) => {
    db.transaction(
      tx => {
        tx.executeSql(
          sql,
          params,
          (_, results) => resolve(results),
          (_, error) => {
            reject(error);
            return false; // не відкочувати всю транзакцію без потреби
          },
        );
      },
      error => reject(error),
    );
  });
};

const now = () => Date.now();

// Кидає помилку, якщо запису нема або він з сайту (лише для читання).
// Повертає рядок запису (id, origin, synced_at).
const assertOwn = async (table, id) => {
  const r = await runSql(
    `SELECT id, origin, synced_at FROM ${table} WHERE id = ? AND deleted_at IS NULL;`,
    [id],
  );
  if (!r.rows.length) throw new Error('Запис не знайдено');
  const row = r.rows.item(0);
  if (row.origin === 'site') {
    throw new Error('Цей запис створено на сайті, він лише для читання');
  }
  return row;
};

// ─── Section: "сьогодні" як ключ (формат YYYY-MM-DD, локальна дата) ─────────
const todayKey = () => {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Повертає id групи на сьогодні, створюючи її за потреби.
export const getOrCreateTodaySection = async () => {
  const name = todayKey();
  await runSql('INSERT OR IGNORE INTO note_section (name) VALUES (?);', [name]);
  const results = await runSql('SELECT id FROM note_section WHERE name = ?;', [
    name,
  ]);
  return results.rows.item(0).id;
};

// ─── Section (note_section) — ручне додавання/редагування ──────────────────
export const getAllNoteSections = async () => {
  const results = await runSql('SELECT * FROM note_section ORDER BY name ASC;');
  const sections = [];
  for (let i = 0; i < results.rows.length; i++)
    sections.push(results.rows.item(i));
  return sections;
};

export const createNoteSection = async name => {
  const maxPnResult = await runSql(
    'SELECT MAX(pn) as maxPn FROM note_section;',
  );
  const maxPn = maxPnResult.rows.item(0).maxPn;
  const newPn = maxPn != null ? maxPn + 1 : 1;

  const results = await runSql(
    'INSERT INTO note_section (name, pn) VALUES (?, ?);',
    [name.trim(), newPn],
  );
  return results.insertId;
};

export const updateNoteSection = async (sectionId, name) => {
  await runSql('UPDATE note_section SET name = ? WHERE id = ?;', [
    name.trim(),
    sectionId,
  ]);
};

// Видаляє всі свої теми групи за правилами видалення теми.
// Якщо в групі є теми з сайту — кидає помилку, нічого не видаляє.
// Повертає 'deleted' (групу видалено) або 'kept' (група лишилась,
// бо в ній є позначки видалення, ще не відправлені на сайт).
export const deleteNoteSection = async sectionId => {
  const themes = await runSql(
    'SELECT id, origin FROM note_themes WHERE section_id = ? AND deleted_at IS NULL;',
    [sectionId],
  );
  for (let i = 0; i < themes.rows.length; i++) {
    if (themes.rows.item(i).origin === 'site') {
      throw new Error('У групі є теми з сайту (лише для читання)');
    }
  }
  for (let i = 0; i < themes.rows.length; i++) {
    await deleteNoteTheme(themes.rows.item(i).id);
  }
  const left = await runSql(
    'SELECT COUNT(*) AS c FROM note_themes WHERE section_id = ?;',
    [sectionId],
  );
  if (left.rows.item(0).c > 0) return 'kept';
  await runSql('DELETE FROM note_section WHERE id = ?;', [sectionId]);
  return 'deleted';
};

// Чи є вже група з такою назвою (exceptId — id групи, яку редагуємо).
export const noteSectionNameExists = async (name, exceptId = null) => {
  const r = await runSql(
    'SELECT id FROM note_section WHERE name = ? AND id <> ? LIMIT 1;',
    [name.trim(), exceptId ?? -1],
  );
  return r.rows.length > 0;
};

// ─── Theme ──────────────────────────────────────────────────────────────
export const createNoteTheme = async (sectionId, themeName, comment = '') => {
  const maxPnResult = await runSql(
    'SELECT MAX(pn) as maxPn FROM note_themes WHERE section_id = ?;',
    [sectionId],
  );
  const maxPn = maxPnResult.rows.item(0).maxPn;
  const newPn = maxPn != null ? maxPn + 1 : 1;

  const results = await runSql(
    `INSERT INTO note_themes (section_id, name, comment, pn, uuid, origin, updated_at)
     VALUES (?, ?, ?, ?, ?, 'app', ?);`,
    [
      sectionId,
      themeName.trim(),
      (comment || '').trim(),
      newPn,
      generateUuid(),
      now(),
    ],
  );
  return results.insertId;
};

// Редагування теми: перейменування та/або перенесення в іншу групу.
// Якщо sectionId змінюється, pn НЕ перераховується під нову групу —
// за потреби відсортуй/переіндексуй через onSavePn у списку.
export const updateNoteTheme = async (themeId, sectionId, name, comment) => {
  await assertOwn('note_themes', themeId);
  if (comment === undefined) {
    await runSql(
      'UPDATE note_themes SET section_id = ?, name = ?, updated_at = ? WHERE id = ?;',
      [sectionId, name.trim(), now(), themeId],
    );
  } else {
    await runSql(
      'UPDATE note_themes SET section_id = ?, name = ?, comment = ?, updated_at = ? WHERE id = ?;',
      [sectionId, name.trim(), (comment || '').trim(), now(), themeId],
    );
  }
};

// Повертає 'deleted' (стерто повністю) або 'marked' (позначка deleted_at).
export const deleteNoteTheme = async themeId => {
  const theme = await assertOwn('note_themes', themeId);
  const sent = await runSql(
    'SELECT COUNT(*) AS c FROM notes WHERE theme_id = ? AND synced_at IS NOT NULL;',
    [themeId],
  );
  if (theme.synced_at == null && sent.rows.item(0).c === 0) {
    await runSql('DELETE FROM note_themes WHERE id = ?;', [themeId]); // каскадом і нотатки
    return 'deleted';
  }
  const t = now();
  await runSql('DELETE FROM notes WHERE theme_id = ? AND synced_at IS NULL;', [
    themeId,
  ]);
  await runSql(
    'UPDATE notes SET deleted_at = ?, updated_at = ? WHERE theme_id = ? AND deleted_at IS NULL;',
    [t, t, themeId],
  );
  await runSql(
    'UPDATE note_themes SET deleted_at = ?, updated_at = ? WHERE id = ?;',
    [t, t, themeId],
  );
  return 'marked';
};

export const getThemeById = async themeId => {
  const results = await runSql(
    'SELECT * FROM note_themes WHERE id = ? AND deleted_at IS NULL;',
    [themeId],
  );
  return results.rows.length ? results.rows.item(0) : null;
};

export const getThemesBySection = async sectionId => {
  const results = await runSql(
    'SELECT * FROM note_themes WHERE section_id = ? AND deleted_at IS NULL ORDER BY pn ASC;',
    [sectionId],
  );
  const themes = [];
  for (let i = 0; i < results.rows.length; i++)
    themes.push(results.rows.item(i));
  return themes;
};

// src/db/notes/noteActions.js
export const getLatestThemeBySection = async sectionId => {
  const results = await runSql(
    `SELECT * FROM note_themes WHERE section_id = ? AND deleted_at IS NULL AND COALESCE(origin, 'app') <> 'site' ORDER BY id DESC LIMIT 1;`,
    [sectionId],
  );
  return results.rows.length ? results.rows.item(0) : null;
};

// ─── Notes ──────────────────────────────────────────────────────────────
export const addNote = async (themeId, text) => {
  const th = await runSql(
    'SELECT origin FROM note_themes WHERE id = ? AND deleted_at IS NULL;',
    [themeId],
  );
  if (!th.rows.length || th.rows.item(0).origin === 'site') {
    throw new Error(
      'Нотатки можна додавати лише в теми, створені в застосунку',
    );
  }
  const maxPnResult = await runSql(
    'SELECT MAX(pn) as maxPn FROM notes WHERE theme_id = ?;',
    [themeId],
  );
  const maxPn = maxPnResult.rows.item(0).maxPn;
  const newPn = maxPn != null ? maxPn + 1 : 1;

  const results = await runSql(
    `INSERT INTO notes (theme_id, text, pn, uuid, origin, updated_at)
     VALUES (?, ?, ?, ?, 'app', ?);`,
    [themeId, text.trim(), newPn, generateUuid(), now()],
  );
  return results.insertId;
};

export const updateNote = async (noteId, text) => {
  await assertOwn('notes', noteId);
  await runSql('UPDATE notes SET text = ?, updated_at = ? WHERE id = ?;', [
    text.trim(),
    now(),
    noteId,
  ]);
};

// Повертає 'deleted' або 'marked'.
export const deleteNote = async noteId => {
  const note = await assertOwn('notes', noteId);
  if (note.synced_at == null) {
    await runSql('DELETE FROM notes WHERE id = ?;', [noteId]);
    return 'deleted';
  }
  const t = now();
  await runSql(
    'UPDATE notes SET deleted_at = ?, updated_at = ? WHERE id = ?;',
    [t, t, noteId],
  );
  return 'marked';
};

// Видалення кількох нотаток. Чужі (site) і неіснуючі пропускає.
// Повертає кількість видалених.
export const deleteNotes = async ids => {
  let count = 0;
  for (const id of ids) {
    try {
      await deleteNote(id);
      count++;
    } catch (e) {
      console.log('Нотатку не видалено:', id, e.message);
    }
  }
  return count;
};

export const getNotesByTheme = async themeId => {
  const results = await runSql(
    'SELECT * FROM notes WHERE theme_id = ? AND deleted_at IS NULL ORDER BY pn ASC;',
    [themeId],
  );
  const notes = [];
  for (let i = 0; i < results.rows.length; i++)
    notes.push(results.rows.item(i));
  return notes;
};

// Порядок локальний: updated_at не змінюємо.
export const updateNotesPn = async reindexedNotes => {
  for (const note of reindexedNotes) {
    await runSql('UPDATE notes SET pn = ? WHERE id = ?;', [note.pn, note.id]);
  }
};

// Перемикає зірку теми; updated_at оновлюється, щоб зміна дійшла до сайту.
export const toggleThemeFlag = async themeId => {
  await assertOwn('note_themes', themeId);
  await runSql(
    'UPDATE note_themes SET flag = 1 - COALESCE(flag, 0), updated_at = ? WHERE id = ?;',
    [now(), themeId],
  );
};

// Перемикає «зроблено»; updated_at оновлюється, щоб зміна дійшла до сайту.
export const toggleNoteDone = async noteId => {
  await assertOwn('notes', noteId);
  await runSql(
    'UPDATE notes SET done = 1 - COALESCE(done, 0), updated_at = ? WHERE id = ?;',
    [now(), noteId],
  );
};
// ─── Синхронізація із сайтом ────────────────────────────────────────────

// Свої нові й змінені записи (разом із позначками видалення).
export const collectNotesToPush = async () => {
  const th = await runSql(
    `SELECT t.uuid, t.name, t.comment, t.flag, t.pn, t.updated_at, t.deleted_at,
            s.name AS section_name
     FROM note_themes t JOIN note_section s ON s.id = t.section_id
     WHERE t.origin = 'app' AND (t.synced_at IS NULL OR t.updated_at > t.synced_at);`,
  );
  const nt = await runSql(
    `SELECT n.uuid, n.text, n.done, n.pn, n.updated_at, n.deleted_at,
            t.uuid AS theme_uuid
     FROM notes n JOIN note_themes t ON t.id = n.theme_id
     WHERE n.origin = 'app' AND (n.synced_at IS NULL OR n.updated_at > n.synced_at);`,
  );
  const themes = [];
  for (let i = 0; i < th.rows.length; i++) themes.push(th.rows.item(i));
  const notes = [];
  for (let i = 0; i < nt.rows.length; i++) notes.push(nt.rows.item(i));
  return {themes, notes};
};

// Після відповіді сайту: підтверджені записи позначаємо відправленими,
// підтверджені видалення стираємо остаточно.
export const markNotesPushed = async (done, payload) => {
  const okN = new Set(done?.notes || []);
  const okT = new Set(done?.themes || []);
  const c = {notes: 0, themes: 0};
  for (const n of payload?.notes || []) {
    if (!okN.has(n.uuid)) continue;
    if (n.deleted_at) {
      await runSql('DELETE FROM notes WHERE uuid = ?;', [n.uuid]);
    } else {
      await runSql('UPDATE notes SET synced_at = ? WHERE uuid = ?;', [
        n.updated_at,
        n.uuid,
      ]);
    }
    c.notes++;
  }
  for (const t of payload?.themes || []) {
    if (!okT.has(t.uuid)) continue;
    if (t.deleted_at) {
      await runSql(
        'DELETE FROM notes WHERE theme_id = (SELECT id FROM note_themes WHERE uuid = ?);',
        [t.uuid],
      );
      await runSql('DELETE FROM note_themes WHERE uuid = ?;', [t.uuid]);
    } else {
      await runSql('UPDATE note_themes SET synced_at = ? WHERE uuid = ?;', [
        t.updated_at,
        t.uuid,
      ]);
    }
    c.themes++;
  }
  return c;
};

const ensureSectionByName = async name => {
  await runSql('INSERT OR IGNORE INTO note_section (name) VALUES (?);', [name]);
  const r = await runSql('SELECT id FROM note_section WHERE name = ?;', [name]);
  return r.rows.item(0).id;
};

// Записи з сайту: додаємо/оновлюємо, а копії, яких на сайті вже нема, прибираємо.
export const applyNotesPull = async data => {
  const themes = data?.themes || [];
  const notes = data?.notes || [];
    const res = {
      themes: {added: 0, updated: 0, removed: 0},
      notes: {added: 0, updated: 0, removed: 0},
    };

  for (const t of themes) {
    if (!t.uuid || !t.section_name) continue;
    const sid = await ensureSectionByName(t.section_name);
    const ex = await runSql(
      'SELECT id, origin, updated_at FROM note_themes WHERE uuid = ?;',
      [t.uuid],
    );
    if (!ex.rows.length) {
      await runSql(
        `INSERT INTO note_themes
           (section_id, name, comment, flag, pn, uuid, origin, updated_at, synced_at)
         VALUES (?, ?, ?, ?, ?, ?, 'site', ?, ?);`,
        [
          sid,
          t.name || '',
          t.comment || '',
          t.flag ? 1 : 0,
          t.pn || 0,
          t.uuid,
          t.updated_at,
          t.updated_at,
        ],
      );
      res.themes.added++;
    } else {
      const row = ex.rows.item(0);
      if (row.origin === 'site' && t.updated_at > (row.updated_at || 0)) {
        await runSql(
          `UPDATE note_themes
           SET section_id = ?, name = ?, comment = ?, flag = ?, updated_at = ?, synced_at = ?
           WHERE id = ?;`,
          [
            sid,
            t.name || '',
            t.comment || '',
            t.flag ? 1 : 0,
            t.updated_at,
            t.updated_at,
            row.id,
          ],
        );
        res.themes.updated++;
      }
    }
  }

  for (const n of notes) {
    if (!n.uuid || !n.theme_uuid) continue;
    const th = await runSql('SELECT id FROM note_themes WHERE uuid = ?;', [
      n.theme_uuid,
    ]);
    if (!th.rows.length) continue;
    const themeId = th.rows.item(0).id;
    const ex = await runSql(
      'SELECT id, origin, updated_at FROM notes WHERE uuid = ?;',
      [n.uuid],
    );
    if (!ex.rows.length) {
      await runSql(
        `INSERT INTO notes
           (theme_id, text, done, pn, uuid, origin, updated_at, synced_at)
         VALUES (?, ?, ?, ?, ?, 'site', ?, ?);`,
        [
          themeId,
          n.text || '',
          n.done ? 1 : 0,
          n.pn || 0,
          n.uuid,
          n.updated_at,
          n.updated_at,
        ],
      );
      res.notes.added++;
    } else {
      const row = ex.rows.item(0);
      if (row.origin === 'site' && n.updated_at > (row.updated_at || 0)) {
        await runSql(
          `UPDATE notes SET theme_id = ?, text = ?, done = ?, updated_at = ?, synced_at = ?
           WHERE id = ?;`,
          [
            themeId,
            n.text || '',
            n.done ? 1 : 0,
            n.updated_at,
            n.updated_at,
            row.id,
          ],
        );
        res.notes.updated++;
      }
    }
  }

  // Дзеркало: локальні копії з сайту, яких там більше нема
  const keepN = new Set(notes.map(n => n.uuid));
  const keepT = new Set(themes.map(t => t.uuid));
  const ln = await runSql("SELECT uuid FROM notes WHERE origin = 'site';");
  for (let i = 0; i < ln.rows.length; i++) {
    const u = ln.rows.item(i).uuid;
    if (!keepN.has(u)) {
      await runSql('DELETE FROM notes WHERE uuid = ?;', [u]);
      res.notes.removed++;
    }
  }

  const lt = await runSql("SELECT uuid FROM note_themes WHERE origin = 'site';");
  for (let i = 0; i < lt.rows.length; i++) {
    const u = lt.rows.item(i).uuid;
    if (!keepT.has(u)) {
      await runSql(
        'DELETE FROM notes WHERE theme_id = (SELECT id FROM note_themes WHERE uuid = ?);',
        [u],
      );
      await runSql('DELETE FROM note_themes WHERE uuid = ?;', [u]);
      res.themes.removed++;
    }
  }
  return res;
};
