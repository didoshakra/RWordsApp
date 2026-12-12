/* eslint-disable react-native/no-inline-styles */
// Home.js

import {
  StyleSheet,
  View,
  StatusBar,
  Image,
  Text,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import React, {useContext, useEffect} from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import changeNavigationBarColor from 'react-native-navigation-bar-color';
import DeviceInfo from 'react-native-device-info';

import {ThemeContext} from '@/context/ThemeContext';
import RBotBar from '@/components/main/RBotBar';
import RTopBar from '@/components/main/RTopBar';

import logo from '@/assets/images/Sun_KozakGrow_1080.png';
import logoRa from '@/assets/images/SunMan_RW.png';
import homeBg from '@/assets/images/HomeBg.png';

const Home = () => {
  const navigation = useNavigation();
  const appVersion = DeviceInfo.getVersion();

  // ==========================================
  // КОЛЬОРИ ПОТОЧНОЇ ТЕМИ
  // ==========================================
  const {isDarkMode, getColorScheme} = useContext(ThemeContext);
  const scheme = getColorScheme(1);

  // Системна панель
  const cStatusBarBg = scheme.pageBg;

  // Верхня панель
  const cTopBarBg = scheme.pageBg;
  const cTopBarOn = scheme.pageOn;

  // Основна сторінка
  const cPageBg = scheme.pageBg;
  const cPageOn = scheme.pageOn;

  // Модальні вікна
  const cModalBg = scheme.modalBg;
  const cModalOn = scheme.modalOn;

  // Нижня панель
  const cBotBarBg = scheme.pageBg;
  const cBotBarOn = scheme.pageOn;
  const cBotBarIconBgAct = scheme.iconTbBgAct;
  const cBotBarIconOnAct = scheme.iconTbOnAct;

  // Кнопка навчання
  const cLearnButtonBg = scheme.iconTbBgAct;
  const cLearnButtonOn = scheme.iconTbOnAct;

  // ==========================================
  // ЗМІНА КОЛЬОРУ СИСТЕМНОЇ ПАНЕЛІ НАВІГАЦІЇ
  // ==========================================
  useEffect(() => {
    changeNavigationBarColor(cPageBg, isDarkMode);
  }, [cPageBg, isDarkMode]);

  // ==========================================
  // ПЕРЕВІРКА ОСТАННЬОЇ ВЕРСІЇ ПРОГРАМИ
  // ==========================================
  useEffect(() => {
    fetch('https://api.github.com/repos/didoshakra/rwords/releases/latest')
      .then(res => res.json())
      .then(data => {
        if (data.tag_name && data.tag_name.replace('v', '') !== appVersion) {
          Alert.alert(
            'Доступне оновлення',
            `Нова версія ${data.tag_name} доступна для завантаження`,
            [{text: 'Оновити', onPress: updateApp}, {text: 'Пізніше'}],
          );
        }
      })
      .catch(() => {});
  }, []);

  // ==========================================
  // ПЕРЕХІД ДО НАВЧАННЯ
  // ==========================================
  const openLearning = () => {
    navigation.navigate('Words');
  };

  // ==========================================
  // ЗАВАНТАЖЕННЯ ОНОВЛЕННЯ
  // ==========================================
  const updateApp = () => {
    const url =
      'https://github.com/didoshakra/rwords/releases/latest/download/rwords.apk';

    Linking.openURL(url).catch(() => {
      Alert.alert('Помилка', 'Не вдалося відкрити посилання на оновлення.');
    });
  };

  return (
    <SafeAreaView style={{flex: 1}}>
      {/* Системний статус-бар */}
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={cStatusBarBg}
      />

      {/* Верхня панель */}
      <RTopBar pcBg={cTopBarBg} pcOn={cTopBarOn} />

      {/* Основна область головного екрана */}
      <View style={[styles.container, {backgroundColor: cPageBg}]}>
        {/* Фонове зображення */}
        <Image source={homeBg} style={styles.background} />

        {/* Напівпрозорий шар для адаптації до теми */}
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFillObject,
            {
              backgroundColor: cPageBg,
              opacity: 0.55,
            },
          ]}
        />

        {/* Логотип RA */}
        <Image source={logoRa} style={styles.logoRa} resizeMode="contain" />

        {/* Заголовок і підзаголовок */}
        <View style={styles.heading}>
          <Text style={[styles.title, {color: cPageOn}]}>
            Вчіть слова,
            {'\n'}
            щоб подорожувати!
          </Text>

          <Text style={[styles.subtitle, {color: cPageOn}]}>
            Створюйте словники, слухайте та вивчайте мови із RWords!
          </Text>
        </View>

        {/* Центральна ілюстрація */}
        <View style={styles.mascotArea}>
          <Image source={logo} style={styles.logo} resizeMode="contain" />
        </View>

        {/* Кнопка переходу до навчання */}
        <TouchableOpacity
          style={[styles.learnButton, {backgroundColor: cLearnButtonBg}]}
          activeOpacity={0.8}
          onPress={openLearning}>
          <Text style={[styles.learnButtonText, {color: cLearnButtonOn}]}>
            Вчити слова
          </Text>
        </TouchableOpacity>
      </View>

      {/* Нижня панель навігації */}
      <RBotBar
        pcBg={cBotBarBg}
        pcOn={cBotBarOn}
        pcIconBgAct={cBotBarIconBgAct}
        pcIconOnAct={cBotBarIconOnAct}
        cModalBg={cModalBg}
        cModalOn={cModalOn}
      />
    </SafeAreaView>
  );
};

export default Home;

// ==========================================
// СТИЛІ ГОЛОВНОГО ЕКРАНА
// ==========================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    overflow: 'hidden',
  },

  // Фон на всю область
  background: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    resizeMode: 'stretch',
  },

  // Логотип RA
  logoRa: {
    width: '30%',
    height: 55,
    alignSelf: 'flex-start',
    marginLeft: '5%',
    marginTop: 2,
  },

  // Заголовок і підзаголовок
  heading: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: 2,
  },

  title: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 32,
  },

  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginTop: 6,
    fontWeight: '500',
    lineHeight: 20,
  },

  // Центральна ілюстрація
  mascotArea: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  logo: {
    width: '90%',
    height: '85%',
  },

  // Кнопка під ілюстрацією
  learnButton: {
    minWidth: '65%',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 10,
    elevation: 3,
  },

  learnButtonText: {
    fontSize: 19,
    fontWeight: 'bold',
  },
});
