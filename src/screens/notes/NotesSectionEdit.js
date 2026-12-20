//NotesSectionEdit.js/ Редагування групи (note_section) — група це дата РРРР-ММ-ДД
// Отримує itemData через route.params (передається з NotesListLevels.js: onEditSection)

import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  StatusBar,
  ToastAndroid,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute} from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {ThemeContext} from '@/context/ThemeContext';
import MyArrowBack from '@/components/main/MyArrowBack';
import changeNavigationBarColor from 'react-native-navigation-bar-color';

import {updateNoteSection, noteSectionNameExists} from '@/db/notes/noteActions';
import {dateToKey, keyToDate} from '@/db/notes/dateKey';

const NotesSectionEdit = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const itemData = route.params?.itemData; // {id, pn, name}
  const [date, setDate] = useState(keyToDate(itemData?.name));
  const [showPicker, setShowPicker] = useState(false);

  //   Колір
  const {sizes, getColorScheme, isDarkMode} = useContext(ThemeContext);
  const indexScheme = 2;
  const scheme = getColorScheme(indexScheme);
  const cPageBorderBg = scheme.cardBg;
  const cStatusBarBg = scheme.pageBg;
  const cPageHeadBg = scheme.pageBg;
  const cPageHeadText = scheme.pageOn;
  const cPageBg = scheme.pageBg;
  const cInputBg = scheme.inputBg;
  const cInputText = scheme.inputOn;
  const cLabelText = scheme.pageOn;
  const cBtnBg = scheme.buttonBg;
  const cBtnText = scheme.buttonOn;
  const sPageHeadIcon = sizes.sPageHeadIcon;
  const sBtnFontSize = sizes.sBtnFontLg;

  useEffect(() => {
    changeNavigationBarColor(cPageBorderBg, !isDarkMode);
  }, [cPageBorderBg, isDarkMode]);

  const updateData = async () => {
    if (!itemData || !itemData.id) {
      console.log('Помилка: немає itemData.id для редагування');
      return;
    }
    const key = dateToKey(date);
    try {
      if (await noteSectionNameExists(key, itemData.id)) {
        ToastAndroid.show('Така група вже є', ToastAndroid.SHORT);
        return;
      }
      await updateNoteSection(itemData.id, key);
      ToastAndroid.show('Запис оновлено!', ToastAndroid.SHORT);
      navigation.goBack();
    } catch (error) {
      console.log('Помилка оновлення note_section:', error);
      ToastAndroid.show('Запис не оновлено!', ToastAndroid.SHORT);
    }
  };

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
            titleText={'Редагування групи'}
          />
        </View>
        <View style={styles.bodyPageContainer}>
          <View style={styles.inputContainer}>
            <Text style={[styles.label, {color: cLabelText}]}>Дата групи</Text>
            <TouchableOpacity
              onPress={() => setShowPicker(true)}
              style={[styles.input, {backgroundColor: cInputBg}]}>
              <Text style={{color: cInputText, fontSize: 16}}>
                {dateToKey(date)}
              </Text>
            </TouchableOpacity>
          </View>
          {showPicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              onChange={(event, selected) => {
                setShowPicker(false);
                if (event.type === 'set' && selected) setDate(selected);
              }}
            />
          )}
          <TouchableOpacity
            onPress={updateData}
            style={[styles.submitBtn, {backgroundColor: cBtnBg}]}>
            <Text
              style={[
                styles.btnText,
                {color: cBtnText, fontSize: sBtnFontSize},
              ]}>
              Зберегти зміни
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default NotesSectionEdit;

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    borderRadius: 15,
    margin: '2%',
  },
  pageHeadContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bodyPageContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  inputContainer: {
    width: '90%',
    alignSelf: 'center',
    marginTop: 10,
  },
  input: {
    height: 50,
    borderRadius: 10,
    borderWidth: 0.3,
    paddingLeft: 20,
    justifyContent: 'center',
  },
  submitBtn: {
    width: '80%',
    height: 50,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
    alignSelf: 'center',
    marginBottom: 10,
  },
  label: {
    marginBottom: 4,
  },
});
