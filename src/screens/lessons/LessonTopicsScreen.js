// src/screens/lessons/LessonTopicsScreen.js
// Вікно тем уроку: вкладена таблиця на TableViewLevels (секція → тема → слова),
// як WordsListLevels, але лише з темами цього уроку.
// ☰ «Додати» відкриває модалку вибору теми, довгий тап на темі → «Видалити» прибирає тему з уроку.
// Приймає route.params: {lessonId, lessonTitle}.
import React, {useContext, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ToastAndroid,
  Alert,
  Modal,
  ScrollView,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from '@react-navigation/native';
import changeNavigationBarColor from 'react-native-navigation-bar-color';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';

import {ThemeContext} from '@/context/ThemeContext';
import MyArrowBack from '@/components/main/MyArrowBack';
import TableViewLevels from '@/components/tables/TableViewLevels';
import {openDatabase} from '@/db/dbConfig';
import {
  getLessonTopicsData,
  getAllTopicsGrouped,
  addTopicToLesson,
  removeTopicFromLesson,
} from '@/db/lessons/lessonsActions';
import LessonTopicsHelp from './LessonTopicsHelp';

const LessonTopicsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {lessonId, lessonTitle} = route.params;

  const [tData, setTData] = useState([]); // слова
  const [tTopics, setTTopics] = useState([]); // теми уроку
  const [tSections, setTSections] = useState([]); // секції цих тем
  const [pickerVisible, setPickerVisible] = useState(false);
  const [allTopics, setAllTopics] = useState([]);
  const [expandedSections, setExpandedSections] = useState({});

  // Колір
  const {sizes, getColorScheme, isDarkMode} = useContext(ThemeContext);
  const indexScheme = 0;
  const scheme = getColorScheme(indexScheme);
  const cPageBorderBg = scheme.cardBg;
  const cStatusBarBg = scheme.pageBg;
  const cPageHeadBg = scheme.pageBg;
  const cPageHeadText = scheme.pageOn;
  const cPageBg = scheme.pageBg;
  const cModalBg = scheme.modalBg;
  const cModalOn = scheme.modalOn;
  const cBorder = scheme.border;
  const sPageHeadIcon = sizes.sPageHeadIcon;

  React.useEffect(() => {
    changeNavigationBarColor(cPageBorderBg, !isDarkMode);
  }, [cPageBorderBg, isDarkMode]);

  const loadAll = useCallback(() => {
    getLessonTopicsData(lessonId)
      .then(({sections, topics, words}) => {
        setTSections(sections);
        setTTopics(topics);
        setTData(words);
      })
      .catch(error => console.log('Помилка завантаження тем уроку:', error));
  }, [lessonId]);

  useFocusEffect(
    useCallback(() => {
      loadAll();
    }, [loadAll]),
  );

  const openPicker = () => {
    getAllTopicsGrouped()
      .then(setAllTopics)
      .catch(error => console.log('Помилка завантаження тем:', error));
    setPickerVisible(true);
  };

  const handleAddTopic = topicId => {
    addTopicToLesson(lessonId, topicId)
      .then(loadAll)
      .catch(error => {
        console.log('Помилка додавання теми в урок:', error);
        Alert.alert('Помилка', 'Не вдалося додати тему в урок');
      });
  };

  // Прибрати тему з уроку (сама тема й слова не видаляються)
  const confirmRemoveTopic = topic => {
    Alert.alert(
      'Прибрати тему з уроку?',
      `"${topic.name}" буде прибрана лише з цього уроку, сама тема й її слова не видаляються.`,
      [
        {text: 'Скасувати', style: 'cancel'},
        {
          text: 'Прибрати',
          style: 'destructive',
          onPress: () => {
            removeTopicFromLesson(lessonId, topic.id)
              .then(() => {
                ToastAndroid.show('Тему прибрано з уроку', ToastAndroid.SHORT);
                loadAll();
              })
              .catch(error => {
                console.log('Помилка видалення теми з уроку:', error);
                Alert.alert('Помилка', 'Не вдалося прибрати тему');
              });
          },
        },
      ],
    );
  };

  // Порядок слів (words.pn) — той самий, що й у списку слів
  const saveWordsPn = reindexed => {
    openDatabase().transaction(
      tx => {
        reindexed.forEach(item => {
          tx.executeSql('UPDATE words SET pn = ? WHERE id = ?', [
            item.pn,
            item.id,
          ]);
        });
      },
      error => console.log('Помилка оновлення pn слів:', error),
      () => loadAll(),
    );
  };

  const toggleSection = name =>
    setExpandedSections(prev => ({...prev, [name]: !prev[name]}));

  const boundIds = new Set(tTopics.map(t => t.id));
  const grouped = allTopics.reduce((acc, t) => {
    if (!acc[t.section_name]) acc[t.section_name] = [];
    acc[t.section_name].push(t);
    return acc;
  }, {});

  const columns = [
    {
      label: '№w',
      accessor: 'pn',
      type: 'integer',
      width: 50,
      styleCell: {alignItems: 'center'},
    },
    {
      label: 'Зн',
      accessor: 'know',
      type: 'know',
      width: 40,
      styleCell: {alignItems: 'center'},
      styleCellText: {color: 'red'},
    },
    {
      label: 'Слова / вирази',
      accessor: 'word',
      type: 'text',
      width: 400,
      styleCellText: {fontWeight: 600},
    },
    {label: 'Переклад', accessor: 'translation', type: 'text', width: 400},
    {label: 'Група', accessor: 'group_key', type: 'text', width: 150},
    {label: 'Тип', accessor: 'type', type: 'text', width: 150},
    {label: 'Файл img', accessor: 'img', type: 'text', width: 150},
  ];

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: cPageBorderBg}}>
      <StatusBar barStyle="dark-content" backgroundColor={cStatusBarBg} />
      <View style={[styles.pageContainer, {backgroundColor: cPageBg}]}>
        <View
          style={[styles.pageHeadContainer, {backgroundColor: cPageHeadBg}]}>
          <MyArrowBack
            color={cPageHeadText}
            colorIconBg={cPageHeadBg}
            sizeIcon={sPageHeadIcon}
            titleText={'Теми уроку'}
          />
          <LessonTopicsHelp pcOn={cPageHeadText} indexScheme={indexScheme} />
        </View>

        <TableViewLevels
          data={tData}
          setData={setTData}
          onRefresh={loadAll}
          dataLevel1={tTopics}
          dataLevel2={tSections}
          columns={columns}
          title={lessonTitle || 'Теми уроку'}
          indexScheme={indexScheme}
          sortField={'pn'}
          sectionId={'topic_id'}
          sectionName={'topic_name'}
          beforeSectionName={'Тема'}
          onAdd={openPicker}
          onEdit={activeRow =>
            navigation.navigate('WordsEdit', {itemData: activeRow})
          }
          onSavePn={saveWordsPn}
          onEditTopic={topic =>
            navigation.navigate('TopicsEdit', {itemData: topic})
          }
          onDeleteTopic={confirmRemoveTopic}
        />
      </View>

      {/* Модалка вибору теми для додавання в урок */}
      <Modal
        visible={pickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerVisible(false)}>
        <Pressable
          style={styles.overlay}
          onPress={() => setPickerVisible(false)}>
          <Pressable style={[styles.sheet, {backgroundColor: cModalBg}]}>
            <View style={[styles.sheetHeader, {borderColor: cBorder}]}>
              <Text style={[styles.sheetTitle, {color: cModalOn}]}>
                Додати тему в урок
              </Text>
              <TouchableOpacity onPress={() => setPickerVisible(false)}>
                <MaterialIcons name="close" size={22} color={cModalOn} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{maxHeight: 420}}>
              {Object.keys(grouped).length === 0 && (
                <Text style={[styles.emptyText, {color: cModalOn}]}>
                  Тем ще немає. Імпортуйте їх із сайту.
                </Text>
              )}
              {Object.entries(grouped).map(([sectionName, topics]) => {
                const expanded = !!expandedSections[sectionName];
                return (
                  <View key={sectionName} style={{marginBottom: 8}}>
                    <TouchableOpacity
                      style={styles.sectionRow}
                      onPress={() => toggleSection(sectionName)}>
                      <Ionicons
                        name={expanded ? 'chevron-down' : 'chevron-forward'}
                        size={14}
                        color={cModalOn}
                        style={{marginRight: 4}}
                      />
                      <Text style={{color: cModalOn, fontWeight: '600'}}>
                        {sectionName} ({topics.length})
                      </Text>
                    </TouchableOpacity>
                    {expanded &&
                      topics.map(t => {
                        const bound = boundIds.has(t.topic_id);
                        return (
                          <TouchableOpacity
                            key={t.topic_id}
                            disabled={bound}
                            style={[
                              styles.pickRow,
                              {borderColor: cBorder},
                              bound && {opacity: 0.4},
                            ]}
                            onPress={() => handleAddTopic(t.topic_id)}>
                            <Text
                              style={[styles.pickTitle, {color: cModalOn}]}
                              numberOfLines={1}>
                              {t.topic_name}
                            </Text>
                            <MaterialIcons
                              name={bound ? 'check' : 'add'}
                              size={20}
                              color={bound ? '#ffd11a' : cModalOn}
                            />
                          </TouchableOpacity>
                        );
                      })}
                  </View>
                );
              })}
            </ScrollView>
            <TouchableOpacity
              style={styles.doneBtn}
              onPress={() => setPickerVisible(false)}>
              <Text style={styles.doneText}>Готово</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
};

export default LessonTopicsScreen;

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
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingBottom: 10,
    borderBottomWidth: 0.5,
  },
  sheetTitle: {fontSize: 16, fontWeight: '600'},
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  pickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingLeft: 18,
    borderBottomWidth: 0.5,
  },
  pickTitle: {flex: 1, fontSize: 15, marginRight: 10},
  emptyText: {textAlign: 'center', marginVertical: 20, opacity: 0.7},
  doneBtn: {
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#eee',
  },
  doneText: {fontSize: 16, textAlign: 'center', color: '#1a1a1a'},
});
