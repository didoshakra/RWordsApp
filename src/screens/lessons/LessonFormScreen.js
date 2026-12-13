// src/screens/lessons/LessonFormScreen.js
// ОДИН екран для додавання ТА редагування уроку.
// Реєструється в RootStack під іменами LessonsAdd і LessonsEdit.

import React, {useContext, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ToastAndroid,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute} from '@react-navigation/native';

import {ThemeContext} from '@/context/ThemeContext';
import MyArrowBack from '@/components/main/MyArrowBack';
import {insertLesson, updateLesson} from '@/db/lessons/lessonsActions';

const STATUS_OPTIONS = [
  {key: 'planned', label: '⏳ Заплановано'},
  {key: 'learning', label: '🔄 Вивчається'},
  {key: 'done', label: '✅ Завершено'},
];

const LessonFormScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const editingLesson = route.params?.itemData ?? null;
  const isEdit = !!editingLesson;

  const {getColorScheme} = useContext(ThemeContext);
  const scheme = getColorScheme(0);

  // Кольори компонента
  const cPageBg = scheme.pageBg;
  const cStatusBarBg = scheme.pageBg;
  const cPageOn = scheme.pageOn;

  const cInputBg = scheme.inputBg;
  const cInputOn = scheme.inputOn;
  const cInputBorder = scheme.inputBorder;
  const cPlaceholder = scheme.inputPlaceholder;

  const cActiveBg = scheme.activeBg;
  const cActiveOn = scheme.activeOn;

  const cButtonBg = scheme.buttonBg;
  const cButtonOn = scheme.buttonOn;

  const [title, setTitle] = useState(editingLesson?.title ?? '');
  const [description, setDescription] = useState(
    editingLesson?.description ?? '',
  );
  const [status, setStatus] = useState(editingLesson?.status ?? 'planned');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Помилка', 'Введіть назву уроку');
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        await updateLesson(
          editingLesson.id,
          title.trim(),
          description.trim(),
          status,
        );
        ToastAndroid.show('Урок оновлено', ToastAndroid.SHORT);
      } else {
        await insertLesson(title.trim(), description.trim(), status);
        ToastAndroid.show('Урок додано', ToastAndroid.SHORT);
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Помилка', e?.message || String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: cPageBg}}>
      <View style={[styles.head, {backgroundColor: cStatusBarBg}]}>
        <MyArrowBack
          color={cPageOn}
          colorIconBg={cStatusBarBg}
          sizeIcon={24}
          titleText={isEdit ? 'Редагувати урок' : 'Новий урок'}
        />
      </View>

      <ScrollView
        style={{flex: 1, padding: 12}}
        keyboardShouldPersistTaps="handled">
        <Text style={[styles.label, {color: cPageOn}]}>Назва уроку</Text>

        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Наприклад: Урок 1"
          placeholderTextColor={cPlaceholder}
          style={[
            styles.input,
            {
              backgroundColor: cInputBg,
              color: cInputOn,
              borderColor: cInputBorder,
            },
          ]}
        />

        <Text style={[styles.label, {color: cPageOn, marginTop: 16}]}>
          Опис
        </Text>

        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Необов'язково"
          placeholderTextColor={cPlaceholder}
          multiline
          textAlignVertical="top"
          style={[
            styles.textarea,
            {
              backgroundColor: cInputBg,
              color: cInputOn,
              borderColor: cInputBorder,
            },
          ]}
        />

        <Text style={[styles.label, {color: cPageOn, marginTop: 16}]}>
          Статус
        </Text>

        <View style={styles.statusRow}>
          {STATUS_OPTIONS.map(opt => {
            const active = opt.key === status;

            return (
              <TouchableOpacity
                key={opt.key}
                onPress={() => setStatus(opt.key)}
                style={[
                  styles.statusBtn,
                  {borderColor: cInputBorder},
                  active && {
                    backgroundColor: cActiveBg,
                    borderColor: cActiveBg,
                  },
                ]}>
                <Text
                  style={{
                    color: active ? cActiveOn : cPageOn,
                    fontWeight: '600',
                    fontSize: 13,
                  }}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          disabled={saving}
          onPress={handleSave}
          style={[
            styles.saveBtn,
            {backgroundColor: cButtonBg, opacity: saving ? 0.6 : 1},
          ]}>
          <Text style={{color: cButtonOn, fontWeight: '700'}}>
            {saving
              ? 'Збереження...'
              : isEdit
              ? 'Зберегти зміни'
              : 'Додати урок'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default LessonFormScreen;

const styles = StyleSheet.create({
  head: {flexDirection: 'row', alignItems: 'center'},
  label: {fontSize: 14, fontWeight: '600', marginBottom: 6},
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 15,
  },
  textarea: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    minHeight: 100,
  },
  statusRow: {flexDirection: 'row', gap: 8, flexWrap: 'wrap'},
  statusBtn: {
    borderWidth: 2,
    borderRadius: 100,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  saveBtn: {
    marginTop: 24,
    marginBottom: 40,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
});
