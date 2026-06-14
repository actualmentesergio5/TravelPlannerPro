// ===========================
// countries.js — REST Countries API v5
// ===========================

const Countries = {
  API_KEY: 'rc_live_80b87eff21c04f3e9fffc72cda9c8d5d',

  // Mapeador de nombres en español a inglés para facilitar la búsqueda en la API v5
  traducirPais(nombre) {
    const diccionario = {
      "japon": "Japan",
      "japón": "Japan",
      "francia": "France",
      "brasil": "Brazil",
      "alemania": "Germany",
      "españa": "Spain",
      "espana": "Spain",
      "estados unidos": "United States",
      "eeuu": "United States",
      "ee.uu.": "United States",
      "reino unido": "United Kingdom",
      "italia": "Italy",
      "belgica": "Belgium",
      "bélgica": "Belgium",
      "suecia": "Sweden",
      "suiza": "Switzerland",
      "rusia": "Russia",
      "china": "China",
      "colombia": "Colombia",
      "mexico": "Mexico",
      "méxico": "Mexico",
      "argentina": "Argentina",
      "chile": "Chile",
      "peru": "Peru",
      "perú": "Peru",
      "ecuador": "Ecuador",
      "venezuela": "Venezuela",
      "canada": "Canada",
      "canadá": "Canada"
    };
    const key = nombre.toLowerCase().trim();
    return diccionario[key] || nombre;
  },

  async searchByName(name) {
    const nombreEnIngles = this.traducirPais(name);
    const url = `https://api.restcountries.com/countries/v5/names.common/${encodeURIComponent(nombreEnIngles)}`;
    
    const res = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${this.API_KEY}`
      }
    });
    
    if (!res.ok) throw new Error('País no encontrado. Verifica el nombre e intenta de nuevo.');
    const responseData = await res.json();
    const rawCountry = responseData.data?.objects?.[0] || (Array.isArray(responseData.data) ? responseData.data[0] : responseData.data);
    if (!rawCountry) throw new Error('País no encontrado. Verifica el nombre e intenta de nuevo.');
    return rawCountry;
  },

  parse(data) {
    if (!data) return null;

    // Si ya tiene el formato v3.1 original (nombre en español/inglés directamente en name.common)
    if (data.name && typeof data.name === 'object' && data.name.common) {
      const currencies = Object.values(data.currencies || {});
      const languages = Object.values(data.languages || {});
      const latlng = data.latlng || [0, 0];
      const capital = data.capital?.[0] || 'N/A';
      const capitalCoords = data.capitalInfo?.latlng || latlng;

      return {
        name: data.name.common,
        officialName: data.name.official,
        flag: data.flags?.png || data.flags?.svg || '',
        capital,
        region: data.region || 'N/A',
        subregion: data.subregion || 'N/A',
        population: data.population?.toLocaleString('es-CO') || 'N/A',
        currency: currencies.length
          ? `${currencies[0].name} (${currencies[0].symbol || '?'})`
          : 'N/A',
        currencyCode: Object.keys(data.currencies || {})[0] || null,
        language: languages[0] || 'N/A',
        latlng,
        capitalLat: capitalCoords[0],
        capitalLng: capitalCoords[1],
      };
    }

    // Mapeo específico de la estructura REST Countries v5
    const primaryCapital = Array.isArray(data.capitals)
      ? (data.capitals.find(c => c.primary) || data.capitals[0])
      : null;
    const capital = primaryCapital ? primaryCapital.name : 'N/A';
    const capitalCoords = primaryCapital && primaryCapital.coordinates
      ? [primaryCapital.coordinates.lat, primaryCapital.coordinates.lng]
      : (data.latlng || [0, 0]);

    // Mapear monedas
    const currencies = Array.isArray(data.currencies) ? data.currencies : [];
    const currency = currencies.length
      ? `${currencies[0].name} (${currencies[0].symbol || '?'})`
      : 'N/A';
    const currencyCode = currencies.length ? currencies[0].code : null;

    // Mapear idiomas
    const languages = Array.isArray(data.languages) ? data.languages.map(l => l.name) : [];
    const language = languages[0] || 'N/A';

    return {
      name: data.names?.common || 'N/A',
      officialName: data.names?.official || 'N/A',
      flag: data.flag?.url_png || data.flag?.url_svg || '',
      capital,
      region: data.region || 'N/A',
      subregion: data.subregion || 'N/A',
      population: data.population?.toLocaleString('es-CO') || 'N/A',
      currency,
      currencyCode,
      language,
      latlng: data.latlng || capitalCoords,
      capitalLat: capitalCoords[0],
      capitalLng: capitalCoords[1],
    };
  }
};
