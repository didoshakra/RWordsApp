// Спільна панель відтворення слів: назва теми, підказки про свайпи,
// картки (WordsPlayer), дві кнопки (Стоп/Старт, Повторити).
// Свайпи: вліво/вправо - слова, вгору/вниз - теми.
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import {GestureDetector, Gesture} from 'react-native-gesture-handler';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import WordsPlayer from './WordsPlayer';

const SWIPE_THRESHOLD = 50;

export const getFontSize = text => {
  if (!text) return 26;
  const wc = text.trim().split(/\s+/).length;
  if (wc >= 10) return 18;
  if (wc <= 3) return 34;
  return 22;
};

const capitalize = s => (s ? s[0].toUpperCase() + s.slice(1) : '');

const WordsPlayerPanel = ({
  wordData,
  wordIndex,
  isRunning,
  showTranslation,
  reverseOrder,
  translateWord,
  onCommand, // (command) => void
  tapsEnabled = false, // тап «знаю / не знаю» (лише для «Слухати»)
  showImg = false,
  imageSource,
  isDefault = true,
  cOutputBg,
  cOutputBorder,
  cPageOn,
  cKnownText,
  cBtnBg,
  cBtnOn,
  cBtnBorder,
}) => {
  const {width, height} = useWindowDimensions();
  const flexDir = width > height ? 'row' : 'column';
  const current = wordData[wordIndex];

  // Картки: лише горизонтально (слова); вертикаль лишається для прокрутки
  const wordsPan = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetX([-40, 40])
    .failOffsetY([-20, 20])
    .onEnd(e => {
      const {translationX: dx, translationY: dy} = e;
      // свайп лише якщо рух переважно горизонтальний
      if (Math.abs(dx) < Math.abs(dy) * 2) return;
      if (dx > SWIPE_THRESHOLD) onCommand('back');
      else if (dx < -SWIPE_THRESHOLD) onCommand('next');
    });

  // Рядки «Група / Тема»: горизонтально (теми)
  const topicPan = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetX([-25, 25])
    .onEnd(e => {
      if (e.translationX > SWIPE_THRESHOLD) onCommand('prev_topic');
      else if (e.translationX < -SWIPE_THRESHOLD) onCommand('next_topic');
    });

  const hintStyle = [styles.hint, {color: cPageOn}];
  const btnStyle = [
    styles.btn,
    {backgroundColor: cBtnBg, borderColor: cBtnBorder},
  ];

  return (
    <View style={styles.container}>
      <GestureDetector gesture={topicPan}>
        <View style={styles.topicBox}>
          {current?.section_name ? (
            <Text style={[styles.topic, {color: cPageOn}]} numberOfLines={1}>
              Група: {capitalize(current.section_name)}
            </Text>
          ) : null}
          <Text style={[styles.topic, {color: cPageOn}]} numberOfLines={1}>
            Тема: {capitalize(current?.topic_name || '')}
          </Text>
          <Text style={hintStyle}>◀ свайп по темі — тема ▶</Text>
        </View>
      </GestureDetector>

      <GestureDetector gesture={wordsPan}>
        <View style={[styles.cards, {flexDirection: flexDir}]}>
          <WordsPlayer
            wordData={wordData}
            wordIndex={wordIndex}
            showImg={showImg}
            imageSource={imageSource}
            isDefault={isDefault}
            getFontSize={getFontSize}
            handleCommand={onCommand}
            tapsEnabled={tapsEnabled}
            showTranslation={showTranslation}
            reverseOrder={reverseOrder}
            translateWord={translateWord}
            cOutputBg={cOutputBg}
            cOutputBorder={cOutputBorder}
            cPageOn={cPageOn}
            cKnownText={cKnownText}
          />
        </View>
      </GestureDetector>

      <GestureDetector gesture={wordsPan}>
        <View style={styles.wordHintBox}>
          <Text style={hintStyle}>◀ свайп по словах — слово ▶</Text>
        </View>
      </GestureDetector>

      <View style={styles.btnRow}>
        <TouchableOpacity
          style={btnStyle}
          onPress={() => onCommand(isRunning ? 'stop' : 'resume')}>
          <MaterialIcons
            name={isRunning ? 'stop' : 'play-arrow'}
            size={20}
            color={cBtnOn}
          />
          <Text style={[styles.btnLabel, {color: cBtnOn}]}>
            {isRunning ? 'Стоп' : 'Старт'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={btnStyle} onPress={() => onCommand('repeat')}>
          <MaterialIcons name="repeat-one" size={20} color={cBtnOn} />
          <Text style={[styles.btnLabel, {color: cBtnOn}]}>Повторити</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default WordsPlayerPanel;

const styles = StyleSheet.create({
  container: {flex: 1},
  topic: {
    paddingTop: 2,
    paddingLeft: 12,
    fontSize: 12,
    fontWeight: '400',
  },
  topicBox: {paddingVertical: 4},
  hint: {
    textAlign: 'center',
    fontSize: 11,
    opacity: 0.4,
    lineHeight: 14,
  },
  cards: {
    flex: 1,
    justifyContent: 'center',
    marginHorizontal: '1%',
    paddingVertical: '1%',
    gap: 10,
  },
  btnRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  btnLabel: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
  },
  wordHintBox: {paddingVertical: 6},
});
