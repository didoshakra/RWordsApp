//App.js
// Порядок дій для чистої бази:
// 1. Видаліть застосунок з пристрою або очистіть його дані.
// 2. Поставте RESET_ALL = true і запустіть.
// 3. Коли в консолі з'являться повідомлення про створені таблиці, поверніть RESET_ALL = false.
//    Інакше база скидатиметься при кожному запуску.
// Усі таблиці (sections, topics, words, нотатки, rules, lessons, lesson_topics, lesson_rules)
// створюються в initializeDatabase() (src/db/dbConfig.js). Початкових даних немає:
// правила, уроки й слова імпортуються з сайту ("Експорт у застосунок").

import {GestureHandlerRootView} from 'react-native-gesture-handler'; //Для переміщення і групування
import React, {useEffect} from 'react';
import {
  NavigationContainer,
  createNavigationContainerRef,
} from '@react-navigation/native';
import {Linking, ToastAndroid} from 'react-native';
import {getVideoId} from '@/screens/youtube/YoutubeScreen';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import AsyncStorage from '@react-native-async-storage/async-storage';

import RootStack from '@/navigation/RootStack.js';
import {ThemeProvider} from '@/context/ThemeContext.js';
import {SettingsProvider} from '@/context/SettingsContext';
import {
  //   databaseExists,
  resetDatabase,
  copyDbFromAssets,
  initializeDatabase,
  //   copyDatabaseToDownload,
} from '@/db/dbConfig';

// ⚠️ true — ПОВНЕ СКИДАННЯ БАЗИ при запуску (видаляє файл і створює всі таблиці з нуля).
// Після одного запуску обов'язково поверніть false, інакше база скидатиметься щоразу!
const RESET_ALL = false;

const navigationRef = createNavigationContainerRef();

// Відкриває відео, яким поділилися з іншого застосунку
const openShared = url => {
  if (!url?.startsWith('rwords://share') || !navigationRef.isReady()) return;
  const text = decodeURIComponent(url.split('?text=')[1] || '');
  const link = text.match(/https?:\/\/\S+/)?.[0];
  const videoId = link ? getVideoId(link) : null;
  if (!videoId) {
    ToastAndroid.show('Немає посилання на відео', ToastAndroid.SHORT);
    return;
  }
    navigationRef.navigate('YoutubeScreen', {videoId, sharedAt: Date.now()});
};

export default function App() {
  useEffect(() => {
    const sub = Linking.addEventListener('url', event => openShared(event.url));
    return () => sub.remove();
  }, []);
  useEffect(() => {
    const init = async () => {
      if (RESET_ALL) {
        // === ПОВНЕ СКИДАННЯ: видаляє файл БД і створює всі таблиці з нуля ===
        await resetDatabase();
      } else {
        // === ЗВИЧАЙНИЙ СТАРТ ===
        // Спочатку копіюємо готову БД з assets (лише в релізі, якщо БД ще нема)
        await copyDbFromAssets();
        // Потім створюємо таблиці, яких ще нема
        await initializeDatabase();
      }
    };
    init();
  }, []);

  // === КОПІЮВАННЯ З DocumentDirectoryPath → Download ===Нова БД для реліз
  // useEffect(() => {
  //   copyDatabaseToDownload();
  // }, []);

  // // === ПЕРЕВІРКА ІСНУВАННЯ БАЗИ ДАНИХ ===
  // useEffect(() => {
  //   const checkDB = async () => {
  //     const exists = await databaseExists();
  //     console.log('App.js/DB exists:', exists);
  //     if (!exists) {
  //       if (__DEV__) {
  //         Alert.alert('База даних відсутня', 'Створити нову БД?', [
  //           {text: 'Ні', onPress: () => BackHandler.exitApp()},
  //           {text: 'Так', onPress: () => resetDatabase()},
  //         ]);
  //       } else {
  //         resetDatabase();
  //       }
  //     }
  //   };
  //   checkDB();
  // }, []);

  // //очистити AsyncStorage
  //   useEffect(() => {
  //     AsyncStorage.removeItem('settings');
  //     AsyncStorage.removeItem('voiceCommands');
  //   }, []);

  // //   === ТЕСТ AsyncStorage ===
  //   useEffect(() => {
  //     const testStorage = async () => {
  //       try {
  //         console.log('=== AsyncStorage TEST START ===');

  //         // Записуємо тестове значення
  //         await AsyncStorage.setItem('testKey', '123');
  //         console.log('Значення записано');

  //         // Зчитуємо відразу після запису
  //         const val1 = await AsyncStorage.getItem('testKey');
  //         console.log('Значення після запису:', val1);

  //         // Через 5 секунд читаємо ще раз (симуляція перезапуску)
  //         setTimeout(async () => {
  //           const val2 = await AsyncStorage.getItem('testKey');
  //           console.log('Значення через 5 секунд:', val2);
  //         }, 5000);
  //       } catch (e) {
  //         console.warn('Помилка AsyncStorage:', e);
  //       }
  //     };

  //     testStorage();
  //   }, []);

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <SafeAreaProvider>
        <ThemeProvider>
          <SettingsProvider>
            <NavigationContainer
              ref={navigationRef}
              onReady={() => Linking.getInitialURL().then(openShared)}>
              <RootStack />
            </NavigationContainer>
          </SettingsProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
