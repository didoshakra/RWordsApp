// src/screens/words/WordsHelp.js
import React from 'react';
import HelpModal from '@/components/help/HelpModal';

const WordsHelp = ({pcOn, iconColor, iconBg, indexScheme}) => (
  <HelpModal
    pcOn={pcOn}
    iconColor={iconColor}
    iconBg={iconBg}
    indexScheme={indexScheme}
    title='Вікно "Слухати"'
    intro="**Прослуховуйте слова з перекладом і оцінюйте свої знання.** Вікно має дві частини: налаштування і саме прослуховування."
    sections={[
      {
        icon: 'cog-outline',
        title: 'Частина 1: Налаштування',
        items: [
          {
            icon: 'arrow-left',
            text: '**Стрілка зліва** — повернення на головний екран.',
          },
          {
            icon: 'microphone-off',
            text: 'Під навігаційним рядком мікрофон і напис «Не слухаю»: мікрофон вимкнений. Щоб увімкнути голосове керування, натисніть на мікрофон.',
          },
          {
            icon: 'account-voice',
            text: '**Голосові команди** — вікно налаштування команд. Можна змінити наявні й додати власні голосом, це покращує розпізнавання саме вашого голосу.',
          },
          {
            icon: 'tune-variant',
            text: '**Режими прослуховування** — вікно параметрів відтворення (див. нижче).',
          },
          {
            icon: 'information-outline',
            text: 'Нижче йдуть рядки вибору тем і знань та інформаційні рядки з обраними параметрами.',
          },
          {
            icon: 'restart',
            text: '**«З початку»** — запускає відтворення з початку списку.',
          },
          {
            icon: 'play',
            text: '**«Продовжити»** — запускає з того слова, яке прослуховувалось останнім, якщо воно є в поточному списку.',
          },
        ],
      },
      {
        icon: 'tune-variant',
        title: 'Режими прослуховування',
        items: [
          {
            icon: 'repeat',
            text: 'Параметри циклу: затримка, кількість повторів, зупинка після перекладу.',
          },
          {
            icon: 'image-outline',
            text: 'Показувати або приховувати зображення до слів.',
          },
          {
            icon: 'translate',
            text: 'Вибір мови оригіналу та мови перекладу.',
          },
          {
            icon: 'format-list-bulleted',
            text: 'Вибір тем. Порядок змінюється перетягуванням рядка за іконку ☰ справа.',
          },
          {
            icon: 'school-outline',
            text: 'Фільтр знань: «Всі», «ЗНАЮ», «НЕ ЗНАЮ».',
          },
        ],
      },
      {
        icon: 'headphones',
        title: 'Частина 2: Прослуховування',
        items: [
          {
            icon: 'gesture-swipe-left',
            text: '**Свайп вліво** — наступне слово.',
          },
          {
            icon: 'gesture-swipe-right',
            text: '**Свайп вправо** — попереднє слово.',
          },
          {
            icon: 'gesture-swipe-up',
            text: '**Свайп вгору** — попередня тема.',
          },
          {
            icon: 'gesture-swipe-down',
            text: '**Свайп вниз** — наступна тема.',
          },
          {
            icon: 'check-circle-outline',
            text: '**Тап на картку оригіналу** — позначає слово як відоме.',
          },
          {
            icon: 'close-circle-outline',
            text: '**Тап на картку перекладу** — позначає слово як невідоме.',
          },
        ],
      },
      {
        icon: 'gamepad-variant-outline',
        title: 'Кнопки прослуховування',
        items: [
          {
            icon: 'stop-circle-outline',
            text: '**«Стоп»** — призупиняє автоматичний цикл.',
          },
          {
            icon: 'play-circle-outline',
            text: '**«Старт»** — відновлює цикл з поточного слова.',
          },
          {
            icon: 'reload',
            text: '**«Повторити»** — повторює озвучку поточного слова.',
          },
          {
            icon: 'close',
            text: '**«✕»** — вихід із прослуховування із запам\u2019ятовуванням останнього слова.',
          },
          {
            icon: 'microphone',
            text: 'Навігацію й оцінку «Знаю» / «Не знаю» можна робити голосовими командами або кнопками.',
          },
        ],
      },
    ]}
  />
);

export default WordsHelp;
