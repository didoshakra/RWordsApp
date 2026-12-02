// src/components/web/SiteContentHint.js
// Тонкий рядок-підказка над таблицею: «Додатковий контент можна завантажити з сайту».
// Тап відкриває AppWebView одразу на потрібній сторінці сайту (path: '/rules', '/lessons', '/words').
import React, {useContext} from 'react';
import {Text, StyleSheet, TouchableOpacity} from 'react-native';
import {useNavigation} from '@react-navigation/native';

import {ThemeContext} from '@/context/ThemeContext';

const SiteContentHint = ({
  path = '/',
  text = '📲 Додатковий контент можна завантажити з сайту',
}) => {
  const navigation = useNavigation();
  const {getColorScheme} = useContext(ThemeContext);
  const scheme = getColorScheme(0);

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => navigation.navigate('AppWebView', {path})}
      style={[styles.box, {borderColor: scheme.border}]}>
      <Text style={[styles.text, {color: scheme.pageOn}]} numberOfLines={1}>
        {text}
      </Text>
    </TouchableOpacity>
  );
};

export default SiteContentHint;

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderRadius: 100,
    paddingVertical: 4,
    paddingHorizontal: 12,
    marginBottom: 4,
    alignSelf: 'center',
  },
  text: {fontSize: 12, fontWeight: '600', textDecorationLine: 'underline'},
});
