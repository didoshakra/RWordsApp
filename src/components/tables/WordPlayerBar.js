// WordPlayerBar.js
// Компактна панель відтворення слів для TableViewLevels.
// Показується коли є вибрані рядки (selectedWords).

// WordPlayerBar.js
import React, {useContext,useState} from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {ThemeContext} from '@/context/ThemeContext';
import {SettingsContext} from '@/context/SettingsContext';
import {useWordPlayer} from '@/hooks/useWordPlayer';
import Ionicons from 'react-native-vector-icons/Ionicons';
import ListenWordsSettingsModal from '@/components/settings/listen_words/ListenWordsSettingsModal';
import WordsPlayerPanel from '@/screens/words/WordsPlayerPanel';

const WordPlayerBar = ({selectedWords, indexScheme, onClose}) => {
  const {getColorScheme} = useContext(ThemeContext);
  const {settings} = useContext(SettingsContext);

  const scheme   = getColorScheme(indexScheme);
  const cBg      = scheme.cardBg    ?? '#f0f0f0';
  const cOn      = scheme.cardOn    ?? '#222';
  const cBtnBg   = scheme.buttonBg  ?? '#ddd';
  const cBtnOn   = scheme.buttonOn  ?? '#222';
  const cBorder  = scheme.border    ?? '#ccc';
  const cInputBg = scheme.inputBg   ?? '#fff';
  const [isSettingsModal, setIsSettingsModal] = useState(false);

  const translateWord = settings?.translateWord ?? true;
  const reverseOrder  = settings?.reverseOrder  ?? false;

  const {
    wordIndex,
    isStarted,
    isRunning,
    currentWord,
    showTranslation,
    playerCommand,
  } = useWordPlayer(selectedWords, settings);


//   const buttons = [
//     {cmd: 'start',                       icon: 'replay',       label: 'Почати', visible: !isStarted},
//     {cmd: isRunning ? 'stop' : 'resume', icon: isRunning ? 'stop' : 'play-arrow', label: isRunning ? 'Стоп' : 'Старт', visible: isStarted},
//     {cmd: 'repeat', icon: 'repeat-one',  label: 'Повтор',  visible: isStarted},
//     {cmd: 'back',   icon: 'skip-previous', label: 'Назад', visible: isStarted},
//     {cmd: 'next',   icon: 'skip-next',   label: 'Далі',    visible: isStarted},
//   ];

  return (
    <View
      style={[styles.container, {backgroundColor: cBg, borderColor: cBorder}]}>
      {/* Шапка: заголовок + лічильник + назва теми + налаштування + закрити */}
      <View style={styles.header}>
        <Text style={[styles.title, {color: cOn}]}>Озвучити</Text>
        <Text style={[styles.counter, {color: cOn}]}>
          {isStarted
            ? `${wordIndex + 1} / ${selectedWords.length}`
            : `▶ ${selectedWords.length} сл.`}
        </Text>
        <View style={{flex: 1}} />
        <TouchableOpacity
          onPress={() => setIsSettingsModal(true)}
          style={styles.closeBtn}>
          <Ionicons name="settings" size={20} color={cOn} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            playerCommand('reset');
            onClose?.();
          }}
          style={styles.closeBtn}>
          <MaterialIcons name="close" size={20} color={cOn} />
        </TouchableOpacity>
      </View>

      {/* Картки слів */}
      {isStarted && currentWord ? (
        <WordsPlayerPanel
          wordData={selectedWords}
          wordIndex={wordIndex}
          isRunning={isRunning}
          showTranslation={showTranslation}
          reverseOrder={reverseOrder}
          translateWord={translateWord}
          onCommand={playerCommand}
          cOutputBg={cInputBg}
          cOutputBorder={cBorder}
          cPageOn={cOn}
          cKnownText={cOn}
          cBtnBg={cBtnBg}
          cBtnOn={cBtnOn}
          cBtnBorder={cBorder}
        />
      ) : (
        <View style={styles.startArea}>
          <Text style={[styles.hintText, {color: cOn}]}>
            Натисніть «Почати» для озвучки
          </Text>
          <TouchableOpacity
            onPress={() => playerCommand('start')}
            style={[
              styles.btn,
              {backgroundColor: cBtnBg, borderColor: cBorder},
            ]}>
            <MaterialIcons name="replay" size={20} color={cBtnOn} />
            <Text style={[styles.btnLabel, {color: cBtnOn}]}>Почати</Text>
          </TouchableOpacity>
        </View>
      )}
      <ListenWordsSettingsModal
        isVisible={isSettingsModal}
        onClose={() => setIsSettingsModal(false)}
      />
    </View>
  );
};

export default WordPlayerBar;

const styles = StyleSheet.create({
  topicText: {
    flex: 1,
    fontSize: 11,
    opacity: 0.6,
    textAlign: 'center',
  },
  hintRow: {
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  hintText: {
    fontSize: 13,
    opacity: 0.5,
  },
  btnRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'center',
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  btnLabel: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
  },
  startArea: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  container: {
    flex: 1,
    borderTopWidth: 1,
    borderRadius: 10,
    margin: 6,
    padding: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 8,
  },
  title: {
    fontWeight: 'bold',
    fontSize: 15,
  },
  counter: {
    fontWeight: 'bold',
    fontSize: 13,
    minWidth: 55,
  },
  closeBtn: {
    padding: 4,
  },
});