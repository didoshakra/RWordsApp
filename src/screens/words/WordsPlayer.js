// screens/words/WordsPlayer.js
// Презентаційний компонент: картки оригіналу й перекладу (+ картинка).
// Вся логіка й стан приходять пропсами.
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
} from 'react-native';

const WordsPlayer = ({
  wordData,
  wordIndex,
  showImg,
  imageSource,
  isDefault,
  getFontSize,
  handleCommand,
  showTranslation,
  reverseOrder,
  translateWord,
  cOutputBg,
  cOutputBorder,
  cPageOn,
  cKnownText,
  tapsEnabled = true, // false: картки без тапів (вікно «Озвучити»)
}) => {
  const current = wordData[wordIndex];
  if (!current) return null;

  const topText = reverseOrder ? current.translation || '' : current.word || '';
  const bottomText = reverseOrder
    ? current.word || ''
    : current.translation || '';

  const Tap = tapsEnabled ? TouchableOpacity : View;
  const tapProps = cmd =>
    tapsEnabled ? {onPress: () => handleCommand(cmd), activeOpacity: 0.8} : {};

  const cardStyle = [
    styles.wordTextContainer,
    {flex: 1, backgroundColor: cOutputBg, borderColor: cOutputBorder},
  ];

  return (
    <>
      {showImg && !isDefault && imageSource && (
        <View style={cardStyle}>
          <Image source={imageSource} style={styles.wordImage} />
        </View>
      )}

      {/* Оригінал */}
      <Tap {...tapProps('know')} style={{flex: 1}}>
        <ScrollView
          style={{flex: 1}}
          contentContainerStyle={{flexGrow: 1, justifyContent: 'center'}}
          showsVerticalScrollIndicator={true}>
          <View style={cardStyle}>
            <Text style={styles.cardBadgeLeft}>✅</Text>
            <Text
              style={[
                styles.wordText,
                {
                  color: current.know === 1 ? cKnownText : cPageOn,
                  fontSize: getFontSize(topText),
                },
              ]}>
              {topText}
            </Text>
          </View>
        </ScrollView>
      </Tap>

      {/* Переклад */}
      {translateWord && (
        <Tap {...tapProps('dont_know')} style={{flex: 1}}>
          <ScrollView
            style={{flex: 1}}
            contentContainerStyle={{flexGrow: 1, justifyContent: 'center'}}
            showsVerticalScrollIndicator={true}>
            <View style={cardStyle}>
              <Text style={styles.cardBadgeLeft}>❌</Text>
              {showTranslation ? (
                <Text
                  style={[
                    styles.wordText,
                    {color: cPageOn, fontSize: getFontSize(bottomText)},
                  ]}>
                  {bottomText}
                </Text>
              ) : (
                <Text style={[styles.wordText, {color: cPageOn, fontSize: 36}]}>
                  ?
                </Text>
              )}
            </View>
          </ScrollView>
        </Tap>
      )}
    </>
  );
};

export default WordsPlayer;

const styles = StyleSheet.create({
  wordImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
    borderRadius: 30,
  },
  wordTextContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 30,
    overflow: 'hidden',
  },
  wordText: {
    textAlign: 'center',
    fontSize: 26,
    fontFamily: 'Poppins-Regular',
  },
  cardBadgeLeft: {
    position: 'absolute',
    top: 8,
    left: 12,
    fontSize: 18,
    zIndex: 10,
  },
});
