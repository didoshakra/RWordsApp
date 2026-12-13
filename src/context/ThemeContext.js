// ThemeContext.js
// Кольори тем зберігаються і завантажуються із AsyncStorage
// 2025.05.21 / 3-х схеми кольорів

import React, {createContext, useState, useEffect, useMemo} from 'react';
import {useColorScheme} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

const ThemeProvider = ({children}) => {
  const isDarkMode = useColorScheme() === 'dark';

  const changeTheme = props => {
    setColTheme(props);
  };

  // ******************
  const [colTheme, setColTheme] = useState('slateteal');

  // Tailwind-палітри
  const allPaths = {
    slateteal: require('../styles/themes/tailwind/slateteal'),
    navy: require('../styles/themes/tailwind/navy'),
    graphite: require('../styles/themes/tailwind/graphite'),
    olive: require('../styles/themes/tailwind/olive'),
    zinc: require('../styles/themes/tailwind/zinc'),
    fuchsia: require('../styles/themes/tailwind/fuchsia'),
    violet: require('../styles/themes/tailwind/violet'),
    indigo: require('../styles/themes/tailwind/indigo'),
    blue: require('../styles/themes/tailwind/blue'),
    cyan: require('../styles/themes/tailwind/cyan'),
    teal: require('../styles/themes/tailwind/teal'),
    emerald: require('../styles/themes/tailwind/emerald'),
    amber: require('../styles/themes/tailwind/amber'),
    rose: require('../styles/themes/tailwind/rose'),
    red: require('../styles/themes/tailwind/red'),
  };

  // ******************

  // Завантаження теми з AsyncStorage при запуску
  useEffect(() => {
    AsyncStorage.getItem('colTheme').then(value => {
      const key = value ? value.toLowerCase() : null;
      if (key && allPaths[key]) {
        setColTheme(key);
      }
    });
  }, []);

  // Збереження теми при зміні
  useEffect(() => {
    AsyncStorage.setItem('colTheme', colTheme);
  }, [colTheme]);

  // Схема за замовчуванням
  const themeDefault = [
    /* tSlateTeal */
    '#FFFFFF', //0
    '#F8FAFC', //1
    '#F1F5F9', //2
    '#E2E8F0', //3
    '#CBD5E1', //4
    '#94A3B8', //5
    '#64748B', //6
    '#475569', //7
    '#334155', //8
    '#1e293b', //9
    '#DC2626', //10-Akcent1
    '#0F766E', //11-Akcent
    '#CCFBF1', //12-Secondery/Легкий фон
    '#FDE68A', // 13 — accentBg
  ];

  // Кешування завантаженої поточної theme
  const theme = useMemo(() => {
    const loadedTheme = allPaths[String(colTheme).toLowerCase()];
    return loadedTheme || themeDefault;
  }, [colTheme]);

  const darkScheme = [
    '#5A6B82', // 0 - світліший холодний сірий
    '#3E516C', // 1 - середній холодний сірий
    '#292929', // 2 - темний сірий
    '#1F1F1F', // 3 - дуже темний сірий
    '#0B101F', // 4 - глибокий темно-синій
    '#FFFFFF', // 5 - білий
  ];

  // Темна схема завжди починається після останнього кольору основної палітри.
  const darkStart = theme.length;
  const darkIndex = offset => darkStart + offset;

  // Об'єднання тем
  const unTheme = [...theme, ...darkScheme];

  //** Вибираємо колір або об'єкт кольорів схеми за індексом/назвою
  const getColorScheme = (index = 0, nameColor) => {
    index = index > 2 ? 2 : index;

    const map = {
      // Основний фон
      topBarBg: !isDarkMode
        ? [0, 1, 2]
        : [darkIndex(0), darkIndex(1), darkIndex(2)],
      topBarOn: !isDarkMode ? [8, 9, 10] : [1, 2, 4],

      bottomBarBg: !isDarkMode
        ? [0, 1, 2]
        : [darkIndex(0), darkIndex(1), darkIndex(2)],
      bottomBarOn: !isDarkMode ? [8, 9, 10] : [1, 2, 4],

      // Іконки
      iconTbBg: !isDarkMode
        ? [0, 1, 2]
        : [darkIndex(0), darkIndex(1), darkIndex(2)],
      iconTbOn: !isDarkMode ? [7, 8, 9] : [0, 1, 2],
      iconTbBgAct: !isDarkMode ? [1, 0, 1] : [4, 5, 6],
      iconTbOnAct: !isDarkMode ? [7, 8, 9] : [0, 0, 0],
      iconTbBorder: !isDarkMode ? [4, 5, 6] : [9, 10, 11],

      tabBarBg: !isDarkMode
        ? [0, 1, 2]
        : [darkIndex(0), darkIndex(1), darkIndex(2)],
      tabBarOn: !isDarkMode ? [7, 10, 9] : [0, 1, 4],

      // Площини
      pageBg: !isDarkMode
        ? [0, 1, 2]
        : [darkIndex(1), darkIndex(2), darkIndex(3)],
      pageOn: !isDarkMode ? [8, 9, 9] : [1, 2, 4],
      pageBorder: !isDarkMode
        ? [1, 2, 3]
        : [darkIndex(2), darkIndex(3), darkIndex(4)],
      pageBorderLight: !isDarkMode
        ? [0, 0, 1]
        : [darkIndex(0), darkIndex(1), darkIndex(2)],

      cardBg: !isDarkMode
        ? [1, 2, 3]
        : [darkIndex(1), darkIndex(2), darkIndex(3)],
      cardOn: !isDarkMode ? [8, 9, 9] : [0, 1, 1],
      cardBorder: !isDarkMode
        ? [2, 3, 4]
        : [darkIndex(2), darkIndex(3), darkIndex(4)],
      cardBorderLight: !isDarkMode
        ? [0, 1, 2]
        : [darkIndex(0), darkIndex(1), darkIndex(2)],

      // Modal
      modalBg: !isDarkMode
        ? [darkIndex(5), 0, 1]
        : [darkIndex(2), darkIndex(3), darkIndex(4)],
      modalOn: !isDarkMode ? [8, 9, 9] : [1, 2, 12],

      // Випадаючі меню
      droopMeneBg: !isDarkMode
        ? [1, 2, 3]
        : [darkIndex(0), darkIndex(1), darkIndex(1)],
      droopMeneOn: !isDarkMode ? [8, 9, 9] : [1, 2, 4],

      // Заголовок сторінки
      titleBg: !isDarkMode
        ? [2, 3, 4]
        : [darkIndex(0), darkIndex(1), darkIndex(1)],
      titleOn: !isDarkMode ? [10, 10, 10] : [12, 12, 12],

      //   // Назва шапки таблиці
      //   headerBg: !isDarkMode ? [3, 4, 5] : [3, 4, 5],
      //   headerOn: !isDarkMode ? [10, 10, 10] : [10, 10, 10],
      //   headerBgAct: !isDarkMode ? [4, 5, 6] : [4, 5, 6],
      //   headerOnAct: !isDarkMode ? [8, 9, 0] : [8, 9, 0],

      //   // Елементи таблиці/меню
      //   sectionBg: !isDarkMode ? [2, 3, 4] : [2, 3, 4],
      //   sectionOn: !isDarkMode ? [9, 9, 9] : [9, 9, 9],
      //   level1Bg: !isDarkMode ? [1, 2, 3] : [2, 3, 4],
      //   level1On: !isDarkMode ? [9, 9, 9] : [9, 9, 9],
      //   itemBg: !isDarkMode ? [darkIndex(5), 0, 1] : [darkIndex(5), 0, 1],
      //   itemOn: !isDarkMode ? [9, 9, 9] : [9, 9, 9],
      //   itemBgAct: !isDarkMode ? [0, 1, 2] : [0, 1, 2],
      //   itemOnAct: !isDarkMode ? [8, 9, darkIndex(5)] : [8, 9, darkIndex(5)],

      // Назва шапки таблиці
      headerBg: !isDarkMode
        ? [3, 4, 5]
        : [darkIndex(2), darkIndex(2), darkIndex(2)],
      headerOn: !isDarkMode
        ? [10, 10, 10]
        : [darkIndex(5), darkIndex(5), darkIndex(5)],
      headerBgAct: !isDarkMode
        ? [4, 5, 6]
        : [darkIndex(0), darkIndex(0), darkIndex(0)],
      headerOnAct: !isDarkMode
        ? [8, 9, 0]
        : [darkIndex(5), darkIndex(5), darkIndex(5)],

      // Елементи таблиці/меню
      sectionBg: !isDarkMode
        ? [2, 3, 4]
        : [darkIndex(1), darkIndex(1), darkIndex(1)],
      sectionOn: !isDarkMode
        ? [9, 9, 9]
        : [darkIndex(5), darkIndex(5), darkIndex(5)],

      level1Bg: !isDarkMode
        ? [1, 2, 3]
        : [darkIndex(2), darkIndex(2), darkIndex(2)],
      level1On: !isDarkMode
        ? [9, 9, 9]
        : [darkIndex(5), darkIndex(5), darkIndex(5)],

      itemBg: !isDarkMode
        ? [darkIndex(5), 0, 1]
        : [darkIndex(3), darkIndex(3), darkIndex(3)],
      itemOn: !isDarkMode
        ? [9, 9, 9]
        : [darkIndex(5), darkIndex(5), darkIndex(5)],

      itemBgAct: !isDarkMode
        ? [0, 1, 2]
        : [darkIndex(0), darkIndex(0), darkIndex(0)],
      itemOnAct: !isDarkMode
        ? [8, 9, darkIndex(5)]
        : [darkIndex(5), darkIndex(5), darkIndex(5)],

      // Ввід
      inputBg: !isDarkMode
        ? [darkIndex(5), 0, 1]
        : [darkIndex(0), darkIndex(0), darkIndex(0)],
      inputOn: !isDarkMode ? [8, 9, darkIndex(1)] : [1, 2, 4],
      inputBorder: !isDarkMode
        ? [5, 6, 7]
        : [darkIndex(1), darkIndex(1), darkIndex(1)],
      inputBgAct: !isDarkMode ? [2, 3, 4] : [2, 3, 4],
      inputOnAct: !isDarkMode ? [8, 9, 0] : [8, 9, darkIndex(1)],

      // Кнопки
      buttonBg: !isDarkMode ? [6, 7, 8] : [9, 10, 11],
      buttonOn: !isDarkMode ? [0, 0, 1] : [1, 2, 3],
      buttonBgAct: !isDarkMode
        ? [4, 5, 6]
        : [darkIndex(2), darkIndex(3), darkIndex(4)],
      buttonOnAct: !isDarkMode ? [12, 0, 1] : [1, 2, 9],
      buttonBorder: !isDarkMode ? [4, 5, 6] : [9, 10, 11],

      // Активний елемент
      activeBg: !isDarkMode ? [3, 4, 5] : [3, 4, 5],
      activeOn: !isDarkMode ? [0, 1, 2] : [0, 1, 2],

      // Обводки
      border: !isDarkMode
        ? [5, 6, 7]
        : [darkIndex(1), darkIndex(1), darkIndex(1)],
      focusBorer: !isDarkMode
        ? [6, 7, 8]
        : [darkIndex(0), darkIndex(1), darkIndex(1)],
      outline: !isDarkMode
        ? [7, 8, 9]
        : [darkIndex(0), darkIndex(1), darkIndex(2)],

      // Акцентна картка
      accentBg: !isDarkMode ? [13, 13, 13] : [13, 13, 13],
      accentOn: !isDarkMode ? [10, 10, 10] : [10, 10, 10],

      // М'яка акцентна картка
      accentSoftBg: !isDarkMode ? [12, 12, 12] : [12, 12, 12],
      accentSoftOn: !isDarkMode ? [11, 11, 11] : [11, 11, 10],
    };

    if (nameColor) {
      const colorArray = map[nameColor];
      if (!colorArray) {
        console.warn(`Color name "${nameColor}" не знайдено.`);
        return null;
      }
      return unTheme[colorArray[index]];
    }

    const result = {};
    for (const key in map) {
      result[key] = unTheme[map[key][index]];
    }
    return result;
  };

  // Старий блок
  const getContrastTextColor = (bgColor, colBlack, colWhite) => {
    const hex = bgColor.replace('#', '');

    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    return luminance > 0.75 ? colBlack : colWhite;
  };

  const BgD0 = '#52607A';
  const BgD = '#0A0F1E';
  const Bg1D = '#1E1E1E';
  const Bg2D = '#252525';
  const Bg3D = '#3B4A66';

  const White = '#FFFFFF';
  const Gray = '#212121';

  const cTh0 = theme[0] || '#E0F7FA';
  const cTh1 = theme[1] || '#B2EBF2';
  const cTh2 = theme[2] || '#80DEEA';
  const cTh3 = theme[3] || '#4DD0E1';
  const cTh4 = theme[4] || '#26C6DA';
  const cTh5 = theme[5] || '#00BCD4';
  const cTh6 = theme[6] || '#00ACC1';
  const cTh7 = theme[7] || '#0097A7';
  const cTh8 = theme[8] || '#00838F';
  const cTh9 = theme[9] || '#006064';
  const cTh10 = theme[10] || '#FF7A00';
  const cTh11 = theme[11] || '#FFAE00';
  const cTh12 = theme[12] || '#FF1300';

  const cBgW = !isDarkMode ? White : BgD0;
  const cBg = !isDarkMode ? cTh0 : BgD;
  const cBg1 = !isDarkMode ? cTh1 : Bg1D;
  const cBg2 = !isDarkMode ? cTh3 : Bg2D;
  const cBg3 = !isDarkMode ? cTh6 : cTh10;
  const cBg4 = !isDarkMode ? cTh8 : cTh4;
  const cBg5 = !isDarkMode ? cTh9 : cTh11;
  const cBgComA = !isDarkMode ? cTh10 : cTh12;
  const cBgSecL = !isDarkMode ? cTh11 : Bg3D;
  const cBgSecA = !isDarkMode ? cTh12 : Bg3D;

  const OnBgW = !isDarkMode ? Gray : White;
  const OnBg = getContrastTextColor(cBg, cTh9, White);
  const OnBg1 = getContrastTextColor(cBg1, cTh9, White);
  const OnBg2 = getContrastTextColor(cBg2, cTh9, White);
  const OnBg3 = getContrastTextColor(cBg3, cTh9, White);
  const OnBg4 = getContrastTextColor(cBg4, cTh9, White);
  const OnBg5 = getContrastTextColor(cBg5, cTh9, White);
  const OnBgComA = getContrastTextColor(cBgComA, cTh9, White);
  const OnBgSecL = getContrastTextColor(cBgSecL, cTh9, White);
  const OnBgSecA = getContrastTextColor(cBgSecA, cTh9, White);

  const cOnBgW = OnBgW;
  const cOnBg = OnBg;
  const cOnBg1 = OnBg1;
  const cOnBg2 = OnBg2;
  const cOnBg3 = OnBg3;
  const cOnBg4 = OnBg4;
  const cOnBg5 = OnBg5;
  const cOnBgComA = OnBgComA;
  const cOnBgSecL = OnBgSecL;
  const cOnBgSecA = OnBgSecA;

  const colors = {
    ctBarStyle: isDarkMode ? 'light-content' : 'dark-content',
    ctIsDarkMode: isDarkMode ? true : false,

    // Загальні кольори
    cT0: unTheme[0],
    cT1: unTheme[1],
    cT2: unTheme[2],
    cT3: unTheme[3],
    cT4: unTheme[4],
    cT5: unTheme[5],
    cT6: unTheme[6],
    cT7: unTheme[7],
    cT8: unTheme[8],
    cT9: unTheme[9],
    cT10: unTheme[10],
    cT11: unTheme[11],
    cT12: unTheme[12],
    cT13: unTheme[13], // 13-й колір основної палітри
    cT14: unTheme[darkIndex(0)],
    cT15: unTheme[darkIndex(1)],
    cT16: unTheme[darkIndex(2)],
    cT17: unTheme[darkIndex(3)],
    cT18: unTheme[darkIndex(4)],
    cT19: unTheme[darkIndex(5)],

    // Колірні пари
    cBgW: !isDarkMode ? unTheme[darkIndex(5)] : unTheme[darkIndex(4)],
    cBg: !isDarkMode ? unTheme[0] : unTheme[darkIndex(0)],
    cBg1: !isDarkMode ? unTheme[1] : unTheme[darkIndex(1)],
    cBg2: !isDarkMode ? unTheme[2] : unTheme[darkIndex(2)],
    cBg3: !isDarkMode ? unTheme[3] : unTheme[darkIndex(3)],
    cBg4: !isDarkMode ? unTheme[4] : unTheme[darkIndex(4)],
    cBg5: !isDarkMode ? unTheme[5] : unTheme[darkIndex(0)],
    cBg6: !isDarkMode ? unTheme[6] : unTheme[darkIndex(1)],
    cBg7: !isDarkMode ? unTheme[7] : unTheme[darkIndex(2)],
    cBg8: !isDarkMode ? unTheme[8] : unTheme[darkIndex(3)],
    cBg9: !isDarkMode ? unTheme[9] : unTheme[darkIndex(4)],
    cBg10: !isDarkMode ? unTheme[10] : unTheme[10],
    cBg11: !isDarkMode ? unTheme[11] : unTheme[11],
    cBg12: !isDarkMode ? unTheme[12] : unTheme[12],

    cOnW: !isDarkMode ? unTheme[darkIndex(4)] : unTheme[darkIndex(5)],
    cOn: !isDarkMode ? unTheme[8] : unTheme[0],
    cOn1: !isDarkMode ? unTheme[9] : unTheme[0],
    cOn2: !isDarkMode ? unTheme[9] : unTheme[1],
    cOn3: !isDarkMode ? unTheme[9] : unTheme[1],
    cOn4: !isDarkMode ? unTheme[darkIndex(5)] : unTheme[2],
    cOn5: !isDarkMode ? unTheme[0] : unTheme[2],
    cOn6: !isDarkMode ? unTheme[0] : unTheme[3],
    cOn7: !isDarkMode ? unTheme[0] : unTheme[3],
    cOn8: !isDarkMode ? unTheme[0] : unTheme[4],
    cOn9: !isDarkMode ? unTheme[0] : unTheme[4],
    cOn10: !isDarkMode ? unTheme[0] : unTheme[0],
    cOn11: !isDarkMode ? unTheme[0] : unTheme[0],
    cOn12: !isDarkMode ? unTheme[0] : unTheme[0],

    // Кольори з назвами
    whiteDM: !isDarkMode ? '#FFFFFF' : '#292929',
    darkDM: !isDarkMode ? '#292929' : '#FFFFFF',

    errorBG: !isDarkMode ? '#FDEAEA' : '#2B1F1F',
    errorOn: !isDarkMode ? '#B00020' : '#FF8A80',

    successBG: !isDarkMode ? '#EAF7EB' : '#1C2B1C',
    successOn: !isDarkMode ? '#388E3C' : '#69F0AE',

    warningBg: !isDarkMode ? '#FFF9E5' : '#2F2A1A',
    warningOn: !isDarkMode ? '#FBC02D' : '#FFD740',

    infoBg: !isDarkMode ? '#E3F2FD' : '#122631',
    infoOn: !isDarkMode ? '#0288D1' : '#80D8FF',

    link: '#1E90FF',
    eclipBg: isDarkMode ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.3)',

    // Старі загальні кольори
    ctWhite: '#FFFFFF',
    ctGrey: '#212121',
    ctTh0: cTh0,
    ctTh1: cTh1,
    ctTh2: cTh2,
    ctTh3: cTh2,
    ctTh4: cTh4,
    ctTh5: cTh5,
    ctTh6: cTh6,
    ctTh7: cTh7,
    ctTh8: cTh8,
    ctTh9: cTh9,
    ctTh10: cTh10,
    ctTh11: cTh11,
    ctTh12: cTh12,

    // Text
    ctOnBgW: cOnBgW,
    ctOnBg: cOnBg,
    ctOnBg1: cOnBg1,
    ctOnBg2: cOnBg2,
    ctOnBg3: cOnBg3,
    ctOnBg4: cOnBg4,
    ctOnBg5: cOnBg5,
    ctOnBg6: cOnBgComA,
    ctOnBg7: cOnBgSecL,
    ctOnBg8: cOnBgSecA,

    // Input
    ctBgInput: cBg,
    ctOnInput: cOnBg,

    // Act
    ctOnBgAct: cOnBgSecL,
    ctBgActSL: cBgSecL,

    ctBgAct1: cBg3,
    ctOnBgAct1: cOnBg3,

    // Btn
    ctBtnBg: cBg5,
    ctBtnBgCA: cBgComA,
    ctBtnText: cOnBg5,
    ctBtnText1: cOnBgComA,
    ctBtnBgActCA: cBgComA,
    ctBtnTextAct: cOnBgComA,

    ctPageHeadTitleText: OnBgSecA,

    // Modal
    ctModalBg: cBgSecL,
    ctModalText: cOnBgSecL,

    // Border
    ctBorder: !isDarkMode ? cTh5 : cTh10,
    ctBorder1: !isDarkMode ? cTh7 : cTh10,

    // Іконки
    ctIcon: !isDarkMode ? cTh9 : cTh1,
    ctIconAct: cTh8,
    ctIcOnBgAct: cTh8,
    ctIcon1: cTh12,
    ctIconAct1: cTh11,
    ctIcOnBgAct1: cTh10,
  };

  const sizes = {
    xxs: 10,
    xs: 12,
    sm: 14,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 28,

    sIcon: 20,
    sBarIcon: 24,
    sPageHeadIcon: 24,

    sPageHeadFont: 12,
    sPageHeadTitleFont: 14,
    sPageTitleFont: 18,
    sBtnFontSm: 14,
    sBtnFontMd: 16,
    sBtnFontLg: 18,
  };

  return (
    <ThemeContext.Provider
      value={{
        colTheme,
        changeTheme,
        colors,
        sizes,
        isDarkMode,
        getColorScheme,
      }}>
      {children}
    </ThemeContext.Provider>
  );
};

export {ThemeContext, ThemeProvider};
