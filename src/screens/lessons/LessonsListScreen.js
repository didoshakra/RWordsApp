// src/screens/lessons/LessonsListScreen.js
// Список уроків на TableViewLevels у плоскому режимі (за зразком RulesListLevels).
// Колонки: №, статус, Урок, 📖 Тем, 📖 Правил. Тап по числу в «Тем»/«Правил»
// відкриває вікно тем або правил цього уроку (як на сайті).
import React, {useContext, useState} from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  ToastAndroid,
  Alert,
  Share,
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import changeNavigationBarColor from 'react-native-navigation-bar-color';

import {ThemeContext} from '@/context/ThemeContext';
import MyArrowBack from '@/components/main/MyArrowBack';
import TableViewLevels from '@/components/tables/TableViewLevels';
import SiteContentHint from '@/components/web/SiteContentHint';
import {SettingsContext} from '@/context/SettingsContext';
import {buildLessonPrompt} from '@/utils/lessonPrompt';
import {
  getAllLessons,
  deleteLessons,
  updateLessonsPn,
  getLessonTopicsData,
  getLessonRules,
} from '@/db/lessons/lessonsActions';
import LessonsListHelp from './LessonsListHelp';

const STATUS_ICONS = {planned: '⏳', learning: '🔄', done: '✅'};

const LessonsListScreen = () => {
  const [tData, setTData] = useState([]);
  const navigation = useNavigation();
  const {settings} = useContext(SettingsContext);

  // Колір
  const {sizes, getColorScheme, isDarkMode} = useContext(ThemeContext);
  const indexScheme = 0;
  const scheme = getColorScheme(indexScheme);
  const cPageBorderBg = scheme.cardBg;
  const cStatusBarBg = scheme.pageBg;
  const cPageHeadBg = scheme.pageBg;
  const cPageHeadText = scheme.pageOn;
  const cPageBg = scheme.pageBg;
  const sPageHeadIcon = sizes.sPageHeadIcon;

  React.useEffect(() => {
    changeNavigationBarColor(cPageBorderBg, !isDarkMode);
  }, [cPageBorderBg, isDarkMode]);

  const loadLessons = () => {
    getAllLessons()
      .then(rows => {
        setTData(
          rows.map(r => ({
            ...r,
            status_icon: STATUS_ICONS[r.status] || '⏳',
          })),
        );
      })
      .catch(error => console.log('Помилка завантаження уроків:', error));
  };

  useFocusEffect(
    React.useCallback(() => {
      loadLessons();
    }, []),
  );

  // Підтвердження видалення
  const confirmDeleteRecord = ids => {
    Alert.alert(
      'Підтвердження видалення',
      'Видалити вибрані уроки? Теми й правила, які в них були, не видаляються.',
      [
        {text: 'Ні', style: 'cancel'},
        {
          text: 'Так',
          onPress: () => {
            deleteLessons(ids)
              .then(() => {
                ToastAndroid.show('Урок видалено!', ToastAndroid.SHORT);
                loadLessons();
              })
              .catch(error => {
                console.log('Помилка видалення уроків:', error);
                Alert.alert('Помилка', 'Не вдалося видалити урок');
              });
          },
        },
      ],
      {cancelable: false},
    );
  };

  // Тап по числу в колонці «Тем» або «Правил»
  const handleCellPress = (item, accessor) => {
    if (accessor === 'topics_count') {
      navigation.navigate('LessonTopicsScreen', {
        lessonId: item.id,
        lessonTitle: item.title,
      });
    } else if (accessor === 'rules_count') {
      navigation.navigate('LessonRulesScreen', {
        lessonId: item.id,
        lessonTitle: item.title,
      });
    }
  };

  // Спільне формування тексту промпту за уроком (null, якщо урок порожній або помилка)
  const getPromptMessage = async lesson => {
    if (!lesson) return null;
    try {
      const [data, rules] = await Promise.all([
        getLessonTopicsData(lesson.id),
        getLessonRules(lesson.id),
      ]);
      if (data.words.length === 0 && rules.length === 0) {
        Alert.alert('Порожній урок', 'У цьому уроці немає ні слів, ні правил.');
        return null;
      }
      return buildLessonPrompt({
        lesson,
        words: data.words,
        rules,
        practiceLang: settings?.toLanguage ?? 'en-GB',
      });
    } catch (error) {
      console.log('Помилка формування промпту:', error);
      Alert.alert('Помилка', 'Не вдалося сформувати промпт');
      return null;
    }
  };

  // «Поділитися» (системне меню)
  const sharePrompt = async lesson => {
    const message = await getPromptMessage(lesson);
    if (!message) return;
    try {
      await Share.share({message});
    } catch (error) {
      console.log('Помилка Share:', error);
    }
  };

  // «Копіювати» в буфер, щоб вставити в потрібний чат
  const copyPrompt = async lesson => {
    const message = await getPromptMessage(lesson);
    if (!message) return;
    Clipboard.setString(message);
    ToastAndroid.show('Промпт скопійовано', ToastAndroid.SHORT);
  };

  const columns = [
    {
      label: '№',
      accessor: 'pn',
      type: 'integer',
      width: 40,
      styleCell: {alignItems: 'center'},
    },
    {
      label: 'Статус',
      accessor: 'status_icon',
      type: 'text',
      width: 60,
      styleCell: {alignItems: 'center'},
    },
    {
      label: 'Урок',
      accessor: 'title',
      type: 'text',
      width: 400,
      styleCell: {alignItems: 'flex-start'},
      styleCellText: {fontWeight: '600', textAlign: 'left'},
      styleHeadCell: {justifyContent: 'flex-start'},
      styleHeadText: {textAlign: 'left', paddingLeft: 20},
    },
    {
      label: '📖 Тем',
      accessor: 'topics_count',
      type: 'link',
      width: 80,
      styleCell: {alignItems: 'center'},
    },
    {
      label: '📖 Правил',
      accessor: 'rules_count',
      type: 'link',
      width: 90,
      styleCell: {alignItems: 'center'},
    },
  ];

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: cPageBorderBg}}>
      <StatusBar barStyle="dark-content" backgroundColor={cStatusBarBg} />
      <View style={[styles.pageContainer, {backgroundColor: cPageBg}]}>
        {/* Голова сторінки */}
        <View
          style={[styles.pageHeadContainer, {backgroundColor: cPageHeadBg}]}>
          <MyArrowBack
            color={cPageHeadText}
            colorIconBg={cPageHeadBg}
            sizeIcon={sPageHeadIcon}
            titleText={'Уроки'}
          />
          <LessonsListHelp pcOn={cPageHeadText} indexScheme={indexScheme} />
        </View>

        <SiteContentHint path="/lessons" />

        {/* Body of the page */}
        <TableViewLevels
          data={tData}
          setData={setTData}
          columns={columns}
          title={'Уроки'}
          indexScheme={indexScheme}
          sortField={'pn'}
          onAdd={() => navigation.navigate('LessonsAdd')}
          onEdit={activeRow =>
            navigation.navigate('LessonsEdit', {itemData: activeRow})
          }
          onDelete={confirmDeleteRecord}
          onSavePn={reindexed => updateLessonsPn(reindexed).then(loadLessons)}
          onRefresh={loadLessons}
          onCellPress={handleCellPress}
          extraActions={[
            {
              label: 'Копіювати промпт',
              icon: 'content-copy',
              single: true,
              onPress: copyPrompt,
            },
            {
              label: 'Промпт для діалогу',
              icon: 'chat',
              single: true,
              onPress: sharePrompt,
            },
          ]}
        />
      </View>
    </SafeAreaView>
  );
};

export default LessonsListScreen;

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    paddingHorizontal: 8,
    borderRadius: 15,
    margin: '2%',
  },
  pageHeadContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
