// src/screens/youtube/YoutubeHelp.js
import React from 'react';
import HelpModal from '@/components/help/HelpModal';

const YoutubeHelp = ({pcOn, iconColor, iconBg}) => (
  <HelpModal
    pcOn={pcOn}
    iconColor={iconColor}
    iconBg={iconBg}
    title='Вікно "YouTube"'
    intro="**Вчіть мову з відео:** речення з перекладом і озвучкою під відео YouTube."
    sections={[
      {
        icon: 'youtube',
        title: 'Як почати',
        items: [
          {
            icon: 'link-variant',
            text: '**«+ Відео»** — вставте посилання на відео й натисніть «Відкрити». Можна також шукати в самому YouTube.',
          },
          {
            icon: 'share-variant',
            text: '**Із застосунку YouTube:** «Поділитися» → RWords.',
          },
          {
            icon: 'closed-caption-outline',
            text: 'Потрібні субтитри. Застосунок пробує ввімкнути англійські сам, це може тривати до пів хвилини. Якщо не вийшло, увімкніть їх у плеєрі.',
          },
        ],
      },
      {
        icon: 'gamepad-variant-outline',
        title: 'Керування',
        items: [
          {
            icon: 'page-first',
            text: '**На початок** і **в кінець** — крайні кнопки.',
          },
          {icon: 'skip-next', text: '**Попереднє** й **наступне** речення.'},
          {icon: 'replay', text: '**Повторити** поточне речення.'},
          {
            icon: 'play-pause',
            text: '**Пауза** лишає поточне речення, **пуск** починає його спочатку.',
          },
          {
            icon: 'gesture-swipe-horizontal',
            text: 'Свайп по тексту **вліво** — наступне речення, **вправо** — попереднє.',
          },
          {
            icon: 'drag-horizontal-variant',
            text: 'Смужка у верхньому краї панелі змінює її висоту.',
          },
        ],
      },
      {
        icon: 'account-voice',
        title: 'Голоси',
        items: [
          {
            icon: 'account-switch',
            text: 'На позначці **«новий мовець»** голос перекладу змінюється. Якщо на телефоні один голос, другий мовець звучить вищим тоном.',
          },
          {
            icon: 'swap-horizontal',
            text: 'Позначка не каже, хто саме говорить. Якщо голоси переплуталися, є **«Поміняти голоси»**.',
          },
        ],
      },
      {
        icon: 'cog-outline',
        title: 'Налаштування (шестерня)',
        items: [
          {
            icon: 'pause-circle-outline',
            text: 'Зупинка після кожного речення.',
          },
          {icon: 'volume-high', text: 'Озвучка перекладу та звук відео.'},
          {icon: 'repeat', text: 'Повтори речення: від 1 до 3.'},
          {icon: 'speedometer', text: 'Швидкість голосу, вибір двох голосів.'},
          {icon: 'format-size', text: 'Розмір субтитрів.'},
          {
            icon: 'timer-outline',
            text: '**«Пауза раніше на»:** збільште, якщо чути початок наступного слова; зменште, якщо зрізається кінець.',
          },
        ],
      },
      {
        icon: 'content-save-outline',
        title: 'Збереження',
        items: [
          {
            icon: 'bookmark-outline',
            text: '**«Зберегти відео»** і **«Зберегти речення»** — кнопки на панелі.',
          },
          {
            icon: 'format-list-checks',
            text: '**Шестерня → «Списки субтитрів»:** позначте речення й натисніть «Імпортувати». Дотик по тексту переходить до цього місця у відео.',
          },
          {
            icon: 'library',
            text: 'Збережене шукайте в «Списках слів і виразів», секція **YouTube**.',
          },
          {
            icon: 'play-box-outline',
            text: 'Щоб знову відкрити відео, торкніться **значка плеєра** перед назвою теми.',
          },
        ],
      },
    ]}
  />
);

export default YoutubeHelp;
