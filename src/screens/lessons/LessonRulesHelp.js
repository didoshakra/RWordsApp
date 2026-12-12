// src/screens/lessons/LessonRulesHelp.js
import React from 'react';
import HelpModal from '@/components/help/HelpModal';

const LessonRulesHelp = ({pcOn, indexScheme}) => (
  <HelpModal
    pcOn={pcOn}
    indexScheme={indexScheme}
    title="Правила уроку"
    intro="**Тут зібрані правила цього уроку.** Правила беруться із загального списку: урок лише посилається на них, самі правила не копіюються."
    sections={[
      {
        icon: 'plus-box-outline',
        title: 'Додати правило в урок',
        items: [
          {
            icon: 'menu',
            text: 'Натисніть кнопку ☰ внизу й виберіть **«Додати»**. Відкриється список правил, яких ще немає в цьому уроці.',
          },
          {
            icon: 'plus',
            text: 'Знак «+» поруч із правилом додає його в урок. Список оновлюється одразу, тож можна додати кілька правил підряд.',
          },
          {
            icon: 'star',
            text: 'Зірка перед назвою означає пріоритетне правило.',
          },
          {
            icon: 'cloud-download-outline',
            text: 'Якщо правил для додавання немає, імпортуйте їх із сайту RWords.',
          },
        ],
      },
      {
        icon: 'table',
        title: 'Таблиця',
        items: [
          {
            icon: 'book-open-page-variant-outline',
            text: '**Іконка книги** біля правила відкриває його текст для читання.',
          },
          {
            icon: 'star-outline',
            text: 'У колонці зі зірочкою видно, які правила пріоритетні. Тут її лише показано, а змінити пріоритет можна в самому правилі.',
          },
          {
            icon: 'numeric',
            text: 'Колонка «№» показує порядок правил в уроці.',
          },
          {
            icon: 'text-search',
            text: '**Довгий тап на правилі** відкриває його назву повністю.',
          },
          {
            icon: 'arrow-expand-horizontal',
            text: '**Ширина колонки:** торкніться правого краю назви колонки, з\u2019явиться панель «−» і «+».',
          },
        ],
      },
      {
        icon: 'format-list-checks',
        title: 'Дії з вибраними правилами',
        items: [
          {
            icon: 'checkbox-multiple-marked-outline',
            text: 'Відмітьте правила галочками. Чекбокс у шапці таблиці вибирає всі.',
          },
          {
            icon: 'link-variant-off',
            text: '**«Видалити»** лише прибирає вибрані правила з цього уроку. Самі правила й інші уроки не змінюються.',
          },
          {
            icon: 'pencil-outline',
            text: 'Коли відмічено **одне правило**, з\u2019являються «Редагувати» і «Перемістити».',
          },
          {
            icon: 'swap-vertical',
            text: '**«Перемістити»:** кнопки «Вгору» і «Вниз» змінюють порядок правил в уроці. Зміни зберігаються кнопкою «Готово».',
          },
          {
            icon: 'checkbox-blank-off-outline',
            text: '**«Зняти всі»** скидає виділення.',
          },
        ],
      },
    ]}
  />
);

export default LessonRulesHelp;
