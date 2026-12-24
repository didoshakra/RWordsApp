// src/components/web/AppWebView.js
// WebView сайту. Два потоки:
//  - export (застосунок → сайт): rwords-auth-ok → rwords-app-to-site;
//  - import (сайт → застосунок): rwords-export → importJSON → Alert зі звітом.
// Відкривається двома способами:
//  - як екран навігації: navigation.navigate('AppWebView', {path: '/lessons'});
//  - як компонент у Modal (експорт слів): <AppWebView selectedWords topicName onClose />.
import React, {useRef} from 'react';
import {View, Alert} from 'react-native';
import {WebView} from 'react-native-webview';
import {importJSON} from './importJSON';
import {markNotesPushed, applyNotesPull} from '@/db/notes/noteActions';

const SITE_URL = 'https://rwords.vercel.app';

// Текст звіту про імпорт із counts (показуємо лише ненульові рядки)
const buildReport = c => {
  const lines = [];
  const add = (n, text) => {
    if (n > 0) lines.push(`${text}: ${n}`);
  };

  add(c.words, 'Нових слів');
  add(c.wordsUpdated, 'Оновлено слів');
  add(c.rules, 'Нових правил');
  add(c.rulesUpdated, 'Оновлено правил');
  add(c.lessons, 'Нових уроків');
  add(c.topics, 'Нових тем');
  add(c.sections, 'Нових секцій');
  add(c.topicLinks + c.ruleLinks, 'Додано тем і правил в уроки');

  if (c.lessonsExisting > 0) {
    lines.push(
      `Уроків пропущено: ${c.lessonsExisting} (вони вже є в застосунку; щоб оновити склад, видаліть урок і імпортуйте знову)`,
    );
  }
  if (c.wordsSkipped > 0) {
    lines.push(`Слів без теми пропущено: ${c.wordsSkipped}`);
  }
  if (c.linksSkipped > 0) {
    lines.push(
      `Зв'язків пропущено (немає уроку, теми чи правила): ${c.linksSkipped}`,
    );
  }

  if (lines.length === 0) return 'Нових даних немає, усе вже є в застосунку.';

  const headline = `Імпортовано: слів ${c.words}, правил ${c.rules}, уроків ${c.lessons}`;
  return `${headline}\n\n${lines.join('\n')}`;
};

export default function AppWebView({
  selectedWords,
  topicName,
  onClose,
  route,
  navigation,
}) {
  const webviewRef = useRef(null);

  // Закриття: у Modal через onClose, як екран через navigation.goBack()
  const close = () => {
    if (typeof onClose === 'function') onClose();
    else if (navigation?.canGoBack?.()) navigation.goBack();
  };

  // Якщо є слова для експорту — це export-потік (потрібна авторизація)
  // Якщо слів нема — import-потік: відкриваємо сторінку з route.params.path (за замовчуванням головну)
  const isExport = Array.isArray(selectedWords) && selectedWords.length > 0;
  const rawPath = route?.params?.path;
  const path =
    typeof rawPath === 'string' && rawPath.startsWith('/') ? rawPath : '/';
  const siteUrl = isExport
    ? `${SITE_URL}/auth/app?flow=export`
    : `${SITE_URL}${path}`;

  const notesSync = route?.params?.notesSync; // 'push' | 'pull'
  const notesPayload = route?.params?.notesPayload;

  const sendToWeb = typeAndPayload => {
    const msg = JSON.stringify(typeAndPayload);
    webviewRef.current?.injectJavaScript(`
      window.dispatchEvent(new MessageEvent('message', {
        data: ${JSON.stringify(msg)}
      }));
      true;
    `);
  };

  const handleMessage = event => {
    try {
      const data = JSON.parse(event.nativeEvent.data);

      switch (data.type) {
        // Сайт підтвердив авторизацію → надсилаємо слова (RN -> WEB, експорт із застосунку)
        case 'rwords-auth-ok': {
          if (notesSync === 'push') {
            sendToWeb({type: 'rwords-notes-push', payload: notesPayload});
          } else if (!notesSync) {
            sendToWeb({
              type: 'rwords-app-to-site',
              payload: {
                words: selectedWords,
                topicName: topicName,
              },
            });
          }
          break;
        }

        case 'rwords-notes-pushed': {
          markNotesPushed(data.done, notesPayload)
            .then(c => {
              const rej = data.rejected
                ? `\nНе прийнято сайтом: ${data.rejected}`
                : '';
              Alert.alert(
                'Готово!',
                `Відправлено: тем ${c.themes}, нотаток ${c.notes}${rej}`,
                [{text: 'OK', onPress: close}],
              );
            })
            .catch(err => {
              console.error('markNotesPushed:', err);
              Alert.alert('Помилка', 'Не вдалося позначити відправлені записи');
            });
          break;
        }

        case 'rwords-notes-pull': {
          applyNotesPull(data.payload)
            .then(r => {
              const line = c =>
                `додано ${c.added}, оновлено ${c.updated}, прибрано ${c.removed}`;
              Alert.alert(
                'Готово!',
                `Теми: ${line(r.themes)}\nНотатки: ${line(r.notes)}`,
                [{text: 'OK', onPress: close}],
              );
            })
            .catch(err => {
              console.error('applyNotesPull:', err);
              Alert.alert('Помилка', 'Не вдалося імпортувати нотатки');
            });
          break;
        }

        // Сайт надсилає теми/слова/правила/уроки для імпорту в локальну SQLite (WEB -> RN)
        case 'rwords-export': {
          if (!data.payload) {
            console.error('rwords-export: payload відсутній', data);
            break;
          }
          importJSON(
            data.payload,
            counts => {
              sendToWeb({
                type: 'rwords-done',
                count: counts.words,
                counts,
              });
              Alert.alert('Готово!', buildReport(counts), [
                {text: 'OK', onPress: close},
              ]);
            },
            err => {
              sendToWeb({
                type: 'rwords-error',
                message: String(err?.message || err),
              });
              Alert.alert(
                'Помилка',
                'Не вдалося імпортувати дані в застосунок',
              );
            },
          );
          break;
        }

        // Підтвердження від сайту після експорту слів із застосунку на сайт
        case 'rwords-done': {
          Alert.alert(
            'Готово!',
            `Імпортовано ${data.count} слів у розділ «З застосунку»`,
            [{text: 'OK', onPress: close}],
          );
          break;
        }

        // Помилка
        case 'rwords-error': {
          Alert.alert('Помилка', data.message || 'Щось пішло не так');
          break;
        }
      }
    } catch (err) {
      console.error('WebView message error:', err);
    }
  };

  return (
    <View style={{flex: 1}}>
      <WebView
        ref={webviewRef}
        source={{uri: siteUrl}}
        userAgent="RWords/1.0.0 (ReactNative)"
        javaScriptEnabled={true}
        domStorageEnabled={true}
        onMessage={handleMessage}
      />
    </View>
  );
}
