// src/screens/lessons/LessonRulesScreen.js
// Вікно правил уроку: плоска таблиця на TableViewLevels (як RulesListLevels).
// Додати правило в урок (модалка вибору), видалити з уроку, змінити порядок,
// редагувати правило, відкрити правило по іконці книжечки (RuleScreen).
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
  FlatList,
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

import {ThemeContext} from '@/context/ThemeContext';
import MyArrowBack from '@/components/main/MyArrowBack';
import TableViewLevels from '@/components/tables/TableViewLevels';
import {
  getLessonRules,
  getRulesNotInLesson,
  addRuleToLesson,
  removeRulesFromLesson,
  updateLessonRulesPn,
} from '@/db/lessons/lessonsActions';
import LessonRulesHelp from './LessonRulesHelp';
import {toggleRulePriority} from '@/db/rules/rulesActions';

const LessonRulesScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {lessonId, lessonTitle} = route.params;

  const [tData, setTData] = useState([]);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [available, setAvailable] = useState([]);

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

  const loadRules = useCallback(() => {
    getLessonRules(lessonId)
      .then(setTData)
      .catch(error => console.log('Помилка завантаження правил уроку:', error));
  }, [lessonId]);

  const loadAvailable = useCallback(() => {
    getRulesNotInLesson(lessonId)
      .then(setAvailable)
      .catch(error => console.log('Помилка завантаження правил:', error));
  }, [lessonId]);

  useFocusEffect(
    useCallback(() => {
      loadRules();
    }, [loadRules]),
  );

  const openPicker = () => {
    loadAvailable();
    setPickerVisible(true);
  };

  const handleAddRule = ruleId => {
    addRuleToLesson(lessonId, ruleId)
      .then(() => {
        loadRules();
        loadAvailable();
      })
      .catch(error => {
        console.log('Помилка додавання правила в урок:', error);
        Alert.alert('Помилка', 'Не вдалося додати правило в урок');
      });
  };

  // Видалення з уроку (саме правило не видаляється)
  const confirmRemove = ids => {
    Alert.alert(
      'Прибрати з уроку?',
      'Правила будуть прибрані лише з цього уроку, самі правила не видаляються.',
      [
        {text: 'Ні', style: 'cancel'},
        {
          text: 'Так',
          onPress: () => {
            removeRulesFromLesson(lessonId, ids)
              .then(() => {
                ToastAndroid.show('Прибрано з уроку', ToastAndroid.SHORT);
                loadRules();
              })
              .catch(error => {
                console.log('Помилка видалення правил з уроку:', error);
                Alert.alert('Помилка', 'Не вдалося прибрати правила');
              });
          },
        },
      ],
      {cancelable: false},
    );
  };

  const handleTogglePriority = (id, accessor, newValue) => {
    setTData(prev =>
      prev.map(row =>
        row.id === id ? {...row, [accessor]: newValue ? 1 : 0} : row,
      ),
    );
    toggleRulePriority(id, newValue).catch(error => {
      console.log('Помилка оновлення priority:', error);
      loadRules();
    });
  };

  const columns = [
    {
      label: '⭐',
      accessor: 'priority',
      type: 'flag',
      width: 44,
    },
    {
      label: '№',
      accessor: 'pn',
      type: 'integer',
      width: 40,
      styleCell: {alignItems: 'center'},
    },
    {
      label: 'Правило',
      accessor: 'title',
      type: 'text',
      width: 600,
      styleCell: {alignItems: 'flex-start'},
      styleCellText: {fontWeight: '600', textAlign: 'left'},
      styleHeadCell: {justifyContent: 'flex-start'},
      styleHeadText: {textAlign: 'left', paddingLeft: 20},
    },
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
            titleText={'Правила уроку'}
          />
          <LessonRulesHelp pcOn={cPageHeadText} indexScheme={indexScheme} />
        </View>

        <TableViewLevels
          data={tData}
          setData={setTData}
          columns={columns}
          title={lessonTitle || 'Правила уроку'}
          indexScheme={indexScheme}
          hidePlayer
          sortField={'pn'}
          onAdd={openPicker}
          onEdit={activeRow =>
            navigation.navigate('RulesEdit', {itemData: activeRow})
          }
          onDelete={confirmRemove}
          onToggleFlag={handleTogglePriority}
          onOpenRule={ruleId => navigation.navigate('RuleScreen', {ruleId})}
          openRuleField={'id'}
          onSavePn={reindexed =>
            updateLessonRulesPn(lessonId, reindexed).then(loadRules)
          }
          onRefresh={loadRules}
        />
      </View>

      {/* Модалка вибору правила для додавання в урок */}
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
                Додати правило в урок
              </Text>
              <TouchableOpacity onPress={() => setPickerVisible(false)}>
                <MaterialIcons name="close" size={22} color={cModalOn} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={available}
              keyExtractor={item => String(item.id)}
              style={{maxHeight: 420}}
              ListEmptyComponent={
                <Text style={[styles.emptyText, {color: cModalOn}]}>
                  Немає правил для додавання. Імпортуйте їх із сайту.
                </Text>
              }
              renderItem={({item}) => (
                <TouchableOpacity
                  style={[styles.pickRow, {borderColor: cBorder}]}
                  onPress={() => handleAddRule(item.id)}>
                  <Text
                    style={[styles.pickTitle, {color: cModalOn}]}
                    numberOfLines={1}>
                    {item.priority ? '⭐ ' : ''}
                    {item.title}
                  </Text>
                  <MaterialIcons name="add" size={20} color={cModalOn} />
                </TouchableOpacity>
              )}
            />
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

export default LessonRulesScreen;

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
  pickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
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
