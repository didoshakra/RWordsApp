// src/components/help/HelpModal.js
// Спільний хелп: екран передає лише дані.
//
// Приклад використання:
//   <HelpModal
//     pcOn={cModalOn}
//     title="Перекладач голосом"
//     intro="Записує вашу мову, розпізнає текст і перекладає на іншу."
//     sections={[
//       {
//         icon: 'microphone',
//         title: 'Основні елементи',
//         items: [
//           {icon: 'microphone', text: '**Мікрофон** — почати/зупинити запис.'},
//           {icon: 'volume-high', text: '**Озвучення** — читає переклад.'},
//         ],
//       },
//       {
//         icon: 'tune',
//         title: 'Порада',
//         text: 'Звичайний абзац без списку.',
//       },
//     ]}
//   />
//
// Розділ: {icon, title, text?, items?}
// Пункт (item): рядок або {icon?, text}. У тексті **жирний** виділяється подвійними зірочками.

import React, {useState, useContext} from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Entypo from 'react-native-vector-icons/Entypo';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {ThemeContext} from '../../context/ThemeContext';



// Розбір **жирного** в тексті
const RichText = ({text, style, boldStyle}) => {
  const parts = String(text ?? '').split('**');
  return (
    <Text style={style}>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <Text key={i} style={boldStyle}>
            {part}
          </Text>
        ) : (
          part
        ),
      )}
    </Text>
  );
};

const HelpModal = ({
  title,
  intro,
  sections = [],
  pcOn = 'gray',
  version, // необов'язково: показується поруч із заголовком
  indexScheme = 0, // той самий індекс схеми, що й на екрані
  iconColor, // колір іконки «?» (за замовчуванням pcOn)
  iconBg, // якщо задано, іконка стає круглою на цій підкладці
}) => {
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState({0: true}); // перший розділ розкритий

const {sizes, colors, getColorScheme} = useContext(ThemeContext);
  const scheme = getColorScheme(indexScheme);
  const cModalOn = scheme.modalOn;
  const cModalBg = scheme.modalBg;
  const cBorder = scheme.border;
  const cCardBorder = scheme.cardBorder;
  const cSectionBg = scheme.sectionBg; // закрита картка
  const cSectionOn = scheme.sectionOn;
  const cSoftBg = scheme.accentSoftBg; // розкрита картка
  const cSoftOn = scheme.accentSoftOn;
  const cAccentBg = scheme.accentBg; // плашка заголовка вікна
  const cAccentOn = scheme.accentOn;
  const cBtnBg = scheme.buttonBg;
  const cBtnBorder = scheme.buttonBorder;
  const cBtnText = scheme.buttonOn;
  const cEclipBg = colors.eclipBg;
  const iconSize = sizes.sIcon;

  const open = () => {
    setExpanded({0: true});
    setVisible(true);
  };
  const close = () => setVisible(false);
  const toggle = i => setExpanded(prev => ({...prev, [i]: !prev[i]}));

  const textStyle = [styles.text, {color: cModalOn}];

  return (
    <View>
      <Modal
        animationType="slide"
        transparent={true}
        visible={visible}
        onRequestClose={close}>
        <TouchableOpacity
          style={[styles.overlay, {backgroundColor: cEclipBg}]}
          onPress={close}
        />

        <View
          style={[
            styles.modalView,
            {backgroundColor: cModalBg, borderColor: cBorder},
          ]}>
          <View style={[styles.headPlate, {backgroundColor: cAccentBg}]}>
            <Text style={[styles.headText, {color: cAccentOn}]}>
              {title}
              {version ? ` v.${version}` : ''}
            </Text>
          </View>

          <ScrollView style={styles.scroll}>
            {intro ? (
              <View style={styles.introRow}>
                <MaterialCommunityIcons
                  name="information-outline"
                  size={22}
                  color={cModalOn}
                />
                <RichText
                  text={intro}
                  style={[...textStyle, styles.introText]}
                  boldStyle={styles.bold}
                />
              </View>
            ) : null}

            {sections.map((section, i) => {
              const isOpen = !!expanded[i];
              return (
                <View
                  key={`${section.title}-${i}`}
                  style={[styles.card, {borderColor: cCardBorder}]}>
                  <TouchableOpacity
                    style={[
                      styles.cardHead,
                      {backgroundColor: isOpen ? cSoftBg : cSectionBg},
                    ]}
                    onPress={() => toggle(i)}
                    activeOpacity={0.7}>
                    {section.icon ? (
                      <MaterialCommunityIcons
                        name={section.icon}
                        size={22}
                        color={isOpen ? cSoftOn : cSectionOn}
                      />
                    ) : null}
                    <Text
                      style={[
                        styles.cardTitle,
                        {color: isOpen ? cSoftOn : cSectionOn},
                      ]}>
                      {section.title}
                    </Text>
                    <MaterialCommunityIcons
                      name={isOpen ? 'chevron-up' : 'chevron-down'}
                      size={22}
                      color={isOpen ? cSoftOn : cSectionOn}
                    />
                  </TouchableOpacity>

                  {isOpen && (
                    <View style={styles.cardBody}>
                      {section.text ? (
                        <RichText
                          text={section.text}
                          style={textStyle}
                          boldStyle={styles.bold}
                        />
                      ) : null}

                      {(section.items ?? []).map((item, k) => {
                        const obj =
                          typeof item === 'string' ? {text: item} : item;
                        return (
                          <View key={k} style={styles.itemRow}>
                            <MaterialCommunityIcons
                              name={obj.icon ?? 'circle-small'}
                              size={obj.icon ? 20 : 22}
                              color={cModalOn}
                              style={styles.itemIcon}
                            />
                            <RichText
                              text={obj.text}
                              style={[...textStyle, styles.itemText]}
                              boldStyle={styles.bold}
                            />
                          </View>
                        );
                      })}
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>

          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={[
                styles.button,
                {backgroundColor: cBtnBg, borderColor: cBtnBorder},
              ]}
              onPress={close}>
              <AntDesign name="close" color={cBtnText} size={20} />
              <Text style={[styles.btnText, {color: cBtnText}]}>
                Закрити вікно
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <TouchableOpacity
        style={[
          styles.iconContainer,
          iconBg
            ? {
                backgroundColor: iconBg,
                height: iconSize + 5,
                width: iconSize + 5,
                borderRadius: (iconSize + 5) / 2,
              }
            : null,
        ]}
        onPress={open}>
        <Entypo name={'help'} color={iconColor ?? pcOn} size={iconSize} />
      </TouchableOpacity>
    </View>
  );
};

export default HelpModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  modalView: {
    width: '94%',
    maxHeight: '85%',
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    alignSelf: 'center',
    marginBottom: 6,
  },
  headPlate: {
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 8,
  },
  headText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
    marginBottom: 8,
  },
  introRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 10,
  },
  introText: {
    flex: 1,
  },
  card: {
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 8,
    overflow: 'hidden',
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  cardTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: 'bold',
  },
  cardBody: {
    paddingHorizontal: 10,
    paddingBottom: 10,
    gap: 6,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  itemIcon: {
    marginTop: 1,
  },
  itemText: {
    flex: 1,
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  bold: {
    fontWeight: 'bold',
  },
  buttonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: 100,
    paddingVertical: 2,
    paddingHorizontal: 16,
    gap: 10,
  },
  btnText: {
    fontFamily: 'Poppins-SemiBold',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
