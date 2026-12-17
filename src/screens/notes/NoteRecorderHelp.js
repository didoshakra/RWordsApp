// src/screens/notes/NoteRecorderHelp.js
import React from 'react';
import HelpModal from '@/components/help/HelpModal';

const NoteRecorderHelp = ({pcOn, indexScheme}) => (
  <HelpModal
    pcOn={pcOn}
    indexScheme={indexScheme}
    title="Голосові нотатки"
    intro="**Диктування нотаток голосом, і запис з групованям по темах і днях.**"
    sections={[
      {
        icon: 'puzzle-outline',
        title: 'Основні елементи',
        items: [
          {
            icon: 'microphone',
            text: '**Мікрофон** — почати або зупинити запис.',
          },
          {
            icon: 'format-title',
            text: '**Заголовок зверху** — назва поточної теми. Клік відкриває вибір теми: список тем за сьогодні та «Нова тема».',
          },
          {
            icon: 'timer-sand',
            text: '**Іконка в шапці** — вмикає або вимикає авто-розпізнавання: запис зупиняється сам після паузи в мовленні.',
          },  
          {
            icon: 'cog-outline',
            text: '**Налаштування** — авто-розпізнавання, тривалість паузи перед розпізнаванням.',
          },
        ],
      },
      {
        icon: 'sync',
        title: 'Робочий процес',
        items: [
          {
            icon: 'numeric-1-circle-outline',
            text: 'Перший запис у сесії без теми стає назвою теми. Підтверджується кнопкою «Це тема».',
          },
          {
            icon: 'playlist-plus',
            text: 'Далі кожен запис — окремий пункт нотатки, який додається до списку.',
          },
          {
            icon: 'robot-outline',
            text: 'В авто-режимі пункти зберігаються одразу без підтвердження, а мікрофон сам продовжує слухати наступний.',
          },
          {
            icon: 'pencil-outline',
            text: 'Кожен пункт у списку можна редагувати (олівець) або видалити (кошик).',
          },
        ],
      },
    ]}
  />
);

export default NoteRecorderHelp;
