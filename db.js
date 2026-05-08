// IndexedDB via Dexie.js (loaded globally from CDN)

const db = new Dexie('FishingDiary');

db.version(1).stores({
  catches:  '++id, date, fishSpecies, lureId, isFavorite, createdAt',
  lures:    '++id, name, type',
  settings: 'key'
});

// ── Catches ──────────────────────────────────────────────

export async function getAllCatches() {
  return db.catches.orderBy('date').reverse().toArray();
}

export async function getCatch(id) {
  return db.catches.get(Number(id));
}

export async function saveCatch(data) {
  if (data.id) {
    const id = Number(data.id);
    await db.catches.update(id, { ...data, id });
    return id;
  }
  data.createdAt = new Date().toISOString();
  return db.catches.add(data);
}

export async function deleteCatch(id) {
  return db.catches.delete(Number(id));
}

export async function toggleFavorite(id) {
  const c = await getCatch(id);
  if (!c) return;
  await db.catches.update(Number(id), { isFavorite: !c.isFavorite });
  return !c.isFavorite;
}

// ── Lures ─────────────────────────────────────────────────

export async function getAllLures() {
  return db.lures.orderBy('name').toArray();
}

export async function getLure(id) {
  return db.lures.get(Number(id));
}

export async function saveLure(data) {
  if (data.id) {
    const id = Number(data.id);
    await db.lures.update(id, { ...data, id });
    return id;
  }
  return db.lures.add(data);
}

export async function deleteLure(id) {
  return db.lures.delete(Number(id));
}

// ── Filtering ─────────────────────────────────────────────

export async function getFilteredCatches({ period, fishSpecies, lureId, onlyFav, search } = {}) {
  let col = db.catches.orderBy('date').reverse();
  let arr = await col.toArray();

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (period === 'today') {
    arr = arr.filter(c => new Date(c.date) >= today);
  } else if (period === 'week') {
    const d = new Date(today); d.setDate(d.getDate() - 6);
    arr = arr.filter(c => new Date(c.date) >= d);
  } else if (period === 'month') {
    const d = new Date(today); d.setDate(1);
    arr = arr.filter(c => new Date(c.date) >= d);
  }

  if (onlyFav)     arr = arr.filter(c => c.isFavorite);
  if (fishSpecies) arr = arr.filter(c => c.fishSpecies === fishSpecies);
  if (lureId)      arr = arr.filter(c => String(c.lureId) === String(lureId));
  if (search)      arr = arr.filter(c =>
    (c.fishSpecies || '').toLowerCase().includes(search) ||
    (c.locationName || '').toLowerCase().includes(search) ||
    (c.notes || '').toLowerCase().includes(search)
  );

  return arr;
}

// ── Settings ──────────────────────────────────────────────

export async function getSetting(key) {
  const row = await db.settings.get(key);
  return row ? row.value : null;
}

export async function setSetting(key, value) {
  return db.settings.put({ key, value });
}

// ── Stats ─────────────────────────────────────────────────

export async function getStats() {
  const all = await getAllCatches();
  const now = new Date();
  const weekAgo = new Date(now); weekAgo.setDate(weekAgo.getDate() - 6);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const thisWeek  = all.filter(c => new Date(c.date) >= weekAgo).length;
  const thisMonth = all.filter(c => new Date(c.date) >= monthStart).length;

  // Fish species frequency
  const speciesMap = {};
  for (const c of all) {
    if (c.fishSpecies) speciesMap[c.fishSpecies] = (speciesMap[c.fishSpecies] || 0) + 1;
  }
  const topFish = Object.entries(speciesMap)
    .sort((a, b) => b[1] - a[1]).slice(0, 5);

  // Monthly catches for chart (last 6 months)
  const monthly = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    monthly.push({
      label: d.toLocaleString('uk', { month: 'short' }),
      count: all.filter(c => { const cd = new Date(c.date); return cd >= d && cd < end; }).length
    });
  }

  return { total: all.length, thisWeek, thisMonth, topFish, monthly };
}

// ── Unique fish species for filter dropdown ───────────────
export async function getUniqueFishSpecies() {
  const all = await getAllCatches();
  return [...new Set(all.map(c => c.fishSpecies).filter(Boolean))].sort();
}
