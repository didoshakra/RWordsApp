// src/screens/learning/LearningHelp.js
import React from 'react';
import HelpModal from '@/components/help/HelpModal';

const LearningHelp = ({pcOn, indexScheme}) => (
  <HelpModal
    pcOn={pcOn}
    indexScheme={indexScheme}
    title="Навчання"
    intro="**Три шляхи до слів і граматики.** Виберіть картку: читайте правила, ведіть уроки за планом або одразу вчіть слова на слух."
    sections={[
      {
        icon: 'menu-book',
        title: 'Правила',
        items: [
          {
            icon: 'book-open-page-variant-outline',
            text: '**Граматика з прикладами.** Відкриває список правил, які можна читати окремо.',
          },
          {
            icon: 'web',
            text: 'Готові правила завантажуються із сайту RWords.',
          },
        ],
      },
      {
        icon: 'school-outline',
        title: 'Уроки',
        items: [
          {
            icon: 'format-list-checks',
            text: '**Теми й правила за планом.** Урок збирає в одне місце теми зі словами та правила, які ви вивчаєте разом.',
          },
          {
            icon: 'chat-processing-outline',
            text: 'З уроку можна скопіювати промпт і поговорити зі штучним інтелектом на його словах і правилах.',
          },
        ],
      },
      {
        icon: 'headphones',
        title: 'Вчити слова',
        items: [
          {
            icon: 'ear-hearing',
            text: '**Слухай і оцінюй.** Слова відтворюються з перекладом, а ви позначаєте кожне як «знаю» або «не знаю».',
          },
          {
            icon: 'microphone',
            text: 'Керувати можна голосом, кнопками й жестами. Детальний опис є у підказці ❓ самого екрана «Слухати».',
          },
        ],
      },
      {
        icon: 'arrow-left',
        title: 'Навігація',
        text: 'Стрілка зліва вгорі повертає на головний екран. Слова, теми, правила й уроки додаються у застосунок із сайту RWords, а також імпортом з файлу.',
      },
    ]}
  />
);

export default LearningHelp;
