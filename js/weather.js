// ===========================
// weather.js — Open-Meteo API
// ===========================

const Weather = {
  BASE_URL: 'https://api.open-meteo.com/v1/forecast',

  WMO_CODES: {
    0: { desc: 'Despejado', emoji: '☀️' },
    1: { desc: 'Principalmente despejado', emoji: '🌤️' },
    2: { desc: 'Parcialmente nublado', emoji: '⛅' },
    3: { desc: 'Nublado', emoji: '☁️' },
    45: { desc: 'Neblina', emoji: '🌫️' },
    48: { desc: 'Neblina helada', emoji: '🌫️' },
    51: { desc: 'Llovizna ligera', emoji: '🌦️' },
    53: { desc: 'Llovizna moderada', emoji: '🌦️' },
    55: { desc: 'Llovizna densa', emoji: '🌧️' },
    61: { desc: 'Lluvia ligera', emoji: '🌧️' },
    63: { desc: 'Lluvia moderada', emoji: '🌧️' },
    65: { desc: 'Lluvia fuerte', emoji: '🌧️' },
    71: { desc: 'Nevada ligera', emoji: '🌨️' },
    73: { desc: 'Nevada moderada', emoji: '❄️' },
    75: { desc: 'Nevada fuerte', emoji: '❄️' },
    80: { desc: 'Chubascos', emoji: '🌦️' },
    81: { desc: 'Chubascos moderados', emoji: '🌧️' },
    82: { desc: 'Chubascos fuertes', emoji: '⛈️' },
    95: { desc: 'Tormenta', emoji: '⛈️' },
    96: { desc: 'Tormenta con granizo', emoji: '⛈️' },
    99: { desc: 'Tormenta intensa', emoji: '🌪️' },
  },

  async fetch(lat, lng) {
    const url = `${this.BASE_URL}?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&wind_speed_unit=kmh`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('No se pudo obtener el clima.');
    const data = await res.json();
    return this.parse(data.current);
  },

  parse(current) {
    const code = current.weather_code ?? 0;
    const wmo = this.WMO_CODES[code] || { desc: 'Desconocido', emoji: '🌡️' };
    return {
      temp: `${Math.round(current.temperature_2m)}°C`,
      humidity: `${current.relative_humidity_2m}%`,
      wind: `${Math.round(current.wind_speed_10m)} km/h`,
      desc: wmo.desc,
      emoji: wmo.emoji,
    };
  }
};
