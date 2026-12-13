// src/screens/words/ImportTextHelp.js
import React from 'react';
import HelpModal from '@/components/help/HelpModal';

const ImportTextHelp = ({pcOn, indexScheme}) => (
  <HelpModal
    pcOn={pcOn}
    indexScheme={indexScheme}
    title="Імпорт тексту"
    intro="**Перетворює будь-який текст на список речень для вивчення.** Кожне речення стане окремим рядком у вибраній темі."
    sections={[
      {
        icon: 'numeric-1-circle-outline',
        title: 'Крок 1: Заповніть поля',
        items: [
          {
            icon: 'folder-outline',
            text: '**Секція** — виберіть зі списку, у якій секції буде тема.',
          },
          {
            icon: 'format-title',
            text: '**Тема** — введіть назву нової теми, наприклад назву статті. Якщо така тема в секції вже є, речення додадуться до неї.',
          },
          {
            icon: 'text-box-outline',
            text: '**Текст** — вставте текст, який хочете вивчати.',
          },
        ],
      },
      {
        icon: 'content-cut',
        title: 'Крок 2: Розбити на речення',
        items: [
          {
            icon: 'content-cut',
            text: 'Кнопка **«Розбити на речення»** ділить текст за крапкою, знаком оклику, питання та трьома крапками.',
          },
          {
            icon: 'alphabet-latin',
            text: 'Скорочення на кшталт Mr., Dr., etc. і одиночні великі літери з крапкою не вважаються кінцем речення.',
          },
          {
            icon: 'filter-outline',
            text: 'Дуже короткі фрагменти (до 15 символів) відкидаються.',
          },
        ],
      },
      {
        icon: 'eye-check-outline',
        title: 'Крок 3: Перегляд і імпорт',
        items: [
          {
            icon: 'close-circle-outline',
            text: 'У списку з\u2019явиться номер, текст кожного речення й лічильник. Зайві речення видаляйте знаком **✕**.',
          },
          {
            icon: 'download-outline',
            text: '**«Імпортувати»** зберігає речення в тему. Повтори в цій темі пропускаються. Після завершення покажеться кількість доданих речень, а екран закриється.',
          },
          {
            icon: 'close',
            text: '**«Відмінити»** повертає на список слів без змін.',
          },
        ],
      },
      {
        icon: 'translate',
        title: 'Що далі',
        text: 'Речення додаються без перекладу. Переклад можна додати у списку слів: відмітьте рядки й виберіть «Перекласти» в меню ☰.',
      },
    ]}
  />
);

export default ImportTextHelp;
