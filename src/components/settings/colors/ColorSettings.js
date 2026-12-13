// ColorSettings.js
// Вибір колірної палітри + попередній перегляд поточної схеми.
import {View, Text, StyleSheet, StatusBar, ScrollView} from 'react-native';
import React, {useEffect, useContext} from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import changeNavigationBarColor from 'react-native-navigation-bar-color';

import MyArrowBack from '@/components/main/MyArrowBack';
import {ThemeContext} from '@/context/ThemeContext';
import ColorSettingDropList from './ColorSettingDropList';
import RTopBar from '@/components/main/RTopBar';
import RBotBar from '@/components/main/RBotBar';

// Кількість кольорів палітри для попереднього перегляду (0..13)
const PALETTE_SLOTS = Array.from({length: 14}, (_, i) => i);
// Темна цифра на світлому квадраті, світла на темному (за яскравістю фону)
const numColor = hex => {
  const h = String(hex).replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#1a1a1a' : '#ffffff';
};

export default function ColorSettings() {
  const {colors, getColorScheme, sizes, isDarkMode} = useContext(ThemeContext);
  const indexScheme = 0;
  const scheme = getColorScheme(indexScheme);

  const cPageBorderBg = scheme.cardBg;
  const cStatusBarBg = scheme.cardBg;
  const cPageHeadBg = scheme.titleBg;
  const cPageHeadText = scheme.titleOn;
  const cPageBg = scheme.pageBg;
  const cPageOn = scheme.pageOn;
  const cTopBarBg = scheme.cardBg;
  const cTopBarOn = scheme.iconTbOn;
  const cBotBar = scheme.cardBg;
  const cBotBarIconBgAct = scheme.cardBg;
  const cThemesHead = scheme.headerBg;
  const cThemesHeadText = scheme.headerOn;
  const cBtnBg = scheme.buttonBg;
  const cBtnOn = scheme.buttonOn;
  const cAccentBg = scheme.accentBg;
  const cAccentOn = scheme.accentOn;
  const cSoftBg = scheme.accentSoftBg;
  const cSoftOn = scheme.accentSoftOn;
  const cBorder = scheme.border;
  const sizeIcon = sizes.sBarIcon;

  useEffect(() => {
    changeNavigationBarColor(cPageBorderBg, !isDarkMode);
  }, [cPageBorderBg, isDarkMode]);

  return (
    <SafeAreaView style={{flex: 1}}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={cStatusBarBg}
      />
      <RTopBar pcBg={cTopBarBg} pcOn={cTopBarOn} />

      <View style={[styles.pageContainer, {backgroundColor: cPageBorderBg}]}>
        {/* Шапка */}
        <View
          style={[styles.pageHeadContainer, {backgroundColor: cPageHeadBg}]}>
          <MyArrowBack color={cPageHeadText} sizeIcon={sizeIcon} />
        </View>

        <View style={{flex: 1, backgroundColor: cPageBg}}>
          {/* Вибір палітри */}
          <View style={[styles.themesHead, {backgroundColor: cThemesHead}]}>
            <Text style={[styles.themesHeadText, {color: cThemesHeadText}]}>
              Виберіть колір 👉
            </Text>
            <ColorSettingDropList />
          </View>

          {/* Попередній перегляд поточної схеми */}
          <ScrollView contentContainerStyle={styles.preview}>
            <Text style={[styles.previewTitle, {color: cPageOn}]}>
              Поточна палітра
            </Text>
            <View style={styles.swatches}>
              {PALETTE_SLOTS.map(i => (
                <View
                  key={i}
                  style={[
                    styles.swatch,
                    {backgroundColor: colors[`cT${i}`], borderColor: cBorder},
                  ]}>
                  <Text
                    style={[
                      styles.swatchNum,
                      {color: numColor(colors[`cT${i}`])},
                    ]}>
                    {i}
                  </Text>
                </View>
              ))}
            </View>

            <Text style={[styles.previewTitle, {color: cPageOn}]}>
              Приклади
            </Text>
            <View style={[styles.sample, {backgroundColor: cBtnBg}]}>
              <Text style={[styles.sampleText, {color: cBtnOn}]}>Кнопка</Text>
            </View>
            <View style={[styles.sample, {backgroundColor: cAccentBg}]}>
              <Text style={[styles.sampleText, {color: cAccentOn}]}>
                Акцентна картка
              </Text>
            </View>
            <View style={[styles.sample, {backgroundColor: cSoftBg}]}>
              <Text style={[styles.sampleText, {color: cSoftOn}]}>
                М'який акцент
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>

      <RBotBar pcBg={cBotBar} pcIconBgAct={cBotBarIconBgAct} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    paddingHorizontal: 8,
    borderRadius: 15,
  },
  pageHeadContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    paddingHorizontal: 12,
  },
  themesHead: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 25,
    gap: 5,
  },
  themesHeadText: {
    fontSize: 14,
    fontWeight: 'bold',
    alignSelf: 'center',
    fontFamily: 'Poppins-Bold',
  },
  preview: {
    padding: 12,
    gap: 10,
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 6,
  },
  swatches: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  swatch: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 2,
  },
  swatchNum: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  sample: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  sampleText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
