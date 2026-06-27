import { Injectable, signal, WritableSignal } from '@angular/core';

export interface CurrencyInfo {
  code: string;
  name: string;
  flag: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  from: string;
  to: string;
  fromAmount: number;
  toAmount: number;
  rate: number;
}

export interface VariationAlert {
  id: string;
  timestamp: number;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class CurrencyService {
  // Signals for state
  public readonly isOnline = signal<boolean>(navigator.onLine);
  public readonly updateFrequency = signal<string>('1h');
  public readonly enableNotifications = signal<boolean>(true);
  public readonly history = signal<HistoryItem[]>([]);
  public readonly alerts = signal<VariationAlert[]>([]);
  public readonly lastUpdateTime = signal<number | null>(null);

  // Top currencies with Portuguese names and flag emojis
  public readonly currencies: CurrencyInfo[] = [
    { code: 'USD', name: 'Dólar Americano', flag: '🇺🇸' },
    { code: 'EUR', name: 'Euro', flag: '🇪🇺' },
    { code: 'BRL', name: 'Real Brasileiro', flag: '🇧🇷' },
    { code: 'GBP', name: 'Libra Esterlina', flag: '🇬🇧' },
    { code: 'JPY', name: 'Iene Japonês', flag: '🇯🇵' },
    { code: 'CAD', name: 'Dólar Canadense', flag: '🇨🇦' },
    { code: 'AUD', name: 'Dólar Australiano', flag: '🇦🇺' },
    { code: 'CHF', name: 'Franco Suíço', flag: '🇨🇭' },
    { code: 'CNY', name: 'Yuan Chinês', flag: '🇨🇳' },
    { code: 'ARS', name: 'Peso Argentino', flag: '🇦🇷' },
    { code: 'CLP', name: 'Peso Chileno', flag: '🇨🇱' },
    { code: 'MXN', name: 'Peso Mexicano', flag: '🇲🇽' },
    { code: 'UYU', name: 'Peso Uruguaio', flag: '🇺🇾' },
    { code: 'COP', name: 'Peso Colombiano', flag: '🇨🇴' },
    { code: 'PEN', name: 'Sol Peruano', flag: '🇵🇪' },
    { code: 'PYG', name: 'Guarani Paraguaio', flag: '🇵🇾' },
    { code: 'BOB', name: 'Boliviano', flag: '🇧🇴' },
    { code: 'NZD', name: 'Dólar Neozelandês', flag: '🇳🇿' },
    { code: 'SEK', name: 'Coroa Sueca', flag: '🇸🇪' },
    { code: 'NOK', name: 'Coroa Norueguesa', flag: '🇳🇴' },
    { code: 'DKK', name: 'Coroa Dinamarquesa', flag: '🇩🇰' },
    { code: 'ZAR', name: 'Rand Sul-Africano', flag: '🇿🇦' },
    { code: 'INR', name: 'Rupia Indiana', flag: '🇮🇳' },
    { code: 'RUB', name: 'Rublo Russo', flag: '🇷🇺' },
    { code: 'SGD', name: 'Dólar de Cingapura', flag: '🇸🇬' },
    { code: 'HKD', name: 'Dólar de Hong Kong', flag: '🇭🇰' },
    { code: 'KRW', name: 'Won Sul-Coreano', flag: '🇰🇷' },
    { code: 'TRY', name: 'Lira Turca', flag: '🇹🇷' },
    { code: 'ILS', name: 'Novo Shekel Israelense', flag: '🇮🇱' },
    { code: 'AED', name: 'Dirham dos EAU', flag: '🇦🇪' },
    { code: 'SAR', name: 'Riyal Saudita', flag: '🇸🇦' },
    { code: 'EGP', name: 'Libra Egípcia', flag: '🇪🇬' },
  ];

  constructor() {
    this.initNetworkListeners();
    this.loadSettings();
    this.loadHistory();
    this.loadAlerts();
  }

  private initNetworkListeners(): void {
    window.addEventListener('online', () => {
      this.isOnline.set(true);
    });
    window.addEventListener('offline', () => {
      this.isOnline.set(false);
    });
  }

  // Load Settings
  private loadSettings(): void {
    const freq = localStorage.getItem('ac_update_frequency');
    if (freq) this.updateFrequency.set(freq);

    const notifs = localStorage.getItem('ac_enable_notifications');
    if (notifs !== null) this.enableNotifications.set(notifs === 'true');
  }

  public saveSettings(frequency: string, notifications: boolean): void {
    this.updateFrequency.set(frequency);
    this.enableNotifications.set(notifications);
    localStorage.setItem('ac_update_frequency', frequency);
    localStorage.setItem('ac_enable_notifications', String(notifications));
  }

  // Load History
  private loadHistory(): void {
    const data = localStorage.getItem('ac_history');
    if (data) {
      try {
        this.history.set(JSON.parse(data));
      } catch (e) {
        console.error('Failed to parse history', e);
        this.history.set([]);
      }
    }
  }

  public addHistoryItem(from: string, to: string, fromAmount: number, toAmount: number, rate: number): void {
    const newItem: HistoryItem = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
      from,
      to,
      fromAmount,
      toAmount,
      rate
    };
    const updated = [newItem, ...this.history().slice(0, 49)]; // Limit to 50 items
    this.history.set(updated);
    localStorage.setItem('ac_history', JSON.stringify(updated));
  }

  public deleteHistoryItem(id: string): void {
    const updated = this.history().filter(item => item.id !== id);
    this.history.set(updated);
    localStorage.setItem('ac_history', JSON.stringify(updated));
  }

  public clearHistory(): void {
    this.history.set([]);
    localStorage.removeItem('ac_history');
  }

  // Load Variation Alerts
  private loadAlerts(): void {
    const data = localStorage.getItem('ac_alerts');
    if (data) {
      try {
        this.alerts.set(JSON.parse(data));
      } catch (e) {
        this.alerts.set([]);
      }
    }
  }

  public addAlert(message: string): void {
    const newAlert: VariationAlert = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
      message
    };
    const updated = [newAlert, ...this.alerts().slice(0, 19)]; // Limit to 20 alerts
    this.alerts.set(updated);
    localStorage.setItem('ac_alerts', JSON.stringify(updated));

    // Also trigger system browser notification if enabled and supported
    if (this.enableNotifications() && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('AngularCoin - Alerta de Câmbio', { body: message });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification('AngularCoin - Alerta de Câmbio', { body: message });
          }
        });
      }
    }
  }

  public clearAlerts(): void {
    this.alerts.set([]);
    localStorage.removeItem('ac_alerts');
  }

  // Fetch Exchange Rates
  public async getExchangeRates(baseCurrency: string): Promise<Record<string, number>> {
    const cacheKey = `ac_rates_${baseCurrency}`;
    const cachedDataString = localStorage.getItem(cacheKey);

    let cachedData: { rates: Record<string, number>; timestamp: number } | null = null;
    if (cachedDataString) {
      try {
        cachedData = JSON.parse(cachedDataString);
        if (cachedData) {
          this.lastUpdateTime.set(cachedData.timestamp);
        }
      } catch (e) {
        cachedData = null;
      }
    }

    // Check if we should fetch from network
    const shouldFetch = this.isCacheExpired(cachedData) && this.isOnline();

    if (!shouldFetch && cachedData) {
      // Use cache
      return cachedData.rates;
    }

    if (!this.isOnline()) {
      if (cachedData) {
        return cachedData.rates;
      }
      throw new Error('Você está offline e não existem taxas salvas localmente para esta moeda.');
    }

    // Fetch from ExchangeRate-API (free endpoint without key)
    try {
      const response = await fetch(`https://open.er-api.com/v6/latest/${baseCurrency}`);
      if (!response.ok) {
        throw new Error(`Erro na API: ${response.statusText}`);
      }

      const data = await response.json();
      if (data.result !== 'success') {
        throw new Error('Falha ao recuperar taxas de câmbio da API.');
      }

      const newRates = data.rates as Record<string, number>;
      const timestamp = Date.now();

      // Check for significant variations (> 2%) if we have previous cached rates
      if (cachedData && this.enableNotifications()) {
        this.checkForSignificantVariations(baseCurrency, cachedData.rates, newRates);
      }

      // Save to cache
      const dataToCache = { rates: newRates, timestamp };
      localStorage.setItem(cacheKey, JSON.stringify(dataToCache));
      this.lastUpdateTime.set(timestamp);

      return newRates;
    } catch (error) {
      console.error('API fetch failed, falling back to cache if available', error);
      if (cachedData) {
        return cachedData.rates;
      }
      throw error;
    }
  }

  private isCacheExpired(cachedData: { rates: Record<string, number>; timestamp: number } | null): boolean {
    if (!cachedData) return true;

    const freq = this.updateFrequency();
    if (freq === 'manual') return false;

    const ageMs = Date.now() - cachedData.timestamp;
    let limitMs = 3600000; // default 1h

    if (freq === '12h') {
      limitMs = 12 * 3600000;
    } else if (freq === '24h') {
      limitMs = 24 * 3600000;
    }

    return ageMs > limitMs;
  }

  private checkForSignificantVariations(
    base: string,
    oldRates: Record<string, number>,
    newRates: Record<string, number>
  ): void {
    // We only check against our top tracked currencies to avoid notification spam
    const trackedCurrencies = this.currencies.map(c => c.code).filter(code => code !== base);

    for (const code of trackedCurrencies) {
      const oldRate = oldRates[code];
      const newRate = newRates[code];

      if (oldRate && newRate) {
        const pctChange = ((newRate - oldRate) / oldRate) * 100;
        if (Math.abs(pctChange) >= 2.0) {
          const trend = pctChange > 0 ? 'subiu' : 'caiu';
          const direction = pctChange > 0 ? '📈' : '📉';
          const msg = `O câmbio ${base}/${code} ${trend} ${Math.abs(pctChange).toFixed(2)}% (de ${oldRate.toFixed(4)} para ${newRate.toFixed(4)}) ${direction}`;
          this.addAlert(msg);
        }
      }
    }
  }

  // Fetch Historical Rates for 30 Days (Frankfurter API with simulation fallback)
  public async getHistoricalRates(from: string, to: string): Promise<{ date: string; rate: number }[]> {
    // Frankfurter only supports EUR base natively or specific set of currencies.
    // If one of the currencies is not in Frankfurter, we fall back to simulation.
    const frankfurterCurrencies = [
      'AUD', 'BGN', 'BRL', 'CAD', 'CHF', 'CNY', 'CZK', 'DKK', 'EUR', 'GBP',
      'HKD', 'HUF', 'IDR', 'ILS', 'INR', 'ISK', 'JPY', 'KRW', 'MXN', 'MYR',
      'NOK', 'NZD', 'PHP', 'PLN', 'RON', 'SEK', 'SGD', 'THB', 'TRY', 'USD', 'ZAR'
    ];

    const canUseFrankfurter = frankfurterCurrencies.includes(from) && frankfurterCurrencies.includes(to);

    if (canUseFrankfurter && this.isOnline()) {
      try {
        const endDate = new Date().toISOString().split('T')[0];
        const startDateObj = new Date();
        startDateObj.setDate(startDateObj.getDate() - 30);
        const startDate = startDateObj.toISOString().split('T')[0];

        const response = await fetch(
          `https://api.frankfurter.app/${startDate}..${endDate}?from=${from}&to=${to}`,
          {
            headers: {
              'User-Agent': 'Mozilla/5.0'
            }
          }
        );

        if (response.ok) {
          const data = await response.json();
          const ratesObj = data.rates as Record<string, Record<string, number>>;
          const result: { date: string; rate: number }[] = [];

          Object.entries(ratesObj).forEach(([date, rateMap]) => {
            if (rateMap[to]) {
              result.push({ date, rate: rateMap[to] });
            }
          });

          if (result.length > 0) {
            // Sort by date ascending
            return result.sort((a, b) => a.date.localeCompare(b.date));
          }
        }
      } catch (e) {
        console.error('Frankfurter API failed, generating simulated history', e);
      }
    }

    // Fallback: Generate simulated history based on current rates
    return this.generateSimulatedHistory(from, to);
  }

  private async generateSimulatedHistory(from: string, to: string): Promise<{ date: string; rate: number }[]> {
    // Get latest rate
    let baseRate = 1.0;
    try {
      const rates = await this.getExchangeRates(from);
      if (rates && rates[to]) {
        baseRate = rates[to];
      }
    } catch (e) {
      // Offline fallback check
      const cacheKey = `ac_rates_${from}`;
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed?.rates?.[to]) {
          baseRate = parsed.rates[to];
        }
      }
    }

    const result: { date: string; rate: number }[] = [];
    const today = new Date();
    
    // Seeded random number generator for consistent curves
    const seed = from.charCodeAt(0) + to.charCodeAt(0);
    let randValue = seed;
    const random = () => {
      const x = Math.sin(randValue++) * 10000;
      return x - Math.floor(x);
    };

    // Generate 30 days of data ending today
    let currentRate = baseRate;
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateString = date.toISOString().split('T')[0];

      // Add day-by-day random walk (change of up to 0.5% per day)
      const changePercent = (random() - 0.48) * 0.01; // slight bias
      currentRate = currentRate * (1 + changePercent);

      result.push({
        date: dateString,
        rate: currentRate
      });
    }

    // Ensure the last element matches exactly the current baseRate
    if (result.length > 0) {
      const scale = baseRate / result[result.length - 1].rate;
      for (const item of result) {
        item.rate = item.rate * scale;
      }
    }

    return result;
  }
}
