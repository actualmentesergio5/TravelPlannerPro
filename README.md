# ✈️ Travel Planner Pro

Plataforma inteligente de planificación de viajes — Proyecto Final Diseño Web.

## 🚀 Cómo usar

Abre `index.html` en cualquier navegador moderno. No requiere servidor ni instalación.

## 📁 Estructura

```
TravelPlannerPro/
├── index.html           # Estructura principal
├── css/
│   └── styles.css       # Estilos (tema claro/oscuro, responsive)
├── js/
│   ├── storage.js       # LocalStorage (usuario, favoritos, historial, tema)
│   ├── countries.js     # API REST Countries v5 (Con autenticación y traducción)
│   ├── weather.js       # API Open-Meteo (Clima actual)
│   ├── currency.js      # API ExchangeRate-API (Frankfurter reemplazado para soporte COP)
│   ├── tourism.js       # API OpenTripMap (Con sistema de fallback local)
│   └── app.js           # Controlador principal
└── README.md
```

## 🔧 APIs Utilizadas

| API | Propósito | URL / Estado | Notas de Robustez / Implementación |
|-----|-----------|--------------|------------------------------------|
| REST Countries | Info general del país | https://api.restcountries.com/countries/v5 | Migrado a la versión **v5** con autenticación por token Bearer y diccionario de traducción español-inglés integrado para optimizar las consultas. Evita de raíz los errores de CORS. |
| Open-Meteo | Clima actual | https://api.open-meteo.com | Consulta directa de condiciones climáticas basada en coordenadas en tiempo real. |
| ExchangeRate-API | Conversión de monedas | https://open.er-api.com/v6/latest | Reemplaza Frankfurter para ofrecer conversión ilimitada y soporte completo a monedas latinoamericanas como el **Peso Colombiano (COP)**. |
| OpenTripMap | Atracciones turísticas | https://api.opentripmap.com | Implementado con **degradación aceptable (Graceful Degradation)**: si la API no está disponible o la clave no responde, activa un robusto fallback local que genera dinámicamente un mínimo de 5 atracciones locales únicas e independientes según el país buscado. |

## ✅ Módulos implementados

- **Módulo 1** — Registro del viajero (nombre, correo, país) con LocalStorage
- **Módulo 2** — Buscador de destinos por nombre de país
- **Módulo 3** — Información general del país (bandera, capital, población, moneda, idioma...)
- **Módulo 4** — Clima actual del destino (Open-Meteo)
- **Módulo 5** — Conversor de moneda COP/USD/EUR/GBP ↔ moneda del país
- **Módulo 6** — Atracciones turísticas con imagen, nombre, categoría y descripción (mínimo 5)
- **Módulo 7** — Destinos favoritos con opción de eliminar (LocalStorage)
- **Módulo 8** — Atracciones favoritas (LocalStorage)
- **Módulo 9** — Historial de consultas con fecha y hora (LocalStorage)
- **Módulo 10** — Modo claro / Modo oscuro (persistido en LocalStorage)
- **Módulo 11** — Dashboard con estadísticas dinámicas

## 💾 LocalStorage

| Clave | Contenido |
|-------|-----------|
| `tp_user` | Nombre, correo, país del viajero |
| `tp_theme` | Preferencia de tema (dark/light) |
| `tp_history` | Historial de países consultados |
| `tp_fav_countries` | Países marcados como favoritos |
| `tp_fav_attractions` | Atracciones turísticas favoritas |

## 🛠️ Tecnologías

- HTML5
- CSS3 (Variables CSS, Grid, Flexbox, animaciones)
- JavaScript Vanilla
- Fetch API + Async/Await
- LocalStorage
