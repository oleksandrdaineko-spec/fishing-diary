// ── Moon phase ─────────────────────────────────────────────

const KNOWN_NEW_MOON = new Date(Date.UTC(2000, 0, 6, 18, 14)); // Jan 6 2000 UTC
const SYNODIC = 29.53059; // days

export function getMoonPhase(date = new Date()) {
  const diff = (date - KNOWN_NEW_MOON) / (1000 * 60 * 60 * 24);
  return ((diff % SYNODIC) + SYNODIC) % SYNODIC / SYNODIC; // 0..1
}

export function getMoonInfo(phase) {
  if (phase < 0.034 || phase > 0.966) return { name: 'Новий місяць',      emoji: '🌑', activity: 'Активний клів' };
  if (phase < 0.195)                   return { name: 'Молодий місяць',    emoji: '🌒', activity: 'Добрий клів' };
  if (phase < 0.305)                   return { name: 'Перша чверть',      emoji: '🌓', activity: 'Середній клів' };
  if (phase < 0.465)                   return { name: 'Зростаючий місяць', emoji: '🌔', activity: 'Хороший клів' };
  if (phase < 0.535)                   return { name: 'Повний місяць',     emoji: '🌕', activity: 'Активний клів' };
  if (phase < 0.695)                   return { name: 'Спадаючий місяць',  emoji: '🌖', activity: 'Хороший клів' };
  if (phase < 0.805)                   return { name: 'Остання чверть',    emoji: '🌗', activity: 'Середній клів' };
  return                                      { name: 'Старий місяць',     emoji: '🌘', activity: 'Добрий клів' };
}

// ── Tides (simplified sinusoidal model) ────────────────────

export function getTideInfo(lat, date = new Date()) {
  const phase = getMoonPhase(date);

  // Two tide cycles per lunar day (24h 50min), shifted by moon phase
  const lunarHour = (date.getTime() / (1000 * 60 * 60)) % 24.84;
  // Moon offset: high tide tends near new/full moon (phase ≈ 0, 0.5)
  const phaseShift = phase < 0.5 ? phase * 24.84 : (phase - 0.5) * 24.84;
  const tidalAngle = 2 * Math.PI * ((lunarHour - phaseShift / 2 + 24.84) % 12.42) / 12.42;
  const h = Math.cos(tidalAngle); // +1 = high, -1 = low

  // Spring vs neap: spring near new/full moon
  const isSpring = phase < 0.08 || phase > 0.92 || (phase > 0.42 && phase < 0.58);

  let state, stateEmoji;
  if (h > 0.45)       { state = 'Приплив';           stateEmoji = '🌊'; }
  else if (h < -0.45) { state = 'Відплив';            stateEmoji = '↘️'; }
  else if (h > 0)     { state = 'Наростаючий приплив'; stateEmoji = '↗️'; }
  else                { state = 'Спадаючий відплив';  stateEmoji = '↘️'; }

  const tideType = isSpring ? 'Сизигійний (сильний)' : 'Квадратурний (помірний)';
  return { state, stateEmoji, tideType, isSpring, level: Math.round((h + 1) * 50) };
}

// ── Weather code → description ──────────────────────────────

const WMO_CODES = {
  0:'Ясно', 1:'Переважно ясно', 2:'Мінлива хмарність', 3:'Хмарно',
  45:'Туман', 48:'Крижаний туман',
  51:'Слабка мряка', 53:'Помірна мряка', 55:'Сильна мряка',
  61:'Слабкий дощ', 63:'Помірний дощ', 65:'Сильний дощ',
  71:'Слабкий сніг', 73:'Помірний сніг', 75:'Сильний сніг',
  77:'Снігові крупи',
  80:'Злива (слабка)', 81:'Злива (помірна)', 82:'Злива (сильна)',
  85:'Мокрий сніг', 86:'Мокрий сніг (сильний)',
  95:'Гроза', 96:'Гроза з градом', 99:'Гроза з великим градом'
};

const WMO_EMOJI = {
  0:'☀️', 1:'🌤️', 2:'⛅', 3:'☁️',
  45:'🌫️', 48:'🌫️',
  51:'🌦️', 53:'🌦️', 55:'🌧️',
  61:'🌧️', 63:'🌧️', 65:'🌧️',
  71:'🌨️', 73:'🌨️', 75:'❄️', 77:'🌨️',
  80:'🌦️', 81:'🌧️', 82:'⛈️',
  85:'🌨️', 86:'🌨️',
  95:'⛈️', 96:'⛈️', 99:'⛈️'
};

export function wmoDescription(code) {
  return WMO_CODES[code] || 'Невідомо';
}
export function wmoEmoji(code) {
  return WMO_EMOJI[code] || '🌡️';
}

// ── Fetch weather from Open-Meteo (free, no API key) ────────

export async function fetchWeather(lat, lng) {
  const base = 'https://api.open-meteo.com/v1/forecast';
  const marine = 'https://marine-api.open-meteo.com/v1/marine';

  const weatherUrl = `${base}?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,precipitation,surface_pressure,` +
    `wind_speed_10m,wind_gusts_10m,weather_code` +
    `&wind_speed_unit=kmh&timezone=auto`;

  const marineUrl = `${marine}?latitude=${lat}&longitude=${lng}` +
    `&current=wave_height,swell_wave_height&timezone=auto`;

  const [wRes, mRes] = await Promise.allSettled([
    fetch(weatherUrl).then(r => { if (!r.ok) throw new Error(); return r.json(); }),
    fetch(marineUrl).then(r => { if (!r.ok) throw new Error(); return r.json(); })
  ]);

  const w  = wRes.status  === 'fulfilled' ? wRes.value  : null;
  const m  = mRes.status  === 'fulfilled' ? mRes.value  : null;

  const now = new Date();
  const moonPhase = getMoonPhase(now);
  const moonInfo  = getMoonInfo(moonPhase);
  const tideInfo  = getTideInfo(lat, now);

  return {
    temperature:   w?.current?.temperature_2m  ?? null,
    precipitation: w?.current?.precipitation   ?? null,
    pressure:      Math.round(w?.current?.surface_pressure ?? 0) || null,
    windSpeed:     w?.current?.wind_speed_10m  ?? null,
    windGusts:     w?.current?.wind_gusts_10m  ?? null,
    weatherCode:   w?.current?.weather_code    ?? null,
    waveHeight:    m?.current?.wave_height      ?? null,
    moonPhase,
    moonName:      moonInfo.name,
    moonEmoji:     moonInfo.emoji,
    moonActivity:  moonInfo.activity,
    tideState:     tideInfo.state,
    tideEmoji:     tideInfo.stateEmoji,
    tideType:      tideInfo.tideType,
    tideLevel:     tideInfo.level,
    isManual:      false
  };
}

// ── Reverse geocoding (OpenStreetMap Nominatim, free) ───────

export async function reverseGeocode(lat, lng) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=14&accept-language=uk`;
    const r = await fetch(url, { headers: { 'Accept-Language': 'uk' } });
    const d = await r.json();
    const a = d.address || {};
    return (
      a.village || a.town || a.city || a.suburb || a.county ||
      a.state || d.display_name?.split(',')[0] || `${lat.toFixed(4)}, ${lng.toFixed(4)}`
    );
  } catch {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
}

// ── Pressure trend label ────────────────────────────────────

export function pressureTrend(hpa) {
  if (!hpa) return '';
  if (hpa > 1020) return '↑ Високий';
  if (hpa > 1005) return '→ Норма';
  return '↓ Низький';
}
