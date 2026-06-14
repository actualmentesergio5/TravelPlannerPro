// ===========================
// app.js — Controlador principal
// ===========================

// ── Estado global ──
let currentCountry = null;

// ── INICIO ──
document.addEventListener('DOMContentLoaded', () => {
  applyTheme(Storage.getTheme());
  const user = Storage.getUser();
  if (!user) {
    showModal();
  } else {
    initApp(user);
  }
});

// ── REGISTRO ──
function showModal() {
  document.getElementById('registerModal').classList.remove('hidden');
}
function hideModal() {
  document.getElementById('registerModal').classList.add('hidden');
}

document.getElementById('registerForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const country = document.getElementById('reg-country').value.trim();
  let valid = true;

  if (!name) { setError('err-name', 'El nombre es obligatorio.'); valid = false; }
  else clearError('err-name');

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError('err-email', 'Ingresa un correo válido.'); valid = false;
  } else clearError('err-email');

  if (!country) { setError('err-country', 'El país es obligatorio.'); valid = false; }
  else clearError('err-country');

  if (!valid) return;

  const user = { name, email, country };
  Storage.saveUser(user);
  hideModal();
  initApp(user);
});

function setError(id, msg) { document.getElementById(id).textContent = msg; }
function clearError(id) { document.getElementById(id).textContent = ''; }

// ── INIT ──
function initApp(user) {
  setUserUI(user);
  updateDashboard();
  bindNavigation();
  bindSearch();
  bindCurrency();
  bindFavorites();
  bindHistory();
  bindTheme();
  bindHamburger();
}

function setUserUI(user) {
  const firstName = user.name.split(' ')[0];
  document.getElementById('userGreeting').textContent = `Hola, ${firstName} 👋`;
  document.getElementById('userAvatar').textContent = user.name[0].toUpperCase();
  document.getElementById('welcomeName').textContent = `¡Hola de nuevo, ${firstName}!`;
  document.getElementById('welcomeHome').textContent = `🏠 Viajando desde ${user.country}`;
}

// ── DASHBOARD ──
function updateDashboard() {
  const history = Storage.getHistory();
  const favC = Storage.getFavCountries();
  const favA = Storage.getFavAttractions();
  const unique = new Set(history.map(h => h.country)).size;
  document.getElementById('statCountries').textContent = unique;
  document.getElementById('statFavCountries').textContent = favC.length;
  document.getElementById('statFavAttractions').textContent = favA.length;
  document.getElementById('statHistory').textContent = history.length;
}

// ── NAVEGACIÓN ──
function bindNavigation() {
  document.querySelectorAll('.nav-item').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.dataset.section;
      navigateTo(target);
      // Cerrar sidebar en móvil
      document.getElementById('sidebar').classList.remove('open');
    });
  });

  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      navigateTo('search');
      document.getElementById('searchInput').value = chip.dataset.country;
      performSearch(chip.dataset.country);
    });
  });
}

function navigateTo(section) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.getElementById(`section-${section}`).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelector(`.nav-item[data-section="${section}"]`)?.classList.add('active');

  const titles = {
    dashboard: 'Dashboard',
    search: 'Buscar Destino',
    favorites: 'Favoritos',
    history: 'Historial'
  };
  document.getElementById('pageTitle').textContent = titles[section] || '';

  if (section === 'favorites') renderFavorites();
  if (section === 'history') renderHistory();
  if (section === 'dashboard') updateDashboard();
}

// ── BÚSQUEDA ──
function bindSearch() {
  document.getElementById('searchBtn').addEventListener('click', () => {
    const q = document.getElementById('searchInput').value.trim();
    if (q) performSearch(q);
  });

  document.getElementById('searchInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = e.target.value.trim();
      if (q) performSearch(q);
    }
  });
}

async function performSearch(query) {
  navigateTo('search');
  showLoader(true);
  hideError();
  hideResult();

  try {
    const raw = await Countries.searchByName(query);
    currentCountry = Countries.parse(raw);

    // Guardar en historial
    Storage.addHistory({
      country: currentCountry.name,
      flag: currentCountry.flag,
      date: new Date().toLocaleDateString('es-CO'),
      time: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
    });

    renderCountry(currentCountry);
    showLoader(false);
    showResult();

    // Cargar clima y atracciones en paralelo
    loadWeather(currentCountry.capitalLat, currentCountry.capitalLng);
    loadAttractions(currentCountry.capitalLat, currentCountry.capitalLng, currentCountry.latlng, currentCountry.name);

    // Preparar conversor
    document.getElementById('currencyToLabel').textContent =
      currentCountry.currencyCode || '?';

  } catch (err) {
    showLoader(false);
    showError(err.message);
  }
}

function renderCountry(c) {
  document.getElementById('countryFlag').src = c.flag;
  document.getElementById('countryFlag').alt = `Bandera de ${c.name}`;
  document.getElementById('countryName').textContent = c.name;
  document.getElementById('countryRegionBadge').textContent = `${c.region} · ${c.subregion}`;
  document.getElementById('countryCapital').textContent = c.capital;
  document.getElementById('countryRegion').textContent = c.region;
  document.getElementById('countrySubregion').textContent = c.subregion;
  document.getElementById('countryPopulation').textContent = c.population;
  document.getElementById('countryCurrency').textContent = c.currency;
  document.getElementById('countryLanguage').textContent = c.language;

  const favBtn = document.getElementById('favCountryBtn');
  const isFav = Storage.isFavCountry(c.name);
  favBtn.textContent = isFav ? '❤️ En favoritos' : '🤍 Guardar destino';
  favBtn.className = `btn btn-fav${isFav ? ' saved' : ''}`;
  favBtn.onclick = () => toggleFavCountry(c);
}

function toggleFavCountry(c) {
  const isFav = Storage.isFavCountry(c.name);
  if (isFav) {
    Storage.removeFavCountry(c.name);
    document.getElementById('favCountryBtn').textContent = '🤍 Guardar destino';
    document.getElementById('favCountryBtn').classList.remove('saved');
  } else {
    Storage.addFavCountry({ name: c.name, flag: c.flag });
    document.getElementById('favCountryBtn').textContent = '❤️ En favoritos';
    document.getElementById('favCountryBtn').classList.add('saved');
  }
  updateDashboard();
}

// ── CLIMA ──
async function loadWeather(lat, lng) {
  try {
    const w = await Weather.fetch(lat, lng);
    document.getElementById('weatherEmoji').textContent = w.emoji;
    document.getElementById('weatherTemp').textContent = w.temp;
    document.getElementById('weatherDesc').textContent = w.desc;
    document.getElementById('weatherHumidity').textContent = w.humidity;
    document.getElementById('weatherWind').textContent = w.wind;
  } catch {
    document.getElementById('weatherTemp').textContent = 'N/D';
    document.getElementById('weatherDesc').textContent = 'No se pudo obtener el clima.';
  }
}

// ── CONVERSOR ──
function bindCurrency() {
  document.getElementById('convertBtn').addEventListener('click', async () => {
    if (!currentCountry?.currencyCode) {
      alert('Primero busca un país.'); return;
    }
    const amount = parseFloat(document.getElementById('currencyAmount').value) || 0;
    const from = document.getElementById('currencyFrom').value;
    const to = currentCountry.currencyCode;

    try {
      const r = await Currency.convert(amount, from, to);
      const resultEl = document.getElementById('currencyResult');
      document.getElementById('currencyResultText').textContent =
        `${amount.toLocaleString('es-CO')} ${r.from} = ${r.result} ${r.to}`;
      resultEl.classList.remove('hidden');
    } catch (err) {
      alert(`Error en conversión: ${err.message}`);
    }
  });
}

// ── ATRACCIONES ──
async function loadAttractions(capitalLat, capitalLng, latlng, countryName) {
  const grid = document.getElementById('attractionsGrid');
  const loader = document.getElementById('attractionsLoader');
  grid.innerHTML = '';
  loader.classList.remove('hidden');

  const lat = capitalLat || latlng[0];
  const lng = capitalLng || latlng[1];

  try {
    const places = await Tourism.getAttractions(lat, lng, countryName);
    loader.classList.add('hidden');
    if (!places || places.length === 0) {
      grid.innerHTML = '<div class="empty-state"><span>🏛️</span><p>No se encontraron atracciones para este destino.</p></div>';
      return;
    }
    places.forEach(p => {
      grid.appendChild(buildAttractionCard(p));
    });
  } catch (err) {
    loader.classList.add('hidden');
    grid.innerHTML = `<div class="empty-state"><span>⚠️</span><p>${err.message}</p></div>`;
  }
}

function buildAttractionCard(p) {
  const card = document.createElement('div');
  card.className = 'attraction-card';

  const name = p.name || 'Sin nombre';
  const category = p.category || p.kinds || 'other';
  const catLabel = Tourism.getCategoryLabel(category);
  const catEmoji = Tourism.getCategoryEmoji(category);
  const desc = p.description || 'Información no disponible para esta atracción.';
  const isFav = Storage.isFavAttraction(name);

  const imgPart = p.image
    ? `<img class="attraction-img" src="${p.image}" alt="${name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" /><div class="attraction-img-placeholder" style="display:none;">${catEmoji}</div>`
    : `<div class="attraction-img-placeholder">${catEmoji}</div>`;

  card.innerHTML = `
    ${imgPart}
    <div class="attraction-body">
      <p class="attraction-cat">${catEmoji} ${catLabel}</p>
      <h4 class="attraction-name">${name}</h4>
      <p class="attraction-desc">${desc}</p>
    </div>
    <div class="attraction-footer">
      <button class="btn-star${isFav ? ' saved' : ''}" title="Guardar atracción" data-name="${name}">
        ${isFav ? '⭐' : '☆'}
      </button>
    </div>
  `;

  card.querySelector('.btn-star').addEventListener('click', function () {
    const isSaved = Storage.isFavAttraction(name);
    if (isSaved) {
      Storage.removeFavAttraction(name);
      this.textContent = '☆';
      this.classList.remove('saved');
    } else {
      Storage.addFavAttraction({ name, category: catLabel, emoji: catEmoji });
      this.textContent = '⭐';
      this.classList.add('saved');
    }
    updateDashboard();
  });

  return card;
}

// ── FAVORITOS ──
function bindFavorites() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
    });
  });
}

// Renderizar favoritos
function renderFavorites() {
  renderFavCountries();
  renderFavAttractions();
}

function renderFavCountries() {
  const grid = document.getElementById('favCountriesGrid');
  const favs = Storage.getFavCountries();
  if (!favs.length) {
    grid.innerHTML = '<div class="empty-state"><span>🗺️</span><p>No tienes destinos favoritos aún.<br/>¡Explora el mundo!</p></div>';
    return;
  }
  grid.innerHTML = '';
  favs.forEach(c => {
    const card = document.createElement('div');
    card.className = 'fav-country-card';
    card.innerHTML = `
      <img class="fav-flag" src="${c.flag}" alt="${c.name}" />
      <span class="fav-country-name">${c.name}</span>
      <button class="btn-remove-fav" title="Eliminar favorito" data-name="${c.name}">✕</button>
    `;
    card.querySelector('.btn-remove-fav').addEventListener('click', () => {
      Storage.removeFavCountry(c.name);
      renderFavCountries();
      updateDashboard();
    });
    // Click en el card para buscar el país
    card.addEventListener('click', (e) => {
      if (e.target.classList.contains('btn-remove-fav')) return;
      document.getElementById('searchInput').value = c.name;
      performSearch(c.name);
    });
    grid.appendChild(card);
  });
}

function renderFavAttractions() {
  const grid = document.getElementById('favAttractionsGrid');
  const favs = Storage.getFavAttractions();
  if (!favs.length) {
    grid.innerHTML = '<div class="empty-state"><span>🏛️</span><p>No tienes atracciones favoritas aún.</p></div>';
    return;
  }
  grid.innerHTML = '';
  favs.forEach(a => {
    const card = document.createElement('div');
    card.className = 'fav-attraction-card';
    card.innerHTML = `
      <span class="fav-attr-icon">${a.emoji || '📍'}</span>
      <div class="fav-attr-info">
        <p class="fav-attr-name">${a.name}</p>
        <p class="fav-attr-cat">${a.category || ''}</p>
      </div>
      <button class="btn-remove-fav" title="Eliminar" data-name="${a.name}">✕</button>
    `;
    card.querySelector('.btn-remove-fav').addEventListener('click', () => {
      Storage.removeFavAttraction(a.name);
      renderFavAttractions();
      updateDashboard();
    });
    grid.appendChild(card);
  });
}

// ── HISTORIAL ──
function bindHistory() {
  document.getElementById('clearHistoryBtn').addEventListener('click', () => {
    if (confirm('¿Limpiar todo el historial?')) {
      Storage.clearHistory();
      renderHistory();
      updateDashboard();
    }
  });
}

function renderHistory() {
  const list = document.getElementById('historyList');
  const history = Storage.getHistory();
  if (!history.length) {
    list.innerHTML = '<div class="empty-state"><span>🕐</span><p>Tu historial aparecerá aquí.</p></div>';
    return;
  }
  list.innerHTML = '';
  history.forEach(h => {
    const item = document.createElement('div');
    item.className = 'history-item';
    item.innerHTML = `
      <span class="history-flag">
        ${h.flag ? `<img src="${h.flag}" style="width:32px;height:22px;object-fit:cover;border-radius:4px;" />` : '🌍'}
      </span>
      <div class="history-info">
        <p class="history-country">${h.country}</p>
        <p class="history-time">📅 ${h.date} · 🕐 ${h.time}</p>
      </div>
      <button class="history-go" data-country="${h.country}">Explorar →</button>
    `;
    item.querySelector('.history-go').addEventListener('click', () => {
      document.getElementById('searchInput').value = h.country;
      performSearch(h.country);
    });
    list.appendChild(item);
  });
}

// ── TEMA ──
function bindTheme() {
  document.getElementById('themeToggle').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  Storage.saveTheme(theme);
  document.getElementById('themeIcon').textContent = theme === 'dark' ? '☀️' : '🌙';
  document.getElementById('themeLabel').textContent = theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro';
}

// ── HAMBURGER ──
function bindHamburger() {
  document.getElementById('hamburger').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });
  // Cerrar al hacer clic fuera
  document.getElementById('mainContent').addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
  });
}

// ── HELPERS UI ──
function showLoader(show) {
  document.getElementById('loader').classList.toggle('hidden', !show);
}
function showError(msg) {
  const el = document.getElementById('errorMsg');
  document.getElementById('errorText').textContent = msg;
  el.classList.remove('hidden');
}
function hideError() {
  document.getElementById('errorMsg').classList.add('hidden');
}
function showResult() {
  document.getElementById('countryResult').classList.remove('hidden');
}
function hideResult() {
  document.getElementById('countryResult').classList.add('hidden');
}
