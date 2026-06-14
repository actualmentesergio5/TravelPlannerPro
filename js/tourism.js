// ===========================
// tourism.js — OpenTripMap API
// ===========================

const Tourism = {
  API_KEY: '5ae2e3f221c38a28845f05b641e3dd95a6eb7fdfd1bc44c14c58a0b6',
  BASE_URL: 'https://api.opentripmap.com/0.1/en/places',

  CATEGORY_LABELS: {
    'cultural': 'Cultural',
    'natural': 'Natural',
    'religion': 'Religioso',
    'architecture': 'Arquitectura',
    'historic': 'Histórico',
    'museums': 'Museo',
    'amusements': 'Entretenimiento',
    'sport': 'Deportivo',
    'foods': 'Gastronomía',
    'adult_entertainment': 'Entretenimiento adulto',
    'shops': 'Comercial',
    'other': 'Otro',
  },

  CATEGORY_EMOJIS: {
    'cultural': '🎭',
    'natural': '🌿',
    'religion': '⛪',
    'architecture': '🏛️',
    'historic': '🏰',
    'museums': '🖼️',
    'amusements': '🎡',
    'sport': '⚽',
    'foods': '🍽️',
    'other': '📍',
  },

  async getAttractions(lat, lng, nombrePais = 'Destino') {
    try {
      const radius = 30000; // 30km
      const limit = 15;
      const url = `${this.BASE_URL}/radius?radius=${radius}&lon=${lng}&lat=${lat}&kinds=interesting_places&rate=3&format=json&limit=${limit}&apikey=${this.API_KEY}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('No se pudieron obtener atracciones.');
      const data = await res.json();

      // Filtrar los que tienen nombre y obtener detalles de los primeros 8
      const named = (data || []).filter(p => p.name && p.name.trim() !== '');
      const top = named.slice(0, 8);

      const details = await Promise.allSettled(top.map(p => this.getDetails(p.xid)));
      const results = details
        .map((r, i) => r.status === 'fulfilled' ? { ...top[i], ...r.value } : top[i])
        .slice(0, 8);

      if (results.length > 0) return results;
      throw new Error('Sin atracciones de la API.');
    } catch (err) {
      console.warn("OpenTripMap API failed. Using local fallback.");
      return this.getAttractionsMock(lat, lng, nombrePais);
    }
  },

  async getDetails(xid) {
    try {
      const url = `${this.BASE_URL}/xid/${xid}?apikey=${this.API_KEY}`;
      const res = await fetch(url);
      if (!res.ok) return {};
      const d = await res.json();
      return {
        image: d.preview?.source || d.image || null,
        description: d.wikipedia_extracts?.text
          ? d.wikipedia_extracts.text.slice(0, 160) + '…'
          : (d.info?.descr || ''),
        category: d.kinds ? d.kinds.split(',')[0].trim() : 'other',
      };
    } catch {
      return {};
    }
  },

  getAttractionsMock(lat, lng, nombrePais = 'Destino') {
    const defaultImg = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=200&fit=crop';
    
    // Colombia
    if (nombrePais.toLowerCase() === 'colombia' || (Math.abs(lat - 4.71) < 5 && Math.abs(lng - (-74.07)) < 5)) {
      return [
        {
          name: "Museo del Oro",
          kinds: "museums",
          category: "museums",
          image: "https://images.unsplash.com/photo-1590073844006-33379778ae09?w=400&h=200&fit=crop",
          description: "El Museo del Oro en Bogotá expone la colección de orfebrería prehispánica más grande del mundo, con fascinantes piezas de oro y alfarería.",
          xid: "mock_oro"
        },
        {
          name: "Cerro de Monserrate",
          kinds: "natural",
          category: "natural",
          image: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400&h=200&fit=crop",
          description: "El cerro de Monserrate es el más conocido de los cerros Orientales de Bogotá. Tiene una altitud de 3152 m y alberga un santuario católico con vistas espectaculares.",
          xid: "mock_monserrate"
        },
        {
          name: "La Candelaria",
          kinds: "historic",
          category: "historic",
          image: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=400&h=200&fit=crop",
          description: "La Candelaria es el corazón histórico y cultural de Bogotá. Cuenta con hermosas calles empedradas y arquitectura colonial colorida.",
          xid: "mock_candelaria"
        },
        {
          name: "Catedral de Sal de Zipaquirá",
          kinds: "architecture",
          category: "architecture",
          image: "https://images.unsplash.com/photo-1542856391-010fb87dcfed?w=400&h=200&fit=crop",
          description: "La Catedral de Sal es un recinto construido en el interior de las minas de sal de Zipaquirá, considerada una joya arquitectónica y religiosa única.",
          xid: "mock_zipaquira"
        },
        {
          name: "Parque Nacional Natural Tayrona",
          kinds: "natural",
          category: "natural",
          image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=200&fit=crop",
          description: "El Parque Tayrona es un área protegida en el Caribe colombiano, conocida por sus calas bordeadas de palmeras, selvas tropicales y abundante biodiversidad.",
          xid: "mock_tayrona"
        }
      ];
    }
    
    // Japón
    if (Math.abs(lat - 35.67) < 5 && Math.abs(lng - 139.65) < 5) {
      return [
        {
          name: "Templo Senso-ji",
          kinds: "religion",
          category: "religion",
          image: "https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?w=400&h=200&fit=crop",
          description: "Sensō-ji es un templo budista antiguo localizado en Asakusa, Tokio. Es el templo más antiguo y uno de los más significativos de la ciudad.",
          xid: "mock_sensoji"
        },
        {
          name: "Monte Fuji",
          kinds: "natural",
          category: "natural",
          image: "https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=400&h=200&fit=crop",
          description: "El monte Fuji es el pico más alto de la isla de Honshū y de todo Japón. Es un símbolo icónico de gran belleza natural.",
          xid: "mock_fuji"
        },
        {
          name: "Santuario Meiji",
          kinds: "historic",
          category: "historic",
          image: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=400&h=200&fit=crop",
          description: "El Santuario Meiji es un templo sintoísta dedicado a los espíritus deificados del Emperador Meiji y su esposa, situado en un hermoso bosque en medio de Tokio.",
          xid: "mock_meiji"
        },
        {
          name: "Kinkaku-ji (Pabellón de Oro)",
          kinds: "religion",
          category: "religion",
          image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400&h=200&fit=crop",
          description: "Kinkaku-ji es un templo zen en Kioto cuyo nombre oficial es Rokuon-ji. Las dos plantas superiores están completamente recubiertas con pan de oro.",
          xid: "mock_kinkakuji"
        },
        {
          name: "Parque de Nara",
          kinds: "natural",
          category: "natural",
          image: "https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=400&h=200&fit=crop",
          description: "Un gran parque público situado en la ciudad de Nara, famoso por sus templos históricos y los cientos de ciervos sika que deambulan libremente.",
          xid: "mock_narapark"
        }
      ];
    }
    
    // Francia
    if (Math.abs(lat - 48.85) < 5 && Math.abs(lng - 2.35) < 5) {
      return [
        {
          name: "Torre Eiffel",
          kinds: "historic",
          category: "historic",
          image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&h=200&fit=crop",
          description: "La Torre Eiffel es una estructura de hierro construida para la Exposición Universal de 1889 en París. Es el monumento cobrado más visitado del mundo.",
          xid: "mock_eiffel"
        },
        {
          name: "Museo del Louvre",
          kinds: "museums",
          category: "museums",
          image: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=400&h=200&fit=crop",
          description: "El Museo del Louvre es el museo de arte más grande del mundo y un monumento histórico en París, hogar de la famosa Gioconda.",
          xid: "mock_louvre"
        },
        {
          name: "Catedral de Notre Dame",
          kinds: "religion",
          category: "religion",
          image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=400&h=200&fit=crop",
          description: "Notre-Dame de París es una catedral de culto católico, sede de la archidiócesis de París y una de las joyas más importantes del arte gótico.",
          xid: "mock_notredame"
        },
        {
          name: "Palacio de Versalles",
          kinds: "historic",
          category: "historic",
          image: "https://images.unsplash.com/photo-1508193638397-1c4234db14d8?w=400&h=200&fit=crop",
          description: "El Palacio de Versalles es un imponente edificio que funcionó como residencia real en siglos pasados. Es famoso por su arquitectura barroca y sus espectaculares jardines.",
          xid: "mock_versailles"
        },
        {
          name: "Arco del Triunfo",
          kinds: "historic",
          category: "historic",
          image: "https://images.unsplash.com/photo-1503917988258-f87a78e3c995?w=400&h=200&fit=crop",
          description: "El Arco del Triunfo es uno de los monumentos más famosos de París. Se encuentra en la plaza Charles de Gaulle, en el extremo occidental de la avenida de los Campos Elíseos.",
          xid: "mock_arc"
        }
      ];
    }

    // Genérico
    return [
      {
        name: `Plaza Principal de ${nombrePais}`,
        kinds: "historic",
        category: "historic",
        image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=200&fit=crop",
        description: `El corazón cultural e histórico de ${nombrePais}, con hermosos edificios antiguos y cafés al aire libre.`,
        xid: `mock_${nombrePais.toLowerCase().replace(/\s+/g, '_')}_plaza`
      },
      {
        name: `Reserva de Parque Natural de ${nombrePais}`,
        kinds: "natural",
        category: "natural",
        image: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=400&h=200&fit=crop",
        description: `Una hermosa reserva natural protegida en ${nombrePais} con vistas espectaculares, senderos y gran biodiversidad local.`,
        xid: `mock_${nombrePais.toLowerCase().replace(/\s+/g, '_')}_parque`
      },
      {
        name: `Museo Histórico de ${nombrePais}`,
        kinds: "museums",
        category: "museums",
        image: "https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=400&h=200&fit=crop",
        description: `Fascinante museo en ${nombrePais} con colecciones que narran la rica historia y patrimonio de este destino.`,
        xid: `mock_${nombrePais.toLowerCase().replace(/\s+/g, '_')}_museo`
      },
      {
        name: `Mirador Panorámico de ${nombrePais}`,
        kinds: "natural",
        category: "natural",
        image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&h=200&fit=crop",
        description: `Punto panorámico espectacular que ofrece las mejores vistas de la región en ${nombrePais} y sus paisajes.`,
        xid: `mock_${nombrePais.toLowerCase().replace(/\s+/g, '_')}_viewpoint`
      },
      {
        name: `Mercado Local de ${nombrePais}`,
        kinds: "other",
        category: "other",
        image: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=400&h=200&fit=crop",
        description: `Colorido mercado en ${nombrePais} donde degustar comida típica y adquirir souvenirs tradicionales hechos a mano.`,
        xid: `mock_${nombrePais.toLowerCase().replace(/\s+/g, '_')}_market`
      }
    ];
  },

  getCategoryLabel(kind = '') {
    const key = kind.split(',')[0].trim();
    return this.CATEGORY_LABELS[key] || 'Atracción';
  },

  getCategoryEmoji(kind = '') {
    const key = kind.split(',')[0].trim();
    return this.CATEGORY_EMOJIS[key] || '📍';
  }
};
