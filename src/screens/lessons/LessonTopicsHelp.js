// src/screens/lessons/LessonTopicsHelp.js
import React from 'react';
import HelpModal from '@/components/help/HelpModal';

const LessonTopicsHelp = ({pcOn, indexScheme}) => (
  <HelpModal
    pcOn={pcOn}
    indexScheme={indexScheme}
    title="Теми уроку"
    intro="**Тут зібрані теми цього уроку** разом з їхніми словами. Тему можна взяти з будь-якої секції. Сама тема й слова не копіюються, урок лише посилається на них."
    sections={[
      {
        icon: 'plus-box-outline',
        title: 'Додати тему в урок',
        items: [
          {
            icon: 'menu',
            text: 'Натисніть кнопку ☰ внизу й виберіть **«Додати»**. Відкриється список усіх тем, згрупований за секціями.',
          },
          {
            icon: 'chevron-down',
            text: 'Торкніться секції, щоб розкрити її теми. Знак «+» поруч з темою додає її в урок.',
          },
          {
            icon: 'check',
            text: 'Тема, яка вже є в уроці, позначена галочкою й неактивна.',
          },
          {
            icon: 'cloud-download-outline',
            text: 'Якщо тем ще немає, імпортуйте їх із сайту RWords або з CSV у списку слів.',
          },
        ],
      },
      {
        icon: 'file-tree-outline',
        title: 'Структура таблиці',
        items: [
          {
            icon: 'folder-outline',
            text: '**Секція** (верхній рівень) розкривається торканням, після чого видно її теми.',
          },
          {
            icon: 'format-list-bulleted',
            text: '**Тема** розкривається торканням, після чого видно її слова.',
          },
          {
            icon: 'checkbox-multiple-marked-outline',
            text: '**Чекбокс** у секції або темі вибирає всі їхні слова, чекбокс у шапці таблиці вибирає всі слова уроку.',
          },
          {
            icon: 'text-search',
            text: '**Довгий тап на слові** відкриває його повний текст.',
          },
          {
            icon: 'arrow-expand-horizontal',
            text: '**Ширина колонки:** торкніться правого краю назви колонки, з\u2019явиться панель «−» і «+».',
          },
        ],
      },
      {
        icon: 'gesture-tap-hold',
        title: 'Дії з темою',
        items: [
          {
            icon: 'gesture-tap-hold',
            text: '**Довгий тап на темі** відкриває меню.',
          },
          {
            icon: 'pencil-outline',
            text: '**«Редагувати»** відкриває редагування самої теми.',
          },
          {
            icon: 'link-variant-off',
            text: '**«Видалити»** лише прибирає тему з цього уроку. Сама тема, її слова й інші уроки не змінюються.',
          },
        ],
      },
      {
        icon: 'format-list-checks',
        title: 'Дії зі словами',
        items: [
          {
            icon: 'pencil-outline',
            text: 'Коли відмічено **одне слово**, у меню ☰ з\u2019являються «Редагувати» і «Перемістити».',
          },
          {
            icon: 'swap-vertical',
            text: '**«Перемістити»:** кнопки «Вгору» і «Вниз» переносять слово (разом з його групою) в межах теми. Зміни зберігаються кнопкою «Готово».',
          },
          {
            icon: 'volume-high',
            text: '**«Озвучити»** відтворює вибрані слова.',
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

export default LessonTopicsHelp;
