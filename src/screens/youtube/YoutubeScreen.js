// src/screens/youtube/YoutubeScreen.js
// Екран YouTube: субтитри мобільного YouTube: речення, переклад, озвучка, керування.
import React, {useContext, useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  ToastAndroid,
  FlatList,
  Alert,
  PanResponder,
  useWindowDimensions,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {WebView} from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Tts from 'react-native-tts-export';
import {ThemeContext} from '@/context/ThemeContext';
import {SettingsContext} from '@/context/SettingsContext';
import {saveVideo, saveSentence, saveSentences} from '@/db/youtubeActions';
import YoutubeHelp from './YoutubeHelp';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const TRANSLATE_URL = 'https://rwords.vercel.app/api/translator/translate';

const clean = text => text.replace(/\s+/g, ' ').trim();

const STORE_KEY = 'youtube_probe_settings';
const CACHE_KEY = 'youtube_probe_translations';

const formatTime = seconds => {
  const v = Math.floor(seconds);
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
};

// ID відео з посилання (youtube.com, youtu.be, shorts, live) або сам ID
export const getVideoId = input => {
  const text = input.trim();
  if (/^[\w-]{11}$/.test(text)) return text;
  const match = text.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})/,
  );
  return match ? match[1] : null;
};

// Саме рядок: Hermes не віддає текст функції через toString()
const PROBE_JS = String.raw`
(function () {
  if (window.__rwProbe) return;
  window.__rwProbe = true;

  var tracks = {}; // videoId -> речення
  var lastShown = '';
  var active = -1;    // поточне речення
  var stopped = -1;   // речення, в кінці якого вже ставили паузу
  var hold = false;   // чи ставити паузу в кінці речення
  var frozen = false; // паузу натиснув користувач: лишаємось на реченні
  var lead = 0.2;     // на скільки секунд раніше кінця речення ставити паузу
  var sound = true;   // звук оригіналу
  var mutedByUs = false;
  var autoCC = false; // вмикати субтитри самому
  var ccLang = 'en';
  var cc = {id: '', tries: 0, at: 0};

  function post(data) {
    try { window.ReactNativeWebView.postMessage(JSON.stringify(data)); } catch (e) {}
  }
  function log(text, error) { post({type: 'log', text: text, error: !!error}); }

  // Слова з часом -> речення. Значок >> стає позначкою speaker і з тексту прибирається
  function buildSentences(events) {
    var words = [];
    events.forEach(function (ev) {
      (ev.segs || []).forEach(function (s) {
        var text = (s.utf8 || '').replace(/\s+/g, ' ').trim();
        if (!text) return;
        words.push({
          text: text,
          start: ((ev.tStartMs || 0) + (s.tOffsetMs || 0)) / 1000,
          end: ((ev.tStartMs || 0) + (ev.dDurationMs || 0)) / 1000
        });
      });
    });

    var list = [], current = null, count = 0, prev = 0, speakerNext = false;
    words.forEach(function (w) {
      var newSpeaker = speakerNext || w.text.indexOf('>>') === 0;
      w.text = w.text.replace(/>>/g, '').trim();
      speakerNext = newSpeaker && !w.text;
      if (!w.text) return;
      // нове речення: інший мовець, пауза понад 2 с або 25 слів без крапки
      if (current && (newSpeaker || w.start - prev > 2 || count >= 25)) current = null;
      if (!current) {
        current = {start: w.start, end: w.end, text: w.text, speaker: newSpeaker};
        list.push(current);
        count = 1;
      } else {
        current.text += ' ' + w.text;
        current.end = w.end;
        count++;
      }
      prev = w.start;
      if (/[.!?…]["'”’)\]]*$/.test(w.text)) current = null;
    });
    list.forEach(function (item, i) {
      if (list[i + 1]) item.end = Math.min(item.end, list[i + 1].start);
    });
    return list;
  }

  function analyze(url, body) {
    var p = new URL(url, location.href).searchParams;
    var id = p.get('v');
    if (p.get('tlang') || !id) return; // автопереклад не беремо
    if (!body.length) return log('Відповідь субтитрів порожня', true);

    var list = buildSentences(JSON.parse(body).events || []);
    if (!list.length) return;
    list.lang = p.get('lang') || 'en';
    tracks[id] = list;
    lastShown = '';
    active = -1;
    stopped = -1;
    frozen = false;
    post({type: 'list', id: id, sentences: list});
    log('Субтитри ' + p.get('lang') + (p.get('kind') === 'asr' ? ' (авто)' : ' (ручні)') +
      ', речень: ' + list.length);
  }

  function videoId() { return new URL(location.href).searchParams.get('v'); }

  // Команди з застосунку
  window.__rwHold = function (value) { hold = value; };
  window.__rwLead = function (value) { lead = value; };
  window.__rwSound = function (value) { sound = value; };
  window.__rwAutoCC = function (value, lang) {
    autoCC = value;
    ccLang = lang;
  };

  // Неофіційний спосіб: просимо плеєр вимкнути й знову ввімкнути доріжку.
  // Так плеєр запитує субтитри ще раз і скрипт їх ловить
  function enableCaptions(id) {
    if (cc.id !== id) cc = {id: id, tries: 0, at: 0, note: ''};
    if (cc.tries >= 12 || Date.now() - cc.at < 2000) return;
    cc.tries++;
    cc.at = Date.now();
    try {
      var player = document.querySelector('#movie_player');
      if (player && player.loadModule) {
        if (cc.tries % 4 === 0 && player.unloadModule) player.unloadModule('captions');
        player.loadModule('captions');
        var all = player.getOption('captions', 'tracklist') || [];
        var found = all.filter(function (t) {
          return (t.languageCode || '').indexOf(ccLang) === 0;
        });
        var manual = found.filter(function (t) { return t.kind !== 'asr'; });
        var track = manual[0] || found[0];
        if (all.length && !track) cc.note = 'Немає англійських субтитрів';
        if (track) {
          cc.note = '';
          player.setOption('captions', 'track', {});
          setTimeout(function () {
            player.setOption('captions', 'track', track);
          }, 400);
          return;
        }
      }
      // запасний спосіб: кнопка CC на плеєрі
      if (cc.tries === 6 || cc.tries === 9) {
        var button = document.querySelector(
          '.ytp-subtitles-button, .ytmClosedCaptioningButtonButton');
        if (button) {
          var on = button.getAttribute('aria-pressed') === 'true';
          button.click();
          if (on) setTimeout(function () { button.click(); }, 400);
        }
      }
    } catch (e) {
      log('Не вдалося ввімкнути субтитри: ' + e.message);
    }
  }
  window.__rwGo = function (index) {
    var video = document.querySelector('video');
    var list = tracks[videoId()];
    if (!video || !list || !list[index]) return;
    active = index;
    stopped = -1;
    frozen = false;
    video.currentTime = list[index].start + 0.01;
    video.play();
  };
  window.__rwCmd = function (cmd) {
    var video = document.querySelector('video');
    var list = tracks[videoId()];
    if (!video || document.querySelector('.ad-showing')) return;
    if (cmd === 'resume') return video.play(); // після озвучки
    if (cmd === 'pause') {
      frozen = true;
      return video.pause();
    }
    if (!list || !list.length) return cmd === 'play' && video.play();
    // речення дійшло до кінця саме: пуск веде далі
    if (cmd === 'play' && stopped === active && !frozen) return video.play();

    var i = cmd === 'first' ? 0
      : cmd === 'last' ? list.length - 1
      : active + (cmd === 'next' ? 1 : cmd === 'prev' ? -1 : 0);
    i = Math.max(0, Math.min(list.length - 1, i));
    active = i;
    stopped = -1;
    frozen = false;
    video.currentTime = list[i].start + 0.01;
    video.play();
  };

  // Синхронізація з плеєром
  setInterval(function () {
    var video = document.querySelector('video');
    if (!video) return;
    // вмикаємо назад лише те, що вимкнули самі
    if (!sound && !video.muted) {
      video.muted = true;
      mutedByUs = true;
    } else if (sound && mutedByUs) {
      video.muted = false;
      mutedByUs = false;
    }
    var id = videoId();
    var list = tracks[id];
    var cue = {type: 'cue', id: id, index: -1, text: '', next: '', info: '', lang: '', paused: video.paused};
    cue.title = document.title.replace(/ - YouTube$/, '').replace(/^YouTube$/, '');

    if (document.querySelector('.ad-showing')) {
      cue.info = 'Реклама';
    } else if (!list) {
      if (autoCC && id && video.currentTime > 0) enableCaptions(id);
      cue.info = !id ? 'Відкрий відео'
        : autoCC && cc.id === id && cc.note ? cc.note
        : 'Увімкни субтитри (CC)';
    } else {
      var t = video.currentTime;
      var item = list[active];
      var ended = false;

      // перемотали таймлайном YouTube
      if (item && (t < item.start - 0.5 || t > item.end + 1)) frozen = false;
      if (item && (t < item.end - lead - 0.4 || t > item.end + 1)) stopped = -1;
      if (!video.paused) frozen = false;
      if (item && hold && stopped !== active && !video.paused &&
          t >= Math.max(item.start + 0.3, item.end - lead) && t < item.end + 1) {
        video.pause();
        stopped = active;
        ended = true;
      }
      // поки стоїмо на паузі в кінці речення, на наступне не переходимо
      if (!(item && (stopped === active || frozen) && video.paused)) {
        var i = -1;
        while (i + 1 < list.length && list[i + 1].start <= t) i++;
        active = i;
      }
      if (ended) post({type: 'ended', id: id, index: active, text: list[active].text, lang: list.lang});

      if (list[active]) {
        cue.text = list[active].text;
        cue.next = list[active + 1] ? list[active + 1].text : '';
        cue.lang = list.lang;
        cue.index = active;
        cue.info = (active + 1) + ' / ' + list.length +
          (list[active].speaker ? ' · новий мовець' : '');
      }
      cue.paused = video.paused;
    }

    var key = cue.info + cue.text + cue.paused + cue.id + cue.title;
    if (key !== lastShown) {
      lastShown = key;
      post(cue);
    }
  }, 30);

  function safe(url, body, via) {
    try { analyze(url, body); } catch (e) { log('Помилка розбору (' + via + '): ' + e.message, true); }
  }

  var originalFetch = window.fetch;
  window.fetch = function () {
    var a = arguments[0];
    var url = typeof a === 'string' ? a : String((a && a.url) || a);
    var result = originalFetch.apply(this, arguments);
    if (url.indexOf('/api/timedtext') !== -1) {
      result.then(function (r) { return r.clone().text(); })
        .then(function (body) { safe(url, body, 'fetch'); })
        .catch(function (e) { log('fetch: ' + e.message); });
    }
    return result;
  };

  var open = XMLHttpRequest.prototype.open;
  var send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url) {
    this.__rwUrl = String(url || '');
    return open.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function () {
    var xhr = this;
    if (xhr.__rwUrl && xhr.__rwUrl.indexOf('/api/timedtext') !== -1) {
      xhr.addEventListener('load', function () {
        try {
          var t = xhr.responseType;
          var body = t === '' || t === 'text' ? xhr.responseText
            : t === 'json' ? JSON.stringify(xhr.response)
            : t === 'arraybuffer' ? new TextDecoder().decode(xhr.response)
            : '';
          safe(xhr.__rwUrl, body, 'xhr ' + t);
        } catch (e) { log('xhr: ' + e.message); }
      });
    }
    return send.apply(this, arguments);
  };

  log('Скрипт підключено: ' + location.host);
})();
true;
`;

export default function YoutubeScreen({route}) {
  const {colors, getColorScheme} = useContext(ThemeContext);
  const {settings} = useContext(SettingsContext);
  const scheme = getColorScheme(1);

  // У налаштуваннях RWords: fromLanguage українська, toLanguage англійська
  const targetLang = settings?.fromLanguage ?? 'uk-UA';
  const studyLang = settings?.toLanguage ?? 'en-GB';
  const appVoice = settings?.voiceByLanguage?.originalVoice;

  const [status, setStatus] = useState('');
  const [cue, setCue] = useState({text: '', info: '', paused: true});
  const [translation, setTranslation] = useState({text: '', result: ''});
  const [pauseOn, setPauseOn] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [view, setView] = useState(null); // null | menu | settings | list
  const [version, setVersion] = useState(0); // щоб список перемалювався
  const [info, setInfo] = useState('');
  const refresh = () => setVersion(v => v + 1);
  const storeRef = useRef({}); // переклади, збережені на телефоні
  const saveTimerRef = useRef(null);
  const listRef = useRef(null);
  const visibleRef = useRef(null);
  const busyRef = useRef(false);
  const [repeats, setRepeats] = useState(1);
  const [original, setOriginal] = useState(true);
  const [rate, setRate] = useState(1);
  const [fontSize, setFontSize] = useState(18);
  const repeatRef = useRef({key: '', done: 0});
  const [autoCC, setAutoCC] = useState(true);
  const aliveRef = useRef(true);
  const {height} = useWindowDimensions();
  // відео -> пари {start, end, text, speaker, translation}
  const pairsRef = useRef(new Map());
  const swipeRef = useRef(null);
  const [voices, setVoices] = useState([]); // голоси мови перекладу
  const [voice1, setVoice1] = useState('');
  const [voice2, setVoice2] = useState('');
  const [swapped, setSwapped] = useState(false);
  const [lead, setLead] = useState(0.2);
  const [ratio, setRatio] = useState(0.45); // частка екрана під панель
  const [loaded, setLoaded] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [link, setLink] = useState('');
  const [linkError, setLinkError] = useState('');
  // відео, отримане через «Поділитися»
  const sharedId = route?.params?.videoId;
  const sharedAt = route?.params?.sharedAt;
  const [startUri] = useState(() =>
    sharedId
      ? `https://m.youtube.com/watch?v=${sharedId}`
      : 'https://m.youtube.com',
  );
  const sharedRef = useRef(sharedAt);
  const dragRef = useRef({});

  const first =
    voices.find(v => v.id === voice1)?.id ??
    voices.find(v => v.id === appVoice)?.id ??
    voices[0]?.id;
  const second =
    voices.find(v => v.id === voice2)?.id ??
    voices.find(v => v.id !== first)?.id ??
    first;

  // Який із двох голосів: кожна позначка «новий мовець» перемикає
  const speakerOf = (id, index) => {
    const pairs = pairsRef.current.get(id) || [];
    let n = swapped ? 1 : 0;
    for (let i = 1; i <= index && i < pairs.length; i++) {
      if (pairs[i].speaker) n++;
    }
    return n % 2;
  };

  useEffect(() => {
    AsyncStorage.getItem(STORE_KEY)
      .then(raw => {
        const data = raw ? JSON.parse(raw) : {};
        if (data.voice1) setVoice1(data.voice1);
        if (data.voice2) setVoice2(data.voice2);
        if (typeof data.lead === 'number') setLead(data.lead);
        if (typeof data.ratio === 'number') setRatio(data.ratio);
        if (typeof data.pauseOn === 'boolean') setPauseOn(data.pauseOn);
        if (typeof data.voiceOn === 'boolean') setVoiceOn(data.voiceOn);
        if (typeof data.repeats === 'number') setRepeats(data.repeats);
        if (typeof data.original === 'boolean') setOriginal(data.original);
        if (typeof data.rate === 'number') setRate(data.rate);
        if (typeof data.fontSize === 'number') setFontSize(data.fontSize);
        if (typeof data.autoCC === 'boolean') setAutoCC(data.autoCC);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(
      STORE_KEY,
      JSON.stringify({
        voice1,
        voice2,
        lead,
        ratio,
        pauseOn,
        voiceOn,
        repeats,
        original,
        rate,
        fontSize,
        autoCC,
      }),
    ).catch(() => {});
  }, [
    loaded,
    voice1,
    voice2,
    lead,
    ratio,
    pauseOn,
    voiceOn,
    repeats,
    original,
    rate,
    fontSize,
    autoCC,
  ]);

  useEffect(() => {
    Tts.voices()
      .then(list =>
        setVoices(
          list.filter(
            v =>
              !v.notInstalled &&
              v.language?.toLowerCase().startsWith(targetLang.slice(0, 2)),
          ),
        ),
      )
      .catch(e => setStatus(e.message));
  }, [targetLang]);

  // speaker: 0 початковий голос, 1 другий
  const setTtsVoice = async speaker => {
    const id = speaker ? second : first;
    await Tts.setDefaultLanguage(targetLang);
    // у react-native-tts звичайна швидкість це 0.5
    await Promise.resolve(
      Tts.setDefaultRate(rate <= 1 ? rate / 2 : 0.5 + (rate - 1) / 4),
    ).catch(() => {});
    if (id) await Promise.resolve(Tts.setDefaultVoice(id)).catch(() => {});
    // якщо голос лише один, другого мовця відрізняємо тоном
    await Promise.resolve(
      Tts.setDefaultPitch(speaker && first === second ? 1.3 : 1.0),
    ).catch(() => {});
  };

  const webviewRef = useRef(null);
  const cacheRef = useRef(new Map());
  const tokenRef = useRef(0); // змінюється, коли попередню озвучку скасовано
  const resumeRef = useRef(null); // що зробити після озвучки
  const timerRef = useRef(null);
  const modeRef = useRef({});
  modeRef.current = {pauseOn, voiceOn, repeats};

  const inject = code => webviewRef.current?.injectJavaScript(`${code}; true;`);
  const command = name => inject(`window.__rwCmd && window.__rwCmd('${name}')`);
  const applyConfig = () =>
    inject(
      `window.__rwHold && window.__rwHold(${
        pauseOn || voiceOn || repeats > 1
      }); ` +
        `window.__rwSound && window.__rwSound(${original}); ` +
        `window.__rwAutoCC && window.__rwAutoCC(${autoCC}, '${studyLang.slice(
          0,
          2,
        )}'); ` +
        `window.__rwLead && window.__rwLead(${lead})`,
    );

  const cancelSpeech = () => {
    tokenRef.current += 1;
    resumeRef.current = null;
    clearTimeout(timerRef.current);
    setSpeaking(false);
    Tts.stop();
  };

  const finishSpeech = () => {
    clearTimeout(timerRef.current);
    const resume = resumeRef.current;
    resumeRef.current = null;
    setSpeaking(false);
    resume?.();
  };

  useEffect(() => {
    const sub = Tts.addEventListener('tts-finish', finishSpeech);
    return () => {
      sub?.remove?.();
      cancelSpeech();
      Tts.setDefaultPitch(1.0);
      Tts.setDefaultRate(0.5);
    };
  }, []);

  useEffect(() => {
    applyConfig();
  }, [pauseOn, voiceOn, lead, repeats, original, autoCC]);

  const flushCache = () => {
    const entries = Object.entries(storeRef.current).slice(-4000);
    AsyncStorage.setItem(
      CACHE_KEY,
      JSON.stringify(Object.fromEntries(entries)),
    ).catch(() => {});
  };

  useEffect(() => {
    aliveRef.current = true;
    AsyncStorage.getItem(CACHE_KEY)
      .then(raw => Object.assign(storeRef.current, JSON.parse(raw || '{}')))
      .catch(() => {});
    return () => {
      aliveRef.current = false;
      clearTimeout(saveTimerRef.current);
      if (Object.keys(storeRef.current).length) flushCache();
    };
  }, []);

  // Переклад із запам'ятовуванням, щоб не перекладати двічі
  const translate = (text, lang) => {
    const source = clean(text);
    if (!source) return Promise.resolve('');
    const storeKey = `${targetLang}|${source}`;
    if (storeRef.current[storeKey]) {
      return Promise.resolve(storeRef.current[storeKey]);
    }
    if (!cacheRef.current.has(source)) {
      const from = studyLang.startsWith(lang) ? studyLang : lang;
      const request = fetch(TRANSLATE_URL, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({text: source, from, to: targetLang}),
      })
        .then(res => {
          if (!res.ok) throw new Error(`Переклад помилка: ${res.status}`);
          return res.json();
        })
        .then(data => {
          const result = data.translation || '';
          if (result) {
            storeRef.current[storeKey] = result;
            clearTimeout(saveTimerRef.current);
            saveTimerRef.current = setTimeout(flushCache, 2000);
          }
          return result;
        })
        .catch(err => {
          cacheRef.current.delete(source);
          throw err;
        });
      cacheRef.current.set(source, request);
    }
    return cacheRef.current.get(source);
  };

  const resetRepeat = () => {
    repeatRef.current = {key: '', done: 0};
  };

  // Речення дійшло до кінця: повторити чи йти далі
  const afterSentence = key => () => {
    const mode = modeRef.current;
    const prev = repeatRef.current;
    const done = prev.key === key ? prev.done + 1 : 1;
    if (done < mode.repeats) {
      repeatRef.current = {key, done};
      command('repeat');
    } else {
      resetRepeat();
      if (!mode.pauseOn) command('resume');
    }
  };

  const speak = async (text, lang, speaker, after) => {
    cancelSpeech();
    const token = tokenRef.current;
    const resume = () => {
      setSpeaking(false);
      after();
    };
    setSpeaking(true);
    try {
      const result = await translate(text, lang);
      if (token !== tokenRef.current) return;
      if (!result) return resume();
      await setTtsVoice(speaker);
      if (token !== tokenRef.current) return;
      resumeRef.current = resume;
      Tts.speak(result);
      // запобіжник, якщо подія завершення не прийде
      timerRef.current = setTimeout(finishSpeech, 4000 + result.length * 150);
    } catch (e) {
      setStatus(e.message);
      if (token === tokenRef.current) resume();
    }
  };

  const showCue = data => {
    setCue(data);
    if (!data.text) return;
    const pairs = pairsRef.current.get(data.id);
    const fill = (index, text) =>
      translate(text, data.lang).then(result => {
        if (pairs?.[index]) pairs[index].translation = result;
        return result;
      });
    fill(data.index, data.text)
      .then(result => setTranslation({text: data.text, result}))
      .catch(e => setStatus(e.message));
    if (data.next) fill(data.index + 1, data.next).catch(() => {});
  };

  const handleMessage = event => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'list') {
        pairsRef.current.set(
          data.id,
          data.sentences.map(item => ({
            ...item,
            translation:
              storeRef.current[`${targetLang}|${clean(item.text)}`] || '',
            selected: false,
          })),
        );
      } else if (data.type === 'cue') {
        showCue(data);
      } else if (data.type === 'ended') {
        const after = afterSentence(`${data.id}:${data.index}`);
        if (modeRef.current.voiceOn) {
          speak(data.text, data.lang, speakerOf(data.id, data.index), after);
        } else if (modeRef.current.repeats > 1) {
          after();
        }
      } else if (data.type === 'log') {
        if (data.error) console.warn('YouTube:', data.text);
        setStatus(data.error ? data.text : '');
      }
    } catch {}
  };

  const control = name => () => {
    resetRepeat();
    cancelSpeech();
    command(name);
  };

  const playing = speaking || !cue.paused;

  const togglePlay = () => {
    resetRepeat();
    cancelSpeech();
    command(playing ? 'pause' : 'play');
  };

  // Свайп по тексту: вліво наступне речення, вправо попереднє
  swipeRef.current = dx => {
    if (Math.abs(dx) > 50) control(dx < 0 ? 'next' : 'prev')();
  };
  const swipe = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) =>
        Math.abs(g.dx) > 20 && Math.abs(g.dx) > 2 * Math.abs(g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderRelease: (_, g) => swipeRef.current(g.dx),
    }),
  ).current;

  // Вибір голосу: кожен дотик бере наступний і дає його послухати
  const nextVoice = async speaker => {
    if (!voices.length) return;
    const current = speaker ? second : first;
    const i = voices.findIndex(v => v.id === current);
    const id = voices[(i + 1) % voices.length].id;
    (speaker ? setVoice2 : setVoice1)(id);
    cancelSpeech();
    await Tts.setDefaultLanguage(targetLang);
    await Promise.resolve(Tts.setDefaultVoice(id)).catch(() => {});
    await Promise.resolve(Tts.setDefaultPitch(1.0)).catch(() => {});
    Tts.speak('Це приклад голосу');
  };

  // Смужка зверху панелі: тягнемо, щоб змінити висоту
  dragRef.current.ratio = ratio;
  dragRef.current.height = height;
  const drag = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        dragRef.current.start = dragRef.current.ratio;
      },
      onPanResponderMove: (_, g) => {
        const d = dragRef.current;
        setRatio(Math.min(0.75, Math.max(0.25, d.start - g.dy / d.height)));
      },
    }),
  ).current;

  const row = (label, value, onPress) => (
    <TouchableOpacity
      style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 12}}
      onPress={onPress}>
      <Text style={{flex: 1, fontSize: 15, color: scheme.cardOn}}>{label}</Text>
      <Text style={{fontSize: 13, color: scheme.titleOn}}>{value}</Text>
    </TouchableOpacity>
  );

  const voiceName = id => {
    const i = voices.findIndex(v => v.id === id);
    return i < 0 ? 'немає' : `${i + 1} з ${voices.length}: ${voices[i].name}`;
  };

  const changeLead = step =>
    setLead(v => Math.round(Math.min(1, Math.max(-0.3, v + step)) * 10) / 10);

  const openVideo = id => {
    resetRepeat();
    cancelSpeech();
    setCue({text: '', info: '', paused: true});
    inject(`location.href = 'https://m.youtube.com/watch?v=${id}'`);
  };

  // Поділилися ще раз, коли екран уже відкритий
  useEffect(() => {
    if (!sharedId || sharedAt === sharedRef.current) return;
    sharedRef.current = sharedAt;
    openVideo(sharedId);
  }, [sharedAt]);

  const openLink = () => {
    const id = getVideoId(link);
    if (!id) {
      setLinkError('Посилання не розпізнано');
      return;
    }
    openVideo(id);
    setLink('');
    setLinkError('');
    setLinkOpen(false);
  };

  const savingRef = useRef(false);

  const save = async action => {
    if (savingRef.current) return;
    savingRef.current = true;
    try {
      ToastAndroid.show(await action(), ToastAndroid.SHORT);
    } catch (e) {
      console.warn('YouTube save:', e);
      ToastAndroid.show('Не вдалося зберегти', ToastAndroid.SHORT);
    } finally {
      savingRef.current = false;
    }
  };

  const onSaveVideo = () => {
    const {id, title} = cue;
    save(async () => {
      const {created} = await saveVideo(id, title);
      return created ? 'Відео збережено' : 'Це відео вже збережене';
    });
  };

  const onSaveSentence = () => {
    const {id, title, text, lang} = cue;
    save(async () => {
      const result = await translate(text, lang);
      if (!result) return 'Немає перекладу';
      const {added} = await saveSentence(id, title, text, result);
      return added ? 'Речення збережено' : 'Це речення вже є';
    });
  };

  const pill = (label, onPress) => (
    <TouchableOpacity
      style={{
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderWidth: 1,
        borderRadius: 100,
        borderColor: scheme.border,
      }}
      onPress={onPress}>
      <Text style={{fontSize: 13, color: scheme.cardOn}}>{label}</Text>
    </TouchableOpacity>
  );

  const rows = pairsRef.current.get(cue.id) || [];
  const selectedCount = rows.filter(r => r.selected).length;
  const allSelected = rows.length > 0 && selectedCount === rows.length;

  const translateRow = async (row, lang) => {
    if (!row.translation) row.translation = await translate(row.text, lang);
  };

  // Перекладаємо лише ті рядки, які видно
  visibleRef.current = items => {
    items.forEach(({item}) => {
      if (item.translation) return;
      translateRow(item, cue.lang)
        .then(refresh)
        .catch(() => {});
    });
  };
  const onViewable = useRef(({viewableItems}) =>
    visibleRef.current(viewableItems),
  ).current;
  const viewability = useRef({
    itemVisiblePercentThreshold: 50,
    minimumViewTime: 700,
  }).current;

  const scrollToCurrent = () => {
    if (cue.index > 0) {
      listRef.current?.scrollToIndex({index: cue.index, animated: false});
    }
  };

  const runImport = async (chosen, {id, title, lang}) => {
    busyRef.current = true;
    try {
      let done = 0;
      let failed = 0;
      for (const row of chosen) {
        if (!aliveRef.current) return;
        while (!row.translation && failed < 3) {
          setInfo(`Переклад ${done + 1} із ${chosen.length}…`);
          try {
            await translateRow(row, lang);
            failed = 0;
            break;
          } catch (e) {
            if (!e.message.includes('429')) {
              failed++; // після трьох поспіль помилок далі не перекладаємо
              break;
            }
            // сервер обмежує кількість запитів за хвилину: чекаємо
            for (let sec = 60; sec > 0 && aliveRef.current; sec--) {
              setInfo(
                `Ліміт запитів: ${done} із ${chosen.length}, ще ${sec} с`,
              );
              await new Promise(resolve => setTimeout(resolve, 1000));
            }
            if (!aliveRef.current) return;
          }
        }
        done++;
      }
      const items = chosen
        .filter(r => r.translation)
        .map(r => ({original: r.text, translated: r.translation}));
      const missing = chosen.length - items.length;
      const result = items.length
        ? await saveSentences(id, title, items)
        : {added: 0, duplicates: 0};
      setInfo(
        `Додано: ${result.added}, вже були: ${result.duplicates}` +
          (missing ? `, без перекладу: ${missing}` : ''),
      );
      refresh();
    } catch (e) {
      console.warn('YouTube import:', e);
      setInfo('Помилка імпорту');
    } finally {
      busyRef.current = false;
    }
  };

  const importSelected = () => {
    if (busyRef.current) return;
    const chosen = rows.filter(r => r.selected);
    if (!chosen.length) return setInfo('Вибери речення');
    const video = {id: cue.id, title: cue.title, lang: cue.lang};
    const todo = chosen.filter(r => !r.translation);
    if (todo.length <= 20) return runImport(chosen, video);
    const chars = todo.reduce((n, r) => n + r.text.length, 0);
    Alert.alert(
      'Перекласти перед імпортом?',
      `Речень: ${todo.length}, знаків: ${chars}` +
        (todo.length > 60
          ? `, приблизно ${Math.ceil(todo.length / 60)} хв`
          : ''),
      [
        {text: 'Ні', style: 'cancel'},
        {text: 'Так', onPress: () => runImport(chosen, video)},
      ],
    );
  };

  const check = value => (
    <MaterialIcons
      name={value ? 'check-box' : 'check-box-outline-blank'}
      size={22}
      color={scheme.cardOn}
    />
  );

  const renderRow = ({item, index}) => (
    <View
      style={{
        flexDirection: 'row',
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderColor: scheme.border,
        backgroundColor: index === cue.index ? scheme.inputBg : 'transparent',
      }}>
      <TouchableOpacity
        style={{paddingRight: 8}}
        onPress={() => {
          item.selected = !item.selected;
          refresh();
        }}>
        {check(item.selected)}
      </TouchableOpacity>
      <TouchableOpacity
        style={{flex: 1}}
        onPress={() => {
          resetRepeat();
          cancelSpeech();
          inject(`window.__rwGo && window.__rwGo(${index})`);
        }}>
        <Text style={{fontSize: 14, color: scheme.cardOn}}>
          {formatTime(item.start)} {item.text}
        </Text>
        {!!item.translation && (
          <Text style={{fontSize: 13, color: scheme.titleOn}}>
            {item.translation}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );

  const button = (icon, onPress) => (
    <TouchableOpacity style={{padding: 8}} onPress={onPress}>
      <MaterialIcons name={icon} size={30} color={scheme.cardOn} />
    </TouchableOpacity>
  );

  const option = (label, value, onChange) => (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 10,
      }}>
      <Text style={{flex: 1, fontSize: 15, color: scheme.cardOn}}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{false: scheme.border, true: scheme.iconBgAct}}
        thumbColor={value ? scheme.iconOnAct : scheme.iconOn}
      />
    </View>
  );

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: scheme.pageBg}}>
      <WebView
        ref={webviewRef}
        source={{uri: startUri}}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        mediaPlaybackRequiresUserAction={false}
        injectedJavaScriptBeforeContentLoaded={PROBE_JS}
        injectedJavaScript={PROBE_JS}
        onLoadEnd={applyConfig}
        onMessage={handleMessage}
        originWhitelist={['*']}
        onShouldStartLoadWithRequest={req => /^(https?:|about:)/.test(req.url)}
      />
      <View
        style={{
          height: height * ratio,
          paddingHorizontal: 8,
          paddingBottom: 4,
          backgroundColor: scheme.cardBg,
        }}>
        <View
          style={{alignItems: 'center', paddingVertical: 8}}
          {...drag.panHandlers}>
          <View
            style={{
              width: 48,
              height: 5,
              borderRadius: 3,
              backgroundColor: scheme.border,
            }}
          />
        </View>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Text style={{flex: 1, fontSize: 11, color: scheme.cardOn}}>
            {cue.info}
            {voiceOn && cue.index >= 0
              ? ` · голос ${speakerOf(cue.id, cue.index) + 1}`
              : ''}
          </Text>
          <TouchableOpacity
            style={{
              paddingHorizontal: 10,
              paddingVertical: 4,
              marginRight: 12,
              borderWidth: 1,
              borderRadius: 100,
              borderColor: scheme.border,
            }}
            onPress={() => setLinkOpen(v => !v)}>
            <Text style={{fontSize: 13, color: scheme.cardOn}}>
              {linkOpen ? '× Відео' : '+ Відео'}
            </Text>
          </TouchableOpacity>
          {/* дотик по «?» ставить відео на паузу */}
          <View
            style={{marginRight: 12}}
            onTouchStart={() => {
              resetRepeat();
              cancelSpeech();
              command('pause');
            }}>
            <YoutubeHelp
              pcOn={scheme.modalOn}
              iconColor={scheme.cardOn}
              iconBg={scheme.cardBg}
            />
          </View>
          <TouchableOpacity
            style={{padding: 4}}
            onPress={() => setView(v => (v ? null : 'menu'))}>
            <MaterialIcons
              name={view ? 'close' : 'settings'}
              size={24}
              color={scheme.cardOn}
            />
          </TouchableOpacity>
        </View>

        {linkOpen && (
          <View style={{paddingVertical: 4}}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <TextInput
                style={{
                  flex: 1,
                  padding: 8,
                  borderWidth: 1,
                  borderRadius: 10,
                  borderColor: scheme.border,
                  color: scheme.cardOn,
                }}
                value={link}
                onChangeText={text => {
                  setLink(text);
                  setLinkError('');
                }}
                onSubmitEditing={openLink}
                placeholder="Встав посилання на відео"
                placeholderTextColor={scheme.cardOn}
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus
              />
              <TouchableOpacity style={{padding: 10}} onPress={openLink}>
                <Text style={{color: scheme.titleOn}}>Відкрити</Text>
              </TouchableOpacity>
            </View>
            {!!linkError && (
              <Text style={{fontSize: 12, color: scheme.cardOn}}>
                {linkError}
              </Text>
            )}
          </View>
        )}

        {view === 'list' ? (
          <View style={{flex: 1}}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: 4,
              }}>
              <TouchableOpacity
                style={{flexDirection: 'row', alignItems: 'center', gap: 6}}
                onPress={() => {
                  rows.forEach(r => (r.selected = !allSelected));
                  refresh();
                }}>
                {check(allSelected)}
                <Text style={{fontSize: 13, color: scheme.cardOn}}>
                  Вибрати всі
                </Text>
              </TouchableOpacity>
              {pill(`Імпортувати (${selectedCount})`, importSelected)}
            </View>
            {!!info && (
              <Text
                style={{
                  fontSize: 14,
                  color: info.startsWith('Помилка')
                    ? colors.errorOn
                    : scheme.titleOn,
                }}>
                {info}
              </Text>
            )}
            <FlatList
              ref={listRef}
              data={rows}
              extraData={`${version}-${cue.index}`}
              keyExtractor={(_, i) => String(i)}
              renderItem={renderRow}
              onLayout={scrollToCurrent}
              onScrollToIndexFailed={e => {
                listRef.current?.scrollToOffset({
                  offset: e.averageItemLength * e.index,
                  animated: false,
                });
              }}
              onViewableItemsChanged={onViewable}
              viewabilityConfig={viewability}
              ListEmptyComponent={
                <Text style={{color: scheme.cardOn}}>
                  Спочатку увімкни субтитри (CC)
                </Text>
              }
            />
          </View>
        ) : view === 'menu' ? (
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'flex-start',
              gap: 10,
              paddingTop: 12,
            }}>
            {pill('Налаштування', () => setView('settings'))}
            {pill('Списки субтитрів', () => {
              setInfo('');
              setView('list');
            })}
          </View>
        ) : view === 'settings' ? (
          <ScrollView style={{flex: 1}}>
            {option('Зупинятися після кожного речення', pauseOn, setPauseOn)}
            {option('Озвучувати переклад', voiceOn, value => {
              if (!value) cancelSpeech();
              setVoiceOn(value);
            })}
            {option('Вмикати субтитри самому', autoCC, setAutoCC)}
            {option('Звук відео (оригінал)', original, setOriginal)}
            {row('Повтори речення', `${repeats}`, () =>
              setRepeats(v => (v % 3) + 1),
            )}
            {row('Швидкість голосу', `${rate}×`, () => {
              const list = [0.7, 0.85, 1, 1.15];
              setRate(v => list[(list.indexOf(v) + 1) % list.length]);
            })}
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <Text style={{flex: 1, fontSize: 15, color: scheme.cardOn}}>
                Розмір субтитрів: {fontSize}
              </Text>
              {button('remove', () => setFontSize(v => Math.max(14, v - 2)))}
              {button('add', () => setFontSize(v => Math.min(32, v + 2)))}
            </View>
            {row('Початковий голос', voiceName(first), () => nextVoice(0))}
            {row('Другий голос', voiceName(second), () => nextVoice(1))}
            {row('Поміняти голоси', swapped ? 'поміняно' : '⇄', () =>
              setSwapped(v => !v),
            )}
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <Text style={{flex: 1, fontSize: 15, color: scheme.cardOn}}>
                Пауза раніше на {lead.toFixed(1)} с
              </Text>
              {button('remove', () => changeLead(-0.1))}
              {button('add', () => changeLead(0.1))}
            </View>
          </ScrollView>
        ) : (
          <View style={{flex: 1}} {...swipe.panHandlers}>
            <ScrollView contentContainerStyle={{flexGrow: 1}}>
              <Text style={{fontSize, color: scheme.cardOn}}>{cue.text}</Text>
              <Text
                style={{
                  fontSize: fontSize - 2,
                  marginTop: 8,
                  color: scheme.titleOn,
                }}>
                {translation.text === cue.text ? translation.result : ''}
              </Text>
            </ScrollView>
          </View>
        )}

        {!view && !!cue.id && (
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              gap: 10,
              paddingVertical: 4,
            }}>
            {pill('Зберегти відео', onSaveVideo)}
            {!!cue.text && pill('Зберегти речення', onSaveSentence)}
          </View>
        )}

        <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
          {button('first-page', control('first'))}
          {button('skip-previous', control('prev'))}
          {button('replay', control('repeat'))}
          {button(playing ? 'pause' : 'play-arrow', togglePlay)}
          {button('skip-next', control('next'))}
          {button('last-page', control('last'))}
        </View>
        {!!status && (
          <Text style={{fontSize: 10, color: scheme.cardOn}}>{status}</Text>
        )}
      </View>
    </SafeAreaView>
  );
}
