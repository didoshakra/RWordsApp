//LanguageSettingsModal.js
//Налаштування списку слів: мови перекладу та реверсний переклад

import React, {useState, useContext} from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Keyboard,
  TouchableWithoutFeedback,
  ScrollView,
  ToastAndroid,
  Switch,
} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

import {SettingsContext} from '@/context/SettingsContext';
import {ThemeContext} from '@/context/ThemeContext';
import {LanguagePickers} from './LanguagePickers';

const LanguageSettingsModal = ({pcBg = 'transparent', pcOn = 'gray'}) => {
  const [isVisible, setIsVisible] = useState(false);
  const {settings, setSettings} = useContext(SettingsContext);
  const {sizes, getColorScheme} = useContext(ThemeContext);
  const scheme = getColorScheme(0);

  const cPageHeadText = scheme.pageOn;
  const cModalViewBG = scheme.modalBg;
  const cModalViewBorder = scheme.border;
  const cSectionHeadText = scheme.modalOn;
  const cInputBg = scheme.inputBg;
  const cInputOn = scheme.inputOn;
  const cBtnBg = scheme.buttonBg;
  const cBtnText = scheme.buttonOn;

  const [fromLanguage, setFromLanguage] = useState(
    settings?.fromLanguage ?? 'uk-UA',
  );
  const [toLanguage, setToLanguage] = useState(settings?.toLanguage ?? 'en-GB');
  const [reversTranslate, setReversTranslate] = useState(
    settings?.reversTranslate ?? false,
  );

  const handleSave = () => {
    setSettings(prev => ({
      ...prev,
      fromLanguage,
      toLanguage,
      reversTranslate,
    }));
    setIsVisible(false);
    ToastAndroid.show('Збережено', ToastAndroid.SHORT);
  };

  const SwitchRow = ({label, value, onChange, text}) => (
    <View style={styles.switchRow}>
      <Text style={[styles.label, {color: cSectionHeadText}]}>{label}</Text>
      <View style={{flexDirection: 'row', alignItems: 'center', gap: 6}}>
        <Switch value={value} onValueChange={onChange} />
        <Text style={{color: cSectionHeadText}}>{text}</Text>
      </View>
    </View>
  );

  return (
    <View>
      <Modal visible={isVisible} animationType="slide" transparent={true}>
        <TouchableOpacity
          style={styles.centeredView}
          onPress={() => setIsVisible(false)}
        />
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View
            style={[
              styles.modalView,
              {backgroundColor: cModalViewBG, borderColor: cModalViewBorder},
            ]}>
            <Text style={[styles.modalHeadText, {color: cPageHeadText}]}>
              Налаштування списку слів
            </Text>

            <ScrollView contentContainerStyle={{paddingBottom: 20}}>
              <Text style={[styles.subHead, {color: cSectionHeadText}]}>
                Мови:
              </Text>
              <LanguagePickers
                fromLanguage={fromLanguage}
                setFromLanguage={setFromLanguage}
                toLanguage={toLanguage}
                setToLanguage={setToLanguage}
                cInputBg={cInputBg}
                cInputOn={cInputOn}
                cSectionHeadText={cSectionHeadText}
                cModalViewBG={cModalViewBG}
              />

              <View style={styles.separator} />

              <Text style={[styles.subHead, {color: cSectionHeadText}]}>
                Переклад:
              </Text>
              <SwitchRow
                label="Реверсний переклад:"
                value={reversTranslate}
                onChange={setReversTranslate}
                text={reversTranslate ? '✅' : '❌'}
              />
            </ScrollView>

            <View style={styles.buttonsContainer}>
              <TouchableOpacity
                style={[styles.button, {backgroundColor: cBtnBg}]}
                onPress={handleSave}>
                <AntDesign name="save" color={cBtnText} size={20} />
                <Text style={{color: cBtnText}}>Зберегти</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, {backgroundColor: cBtnBg}]}
                onPress={() => setIsVisible(false)}>
                <AntDesign name="close" color={cBtnText} size={20} />
                <Text style={{color: cBtnText}}>Вийти</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <TouchableOpacity
        onPress={() => setIsVisible(true)}
        style={styles.iconContainer}>
        <MaterialIcons
          name={'settings'}
          color={pcOn || 'gray'}
          size={sizes.sIcon || 32}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  centeredView: {flex: 1, backgroundColor: 'rgba(0,0,0,0.3)'},
  modalView: {
    width: '95%',
    maxHeight: '92%',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignSelf: 'center',
    position: 'absolute',
    bottom: 10,
  },
  modalHeadText: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  subHead: {fontSize: 14, fontWeight: 'bold', marginBottom: 5, marginTop: 10},
  separator: {height: 1, backgroundColor: '#ccc', marginVertical: 10},
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 4,
  },
  label: {flex: 1, fontSize: 14, fontWeight: '500'},
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15,
    paddingVertical: 10,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 50,
    gap: 8,
    minWidth: 120,
    justifyContent: 'center',
  },
  iconContainer: {alignSelf: 'center'},
});

export default LanguageSettingsModal;
