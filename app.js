import * as db from './db.js';
import {
  fetchWeather, getMoonPhase, getMoonInfo, getTideInfo,
  wmoDescription, wmoEmoji, reverseGeocode, pressureTrend
} from './weather.js';

// ═══════════════════════════════════════════════════════════
//  STATE
// ═══════════════════════════════════════════════════════════

const state = {
  view: 'home',
  params: {},
  catches: [],
  lures: [],
  filter: { period: '', onlyFav: false, fish: '', lure: '', search: '' },
  map: null,
  mapMarker: null,
  editWeatherOpen: false
};

// ═══════════════════════════════════════════════════════════
//  ROUTER
// ═══════════════════════════════════════════════════════════

function navigate(view, params = {}) {
  const hash = params.id ? `#${view}/${params.id}` : `#${view}`;
  history.pushState({ view, params }, '', hash);
  renderView(view, params);
}

function handleRoute() {
  const hash = location.hash.replace('#', '') || 'home';
  const parts = hash.split('/');
  const view = parts[0];
  const params = parts[1] ? { id: parts[1] } : {};
  renderView(view, params);
}

window.addEventListener('popstate', handleRoute);

// ═══════════════════════════════════════════════════════════
//  ROUTER → DISPATCH
// ═══════════════════════════════════════════════════════════

async function renderView(view, params = {}) {
  state.view = view; state.params = params;

  // destroy previous map
  if (state.map) { state.map.remove(); state.map = null; }

  const container = document.getElementById('view-container');
  const nav = document.getElementById('bottom-nav');

  // views that hide the bottom nav
  const hideNav = ['catch-new', 'catch-edit', 'lure-new', 'lure-edit'];
  nav.classList.toggle('hidden', hideNav.includes(view));

  // set active nav button
  document.querySelectorAll('.nav-btn').forEach(b => {
    const v = b.dataset.view;
    b.classList.toggle('active',
      v === view ||
      (v === 'catches' && (view === 'catch-detail')) ||
      (v === 'lures'   && (view === 'lure-detail'))
    );
  });

  switch (view) {
    case 'home':        return renderHome(container);
    case 'catches':     return renderCatches(container);
    case 'catch-detail':return renderCatchDetail(container, params.id);
    case 'catch-new':   return renderCatchForm(container, null);
    case 'catch-edit':  return renderCatchForm(container, params.id);
    case 'lures':       return renderLures(container);
    case 'lure-detail': return renderLureDetail(container, params.id);
    case 'lure-new':    return renderLureForm(container, null);
    case 'lure-edit':   return renderLureForm(container, params.id);
    case 'stats':       return renderStats(container);
    default:            return renderHome(container);
  }
}

// ═══════════════════════════════════════════════════════════
//  HOME
// ═══════════════════════════════════════════════════════════

async function renderHome(container) {
  const catches = await db.getAllCatches();
  const recent  = catches.slice(0, 5);
  const now     = new Date();
  const weekAgo = new Date(now); weekAgo.setDate(weekAgo.getDate() - 6);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const thisWeek  = catches.filter(c => new Date(c.date) >= weekAgo).length;
  const thisMonth = catches.filter(c => new Date(c.date) >= monthStart).length;

  const moonPhase = getMoonPhase(now);
  const moonInfo  = getMoonInfo(moonPhase);

  container.innerHTML = `
    <div class="page-header">
      <h1>🎣 Щоденник Рибалки</h1>
    </div>
    <div class="page-inner">

      <div class="stats-row">
        <div class="stat-box">
          <div class="stat-num">${catches.length}</div>
          <div class="stat-label">Всього уловів</div>
        </div>
        <div class="stat-box">
          <div class="stat-num">${thisWeek}</div>
          <div class="stat-label">За тиждень</div>
        </div>
        <div class="stat-box">
          <div class="stat-num">${thisMonth}</div>
          <div class="stat-label">За місяць</div>
        </div>
      </div>

      <div class="moon-phase-display mb-16">
        <div class="moon-phase-icon">${moonInfo.emoji}</div>
        <div>
          <div class="moon-phase-text">${moonInfo.name}</div>
          <div class="moon-phase-sub">${moonInfo.activity}</div>
        </div>
      </div>

      <div class="section-row">
        <div class="section-title">Останні улови</div>
        <button class="see-all" onclick="navigate('catches')">Всі →</button>
      </div>

      ${recent.length === 0
        ? `<div class="empty-state">
            <div class="empty-state-icon">🐟</div>
            <div class="empty-state-title">Улови відсутні</div>
            <div class="empty-state-text">Натисніть + щоб додати перший улов</div>
           </div>`
        : recent.map(c => catchCard(c)).join('')
      }
    </div>`;

  bindCatchCards(container);
}

// ═══════════════════════════════════════════════════════════
//  CATCHES LIST
// ═══════════════════════════════════════════════════════════

async function renderCatches(container) {
  const f = state.filter;
  const catches = await db.getFilteredCatches({
    period:     f.period,
    onlyFav:    f.onlyFav,
    fishSpecies:f.fish,
    lureId:     f.lure,
    search:     f.search
  });
  const species = await db.getUniqueFishSpecies();
  const lures   = await db.getAllLures();

  container.innerHTML = `
    <div class="page-header">
      <h1>Улови</h1>
    </div>
    <div class="search-wrap">
      <input class="search-input" id="catch-search"
        placeholder="Пошук…" value="${f.search || ''}" autocomplete="off">
    </div>
    <div class="filter-row" id="filter-row">
      <button class="filter-chip ${f.onlyFav ? 'active' : ''}" data-filter="fav">⭐ Улюблені</button>
      <button class="filter-chip ${f.period==='today' ? 'active' : ''}" data-filter="today">Сьогодні</button>
      <button class="filter-chip ${f.period==='week'  ? 'active' : ''}" data-filter="week">Тиждень</button>
      <button class="filter-chip ${f.period==='month' ? 'active' : ''}" data-filter="month">Місяць</button>
      ${species.map(s =>
        `<button class="filter-chip ${f.fish===s ? 'active' : ''}" data-filter="fish:${s}">${s}</button>`
      ).join('')}
      ${lures.map(l =>
        `<button class="filter-chip ${f.lure==l.id ? 'active' : ''}" data-filter="lure:${l.id}">${l.name}</button>`
      ).join('')}
    </div>
    <div class="page-inner" id="catches-list">
      ${catches.length === 0
        ? `<div class="empty-state">
            <div class="empty-state-icon">🎣</div>
            <div class="empty-state-title">Нічого не знайдено</div>
            <div class="empty-state-text">Спробуйте змінити фільтри або додайте новий улов</div>
           </div>`
        : catches.map(c => catchCard(c)).join('')
      }
    </div>`;

  bindCatchCards(container);

  // search
  const searchEl = container.querySelector('#catch-search');
  let searchTimer;
  searchEl.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.filter.search = searchEl.value.toLowerCase().trim();
      renderCatches(container);
    }, 300);
  });

  // filter chips
  container.querySelector('#filter-row').addEventListener('click', e => {
    const btn = e.target.closest('.filter-chip');
    if (!btn) return;
    const f2 = btn.dataset.filter;
    if (f2 === 'fav')        state.filter.onlyFav = !state.filter.onlyFav;
    else if (f2 === 'today') state.filter.period  = state.filter.period === 'today' ? '' : 'today';
    else if (f2 === 'week')  state.filter.period  = state.filter.period === 'week'  ? '' : 'week';
    else if (f2 === 'month') state.filter.period  = state.filter.period === 'month' ? '' : 'month';
    else if (f2.startsWith('fish:')) {
      const s = f2.slice(5);
      state.filter.fish = state.filter.fish === s ? '' : s;
    } else if (f2.startsWith('lure:')) {
      const id = f2.slice(5);
      state.filter.lure = state.filter.lure === id ? '' : id;
    }
    renderCatches(container);
  });
}

// ═══════════════════════════════════════════════════════════
//  CATCH CARD (shared)
// ═══════════════════════════════════════════════════════════

function catchCard(c) {
  const thumb = c.photo
    ? `<img src="${c.photo}" alt="">`
    : `<span>${fishEmoji(c.fishSpecies)}</span>`;

  const dateStr = c.date ? formatDate(c.date) : '';
  const lureTag = c.lureName
    ? `<span class="tag tag-blue">🎯 ${escHtml(c.lureName)}</span>` : '';
  const locTag = c.locationName
    ? `<span class="tag">📍 ${escHtml(c.locationName)}</span>` : '';

  const w = c.weather || {};
  const weatherTag = w.temperature != null
    ? `<span class="tag tag-teal">${wmoEmoji(w.weatherCode)} ${w.temperature}°C</span>` : '';

  return `
    <div class="catch-card" data-id="${c.id}">
      <div class="catch-card-thumb">${thumb}</div>
      <div class="catch-card-body">
        <div class="catch-card-fish">${escHtml(c.fishSpecies || 'Невідомо')}</div>
        <div class="catch-card-meta">${dateStr}${c.time ? ' · ' + c.time : ''}</div>
        <div class="catch-card-tags">${locTag}${lureTag}${weatherTag}</div>
      </div>
      <div class="catch-card-right">
        <div class="catch-card-date"></div>
        <button class="fav-btn" data-fav="${c.id}">${c.isFavorite ? '⭐' : '☆'}</button>
      </div>
    </div>`;
}

function bindCatchCards(container) {
  container.querySelectorAll('.catch-card').forEach(el => {
    el.addEventListener('click', e => {
      if (e.target.closest('.fav-btn')) return;
      navigate('catch-detail', { id: el.dataset.id });
    });
  });
  container.querySelectorAll('.fav-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const isFav = await db.toggleFavorite(btn.dataset.fav);
      btn.textContent = isFav ? '⭐' : '☆';
    });
  });
}

// ═══════════════════════════════════════════════════════════
//  CATCH DETAIL
// ═══════════════════════════════════════════════════════════

async function renderCatchDetail(container, id) {
  const c = await db.getCatch(id);
  if (!c) { navigate('catches'); return; }
  const w = c.weather || {};
  const moonInfo = w.moonPhase != null ? getMoonInfo(w.moonPhase) : null;

  container.innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="history.back()">
        <svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
        Назад
      </button>
      <h1 style="font-size:16px">${escHtml(c.fishSpecies || 'Улов')}</h1>
      <button class="header-action" onclick="navigate('catch-edit',{id:${c.id}})">Редагувати</button>
    </div>

    <div class="detail-photo">
      ${c.photo ? `<img src="${c.photo}" alt="Фото">` : fishEmoji(c.fishSpecies)}
    </div>

    <div class="detail-body">
      <div style="display:flex;align-items:center;justify-content:space-between">
        <div>
          <div class="detail-title">${escHtml(c.fishSpecies || 'Невідомо')}</div>
          <div class="detail-subtitle">${formatDate(c.date)}${c.time ? ' · ' + c.time : ''}</div>
        </div>
        <button class="fav-btn" style="font-size:28px" data-fav="${c.id}">${c.isFavorite ? '⭐' : '☆'}</button>
      </div>

      ${c.locationName || (c.lat && c.lng) ? `
      <div class="detail-section">
        <div class="section-title">Місце</div>
        <div class="info-grid">
          <div class="info-item" style="grid-column:1/-1">
            <div class="info-item-label">Локація</div>
            <div class="info-item-val">📍 ${escHtml(c.locationName || `${c.lat?.toFixed(5)}, ${c.lng?.toFixed(5)}`)}</div>
          </div>
        </div>
        ${c.lat && c.lng ? `<div class="map-container mt-8" id="detail-map"></div>` : ''}
      </div>` : ''}

      <div class="detail-section">
        <div class="section-title">Улов</div>
        <div class="info-grid">
          ${c.fishWeight ? `<div class="info-item"><div class="info-item-label">Вага</div><div class="info-item-val">${c.fishWeight} кг</div></div>` : ''}
          ${c.fishLength ? `<div class="info-item"><div class="info-item-label">Довжина</div><div class="info-item-val">${c.fishLength} см</div></div>` : ''}
          ${c.lureName   ? `<div class="info-item"><div class="info-item-label">Приманка</div><div class="info-item-val">🎯 ${escHtml(c.lureName)}</div></div>` : ''}
        </div>
      </div>

      ${w.temperature != null ? `
      <div class="detail-section">
        <div class="section-title">Погода</div>
        <div class="weather-card">
          <div class="weather-card-title">${wmoEmoji(w.weatherCode)} ${wmoDescription(w.weatherCode)}</div>
          <div class="weather-grid">
            ${weatherItem('🌡️', w.temperature != null ? w.temperature + '°C' : '—', 'Температура')}
            ${weatherItem('💧', w.precipitation != null ? w.precipitation + ' мм' : '—', 'Опади')}
            ${weatherItem('🌬️', w.windSpeed != null ? w.windSpeed + ' км/г' : '—', 'Вітер')}
            ${weatherItem('💨', w.windGusts  != null ? w.windGusts  + ' км/г' : '—', 'Пориви')}
            ${weatherItem('📊', w.pressure   != null ? w.pressure   + ' гПа' : '—', 'Тиск')}
            ${weatherItem('🌊', w.waveHeight != null ? w.waveHeight + ' м' : '—', 'Хвиля')}
          </div>
        </div>
        ${moonInfo ? `
        <div class="moon-phase-display mb-16">
          <div class="moon-phase-icon">${moonInfo.emoji}</div>
          <div>
            <div class="moon-phase-text">${moonInfo.name}</div>
            <div class="moon-phase-sub">${moonInfo.activity}</div>
          </div>
        </div>` : ''}
        ${w.tideState ? `
        <div class="tide-display">
          <div class="tide-icon">${w.tideEmoji || '🌊'}</div>
          <div>
            <div class="tide-text">${escHtml(w.tideState)}</div>
            <div class="tide-sub">${escHtml(w.tideType || '')}</div>
          </div>
        </div>` : ''}
      </div>` : ''}

      ${c.notes ? `
      <div class="detail-section">
        <div class="section-title">Нотатки</div>
        <div class="card"><div class="card-body">${escHtml(c.notes)}</div></div>
      </div>` : ''}

      <div class="danger-zone">
        <div class="danger-zone-title">Небезпечна зона</div>
        <button class="btn btn-danger btn-full" id="del-catch-btn">🗑 Видалити улов</button>
      </div>
    </div>`;

  // map
  if (c.lat && c.lng) {
    const mapEl = document.getElementById('detail-map');
    if (mapEl) {
      const map = L.map(mapEl, { zoomControl: false, attributionControl: false })
        .setView([c.lat, c.lng], 14);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
      L.marker([c.lat, c.lng]).addTo(map);
      state.map = map;
    }
  }

  // fav
  container.querySelector('.fav-btn').addEventListener('click', async (e) => {
    const isFav = await db.toggleFavorite(id);
    e.currentTarget.textContent = isFav ? '⭐' : '☆';
  });

  // delete
  container.querySelector('#del-catch-btn').addEventListener('click', () => {
    showModal('Видалити улов?', 'Цю дію не можна скасувати.',
      async () => { await db.deleteCatch(id); toast('Улов видалено'); navigate('catches'); }
    );
  });
}

// ═══════════════════════════════════════════════════════════
//  CATCH FORM
// ═══════════════════════════════════════════════════════════

async function renderCatchForm(container, id) {
  const isEdit = id != null;
  const c = isEdit ? (await db.getCatch(id) || {}) : {
    date: new Date().toISOString().slice(0, 10),
    time: new Date().toTimeString().slice(0, 5)
  };
  const lures = await db.getAllLures();

  container.innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="history.back()">
        <svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
        Назад
      </button>
      <h1>${isEdit ? 'Редагувати' : 'Новий улов'}</h1>
    </div>
    <div class="page-inner">
    <form id="catch-form" autocomplete="off">

      <!-- Photo -->
      <div class="form-group">
        <label class="form-label">Фото</label>
        <div class="photo-upload" id="photo-zone">
          ${c.photo ? `<img src="${c.photo}" id="photo-preview">` : `
            <div class="photo-upload-icon">📷</div>
            <div class="photo-upload-label">Натисніть для фото</div>`}
          <input type="file" accept="image/*" capture="environment" id="photo-input">
        </div>
      </div>

      <!-- Date & time -->
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Дата</label>
          <input class="form-input" type="date" id="f-date" value="${c.date || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">Час</label>
          <input class="form-input" type="time" id="f-time" value="${c.time || ''}">
        </div>
      </div>

      <!-- Fish -->
      <div class="form-group">
        <label class="form-label">Вид риби *</label>
        <input class="form-input" type="text" id="f-fish" placeholder="Щука, Карась, Судак…"
          value="${escHtml(c.fishSpecies || '')}" list="fish-list">
        <datalist id="fish-list">
          <option>Щука</option><option>Судак</option><option>Окунь</option>
          <option>Карась</option><option>Короп</option><option>Лящ</option>
          <option>Сом</option><option>Форель</option><option>Лосось</option>
          <option>Плітка</option><option>Краснопірка</option><option>Лин</option>
          <option>Товстолоб</option><option>Амур</option><option>Вугор</option>
          <option>Тунець</option><option>Сибас</option><option>Дорада</option>
          <option>Ставрида</option><option>Скумбрія</option>
        </datalist>
      </div>

      <!-- Weight & length -->
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Вага (кг)</label>
          <div class="input-unit-wrap">
            <input class="form-input" type="number" id="f-weight" placeholder="0.0"
              step="0.01" min="0" value="${c.fishWeight || ''}">
            <span class="input-unit">кг</span>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Довжина (см)</label>
          <div class="input-unit-wrap">
            <input class="form-input" type="number" id="f-length" placeholder="0"
              step="1" min="0" value="${c.fishLength || ''}">
            <span class="input-unit">см</span>
          </div>
        </div>
      </div>

      <!-- Lure -->
      <div class="form-group">
        <label class="form-label">Приманка</label>
        <select class="form-select" id="f-lure">
          <option value="">— Без приманки —</option>
          <option value="custom">✏️ Ввести вручну…</option>
          ${lures.map(l =>
            `<option value="${l.id}" ${c.lureId == l.id ? 'selected' : ''}>${escHtml(l.name)} (${escHtml(l.type || '')})</option>`
          ).join('')}
        </select>
      </div>
      <div class="form-group hidden" id="lure-custom-wrap">
        <label class="form-label">Назва приманки</label>
        <input class="form-input" type="text" id="f-lure-custom"
          placeholder="Назва приманки" value="${!c.lureId && c.lureName ? escHtml(c.lureName) : ''}">
      </div>

      <!-- Location -->
      <div class="form-group">
        <label class="form-label">Місце</label>
        <div class="loc-row">
          <input class="form-input" type="text" id="f-location"
            placeholder="Назва водойми або GPS…" value="${escHtml(c.locationName || '')}">
          <button type="button" class="loc-btn" id="get-location-btn" title="Визначити GPS">📍</button>
        </div>
        <input type="hidden" id="f-lat" value="${c.lat || ''}">
        <input type="hidden" id="f-lng" value="${c.lng || ''}">
        <div class="map-hint" id="gps-hint"></div>
      </div>
      <div class="map-container" id="catch-map"></div>

      <!-- Weather -->
      <div class="form-group">
        <label class="form-label">Погода</label>
        <div class="weather-card" id="weather-card">
          <div class="weather-card-title" id="weather-status">Погода не завантажена</div>
          <div class="weather-grid" id="weather-grid" style="display:none"></div>
          <button type="button" class="weather-fetch-btn" id="fetch-weather-btn">
            ☁️ Завантажити погоду
          </button>
          <div class="weather-manual-toggle" id="toggle-manual-weather">✏️ Ввести вручну</div>
        </div>

        <div id="manual-weather" class="${state.editWeatherOpen ? '' : 'hidden'}">
          <div class="weather-form-grid mt-8">
            ${wField('f-w-temp',  c.weather?.temperature,  '°C',   '🌡️', 'Температура', 'number', 'any')}
            ${wField('f-w-prec',  c.weather?.precipitation,'мм',   '💧', 'Опади', 'number', 'any')}
            ${wField('f-w-press', c.weather?.pressure,     'гПа',  '📊', 'Тиск', 'number', '1')}
            ${wField('f-w-wind',  c.weather?.windSpeed,    'км/г', '🌬️', 'Вітер', 'number', 'any')}
            ${wField('f-w-gust',  c.weather?.windGusts,    'км/г', '💨', 'Пориви', 'number', 'any')}
            ${wField('f-w-wave',  c.weather?.waveHeight,   'м',    '🌊', 'Хвиля', 'number', '0.1')}
          </div>
          <div class="form-group mt-8">
            <label class="form-label">Фаза місяця</label>
            <div id="moon-display" class="moon-phase-display">
              ${moonDisplayHTML(c.weather?.moonPhase)}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Приплив / відплив</label>
            <select class="form-select" id="f-w-tide">
              ${['', 'Приплив', 'Наростаючий приплив', 'Відплив', 'Спадаючий відплив']
                .map(v => `<option value="${v}" ${(c.weather?.tideState||'')=== v?'selected':''}>${v||'— Авто —'}</option>`)
                .join('')}
            </select>
          </div>
        </div>
      </div>

      <!-- Notes -->
      <div class="form-group">
        <label class="form-label">Нотатки</label>
        <textarea class="form-textarea" id="f-notes" placeholder="Умови, спостереження…">${escHtml(c.notes || '')}</textarea>
      </div>

      <button type="submit" class="btn btn-primary btn-full mt-8">
        💾 ${isEdit ? 'Зберегти зміни' : 'Додати улов'}
      </button>
    </form>
    </div>`;

  // restore weather display if editing
  if (c.weather && c.weather.temperature != null) {
    displayWeather(c.weather);
  }

  // map
  const mapEl = document.getElementById('catch-map');
  const lat = c.lat, lng = c.lng;
  const initLat = lat || 48.0, initLng = lng || 31.0;
  const map = L.map(mapEl, { zoomControl: true, attributionControl: false })
    .setView([initLat, initLng], lat ? 14 : 6);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
  let marker = null;
  if (lat && lng) {
    marker = L.marker([lat, lng]).addTo(map);
  }
  map.on('click', async (e) => {
    const { lat: la, lng: lo } = e.latlng;
    document.getElementById('f-lat').value = la;
    document.getElementById('f-lng').value = lo;
    if (marker) map.removeLayer(marker);
    marker = L.marker([la, lo]).addTo(map);
    document.getElementById('gps-hint').textContent = '⏳ Визначення назви…';
    const name = await reverseGeocode(la, lo);
    document.getElementById('f-location').value = name;
    document.getElementById('gps-hint').textContent = '✅ Місце оновлено';
  });
  state.map = map;

  // GPS button
  document.getElementById('get-location-btn').addEventListener('click', async () => {
    const btn = document.getElementById('get-location-btn');
    btn.textContent = '⏳'; btn.disabled = true;
    try {
      const pos = await getPosition();
      const { latitude: la, longitude: lo } = pos.coords;
      document.getElementById('f-lat').value = la;
      document.getElementById('f-lng').value = lo;
      map.setView([la, lo], 14);
      if (marker) map.removeLayer(marker);
      marker = L.marker([la, lo]).addTo(map);
      const name = await reverseGeocode(la, lo);
      document.getElementById('f-location').value = name;
      document.getElementById('gps-hint').textContent = '✅ Місце визначено';
    } catch {
      toast('Не вдалося визначити місце', 'error');
    } finally { btn.textContent = '📍'; btn.disabled = false; }
  });

  // Lure custom
  document.getElementById('f-lure').addEventListener('change', () => {
    const val = document.getElementById('f-lure').value;
    document.getElementById('lure-custom-wrap').classList.toggle('hidden', val !== 'custom');
  });
  if (!c.lureId && c.lureName) {
    document.getElementById('f-lure').value = 'custom';
    document.getElementById('lure-custom-wrap').classList.remove('hidden');
  }

  // Fetch weather
  document.getElementById('fetch-weather-btn').addEventListener('click', async () => {
    const btn = document.getElementById('fetch-weather-btn');
    const la = parseFloat(document.getElementById('f-lat').value);
    const lo = parseFloat(document.getElementById('f-lng').value);
    if (!la || !lo) { toast('Спочатку вкажіть місце 📍', 'error'); return; }
    btn.innerHTML = `<span class="spinner"></span> Завантаження…`; btn.disabled = true;
    try {
      const w = await fetchWeather(la, lo);
      displayWeather(w);
      state._weather = w;
      document.getElementById('toggle-manual-weather').textContent = '✏️ Редагувати вручну';
      populateWeatherFields(w);
      toast('Погоду завантажено ✅');
    } catch {
      toast('Помилка завантаження погоди', 'error');
    } finally {
      btn.innerHTML = '☁️ Оновити погоду'; btn.disabled = false;
    }
  });

  // Toggle manual weather
  document.getElementById('toggle-manual-weather').addEventListener('click', () => {
    const el = document.getElementById('manual-weather');
    el.classList.toggle('hidden');
  });

  // Form submit
  document.getElementById('catch-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fish = document.getElementById('f-fish').value.trim();
    if (!fish) { toast('Вкажіть вид риби', 'error'); return; }

    const lureSelect = document.getElementById('f-lure').value;
    let lureId = null, lureName = '';
    if (lureSelect && lureSelect !== 'custom') {
      lureId = Number(lureSelect);
      const l = await db.getLure(lureId);
      lureName = l ? l.name : '';
    } else if (lureSelect === 'custom') {
      lureName = document.getElementById('f-lure-custom').value.trim();
    }

    const weather = buildWeatherFromForm();

    const data = {
      ...(isEdit ? { id: Number(id) } : {}),
      date:         document.getElementById('f-date').value,
      time:         document.getElementById('f-time').value,
      fishSpecies:  fish,
      fishWeight:   parseFloat(document.getElementById('f-weight').value) || null,
      fishLength:   parseFloat(document.getElementById('f-length').value) || null,
      photo:        state._photo || c.photo || null,
      lureId,
      lureName,
      lat:          parseFloat(document.getElementById('f-lat').value) || null,
      lng:          parseFloat(document.getElementById('f-lng').value) || null,
      locationName: document.getElementById('f-location').value.trim(),
      weather,
      notes:        document.getElementById('f-notes').value.trim(),
      isFavorite:   c.isFavorite || false
    };

    const savedId = await db.saveCatch(data);
    state._photo = null;
    toast(isEdit ? 'Зміни збережено ✅' : 'Улов додано 🎣', 'success');
    navigate('catch-detail', { id: savedId });
  });

  // Photo
  state._photo = null;
  document.getElementById('photo-input').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const compressed = await compressImage(file);
    state._photo = compressed;
    let prev = document.getElementById('photo-preview');
    if (!prev) {
      const zone = document.getElementById('photo-zone');
      zone.innerHTML = `<img id="photo-preview"><input type="file" accept="image/*" capture="environment" id="photo-input">`;
      prev = document.getElementById('photo-preview');
      document.getElementById('photo-input').addEventListener('change', async (ev) => {
        const f2 = ev.target.files[0]; if (!f2) return;
        state._photo = await compressImage(f2);
        prev.src = state._photo;
      });
    }
    prev.src = compressed;
  });
}

// Weather display helpers
function displayWeather(w) {
  const grid = document.getElementById('weather-grid');
  const status = document.getElementById('weather-status');
  if (!grid || !status) return;
  status.textContent = `${wmoEmoji(w.weatherCode)} ${wmoDescription(w.weatherCode)}`;
  grid.style.display = 'grid';
  grid.innerHTML = `
    ${weatherItem('🌡️', w.temperature != null ? w.temperature + '°C' : '—', 'Температура')}
    ${weatherItem('💧', w.precipitation != null ? w.precipitation + ' мм' : '—', 'Опади')}
    ${weatherItem('🌬️', w.windSpeed != null ? w.windSpeed + ' км/г' : '—', 'Вітер')}
    ${weatherItem('💨', w.windGusts  != null ? w.windGusts  + ' км/г' : '—', 'Пориви')}
    ${weatherItem('📊', w.pressure   != null ? w.pressure   + ' гПа' : '—', 'Тиск')}
    ${weatherItem('🌊', w.waveHeight != null ? w.waveHeight + ' м' : '—', 'Хвиля')}`;
}

function populateWeatherFields(w) {
  const set = (id, val) => { const el = document.getElementById(id); if (el && val != null) el.value = val; };
  set('f-w-temp', w.temperature);
  set('f-w-prec', w.precipitation);
  set('f-w-press', w.pressure);
  set('f-w-wind', w.windSpeed);
  set('f-w-gust', w.windGusts);
  set('f-w-wave', w.waveHeight);
  const moonEl = document.getElementById('moon-display');
  if (moonEl) moonEl.innerHTML = moonDisplayHTML(w.moonPhase);
  const tideEl = document.getElementById('f-w-tide');
  if (tideEl && w.tideState) tideEl.value = w.tideState;
}

function buildWeatherFromForm() {
  const g = id => { const el = document.getElementById(id); return el ? el.value : ''; };
  const n = id => { const v = parseFloat(g(id)); return isNaN(v) ? null : v; };
  return {
    temperature:   n('f-w-temp'),
    precipitation: n('f-w-prec'),
    pressure:      n('f-w-press'),
    windSpeed:     n('f-w-wind'),
    windGusts:     n('f-w-gust'),
    waveHeight:    n('f-w-wave'),
    tideState:     g('f-w-tide') || null,
    moonPhase:     state._weather?.moonPhase ?? getMoonPhase(),
    moonName:      state._weather?.moonName  ?? getMoonInfo(getMoonPhase()).name,
    moonEmoji:     state._weather?.moonEmoji ?? getMoonInfo(getMoonPhase()).emoji,
    tideEmoji:     state._weather?.tideEmoji ?? null,
    tideType:      state._weather?.tideType  ?? null,
    weatherCode:   state._weather?.weatherCode ?? null,
    isManual:      true
  };
}

function wField(id, val, unit, icon, label, type = 'number', step = 'any') {
  return `
    <div class="form-group">
      <div class="weather-form-icon">${icon}</div>
      <label class="form-label">${label}</label>
      <div class="input-unit-wrap">
        <input class="form-input" type="${type}" id="${id}" step="${step}"
          placeholder="0" value="${val != null ? val : ''}">
        <span class="input-unit">${unit}</span>
      </div>
    </div>`;
}

function moonDisplayHTML(phase) {
  const info = getMoonInfo(phase ?? getMoonPhase());
  return `
    <div class="moon-phase-icon">${info.emoji}</div>
    <div>
      <div class="moon-phase-text">${info.name}</div>
      <div class="moon-phase-sub">${info.activity}</div>
    </div>`;
}

// ═══════════════════════════════════════════════════════════
//  LURES LIST
// ═══════════════════════════════════════════════════════════

async function renderLures(container) {
  const lures = await db.getAllLures();

  container.innerHTML = `
    <div class="page-header">
      <h1>Приманки</h1>
      <button class="header-action" onclick="navigate('lure-new')">+ Додати</button>
    </div>
    <div class="page-inner">
      ${lures.length === 0
        ? `<div class="empty-state">
            <div class="empty-state-icon">🎯</div>
            <div class="empty-state-title">Каталог порожній</div>
            <div class="empty-state-text">Додайте першу приманку до каталогу</div>
           </div>`
        : groupLuresByType(lures)
      }
    </div>`;
}

function groupLuresByType(lures) {
  const groups = {};
  for (const l of lures) {
    const t = l.type || 'Інше';
    if (!groups[t]) groups[t] = [];
    groups[t].push(l);
  }
  return Object.entries(groups).map(([type, list]) => `
    <div class="section-title">${type}</div>
    ${list.map(lureCard).join('')}
  `).join('');
}

function lureCard(l) {
  return `
    <div class="lure-card mb-16" data-lure-id="${l.id}">
      <div class="lure-card-thumb">
        ${l.photo ? `<img src="${l.photo}" alt="">` : lureEmoji(l.type)}
      </div>
      <div class="lure-card-body">
        <div class="lure-card-name">${escHtml(l.name)}</div>
        <div class="lure-card-meta">
          ${[l.color, l.size, l.brand].filter(Boolean).map(v => escHtml(v)).join(' · ')}
        </div>
      </div>
      <div class="lure-card-right">
        <svg viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
      </div>
    </div>`;
}

// ═══════════════════════════════════════════════════════════
//  LURE DETAIL
// ═══════════════════════════════════════════════════════════

async function renderLureDetail(container, id) {
  const l = await db.getLure(id);
  if (!l) { navigate('lures'); return; }

  container.innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="history.back()">
        <svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
        Назад
      </button>
      <h1 style="font-size:16px">${escHtml(l.name)}</h1>
      <button class="header-action" onclick="navigate('lure-edit',{id:${l.id}})">Редагувати</button>
    </div>
    <div class="detail-photo" style="font-size:64px">
      ${l.photo ? `<img src="${l.photo}" alt="">` : lureEmoji(l.type)}
    </div>
    <div class="detail-body">
      <div class="detail-title">${escHtml(l.name)}</div>
      <div class="detail-subtitle">${escHtml(l.type || '')}</div>
      <div class="detail-section">
        <div class="section-title">Характеристики</div>
        <div class="info-grid">
          ${l.type   ? `<div class="info-item"><div class="info-item-label">Тип</div><div class="info-item-val">${escHtml(l.type)}</div></div>` : ''}
          ${l.color  ? `<div class="info-item"><div class="info-item-label">Колір</div><div class="info-item-val">${escHtml(l.color)}</div></div>` : ''}
          ${l.size   ? `<div class="info-item"><div class="info-item-label">Розмір/Вага</div><div class="info-item-val">${escHtml(l.size)}</div></div>` : ''}
          ${l.brand  ? `<div class="info-item"><div class="info-item-label">Бренд</div><div class="info-item-val">${escHtml(l.brand)}</div></div>` : ''}
        </div>
      </div>
      ${l.notes ? `
      <div class="detail-section">
        <div class="section-title">Нотатки</div>
        <div class="card"><div class="card-body">${escHtml(l.notes)}</div></div>
      </div>` : ''}
      <div class="danger-zone">
        <div class="danger-zone-title">Небезпечна зона</div>
        <button class="btn btn-danger btn-full" id="del-lure-btn">🗑 Видалити приманку</button>
      </div>
    </div>`;

  container.querySelector('#del-lure-btn').addEventListener('click', () => {
    showModal('Видалити приманку?', 'Цю дію не можна скасувати.',
      async () => { await db.deleteLure(id); toast('Приманку видалено'); navigate('lures'); }
    );
  });
}

// ═══════════════════════════════════════════════════════════
//  LURE FORM
// ═══════════════════════════════════════════════════════════

async function renderLureForm(container, id) {
  const isEdit = id != null;
  const l = isEdit ? (await db.getLure(id) || {}) : {};

  container.innerHTML = `
    <div class="page-header">
      <button class="back-btn" onclick="history.back()">
        <svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
        Назад
      </button>
      <h1>${isEdit ? 'Редагувати приманку' : 'Нова приманка'}</h1>
    </div>
    <div class="page-inner">
    <form id="lure-form" autocomplete="off">

      <div class="form-group">
        <label class="form-label">Фото</label>
        <div class="photo-upload" id="lure-photo-zone">
          ${l.photo ? `<img src="${l.photo}" id="lure-photo-preview">` : `
            <div class="photo-upload-icon">📷</div>
            <div class="photo-upload-label">Натисніть для фото</div>`}
          <input type="file" accept="image/*" id="lure-photo-input">
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Назва *</label>
        <input class="form-input" type="text" id="l-name"
          placeholder="Назва приманки" value="${escHtml(l.name || '')}">
      </div>

      <div class="form-group">
        <label class="form-label">Тип</label>
        <select class="form-select" id="l-type">
          ${['', 'Воблер', 'Блешня', 'Силікон', 'Попер', 'Джиг', 'Спінер',
             'Девон', 'Балансир', 'Мормишка', 'Муха', 'Стример', 'Живець', 'Інше']
            .map(t => `<option value="${t}" ${(l.type||'')=== t ? 'selected':''}>${t||'— Оберіть тип —'}</option>`)
            .join('')}
        </select>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Колір</label>
          <input class="form-input" type="text" id="l-color"
            placeholder="Напр. чорний" value="${escHtml(l.color || '')}">
        </div>
        <div class="form-group">
          <label class="form-label">Розмір / Вага</label>
          <input class="form-input" type="text" id="l-size"
            placeholder="10 см / 14 г" value="${escHtml(l.size || '')}">
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Бренд</label>
        <input class="form-input" type="text" id="l-brand"
          placeholder="Rapala, Savage Gear…" value="${escHtml(l.brand || '')}">
      </div>

      <div class="form-group">
        <label class="form-label">Нотатки</label>
        <textarea class="form-textarea" id="l-notes"
          placeholder="Глибина проводки, сезон, поради…">${escHtml(l.notes || '')}</textarea>
      </div>

      <button type="submit" class="btn btn-primary btn-full mt-8">
        💾 ${isEdit ? 'Зберегти зміни' : 'Додати приманку'}
      </button>
    </form>
    </div>`;

  state._lurePhoto = null;
  document.getElementById('lure-photo-input').addEventListener('change', async (e) => {
    const file = e.target.files[0]; if (!file) return;
    state._lurePhoto = await compressImage(file);
    let prev = document.getElementById('lure-photo-preview');
    if (!prev) {
      const zone = document.getElementById('lure-photo-zone');
      zone.innerHTML = `<img id="lure-photo-preview"><input type="file" accept="image/*" id="lure-photo-input">`;
      prev = document.getElementById('lure-photo-preview');
      document.getElementById('lure-photo-input').addEventListener('change', async (ev) => {
        const f2 = ev.target.files[0]; if (!f2) return;
        state._lurePhoto = await compressImage(f2);
        prev.src = state._lurePhoto;
      });
    }
    prev.src = state._lurePhoto;
  });

  document.getElementById('lure-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('l-name').value.trim();
    if (!name) { toast('Введіть назву приманки', 'error'); return; }

    const data = {
      ...(isEdit ? { id: Number(id) } : {}),
      name,
      type:  document.getElementById('l-type').value,
      color: document.getElementById('l-color').value.trim(),
      size:  document.getElementById('l-size').value.trim(),
      brand: document.getElementById('l-brand').value.trim(),
      notes: document.getElementById('l-notes').value.trim(),
      photo: state._lurePhoto || l.photo || null
    };

    const savedId = await db.saveLure(data);
    state._lurePhoto = null;
    toast(isEdit ? 'Зміни збережено ✅' : 'Приманку додано 🎯', 'success');
    navigate('lure-detail', { id: savedId });
  });

  // bind lure card clicks (from lures list)
  container.querySelectorAll('.lure-card[data-lure-id]').forEach(el => {
    el.addEventListener('click', () => navigate('lure-detail', { id: el.dataset.lureId }));
  });
}

// ═══════════════════════════════════════════════════════════
//  STATS
// ═══════════════════════════════════════════════════════════

async function renderStats(container) {
  const s = await db.getStats();
  const maxMonth = Math.max(...s.monthly.map(m => m.count), 1);

  container.innerHTML = `
    <div class="page-header"><h1>Статистика</h1></div>
    <div class="page-inner">
      <div class="stats-big-row">
        <div class="stats-big-box">
          <div class="stats-big-num">${s.total}</div>
          <div class="stats-big-label">Всього уловів</div>
        </div>
        <div class="stats-big-box">
          <div class="stats-big-num">${s.thisWeek}</div>
          <div class="stats-big-label">За цей тиждень</div>
        </div>
        <div class="stats-big-box">
          <div class="stats-big-num">${s.thisMonth}</div>
          <div class="stats-big-label">За цей місяць</div>
        </div>
        <div class="stats-big-box">
          <div class="stats-big-num">${s.topFish[0]?.[0] || '—'}</div>
          <div class="stats-big-label">Топ риба</div>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="section-title">Улови по місяцях</div>
          <div class="bar-chart">
            ${s.monthly.map(m => `
              <div class="bar-row">
                <div class="bar-label">${m.label}</div>
                <div class="bar-track">
                  <div class="bar-fill" style="width:${Math.round(m.count/maxMonth*100)}%"></div>
                </div>
                <div class="bar-val">${m.count}</div>
              </div>`).join('')}
          </div>
        </div>
      </div>

      ${s.topFish.length > 0 ? `
      <div class="card">
        <div class="card-body">
          <div class="section-title">Топ риби</div>
          ${s.topFish.map(([name, count], i) => `
            <div class="fish-rank-item">
              <div class="fish-rank-num">${i + 1}</div>
              <div class="fish-rank-name">${fishEmoji(name)} ${escHtml(name)}</div>
              <div class="fish-rank-count">${count} улов${declension(count)}</div>
            </div>`).join('')}
        </div>
      </div>` : ''}

      ${s.total === 0 ? `
      <div class="empty-state">
        <div class="empty-state-icon">📊</div>
        <div class="empty-state-title">Поки немає даних</div>
        <div class="empty-state-text">Додайте кілька уловів, щоб побачити статистику</div>
      </div>` : ''}
    </div>`;
}

// ═══════════════════════════════════════════════════════════
//  HELPERS
// ═══════════════════════════════════════════════════════════

function weatherItem(icon, val, label) {
  return `
    <div class="weather-item">
      <div class="weather-item-icon">${icon}</div>
      <div class="weather-item-val">${val}</div>
      <div class="weather-item-lbl">${label}</div>
    </div>`;
}

function fishEmoji(species) {
  const s = (species || '').toLowerCase();
  if (s.includes('щука'))   return '🐟';
  if (s.includes('судак'))  return '🐠';
  if (s.includes('сом'))    return '🐋';
  if (s.includes('форель')) return '🐡';
  if (s.includes('лосось')) return '🐟';
  if (s.includes('короп'))  return '🐟';
  if (s.includes('карась')) return '🐟';
  return '🐟';
}

function lureEmoji(type) {
  const t = (type || '').toLowerCase();
  if (t.includes('воблер'))   return '🪝';
  if (t.includes('муха'))     return '🦟';
  if (t.includes('балансир')) return '❄️';
  return '🎯';
}

function escHtml(s) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('uk-UA', { day:'numeric', month:'long', year:'numeric' });
}

function declension(n) {
  const abs = Math.abs(n) % 100;
  if (abs >= 11 && abs <= 19) return 'ів';
  const last = abs % 10;
  if (last === 1) return '';
  if (last >= 2 && last <= 4) return 'и';
  return 'ів';
}

function getPosition() {
  return new Promise((res, rej) =>
    navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 10000 })
  );
}

async function compressImage(file, maxW = 1200) {
  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const ratio = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width  = Math.round(img.width  * ratio);
        canvas.height = Math.round(img.height * ratio);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// ── Toast ────────────────────────────────────────────────────
function toast(msg, type = '') {
  const c = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast${type ? ' toast-' + type : ''}`;
  el.textContent = msg;
  c.appendChild(el);
  setTimeout(() => el.remove(), 3100);
}

// ── Modal ────────────────────────────────────────────────────
function showModal(title, text, onConfirm) {
  const overlay = document.getElementById('modal-overlay');
  const box     = document.getElementById('modal-box');
  overlay.classList.remove('hidden');
  box.innerHTML = `
    <div class="modal-title">${escHtml(title)}</div>
    <p style="color:var(--text2);font-size:14px;margin-bottom:20px">${escHtml(text)}</p>
    <div class="flex-row">
      <button class="btn btn-outline flex-1" id="modal-cancel">Скасувати</button>
      <button class="btn btn-danger flex-1" id="modal-confirm">Підтвердити</button>
    </div>`;

  box.querySelector('#modal-cancel').onclick  = () => overlay.classList.add('hidden');
  box.querySelector('#modal-confirm').onclick = () => { overlay.classList.add('hidden'); onConfirm(); };
  overlay.onclick = e => { if (e.target === overlay) overlay.classList.add('hidden'); };
}

// ═══════════════════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════════════════

// expose navigate globally for onclick attributes
window.navigate = navigate;

async function init() {
  // Service worker registration
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // Bind bottom nav
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = btn.dataset.view;
      if (v) navigate(v);
    });
  });

  // Bind lure card clicks on any rendered lure cards
  document.getElementById('view-container').addEventListener('click', e => {
    const lureCard = e.target.closest('.lure-card[data-lure-id]');
    if (lureCard) navigate('lure-detail', { id: lureCard.dataset.lureId });
  });

  // Route to current hash
  handleRoute();

  // Hide splash
  setTimeout(() => {
    const splash = document.getElementById('splash');
    if (splash) { splash.style.opacity = '0'; setTimeout(() => splash.remove(), 400); }
    document.getElementById('bottom-nav').classList.remove('hidden');
  }, 600);
}

init();
