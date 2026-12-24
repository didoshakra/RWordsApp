// src/screens/notes/NotesListLevelsHelpModal.js
import React from 'react';
import HelpModal from '@/components/help/HelpModal';

const NotesListLevelsHelpModal = ({pcOn, indexScheme}) => (
  <HelpModal
    pcOn={pcOn}
    indexScheme={indexScheme}
    title="Список нотаток"
    intro="**Нотатки впорядковані так:** група (дата) → тема → нотатки."
    sections={[
      {
        icon: 'puzzle-outline',
        title: 'Список',
        items: [
          {
            icon: 'calendar',
            text: '**Група** — це дата. Тап розгортає її теми, тап по темі — нотатки.',
          },
          {
            icon: 'star-outline',
            text: '**Зірка** біля теми ставиться й знімається тапом. У рядку групи видно, чи є теми із зіркою та скільки їх.',
          },
          {
            icon: 'comment-text-outline',
            text: '**Коментар** теми видно під її назвою. Змінити його можна у вікні довгого тапа.',
          },
          {
            icon: 'check-circle-outline',
            text: '**Зроблено:** кружечок біля нотатки. Зроблені нотатки стають блідими.',
          },
        ],
      },
      {
        icon: 'gesture-tap-hold',
        title: 'Дії',
        items: [
          {
            icon: 'gesture-tap-hold',
            text: '**Довгий тап по групі або темі** — лічильники та кнопки «Додати», «Редагувати», «Видалити». «Додати» тут створює групу або тему відповідно.',
          },
          {
            icon: 'text-box-search-outline',
            text: '**Довгий тап по тексту нотатки** — весь текст, місце створення та дата зміни.',
          },
          {
            icon: 'menu',
            text: '**Кнопка меню внизу:** без вибраних — додати нотатку; з вибраними — видалити, редагувати, перемістити, зняти вибір.',
          },
          {
            icon: 'swap-vertical',
            text: '**Перемістити:** виберіть одну нотатку, натисніть «Вгору» або «Вниз», потім «Готово». Порядок діє лише в застосунку.',
          },
        ],
      },
      {
        icon: 'sync',
        title: 'Синхронізація із сайтом',
        items: [
          {
            icon: 'cloud-upload',
            text: '**Хмаринка вгору** — відправляє на сайт ваші нові, змінені та видалені записи.',
          },
          {
            icon: 'cloud-download',
            text: '**Хмаринка вниз** — забирає записи, створені на сайті.',
          },
          {
            icon: 'web',
            text: '**Глобус** означає, що запис створено на сайті. Змінити чи видалити його можна лише там.',
          },
        ],
      },
    ]}
  />
);

export default NotesListLevelsHelpModal;
