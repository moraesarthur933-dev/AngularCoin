import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CurrencyService, CurrencyInfo } from '../../services/currency.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-converter',
  template: `
    <div class="converter-wrapper animate-fade-in">
      <!-- Offline Banner -->
      @if (!currencyService.isOnline()) {
        <div class="offline-banner">
          <span class="banner-icon">⚠️</span>
          <span class="banner-text">
            Você está desconectado. Usando taxas de câmbio salvas localmente
            @if (currencyService.lastUpdateTime()) {
              (Última atualização: {{ currencyService.lastUpdateTime() | date:'dd/MM/yyyy HH:mm' }})
            }
          </span>
        </div>
      }

      <div class="glass-card main-converter-card">
        <h2 class="section-title">Conversor de Moedas</h2>
        <p class="section-desc">Escolha as moedas, digite o valor e converta em tempo real.</p>

        <div class="converter-form">
          <!-- Source Amount -->
          <div class="form-group">
            <label for="amount">Valor a converter</label>
            <div class="input-container">
              <span class="currency-symbol-fixed">{{ getCurrencyFlag(fromCurrency) }}</span>
              <input 
                id="amount" 
                type="number" 
                [(ngModel)]="fromAmount" 
                (ngModelChange)="onAmountChange()"
                placeholder="Digite o valor" 
                min="0"
              />
            </div>
          </div>

          <!-- Currencies Selection Row -->
          <div class="currency-selector-row">
            <!-- From Currency -->
            <div class="form-group relative-pos">
              <label>De (Origem)</label>
              <div class="custom-select-trigger" (click)="toggleDropdown('from', $event)">
                <span class="currency-flag-emoji">{{ getCurrencyFlag(fromCurrency) }}</span>
                <span class="currency-details">
                  <strong>{{ fromCurrency }}</strong> - {{ getCurrencyName(fromCurrency) }}
                </span>
                <span class="arrow-icon">▼</span>
              </div>

              @if (showFromDropdown) {
                <div class="custom-dropdown-menu" (click)="$event.stopPropagation()">
                  <input 
                    type="text" 
                    placeholder="Pesquisar por nome ou símbolo..." 
                    [(ngModel)]="fromSearch"
                    class="dropdown-search"
                    (click)="$event.stopPropagation()"
                    #fromSearchInput
                  />
                  <div class="dropdown-list">
                    @for (curr of filteredFromCurrencies(); track curr.code) {
                      <div class="dropdown-item" (click)="selectCurrency('from', curr.code)">
                        <span class="flag">{{ curr.flag }}</span>
                        <span class="code"><strong>{{ curr.code }}</strong></span>
                        <span class="name">- {{ curr.name }}</span>
                      </div>
                    } @empty {
                      <div class="dropdown-no-results">Nenhuma moeda encontrada</div>
                    }
                  </div>
                </div>
              }
            </div>

            <!-- Swap Button -->
            <div class="swap-button-container">
              <button class="btn btn-swap" (click)="swapCurrencies()" title="Inverter Moedas">
                <span class="swap-icon">⇅</span>
              </button>
            </div>

            <!-- To Currency -->
            <div class="form-group relative-pos">
              <label>Para (Destino)</label>
              <div class="custom-select-trigger" (click)="toggleDropdown('to', $event)">
                <span class="currency-flag-emoji">{{ getCurrencyFlag(toCurrency) }}</span>
                <span class="currency-details">
                  <strong>{{ toCurrency }}</strong> - {{ getCurrencyName(toCurrency) }}
                </span>
                <span class="arrow-icon">▼</span>
              </div>

              @if (showToDropdown) {
                <div class="custom-dropdown-menu" (click)="$event.stopPropagation()">
                  <input 
                    type="text" 
                    placeholder="Pesquisar por nome ou símbolo..." 
                    [(ngModel)]="toSearch"
                    class="dropdown-search"
                    (click)="$event.stopPropagation()"
                    #toSearchInput
                  />
                  <div class="dropdown-list">
                    @for (curr of filteredToCurrencies(); track curr.code) {
                      <div class="dropdown-item" (click)="selectCurrency('to', curr.code)">
                        <span class="flag">{{ curr.flag }}</span>
                        <span class="code"><strong>{{ curr.code }}</strong></span>
                        <span class="name">- {{ curr.name }}</span>
                      </div>
                    } @empty {
                      <div class="dropdown-no-results">Nenhuma moeda encontrada</div>
                    }
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Result Display & Convert Action -->
          <div class="conversion-actions-row">
            <div class="result-display-pane">
              @if (errorMsg) {
                <div class="error-msg-banner">{{ errorMsg }}</div>
              } @else if (toAmount !== null) {
                <div class="calculation-breakdown">
                  {{ fromAmount | number:'1.2-2' }} {{ fromCurrency }} =
                </div>
                <div class="calculated-result">
                  {{ toAmount | number:'1.2-4' }} <span class="result-code">{{ toCurrency }}</span>
                </div>
                <div class="exchange-rate-badge">
                  Taxa de câmbio: 1 {{ fromCurrency }} = {{ currentRate | number:'1.2-4' }} {{ toCurrency }}
                </div>
              } @else {
                <div class="result-placeholder">Insira um valor acima para converter</div>
              }
            </div>
            
            <div class="action-buttons">
              <button 
                class="btn btn-primary btn-convert" 
                (click)="convertAndLog()" 
                [disabled]="isLoading || !fromAmount"
              >
                {{ isLoading ? 'Consultando...' : 'Registrar Conversão' }}
              </button>
              <button class="btn btn-secondary btn-refresh" (click)="forceUpdateRates()" title="Atualizar Taxas">
                🔄 Atualizar
              </button>
            </div>
          </div>
        </div>

        <!-- Historical Rate Graph Section -->
        @if (historicalData.length > 0) {
          <app-chart 
            [data]="historicalData" 
            [fromCurrency]="fromCurrency" 
            [toCurrency]="toCurrency"
            [isSimulated]="isChartSimulated"
          />
        }
      </div>
    </div>
  `,
  styles: [`
    .converter-wrapper {
      max-width: 850px;
      margin: 0 auto;
      width: 100%;
    }
    .offline-banner {
      display: flex;
      align-items: center;
      gap: 12px;
      background: rgba(239, 68, 68, 0.15);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: #f87171;
      padding: 12px 18px;
      border-radius: var(--radius-md);
      margin-bottom: 20px;
      font-size: 0.9rem;
      animation: fadeIn var(--transition-normal);
    }
    .main-converter-card {
      position: relative;
    }
    .section-title {
      font-size: 1.8rem;
      margin-bottom: 8px;
      background: linear-gradient(135deg, var(--text-primary) 30%, var(--primary));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .section-desc {
      font-size: 0.95rem;
      color: var(--text-secondary);
      margin-bottom: 30px;
    }
    .converter-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
    }
    .form-group label {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .input-container {
      position: relative;
      display: flex;
      align-items: center;
    }
    .currency-symbol-fixed {
      position: absolute;
      left: 16px;
      font-size: 1.3rem;
      pointer-events: none;
    }
    .input-container input {
      padding-left: 54px;
      font-size: 1.25rem;
      font-weight: 600;
      height: 52px;
    }
    .currency-selector-row {
      display: flex;
      align-items: flex-end;
      gap: 16px;
    }
    @media (max-width: 768px) {
      .currency-selector-row {
        flex-direction: column;
        align-items: stretch;
      }
      .swap-button-container {
        align-self: center;
      }
    }
    .relative-pos {
      position: relative;
    }
    .custom-select-trigger {
      display: flex;
      align-items: center;
      height: 52px;
      padding: 12px 16px;
      background: var(--bg-secondary);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
    }
    .custom-select-trigger:hover {
      border-color: var(--primary);
    }
    .currency-flag-emoji {
      font-size: 1.4rem;
      margin-right: 12px;
    }
    .currency-details {
      flex: 1;
      font-size: 0.95rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .arrow-icon {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-left: 8px;
    }
    
    /* Custom searchable dropdown */
    .custom-dropdown-menu {
      position: absolute;
      top: calc(100% + 6px);
      left: 0;
      right: 0;
      background: var(--bg-tertiary);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-md);
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);
      z-index: 50;
      padding: 8px;
      animation: fadeIn 0.15s ease-out;
    }
    .dropdown-search {
      width: 100%;
      height: 40px;
      margin-bottom: 8px;
      font-size: 0.9rem;
      background: var(--bg-secondary);
    }
    .dropdown-list {
      max-height: 240px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
    }
    .dropdown-item {
      display: flex;
      align-items: center;
      padding: 10px 12px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: background var(--transition-fast);
    }
    .dropdown-item:hover {
      background: var(--primary-light);
    }
    .dropdown-item .flag {
      font-size: 1.25rem;
      margin-right: 10px;
    }
    .dropdown-item .code {
      font-size: 0.95rem;
      margin-right: 6px;
    }
    .dropdown-item .name {
      font-size: 0.85rem;
      color: var(--text-secondary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .dropdown-no-results {
      padding: 16px;
      text-align: center;
      font-size: 0.85rem;
      color: var(--text-muted);
    }

    .swap-button-container {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 52px;
      margin-bottom: 0px;
    }
    .btn-swap {
      width: 44px;
      height: 44px;
      border-radius: var(--radius-full);
      background: var(--bg-secondary);
      border: 1px solid var(--card-border);
      color: var(--text-primary);
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .btn-swap:hover {
      border-color: var(--primary);
      color: var(--primary);
      transform: rotate(180deg);
    }
    .swap-icon {
      font-size: 1.5rem;
      line-height: 1;
    }

    /* Result Pane */
    .conversion-actions-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 24px;
      background: rgba(255, 255, 255, 0.015);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-md);
      padding: 20px;
      margin-top: 10px;
    }
    @media (max-width: 768px) {
      .conversion-actions-row {
        flex-direction: column;
        align-items: stretch;
      }
    }
    .result-display-pane {
      flex: 1;
    }
    .result-placeholder {
      color: var(--text-muted);
      font-style: italic;
      font-size: 0.95rem;
    }
    .calculation-breakdown {
      font-size: 0.9rem;
      color: var(--text-secondary);
      margin-bottom: 4px;
    }
    .calculated-result {
      font-family: var(--font-display);
      font-size: 2.2rem;
      font-weight: 800;
      color: var(--text-primary);
      line-height: 1.1;
    }
    .result-code {
      color: var(--primary);
      font-size: 1.6rem;
    }
    .exchange-rate-badge {
      display: inline-block;
      margin-top: 8px;
      font-size: 0.75rem;
      color: var(--text-muted);
      background: var(--bg-secondary);
      padding: 4px 8px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--card-border);
    }
    .error-msg-banner {
      color: #f87171;
      font-size: 0.9rem;
      font-weight: 500;
    }
    .action-buttons {
      display: flex;
      gap: 12px;
    }
    .btn-convert {
      height: 52px;
      font-size: 1rem;
      white-space: nowrap;
      box-shadow: 0 4px 14px rgba(99, 102, 241, 0.3);
    }
    .btn-refresh {
      height: 52px;
      padding: 12px 16px;
      font-size: 0.95rem;
    }
  `],
  standalone: false
})
export class ConverterComponent implements OnInit, OnDestroy {
  // Model state
  fromAmount: number | null = null;
  toAmount: number | null = null;
  fromCurrency = 'USD';
  toCurrency = 'BRL';

  currentRate = 1.0;
  isLoading = false;
  errorMsg = '';

  // Dropdown menus control
  showFromDropdown = false;
  showToDropdown = false;
  fromSearch = '';
  toSearch = '';

  // Chart data
  historicalData: { date: string; rate: number }[] = [];
  isChartSimulated = false;

  private routeSub!: Subscription;
  private clickListener: ((event: Event) => void) | null = null;

  constructor(
    public readonly currencyService: CurrencyService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Listen for query params to reload conversion from history
    this.routeSub = this.route.queryParams.subscribe(params => {
      let runConvert = false;
      if (params['from']) {
        this.fromCurrency = params['from'];
        runConvert = true;
      }
      if (params['to']) {
        this.toCurrency = params['to'];
        runConvert = true;
      }
      if (params['amount']) {
        this.fromAmount = parseFloat(params['amount']);
        runConvert = true;
      }

      this.updateRatesAndHistory(runConvert);
    });

    // Close custom dropdowns when clicking outside
    this.clickListener = (event: Event) => {
      this.showFromDropdown = false;
      this.showToDropdown = false;
      this.fromSearch = '';
      this.toSearch = '';
    };
    document.addEventListener('click', this.clickListener);
  }

  ngOnDestroy(): void {
    if (this.routeSub) this.routeSub.unsubscribe();
    if (this.clickListener) document.removeEventListener('click', this.clickListener);
  }

  // Getters for dropdown listing
  filteredFromCurrencies(): CurrencyInfo[] {
    return this.filterCurrencies(this.fromSearch);
  }

  filteredToCurrencies(): CurrencyInfo[] {
    return this.filterCurrencies(this.toSearch);
  }

  private filterCurrencies(query: string): CurrencyInfo[] {
    const term = query.toLowerCase().trim();
    if (!term) return this.currencyService.currencies;
    return this.currencyService.currencies.filter(c => 
      c.code.toLowerCase().includes(term) || 
      c.name.toLowerCase().includes(term)
    );
  }

  toggleDropdown(type: 'from' | 'to', event: Event): void {
    event.stopPropagation();
    if (type === 'from') {
      this.showFromDropdown = !this.showFromDropdown;
      this.showToDropdown = false;
    } else {
      this.showToDropdown = !this.showToDropdown;
      this.showFromDropdown = false;
    }
    this.fromSearch = '';
    this.toSearch = '';
  }

  selectCurrency(type: 'from' | 'to', code: string): void {
    if (type === 'from') {
      this.fromCurrency = code;
      this.showFromDropdown = false;
    } else {
      this.toCurrency = code;
      this.showToDropdown = false;
    }
    this.fromSearch = '';
    this.toSearch = '';
    this.updateRatesAndHistory(true);
  }

  // Helper metadata getters
  getCurrencyFlag(code: string): string {
    return this.currencyService.currencies.find(c => c.code === code)?.flag || '🌐';
  }

  getCurrencyName(code: string): string {
    return this.currencyService.currencies.find(c => c.code === code)?.name || '';
  }

  // Swap base and target
  swapCurrencies(): void {
    const temp = this.fromCurrency;
    this.fromCurrency = this.toCurrency;
    this.toCurrency = temp;

    // Swap amount values if calculation was already done
    if (this.toAmount !== null && this.fromAmount !== null) {
      this.fromAmount = parseFloat(this.toAmount.toFixed(4));
    }
    
    this.updateRatesAndHistory(true);
  }

  // Dynamic conversion triggers
  onAmountChange(): void {
    if (this.fromAmount === null || this.fromAmount < 0) {
      this.toAmount = null;
      return;
    }
    this.calculateConversion();
  }

  private calculateConversion(): void {
    if (this.fromAmount !== null) {
      this.toAmount = this.fromAmount * this.currentRate;
    } else {
      this.toAmount = null;
    }
  }

  // Force fetch new rates from API
  async forceUpdateRates(): Promise<void> {
    this.isLoading = true;
    this.errorMsg = '';
    try {
      const rates = await this.currencyService.getExchangeRates(this.fromCurrency);
      if (rates && rates[this.toCurrency]) {
        this.currentRate = rates[this.toCurrency];
        this.calculateConversion();
      }
    } catch (e: any) {
      this.errorMsg = e.message || 'Falha ao sincronizar taxas.';
    } finally {
      this.isLoading = false;
    }
    this.loadHistoryChart();
  }

  // Load rates (using cached version or fetching) and chart data
  private async updateRatesAndHistory(performCalculation = false): Promise<void> {
    this.isLoading = true;
    this.errorMsg = '';
    try {
      const rates = await this.currencyService.getExchangeRates(this.fromCurrency);
      if (rates && rates[this.toCurrency]) {
        this.currentRate = rates[this.toCurrency];
        if (performCalculation) {
          this.calculateConversion();
        }
      } else {
        this.errorMsg = `Taxa de câmbio para ${this.toCurrency} não encontrada.`;
      }
    } catch (e: any) {
      this.errorMsg = e.message || 'Falha ao buscar taxa de câmbio.';
    } finally {
      this.isLoading = false;
    }

    this.loadHistoryChart();
  }

  // Load the chart coordinates
  private async loadHistoryChart(): Promise<void> {
    try {
      this.historicalData = [];
      const history = await this.currencyService.getHistoricalRates(this.fromCurrency, this.toCurrency);
      this.historicalData = history;
      
      // Determine if Frankfurter had the currency pair or if it was simulated
      const frankfurterCurrencies = [
        'AUD', 'BGN', 'BRL', 'CAD', 'CHF', 'CNY', 'CZK', 'DKK', 'EUR', 'GBP',
        'HKD', 'HUF', 'IDR', 'ILS', 'INR', 'ISK', 'JPY', 'KRW', 'MXN', 'MYR',
        'NOK', 'NZD', 'PHP', 'PLN', 'RON', 'SEK', 'SGD', 'THB', 'TRY', 'USD', 'ZAR'
      ];
      this.isChartSimulated = !(frankfurterCurrencies.includes(this.fromCurrency) && frankfurterCurrencies.includes(this.toCurrency));
    } catch (e) {
      console.error('Failed to load chart data', e);
    }
  }

  // Explicit log save action
  convertAndLog(): void {
    if (this.fromAmount === null || this.fromAmount <= 0) return;
    
    // Recalculate just in case
    this.calculateConversion();

    if (this.toAmount !== null) {
      // Add to local history log
      this.currencyService.addHistoryItem(
        this.fromCurrency,
        this.toCurrency,
        this.fromAmount,
        this.toAmount,
        this.currentRate
      );

      // Simple screen visual animation indicator could go here, or we redirect/alert
      // We will show a nice in-app notification by registering it as a variation or just success toast
    }
  }
}
