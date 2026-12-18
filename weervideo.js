// ---------- Vandag se weer-video ----------
// Een knoppie wat 'n kort plaaslike weervoorspelling-video oopmaak vir die land waar jy is.
// Suid-Afrika: Vox Weather. Ander lande: hul eie bekende weerdiens. Enige ander land:
// 'n YouTube-soektog vir "weervoorspelling vandag" in daardie land se taal.
// Om 'n land by te voeg: sit 'n reël in BEKENDE (landkode → soekwoorde vir YouTube).

const BEKENDE = {
  ZA: 'Vox Weather forecast',
  NA: 'Vox Weather forecast',
  GB: 'Met Office weather forecast',
  IE: 'Met Éireann weather forecast',
  US: 'national weather forecast today',
  CA: 'weather network forecast Canada today',
  AU: 'Bureau of Meteorology weather forecast',
  NZ: 'MetService weather forecast New Zealand',
  AR: 'SMN pronóstico del tiempo Argentina',
  BR: 'previsão do tempo hoje Climatempo',
  MX: 'pronóstico del clima México hoy',
  ES: 'AEMET predicción del tiempo',
  PT: 'IPMA previsão do tempo',
  FR: 'Météo-France prévisions météo',
  DE: 'Wettervorhersage heute Deutschland',
  NL: 'weerbericht vandaag Nederland',
  BE: 'weerbericht vandaag België',
  IT: 'previsioni meteo oggi Italia',
  IN: 'IMD weather forecast today India',
};

// "Weervoorspelling vandag" in die app se tale, vir lande wat nog nie in BEKENDE is nie
const WEER_WOORD = {
  af: 'weervoorspelling vandag', en: 'weather forecast today', nl: 'weerbericht vandaag',
  de: 'Wettervorhersage heute', fr: 'prévisions météo aujourd’hui', es: 'pronóstico del tiempo hoy',
  pt: 'previsão do tempo hoje', it: 'previsioni meteo oggi', ru: 'прогноз погоды на сегодня',
  uk: 'прогноз погоди на сьогодні', pl: 'prognoza pogody na dziś', tr: 'bugün hava durumu',
  ar: 'توقعات الطقس اليوم', hi: 'आज का मौसम पूर्वानुमान', zh: '今日天气预报', ja: '今日の天気予報',
  ko: '오늘 날씨 예보', id: 'prakiraan cuaca hari ini', sw: 'utabiri wa hali ya hewa leo',
  zu: 'isimo sezulu namuhla', xh: 'imozulu namhlanje', nso: 'boemo bja leratadima lehono',
};

const ETIKET = {
  af: ['📺 Vandag se weer-video', 'Kort plaaslike voorspelling vir waar jy is'],
  en: ['📺 Today’s weather video', 'Short local forecast for where you are'],
  nl: ['📺 Weervideo van vandaag', 'Kort lokaal weerbericht voor waar je bent'],
  es: ['📺 Vídeo del tiempo de hoy', 'Pronóstico local corto para donde estás'],
  pt: ['📺 Vídeo do tempo de hoje', 'Previsão local curta para onde você está'],
  fr: ['📺 Vidéo météo du jour', 'Courte prévision locale pour là où vous êtes'],
  de: ['📺 Wettervideo von heute', 'Kurze lokale Vorhersage für deinen Ort'],
};

export function weerVideoEtiket(lang) {
  return ETIKET[lang] || ETIKET.en;
}

// land = landkode soos "ZA" (van jou ligging); lang = app se taal
export function weerVideoSkakel(land, lang) {
  let l = String(land || '').toUpperCase();
  if (!l) { const p = (navigator.language || '').split('-')[1]; if (p) l = p.toUpperCase(); }
  let soek = BEKENDE[l];
  if (!soek) {
    let naam = l;
    try { if (l) naam = new Intl.DisplayNames([lang || 'en'], { type: 'region' }).of(l) || l; } catch (e) {}
    soek = (WEER_WOORD[lang] || WEER_WOORD.en) + (naam ? ' ' + naam : '');
  }
  return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(soek);
}
