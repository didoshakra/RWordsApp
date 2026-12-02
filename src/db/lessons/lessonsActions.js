// src/db/lessons/lessonsActions.js
import {openDatabase} from '@/db/dbConfig';

const rowsToArray = results => {
  const rows = [];
  for (let i = 0; i < results.rows.length; i++) rows.push(results.rows.item(i));
  return rows;
};

// Обгортка для SELECT, що повертає масив рядків
const selectAll = (sql, params = []) =>
  new Promise((resolve, reject) => {
    openDatabase().transaction(tx => {
      tx.executeSql(
        sql,
        params,
        (_, results) => resolve(rowsToArray(results)),
        (_, error) => {
          reject(error);
          return true;
        },
      );
    });
  });

const LESSON_STATUSES = ['planned', 'learning', 'done'];

// ===== Уроки =====

// Ручне створення локального уроку (idweb = NULL, pn = MAX(pn)+1)
export const insertLesson = (title, description = '', status = 'planned') =>
  new Promise((resolve, reject) => {
    if (!LESSON_STATUSES.includes(status)) {
      reject(new Error(`Невірний статус уроку: ${status}`));
      return;
    }
    let newId = null;
    openDatabase().transaction(
      tx => {
        tx.executeSql('SELECT MAX(pn) AS maxPn FROM lessons', [], (_, res) => {
          const maxPn = res.rows.item(0).maxPn;
          const newPn = maxPn != null ? maxPn + 1 : 1;
          tx.executeSql(
            `INSERT INTO lessons (idweb, pn, title, description, status)
             VALUES (NULL, ?, ?, ?, ?)`,
            [newPn, title, description, status],
            (_, ins) => {
              newId = ins.insertId;
            },
          );
        });
      },
      error => reject(error),
      () => resolve(newId),
    );
  });

// Редагування назви, опису й статусу
export const updateLesson = (id, title, description = '', status = 'planned') =>
  new Promise((resolve, reject) => {
    if (!LESSON_STATUSES.includes(status)) {
      reject(new Error(`Невірний статус уроку: ${status}`));
      return;
    }
    openDatabase().transaction(
      tx => {
        tx.executeSql(
          'UPDATE lessons SET title = ?, description = ?, status = ? WHERE id = ?',
          [title, description, status, id],
        );
      },
      error => reject(error),
      () => resolve(),
    );
  });

// Усі уроки з лічильниками тем і правил
export const getAllLessons = () =>
  selectAll(
    `SELECT l.*,
       (SELECT COUNT(*) FROM lesson_topics lt WHERE lt.lesson_id = l.id) AS topics_count,
       (SELECT COUNT(*) FROM lesson_rules lr WHERE lr.lesson_id = l.id) AS rules_count
     FROM lessons l
     ORDER BY l.pn ASC, l.id ASC`,
  );

// Порядок уроків (reindexed: масив {id, pn}), як updateRulesPn
export const updateLessonsPn = reindexed =>
  new Promise((resolve, reject) => {
    openDatabase().transaction(
      tx => {
        reindexed.forEach(l => {
          tx.executeSql('UPDATE lessons SET pn = ? WHERE id = ?', [l.pn, l.id]);
        });
      },
      error => reject(error),
      () => resolve(),
    );
  });

export const deleteLessons = ids =>
  new Promise((resolve, reject) => {
    if (!ids || ids.length === 0) {
      resolve();
      return;
    }
    const placeholders = ids.map(() => '?').join(',');
    openDatabase().transaction(
      tx => {
        tx.executeSql(`DELETE FROM lessons WHERE id IN (${placeholders})`, ids);
      },
      error => reject(error),
      () => resolve(),
    );
  });

// ===== Прив'язка тем до уроку (lesson_topics) =====

// pn не задано → у кінець списку тем цього уроку
export const addTopicToLesson = (lessonId, topicId, pn = null) =>
  new Promise((resolve, reject) => {
    openDatabase().transaction(
      tx => {
        tx.executeSql(
          'SELECT MAX(pn) AS maxPn FROM lesson_topics WHERE lesson_id = ?',
          [lessonId],
          (_, res) => {
            const maxPn = res.rows.item(0).maxPn;
            const newPn = pn != null ? pn : maxPn != null ? maxPn + 1 : 1;
            tx.executeSql(
              `INSERT OR IGNORE INTO lesson_topics (lesson_id, topic_id, pn) VALUES (?, ?, ?)`,
              [lessonId, topicId, newPn],
            );
          },
        );
      },
      error => reject(error),
      () => resolve(),
    );
  });


export const removeTopicFromLesson = (lessonId, topicId) =>
  new Promise((resolve, reject) => {
    openDatabase().transaction(
      tx => {
        tx.executeSql(
          'DELETE FROM lesson_topics WHERE lesson_id = ? AND topic_id = ?',
          [lessonId, topicId],
        );
      },
      error => reject(error),
      () => resolve(),
    );
  });

// Секції, теми й слова уроку для таблиці у вкладеному режимі (як WordsListLevels)
export const getLessonTopicsData = lessonId =>
  new Promise((resolve, reject) => {
    const out = {sections: [], topics: [], words: []};
    openDatabase().transaction(
      tx => {
        tx.executeSql(
          `SELECT DISTINCT s.*
           FROM sections s
           JOIN topics t ON t.section_id = s.id
           JOIN lesson_topics lt ON lt.topic_id = t.id
           WHERE lt.lesson_id = ?
           ORDER BY s.pn ASC`,
          [lessonId],
          (_, res) => {
            out.sections = rowsToArray(res);
          },
        );
        tx.executeSql(
          `SELECT t.*, s.name AS section_name, s.pn AS section_pn,
                  lt.pn AS lesson_pn,
                  IFNULL(SUM(w.know), 0) AS know_sum,
                  COUNT(w.id) AS words_count
           FROM lesson_topics lt
           JOIN topics t ON lt.topic_id = t.id
           JOIN sections s ON t.section_id = s.id
           LEFT JOIN words w ON w.topic_id = t.id
           WHERE lt.lesson_id = ?
           GROUP BY t.id
           ORDER BY s.pn ASC, lt.pn ASC, t.pn ASC`,
          [lessonId],
          (_, res) => {
            out.topics = rowsToArray(res);
          },
        );
        tx.executeSql(
          `SELECT w.*, t.name AS topic_name, t.pn AS topic_pn,
                  s.name AS section_name, s.pn AS section_pn
           FROM words w
           JOIN topics t ON w.topic_id = t.id
           JOIN sections s ON t.section_id = s.id
           JOIN lesson_topics lt ON lt.topic_id = t.id
           WHERE lt.lesson_id = ?
           ORDER BY s.pn ASC, lt.pn ASC, t.pn ASC, w.pn ASC`,
          [lessonId],
          (_, res) => {
            out.words = rowsToArray(res);
          },
        );
      },
      error => reject(error),
      () => resolve(out),
    );
  });

export const getAllTopicsGrouped = () =>
  selectAll(
    `SELECT t.id AS topic_id, t.name AS topic_name, s.name AS section_name
     FROM topics t JOIN sections s ON t.section_id = s.id
     ORDER BY s.pn ASC, t.pn ASC`,
  );

// ===== Прив'язка правил до уроку (lesson_rules) =====

// pn не задано → у кінець списку правил цього уроку
export const addRuleToLesson = (lessonId, ruleId, pn = null) =>
  new Promise((resolve, reject) => {
    openDatabase().transaction(
      tx => {
        tx.executeSql(
          'SELECT MAX(pn) AS maxPn FROM lesson_rules WHERE lesson_id = ?',
          [lessonId],
          (_, res) => {
            const maxPn = res.rows.item(0).maxPn;
            const newPn = pn != null ? pn : maxPn != null ? maxPn + 1 : 1;
            tx.executeSql(
              `INSERT OR IGNORE INTO lesson_rules (lesson_id, rule_id, pn) VALUES (?, ?, ?)`,
              [lessonId, ruleId, newPn],
            );
          },
        );
      },
      error => reject(error),
      () => resolve(),
    );
  });

// Правила уроку (для таблиці). id = id правила, lesson_pn = порядок у цьому уроці
export const getLessonRules = lessonId =>
  selectAll(
    `SELECT r.id, r.title, r.priority, r.content_json, r.pn AS rule_pn, lr.pn
     FROM lesson_rules lr
     JOIN rules r ON lr.rule_id = r.id
     WHERE lr.lesson_id = ?
     ORDER BY lr.pn ASC, r.pn ASC`,
    [lessonId],
  );

// Правила, яких ще немає в цьому уроці (для вибору при додаванні)
export const getRulesNotInLesson = lessonId =>
  selectAll(
    `SELECT id, title, priority FROM rules
     WHERE id NOT IN (SELECT rule_id FROM lesson_rules WHERE lesson_id = ?)
     ORDER BY pn ASC`,
    [lessonId],
  );

export const removeRuleFromLesson = (lessonId, ruleId) =>
  new Promise((resolve, reject) => {
    openDatabase().transaction(
      tx => {
        tx.executeSql(
          'DELETE FROM lesson_rules WHERE lesson_id = ? AND rule_id = ?',
          [lessonId, ruleId],
        );
      },
      error => reject(error),
      () => resolve(),
    );
  });

// Видалення кількох правил з уроку (для таблиці правил уроку)
export const removeRulesFromLesson = (lessonId, ruleIds) =>
  new Promise((resolve, reject) => {
    if (!ruleIds || ruleIds.length === 0) {
      resolve();
      return;
    }
    const placeholders = ruleIds.map(() => '?').join(',');
    openDatabase().transaction(
      tx => {
        tx.executeSql(
          `DELETE FROM lesson_rules WHERE lesson_id = ? AND rule_id IN (${placeholders})`,
          [lessonId, ...ruleIds],
        );
      },
      error => reject(error),
      () => resolve(),
    );
  });

// Порядок правил усередині уроку (reindexed: масив {id (id правила), pn})
export const updateLessonRulesPn = (lessonId, reindexed) =>
  new Promise((resolve, reject) => {
    openDatabase().transaction(
      tx => {
        reindexed.forEach(r => {
          tx.executeSql(
            'UPDATE lesson_rules SET pn = ? WHERE lesson_id = ? AND rule_id = ?',
            [r.pn, lessonId, r.id],
          );
        });
      },
      error => reject(error),
      () => resolve(),
    );
  });
