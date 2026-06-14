// ===========================
// currency.js — ExchangeRate-API
// ===========================

const Currency = {
  async convert(amount, fromCurrency, toCurrency) {
    if (!fromCurrency || !toCurrency) throw new Error('Moneda no disponible.');
    if (fromCurrency === toCurrency) {
      return { result: amount, rate: 1, from: fromCurrency, to: toCurrency };
    }
    const url = `https://open.er-api.com/v6/latest/${fromCurrency}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('No se pudo obtener la tasa de cambio.');
    const data = await res.json();
    const rate = data.rates[toCurrency];
    if (rate === undefined) throw new Error(`Moneda "${toCurrency}" no soportada por la API.`);
    
    const result = amount * rate;
    return {
      result: result.toLocaleString('es-CO', { maximumFractionDigits: 4 }),
      rate: rate.toLocaleString('es-CO', { maximumFractionDigits: 6 }),
      from: fromCurrency,
      to: toCurrency,
    };
  }
};
