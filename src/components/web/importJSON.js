// src/components/web/importJSON.js
// Імпорт payload із сайту (/api/export) у локальну SQLite. Усе за idweb.
// Порядок: секції, теми, слова, правила, уроки, lesson_topics, lesson_rules.
// Контент (секції, теми, слова, правила) оновлюється; слова: know не чіпаємо.
// Правила: pn лишається локальний, нові отримують MAX(pn)+1.
// Уроки: наявний (за idweb) не змінюється; новий створюється зі статусом із сайту.
// Зв'язки уроків: INSERT OR IGNORE (нічого не видаляється), нові в кінець (MAX(pn)+1).
// Колбеки: onDone(counts) після успішної транзакції, onError(error) при помилці.
import {openDatabase} from '../../db/dbConfig';

const LESSON_STATUSES = ['planned', 'learning', 'done'];

const byPn = (a, b) => (a.pn || 0) - (b.pn || 0);

export const importJSON = (payload, onDone, onError) => {
  const db = openDatabase();

  // Старий schemaVersion: 1 не має rules, lessons, lesson_*
  const sections = payload.sections || [];
  const topics = payload.topics || [];
  const words = payload.words || [];
  const rules = payload.rules || [];
  const lessons = payload.lessons || [];
  const lessonTopics = [...(payload.lesson_topics || [])].sort(byPn);
  const lessonRules = [...(payload.lesson_rules || [])].sort(byPn);

  const counts = {
    sections: 0, // нових секцій
    topics: 0, // нових тем
    words: 0, // нових слів
    wordsUpdated: 0,
    wordsSkipped: 0, // слова без знайденої теми
    rules: 0, // нових правил
    rulesUpdated: 0,
    lessons: 0, // нових уроків
    lessonsExisting: 0, // уроків, що вже є (пропущені)
    topicLinks: 0, // доданих тем в уроки
    ruleLinks: 0, // доданих правил в уроки
    linksSkipped: 0, // зв'язків, де не знайдено урок, тему чи правило
  };

  const cache = {sections: {}, topics: {}, rules: {}, lessons: {}};

  db.transaction(
    tx => {
      // --- Допоміжні функції ---
      const each = (arr, fn, done, i = 0) => {
        if (i >= arr.length) {
          done();
          return;
        }
        fn(arr[i], () => each(arr, fn, done, i + 1));
      };

      // Локальний id за idweb (з кешу або з бази); null, якщо немає
      const findId = (table, idweb, cb) => {
        if (idweb == null) {
          cb(null);
          return;
        }
        if (cache[table][idweb] != null) {
          cb(cache[table][idweb]);
          return;
        }
        tx.executeSql(
          `SELECT id FROM ${table} WHERE idweb = ?`,
          [idweb],
          (_, res) => {
            const id = res.rows.length > 0 ? res.rows.item(0).id : null;
            if (id != null) cache[table][idweb] = id;
            cb(id);
          },
        );
      };

      // MAX(pn)+1 для таблиці (де за потреби WHERE lesson_id = ?)
      const nextPn = (table, lessonId, cb) => {
        const sql =
          lessonId != null
            ? `SELECT MAX(pn) AS maxPn FROM ${table} WHERE lesson_id = ?`
            : `SELECT MAX(pn) AS maxPn FROM ${table}`;
        tx.executeSql(sql, lessonId != null ? [lessonId] : [], (_, res) => {
          const maxPn = res.rows.item(0).maxPn;
          cb(maxPn != null ? maxPn + 1 : 1);
        });
      };

      // --- Секції ---
      function importSections() {
        each(
          sections,
          (s, next) => {
            findId('sections', s.id, id => {
              if (id != null) {
                tx.executeSql(
                  'UPDATE sections SET name = ?, link = ?, pn = ? WHERE id = ?',
                  [s.name, s.link || '', s.pn || 0, id],
                  () => next(),
                );
              } else {
                tx.executeSql(
                  'INSERT INTO sections (idweb, name, pn, link) VALUES (?, ?, ?, ?)',
                  [s.id, s.name, s.pn || 0, s.link || ''],
                  (_, ins) => {
                    cache.sections[s.id] = ins.insertId;
                    counts.sections++;
                    next();
                  },
                );
              }
            });
          },
          importTopics,
        );
      }

      // --- Теми ---
      function importTopics() {
        each(
          topics,
          (t, next) => {
            findId('sections', t.section_id, sectionId => {
              findId('topics', t.id, id => {
                if (id != null) {
                  tx.executeSql(
                    'UPDATE topics SET name = ?, section_id = ?, link = ?, pn = ? WHERE id = ?',
                    [t.name, sectionId, t.link || '', t.pn || 0, id],
                    () => next(),
                  );
                } else {
                  tx.executeSql(
                    'INSERT INTO topics (idweb, name, section_id, pn, link) VALUES (?, ?, ?, ?, ?)',
                    [t.id, t.name, sectionId, t.pn || 0, t.link || ''],
                    (_, ins) => {
                      cache.topics[t.id] = ins.insertId;
                      counts.topics++;
                      next();
                    },
                  );
                }
              });
            });
          },
          importWords,
        );
      }

      // --- Слова (know не чіпаємо) ---
      function importWords() {
        each(
          words,
          (w, next) => {
            findId('topics', w.topic_id, topicId => {
              if (topicId == null) {
                counts.wordsSkipped++;
                next();
                return;
              }
              tx.executeSql(
                'SELECT id FROM words WHERE idweb = ?',
                [w.id],
                (_, res) => {
                  if (res.rows.length > 0) {
                    tx.executeSql(
                      `UPDATE words SET word = ?, translation = ?, img = ?, group_key = ?,
                         type = ?, topic_id = ?, pn = ? WHERE id = ?`,
                      [
                        w.word,
                        w.translation || '',
                        w.img || '',
                        w.group_key || '',
                        w.type || '',
                        topicId,
                        w.pn || 0,
                        res.rows.item(0).id,
                      ],
                      () => {
                        counts.wordsUpdated++;
                        next();
                      },
                    );
                  } else {
                    tx.executeSql(
                      `INSERT INTO words (idweb, word, translation, img, group_key, type, topic_id, pn)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                      [
                        w.id,
                        w.word,
                        w.translation || '',
                        w.img || '',
                        w.group_key || '',
                        w.type || '',
                        topicId,
                        w.pn || 0,
                      ],
                      () => {
                        counts.words++;
                        next();
                      },
                    );
                  }
                },
              );
            });
          },
          importRules,
        );
      }

      // --- Правила (pn наявних лишається локальний) ---
      function importRules() {
        each(
          rules,
          (r, next) => {
            const content =
              typeof r.content_json === 'string'
                ? r.content_json
                : JSON.stringify(r.content_json ?? '');
            const priority = r.priority ? 1 : 0;
            findId('rules', r.id, id => {
              if (id != null) {
                tx.executeSql(
                  'UPDATE rules SET title = ?, priority = ?, content_json = ? WHERE id = ?',
                  [r.title || '', priority, content, id],
                  () => {
                    counts.rulesUpdated++;
                    next();
                  },
                );
              } else {
                nextPn('rules', null, pn => {
                  tx.executeSql(
                    `INSERT INTO rules (idweb, pn, title, priority, content_json)
                     VALUES (?, ?, ?, ?, ?)`,
                    [r.id, pn, r.title || '', priority, content],
                    (_, ins) => {
                      cache.rules[r.id] = ins.insertId;
                      counts.rules++;
                      next();
                    },
                  );
                });
              }
            });
          },
          importLessons,
        );
      }

      // --- Уроки (наявний не змінюється) ---
      function importLessons() {
        each(
          lessons,
          (l, next) => {
            findId('lessons', l.id, id => {
              if (id != null) {
                counts.lessonsExisting++;
                next();
                return;
              }
              const status = LESSON_STATUSES.includes(l.status)
                ? l.status
                : 'planned';
              nextPn('lessons', null, pn => {
                tx.executeSql(
                  `INSERT INTO lessons (idweb, pn, title, description, status)
                   VALUES (?, ?, ?, ?, ?)`,
                  [l.id, pn, l.title || '', l.description || '', status],
                  (_, ins) => {
                    cache.lessons[l.id] = ins.insertId;
                    counts.lessons++;
                    next();
                  },
                );
              });
            });
          },
          importLessonTopics,
        );
      }

      // --- Теми в уроках (INSERT OR IGNORE, нові в кінець) ---
      function importLessonTopics() {
        each(
          lessonTopics,
          (lt, next) => {
            findId('lessons', lt.lesson_id, lessonId => {
              findId('topics', lt.topic_id, topicId => {
                if (lessonId == null || topicId == null) {
                  counts.linksSkipped++;
                  next();
                  return;
                }
                nextPn('lesson_topics', lessonId, pn => {
                  tx.executeSql(
                    'INSERT OR IGNORE INTO lesson_topics (lesson_id, topic_id, pn) VALUES (?, ?, ?)',
                    [lessonId, topicId, pn],
                    (_, ins) => {
                      if (ins.rowsAffected > 0) counts.topicLinks++;
                      next();
                    },
                  );
                });
              });
            });
          },
          importLessonRules,
        );
      }

      // --- Правила в уроках (INSERT OR IGNORE, нові в кінець) ---
      function importLessonRules() {
        each(
          lessonRules,
          (lr, next) => {
            findId('lessons', lr.lesson_id, lessonId => {
              findId('rules', lr.rule_id, ruleId => {
                if (lessonId == null || ruleId == null) {
                  counts.linksSkipped++;
                  next();
                  return;
                }
                nextPn('lesson_rules', lessonId, pn => {
                  tx.executeSql(
                    'INSERT OR IGNORE INTO lesson_rules (lesson_id, rule_id, pn) VALUES (?, ?, ?)',
                    [lessonId, ruleId, pn],
                    (_, ins) => {
                      if (ins.rowsAffected > 0) counts.ruleLinks++;
                      next();
                    },
                  );
                });
              });
            });
          },
          () => {},
        );
      }

      // --- Починаємо імпорт ---
      importSections();
    },
    error => {
      console.error('Помилка імпорту JSON:', error);
      if (typeof onError === 'function') onError(error);
    },
    () => {
      if (typeof onDone === 'function') onDone(counts);
    },
  );
};
