// dbConfig.js//db.transaction
import SQLite from 'react-native-sqlite-2';
import RNFS from 'react-native-fs';
import {Platform, ToastAndroid} from 'react-native';
import {generateUuid} from '@/db/uuid';

let db = null;
const DB_NAME = 'WordsDatabase.db';
const dbPath = `${RNFS.DocumentDirectoryPath}/${DB_NAME}`;

// === ВІДКРИТТЯ БАЗИ ДАНИХ ===
const openDatabase = () => {
  if (!db) {
    db = SQLite.openDatabase(DB_NAME, '1.0', '', 1);
    db.transaction(tx => {
      tx.executeSql(
        'PRAGMA foreign_keys = ON;',
        [],
        () => console.log('Foreign key constraints enabled'),
        (_, err) => console.log('Foreign key error:', err),
      );
    });
    console.log('Базу даних відкрито');
  }
  return db;
};

// === ПОВТОРНЕ ВІДКРИТТЯ (після видалення) ===
const reopenDatabase = () => {
  db = null;
  return openDatabase();
};

// === МІГРАЦІЯ НОТАТОК (поля для синхронізації) ===
const execSql = (sql, params = []) =>
  new Promise((resolve, reject) => {
    openDatabase().transaction(
      tx => {
        tx.executeSql(
          sql,
          params,
          (_, results) => resolve(results),
          (_, error) => {
            reject(error);
            return false;
          },
        );
      },
      error => reject(error),
    );
  });

const NOTE_SYNC_COLUMNS = [
  ['uuid', 'TEXT'],
  ['origin', "TEXT DEFAULT 'app'"],
  ['updated_at', 'INTEGER'],
  ['deleted_at', 'INTEGER'],
  ['synced_at', 'INTEGER'],
];

const migrateNotesSync = async () => {
  for (const table of ['note_themes', 'notes']) {
    const info = await execSql(`PRAGMA table_info(${table})`);
    const have = [];
    for (let i = 0; i < info.rows.length; i++) {
      have.push(info.rows.item(i).name);
    }
    const cols =
      table === 'note_themes'
        ? [
            ...NOTE_SYNC_COLUMNS,
            ['flag', 'INTEGER DEFAULT 0'],
            ['comment', "TEXT DEFAULT ''"],
          ]
        : [...NOTE_SYNC_COLUMNS, ['done', 'INTEGER DEFAULT 0']];
    for (const [col, def] of cols) {
      if (!have.includes(col)) {
        await execSql(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
        console.log(`➕ ${table}.${col} додано`);
      }
    }
    const rows = await execSql(
      `SELECT id FROM ${table} WHERE uuid IS NULL OR uuid = ''`,
    );
    for (let i = 0; i < rows.rows.length; i++) {
      await execSql(`UPDATE ${table} SET uuid = ? WHERE id = ?`, [
        generateUuid(),
        rows.rows.item(i).id,
      ]);
    }
    await execSql(
      `UPDATE ${table} SET updated_at = ? WHERE updated_at IS NULL`,
      [Date.now()],
    );
    await execSql(
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_${table}_uuid ON ${table}(uuid)`,
    );
  }
};

// === ІНІЦІАЛІЗАЦІЯ БАЗИ ДАНИХ ===
// Усі таблиці застосунку створюються тут (CREATE IF NOT EXISTS, без DROP).
// Схема без міграцій: для зміни схеми — resetDatabase().
// Порядок важливий через FK: sections → topics → words → notes → rules → lessons → lesson_*.
const initializeDatabase = () =>
  new Promise((resolve, reject) => {
    const db = openDatabase();
    db.transaction(
      tx => {
        // idweb — id запису на сайті (Postgres). NULL = запис створено локально.
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS sections (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            link TEXT DEFAULT '',
            idweb INTEGER,
            pn INTEGER DEFAULT 0,
            name TEXT
          )
        `);

        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS topics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            idweb INTEGER,
            pn INTEGER DEFAULT 0,
            name TEXT,
            section_id INTEGER,
            link TEXT DEFAULT '',
            FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE
          )
        `);

        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS words (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            idweb INTEGER,
            pn INTEGER DEFAULT 0,
            topic_id INTEGER,
            word TEXT,
            translation TEXT DEFAULT '',
            know INTEGER DEFAULT 0,
            img TEXT DEFAULT '',
            group_key TEXT DEFAULT '',
            type TEXT DEFAULT '',
            FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
          )
        `);

        // --- Нотатки (окремі від sections/topics/words) ---
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS note_section (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pn INTEGER DEFAULT 0,
            name TEXT UNIQUE DEFAULT ''
          )
        `);

        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS note_themes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pn INTEGER DEFAULT 0,
            section_id INTEGER NOT NULL,
            name TEXT DEFAULT '',
            uuid TEXT,
            origin TEXT DEFAULT 'app',
            updated_at INTEGER,
            deleted_at INTEGER,
            synced_at INTEGER,
            flag INTEGER DEFAULT 0,
            comment TEXT DEFAULT '',
            FOREIGN KEY (section_id) REFERENCES note_section(id) ON DELETE CASCADE
          )
        `);

        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pn INTEGER DEFAULT 0,
            theme_id INTEGER NOT NULL,
            text TEXT DEFAULT '',
            uuid TEXT,
            origin TEXT DEFAULT 'app',
            updated_at INTEGER,
            deleted_at INTEGER,
            synced_at INTEGER,
            done INTEGER DEFAULT 0,
            FOREIGN KEY (theme_id) REFERENCES note_themes(id) ON DELETE CASCADE
          )
        `);

        // --- Правила (idweb = id правила на сайті) ---
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS rules (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            idweb INTEGER,
            pn INTEGER DEFAULT 0,
            title TEXT DEFAULT '',
            content_json TEXT DEFAULT '',
            priority INTEGER DEFAULT 0
          )
        `);

        // --- Уроки (status: planned / learning / done) ---
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS lessons (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            idweb INTEGER,
            pn INTEGER DEFAULT 0,
            title TEXT DEFAULT '',
            description TEXT DEFAULT '',
            status TEXT DEFAULT 'planned'
          )
        `);

        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS lesson_topics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            lesson_id INTEGER,
            topic_id INTEGER,
            pn INTEGER DEFAULT 0,
            FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
            FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE,
            UNIQUE(lesson_id, topic_id)
          )
        `);

        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS lesson_rules (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            lesson_id INTEGER,
            rule_id INTEGER,
            pn INTEGER DEFAULT 0,
            FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
            FOREIGN KEY (rule_id) REFERENCES rules(id) ON DELETE CASCADE,
            UNIQUE(lesson_id, rule_id)
          )
        `);

        // Унікальні індекси на idweb (NULL для локальних записів дозволено)
        ['sections', 'topics', 'words', 'rules', 'lessons'].forEach(table => {
          tx.executeSql(
            `CREATE UNIQUE INDEX IF NOT EXISTS idx_${table}_idweb ON ${table}(idweb)`,
          );
        });

        // Звичайні індекси
        tx.executeSql(
          `CREATE INDEX IF NOT EXISTS idx_words_topic_id ON words(topic_id)`,
        );
        tx.executeSql(
          `CREATE INDEX IF NOT EXISTS idx_notes_theme_id ON notes(theme_id)`,
        );
        tx.executeSql(
          `CREATE INDEX IF NOT EXISTS idx_note_themes_section_id ON note_themes(section_id)`,
        );
        tx.executeSql(
          `CREATE INDEX IF NOT EXISTS idx_lesson_topics_lesson_id ON lesson_topics(lesson_id)`,
        );
        tx.executeSql(
          `CREATE INDEX IF NOT EXISTS idx_lesson_rules_lesson_id ON lesson_rules(lesson_id)`,
        );
      },
      error => {
        console.log('❌ Помилка створення таблиць:', error);
        reject(error);
      },
      () => {
        console.log('✅ Усі таблиці та індекси створені (якщо не існували)');
        migrateNotesSync()
          .then(() => {
            console.log('✅ Міграція нотаток виконана');
            resolve();
          })
          .catch(error => {
            console.log('❌ Помилка міграції нотаток:', error);
            reject(error);
          });
      },
    );
  });

// === ВИДАЛЕННЯ ТАБЛИЦІ ===
const dropTable = tableName => {
  const db = openDatabase();
  db.transaction(tx => {
    tx.executeSql(
      `DROP TABLE IF EXISTS ${tableName}`,
      [],
      () => console.log(`Таблиця ${tableName} видалена`),
      (_, err) => console.log(`Помилка видалення таблиці ${tableName}:`, err),
    );
  });
};

// === ВИДАЛЕННЯ БАЗИ ДАНИХ ===
const deleteDatabase = async () => {
  //   const dbPath = `${RNFS.DocumentDirectoryPath}/${DB_NAME}`;
  try {
    const exists = await RNFS.exists(dbPath);
    if (exists) {
      await RNFS.unlink(dbPath);
      console.log('Базу даних видалено');
    } else {
      console.log('Файл бази даних не існує');
    }
    db = null;
  } catch (error) {
    console.log('Помилка при видаленні бази даних:', error);
  }
};

// === СКИНУТИ БАЗУ ДАНИХ ===
const resetDatabase = async () => {
  try {
    await deleteDatabase();

    // const dbPath = `${RNFS.DocumentDirectoryPath}/${DB_NAME}`;
    const exists = await RNFS.exists(dbPath);
    if (exists) {
      console.log('❌ База даних не була видалена!');
      return;
    }

    console.log('✅ Базу даних видалено, починаємо відновлення...');
    reopenDatabase();
    await initializeDatabase();
    console.log('✅ База даних відновлена та ініціалізована');
  } catch (error) {
    console.log('❌ Помилка при скиданні бази даних:', error);
  }
};

// === КОПІЮВАННЯ З assets → внутрішня директорія ===
const copyDbFromAssets = async () => {
  if (__DEV__) return;
  //   const dbPath = `${RNFS.DocumentDirectoryPath}/${DB_NAME}`;
  const exists = await RNFS.exists(dbPath);
  if (exists) {
    console.log('База вже існує, копіювання не потрібне');
    return;
  }

  try {
    const sourcePath =
      Platform.OS === 'android' ? DB_NAME : `${RNFS.MainBundlePath}/${DB_NAME}`;

    await RNFS.copyFileAssets(sourcePath, dbPath);
    console.log('Базу скопійовано з assets до внутрішньої директорії');
  } catch (err) {
    console.log('Помилка копіювання з assets:', err);
  }
};

// === Перевірка існування БД і таблиці ===
export const databaseExists = async () => {
  try {
    // 1️⃣ Перевіряємо, чи існує файл БД
    const fileExists = await RNFS.exists(dbPath);
    if (!fileExists) {
      console.log('❌ Файл БД не знайдено:', dbPath);
      return false;
    }

    // 2️⃣ Файл є, але перевіримо хоча б мінімальну таблицю (без створення файлу)
    // Для цього відкриваємо DB в read-only режимі
    return new Promise(resolve => {
      const SQLite = require('react-native-sqlite-2'); // або SQLite із dbConfig
      const db = SQLite.openDatabase(
        {name: DB_NAME, location: 'default', readOnly: true}, // важливо readOnly
        () => {
          db.transaction(tx => {
            tx.executeSql(
              "SELECT name FROM sqlite_master WHERE type='table' AND name='words';",
              [],
              (tx, results) => resolve(results.rows.length > 0),
              () => resolve(false),
            );
          });
        },
        err => {
          console.log('❌ Не вдалося відкрити БД у read-only:', err);
          resolve(false);
        },
      );
    });
  } catch (e) {
    console.log('❌ Помилка перевірки БД:', e);
    return false;
  }
};

// === КОПІЮВАННЯ З DocumentDirectoryPath → Download ===
const copyDatabaseToDownload = async () => {
  //   const dbPath = `${RNFS.DocumentDirectoryPath}/${DB_NAME}`;
  const targetPath = `${RNFS.DownloadDirectoryPath}/${DB_NAME}`;
  try {
    const dbExists = await RNFS.exists(dbPath);
    if (!dbExists) {
      console.log('⚠️ Файл БД для копіювання не знайдено:', dbPath);
      return;
    }

    const exists = await RNFS.exists(targetPath);
    if (exists) {
      await RNFS.unlink(targetPath);
      console.log('🗑️ Старий файл видалено');
    }

    await RNFS.copyFile(dbPath, targetPath);
    console.log('✅ БД скопійовано в Download');
    ToastAndroid.show('✅ БД скопійовано в Download', ToastAndroid.SHORT);
  } catch (e) {
    console.log('❌ Помилка копіювання БД:', e);
    ToastAndroid.show('❌ Помилка копіювання БД', ToastAndroid.LONG);
  }
};

// === КОПІЮВАННЯ З Download → внутрішня директорія ===
const copyDatabaseFromDownload = async () => {
  const sourcePath = `${RNFS.DownloadDirectoryPath}/${DB_NAME}`;
  const targetPath = `/data/user/0/com.<name_your_package>/databases/${DB_NAME}`;

  try {
    const sourceExists = await RNFS.exists(sourcePath);
    if (!sourceExists) {
      console.log('⚠️ Файл БД у Download не знайдено. Копіювання скасовано.');
      return;
    }

    const fileInfo = await RNFS.stat(sourcePath);
    if (fileInfo.size === 0) {
      console.log('⚠️ Файл БД порожній. Копіювання скасовано.');
      return;
    }

    await RNFS.copyFile(sourcePath, targetPath);
    console.log('✅ БД скопійовано з Download у DocumentDirectoryPath');
    ToastAndroid.show('✅ БД скопійовано з Download', ToastAndroid.SHORT);
  } catch (e) {
    console.log('❌ Помилка копіювання БД:', e);
    ToastAndroid.show('❌ Помилка копіювання БД', ToastAndroid.LONG);
  }
};

// === ЕКСПОРТ ===
export {
  openDatabase,
  reopenDatabase,
  initializeDatabase,
  dropTable,
  deleteDatabase,
  resetDatabase,
  copyDbFromAssets,
  copyDatabaseToDownload,
  copyDatabaseFromDownload,
};
