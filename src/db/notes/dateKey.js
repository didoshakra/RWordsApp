// src/db/notes/dateKey.js
// Дата ↔ рядок РРРР-ММ-ДД (локальна дата), як назва групи в note_section.
export const dateToKey = d => {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export const keyToDate = key => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key || '');
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date();
};
