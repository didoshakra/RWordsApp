// src/screens/learning/LearningHomeScreen.js

import React, {useContext} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

import {ThemeContext} from '@/context/ThemeContext';
import LearningHelp from './LearningHelp';

const LearningHomeScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const {isDarkMode, getColorScheme} = useContext(ThemeContext);
  const scheme = getColorScheme(1);

  // Кольори компонента
  const cPageBg = scheme.pageBg;
  const cStatusBarBg = scheme.pageBg;
  const cPageOn = scheme.pageOn;

  const cCardContainerBg = scheme.cardBg;
  const cCardContainerBorder = scheme.cardBorder;

  const cButtonBg = scheme.buttonBg;
  const cButtonOn = scheme.buttonOn;
  const cButtonBorder = scheme.border;

  const cAccentBg = scheme.accentBg;
  const cAccentOn = scheme.accentOn;

  return (
    <View
      style={{
        flex: 1,
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        paddingLeft: insets.left,
        paddingRight: insets.right,
        backgroundColor: cPageBg,
      }}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={cStatusBarBg}
      />

      <View
        style={[
          styles.pageContainer,
          {
            backgroundColor: cCardContainerBg,
            borderColor: cCardContainerBorder,
          },
        ]}>
        {/* Шапка */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Home')}
            accessibilityRole="button"
            accessibilityLabel="Назад"
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Ionicons name="arrow-back" size={22} color={cPageOn} />
          </TouchableOpacity>

          <Text style={[styles.headerTitle, {color: cPageOn}]}>Навчання</Text>

          <View style={styles.headerSpacer}>
            <LearningHelp pcOn={cPageOn} indexScheme={1} />
          </View>
        </View>

        {/* Картки */}
        <View style={styles.cards}>
          <TouchableOpacity
            style={[
              styles.card,
              {
                backgroundColor: cButtonBg,
                borderColor: cButtonBorder,
              },
            ]}
            onPress={() => navigation.navigate('RulesListLevels')}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Правила. Граматика з прикладами">
            <MaterialIcons name="menu-book" size={52} color={cButtonOn} />
            <Text style={[styles.cardTitle, {color: cButtonOn}]}>Правила</Text>
            <Text style={[styles.cardSub, {color: cButtonOn}]}>
              граматика з прикладами
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.card,
              {
                backgroundColor: cButtonBg,
                borderColor: cButtonBorder,
              },
            ]}
            onPress={() => navigation.navigate('LessonsListScreen')}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Уроки. Теми й правила за планом">
            <MaterialIcons name="school" size={52} color={cButtonOn} />
            <Text style={[styles.cardTitle, {color: cButtonOn}]}>Уроки</Text>
            <Text style={[styles.cardSub, {color: cButtonOn}]}>
              теми й правила за планом
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.card,
              styles.cardAccent,
              {
                backgroundColor: cAccentBg,
                borderColor: cButtonBorder,
              },
            ]}
            onPress={() => navigation.navigate('Words')}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Вчити слова. Слухай і оцінюй: знаю або не знаю">
            <MaterialIcons name="headphones" size={52} color={cAccentOn} />
            <Text style={[styles.cardTitle, {color: cAccentOn}]}>
              Вчити слова
            </Text>
            <Text style={[styles.cardSub, {color: cAccentOn}]}>
              слухай і оцінюй: знаю / не знаю
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default LearningHomeScreen;

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    borderRadius: 15,
    borderWidth: 2,
    margin: '1%',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Poppins-Regular',
  },
  headerSpacer: {width: 22},
  cards: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
    gap: 14,
  },
  card: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  cardAccent: {
    elevation: 8,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '700',
    fontFamily: 'Poppins-Medium',
    textAlign: 'center',
  },
  cardSub: {
    fontSize: 13,
    fontFamily: 'Poppins-Regular',
    textAlign: 'center',
    opacity: 0.85,
  },
});
