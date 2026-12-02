// src/screens/lessons/LessonFormScreen.js
// ОДИН екран для додавання ТА редагування уроку (як RuleFormScreen).
//   - є route.params.itemData -> редагування
//   - нема itemData          -> новий локальний урок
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
    <SafeAreaView style={{flex: 1, backgroundColor: scheme.cardBg}}>
      <View style={[styles.head, {backgroundColor: scheme.pageBg}]}>
        <MyArrowBack
          color={scheme.pageOn}
          colorIconBg={scheme.pageBg}
          sizeIcon={24}
          titleText={isEdit ? 'Редагувати урок' : 'Новий урок'}
        />
      </View>

      <ScrollView
        style={{flex: 1, padding: 12}}
        keyboardShouldPersistTaps="handled">
        <Text style={[styles.label, {color: scheme.pageOn}]}>Назва уроку</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Наприклад: Урок 1"
          placeholderTextColor="#999"
          style={[
            styles.input,
            {color: scheme.pageOn, borderColor: scheme.border},
          ]}
        />

        <Text style={[styles.label, {color: scheme.pageOn, marginTop: 16}]}>
          Опис
        </Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Необов'язково"
          placeholderTextColor="#999"
          multiline
          textAlignVertical="top"
          style={[
            styles.textarea,
            {color: scheme.pageOn, borderColor: scheme.border},
          ]}
        />

        <Text style={[styles.label, {color: scheme.pageOn, marginTop: 16}]}>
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
                  {borderColor: scheme.border},
                  active && {
                    backgroundColor: '#ffd11a',
                    borderColor: '#ffd11a',
                  },
                ]}>
                <Text
                  style={{
                    color: active ? '#1a1a1a' : scheme.pageOn,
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
            {backgroundColor: scheme.buttonBg, opacity: saving ? 0.6 : 1},
          ]}>
          <Text style={{color: scheme.buttonOn, fontWeight: '700'}}>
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
