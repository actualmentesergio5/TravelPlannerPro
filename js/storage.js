// ===========================
// storage.js — LocalStorage
// ===========================

const Storage = {
  // ── USER ──
  saveUser(user) {
    localStorage.setItem('tp_user', JSON.stringify(user));
  },
  getUser() {
    const u = localStorage.getItem('tp_user');
    return u ? JSON.parse(u) : null;
  },

  // ── THEME ──
  saveTheme(theme) {
    localStorage.setItem('tp_theme', theme);
  },
  getTheme() {
    return localStorage.getItem('tp_theme') || 'dark';
  },

  // ── HISTORIAL ──
  getHistory() {
    const h = localStorage.getItem('tp_history');
    return h ? JSON.parse(h) : [];
  },
  addHistory(entry) {
    const history = this.getHistory();
    // Evitar duplicados consecutivos
    if (history.length > 0 && history[0].country === entry.country) return;
    history.unshift(entry);
    if (history.length > 50) history.pop();
    localStorage.setItem('tp_history', JSON.stringify(history));
  },
  clearHistory() {
    localStorage.removeItem('tp_history');
  },

  // ── FAVORITOS (PAÍSES) ──
  getFavCountries() {
    const f = localStorage.getItem('tp_fav_countries');
    return f ? JSON.parse(f) : [];
  },
  addFavCountry(country) {
    const favs = this.getFavCountries();
    if (!favs.find(c => c.name === country.name)) {
      favs.push(country);
      localStorage.setItem('tp_fav_countries', JSON.stringify(favs));
    }
  },
  removeFavCountry(name) {
    const favs = this.getFavCountries().filter(c => c.name !== name);
    localStorage.setItem('tp_fav_countries', JSON.stringify(favs));
  },
  isFavCountry(name) {
    return this.getFavCountries().some(c => c.name === name);
  },

  // ── FAVORITOS (ATRACCIONES) ──
  getFavAttractions() {
    const f = localStorage.getItem('tp_fav_attractions');
    return f ? JSON.parse(f) : [];
  },
  addFavAttraction(attr) {
    const favs = this.getFavAttractions();
    if (!favs.find(a => a.name === attr.name)) {
      favs.push(attr);
      localStorage.setItem('tp_fav_attractions', JSON.stringify(favs));
    }
  },
  removeFavAttraction(name) {
    const favs = this.getFavAttractions().filter(a => a.name !== name);
    localStorage.setItem('tp_fav_attractions', JSON.stringify(favs));
  },
  isFavAttraction(name) {
    return this.getFavAttractions().some(a => a.name === name);
  },
};
