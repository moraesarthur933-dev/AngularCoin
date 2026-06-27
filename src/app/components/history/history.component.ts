import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CurrencyService, HistoryItem } from '../../services/currency.service';

@Component({
  selector: 'app-history',
  template: `
    <div class="history-wrapper animate-fade-in">
      <div class="glass-card main-history-card">
        <div class="history-header">
          <div>
            <h2 class="section-title">Histórico de Conversões</h2>
            <p class="section-desc">Histórico das últimas 50 consultas armazenadas localmente no seu dispositivo.</p>
          </div>
          @if (currencyService.history().length > 0) {
            <button class="btn btn-secondary btn-clear" (click)="clearAllHistory()">
              🗑️ Limpar Tudo
            </button>
          }
        </div>

        @if (currencyService.history().length === 0) {
          <div class="empty-state">
            <span class="empty-icon">⏳</span>
            <h3>Sem registros ainda</h3>
            <p>Faça a sua primeira conversão de moedas para que ela apareça aqui.</p>
            <button class="btn btn-primary btn-empty-action" routerLink="/converter">
              Ir para o Conversor
            </button>
          </div>
        } @else {
          <div class="history-grid">
            @for (item of currencyService.history(); track item.id) {
              <div class="history-item-card glass-card">
                <div class="card-direction">
                  <span class="flag-pair">
                    {{ getCurrencyFlag(item.from) }} ➔ {{ getCurrencyFlag(item.to) }}
                  </span>
                  <span class="card-date">{{ item.timestamp | date:'dd/MM/yyyy HH:mm' }}</span>
                </div>

                <div class="card-values">
                  <div class="val-from">
                    <strong>{{ item.fromAmount | number:'1.2-2' }}</strong> 
                    <span class="code-lbl">{{ item.from }}</span>
                  </div>
                  <div class="val-arrow">➔</div>
                  <div class="val-to">
                    <strong>{{ item.toAmount | number:'1.2-4' }}</strong> 
                    <span class="code-lbl">{{ item.to }}</span>
                  </div>
                </div>

                <div class="card-details">
                  <span class="rate-lbl">Taxa na data: 1 {{ item.from }} = {{ item.rate | number:'1.2-4' }} {{ item.to }}</span>
                </div>

                <div class="card-actions">
                  <button class="btn btn-card-restore" (click)="restoreItem(item)">
                    🔄 Refazer
                  </button>
                  <button class="btn btn-card-delete" (click)="deleteItem(item.id)" title="Remover do histórico">
                    🗑️ Excluir
                  </button>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .history-wrapper {
      max-width: 850px;
      margin: 0 auto;
      width: 100%;
    }
    .history-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
      gap: 16px;
    }
    @media (max-width: 576px) {
      .history-header {
        flex-direction: column;
        align-items: stretch;
      }
      .btn-clear {
        align-self: flex-start;
      }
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
    }
    .btn-clear {
      padding: 8px 16px;
      font-size: 0.85rem;
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.2);
      color: #f87171;
    }
    .btn-clear:hover {
      background: var(--danger);
      color: white;
    }
    
    /* Empty State */
    .empty-state {
      text-align: center;
      padding: 60px 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border: 1px dashed var(--card-border);
      border-radius: var(--radius-md);
      background: rgba(255, 255, 255, 0.01);
    }
    .empty-icon {
      font-size: 3rem;
      margin-bottom: 16px;
      opacity: 0.6;
    }
    .empty-state h3 {
      font-size: 1.3rem;
      margin-bottom: 8px;
    }
    .empty-state p {
      font-size: 0.95rem;
      color: var(--text-secondary);
      margin-bottom: 24px;
      max-width: 320px;
    }
    .btn-empty-action {
      font-size: 0.95rem;
      box-shadow: 0 4px 14px rgba(99, 102, 241, 0.3);
    }

    /* History Grid */
    .history-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }
    @media (max-width: 768px) {
      .history-grid {
        grid-template-columns: 1fr;
      }
    }
    .history-item-card {
      padding: 18px;
      border-radius: var(--radius-md);
      background: rgba(255, 255, 255, 0.02);
      display: flex;
      flex-direction: column;
      gap: 12px;
      border: 1px solid var(--card-border);
    }
    .history-item-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--card-shadow), 0 4px 20px rgba(0, 0, 0, 0.2);
    }
    .card-direction {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .flag-pair {
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .card-date {
      font-size: 0.75rem;
      color: var(--text-muted);
    }
    .card-values {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 1.25rem;
      color: var(--text-primary);
    }
    .val-from, .val-to {
      display: flex;
      align-items: baseline;
      gap: 4px;
    }
    .val-arrow {
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    .code-lbl {
      font-size: 0.85rem;
      color: var(--text-secondary);
      font-weight: 500;
    }
    .card-details {
      font-size: 0.75rem;
      color: var(--text-muted);
      background: var(--bg-secondary);
      padding: 4px 8px;
      border-radius: var(--radius-sm);
      align-self: flex-start;
      border: 1px solid var(--card-border);
    }
    .card-actions {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      margin-top: 6px;
      border-top: 1px solid var(--card-border);
      padding-top: 12px;
    }
    .btn-card-restore {
      flex: 1;
      padding: 6px 12px;
      font-size: 0.8rem;
      background: var(--primary-light);
      color: var(--primary);
    }
    .btn-card-restore:hover {
      background: var(--primary);
      color: white;
    }
    .btn-card-delete {
      padding: 6px 12px;
      font-size: 0.8rem;
      background: transparent;
      color: var(--text-secondary);
      border: 1px solid var(--card-border);
    }
    .btn-card-delete:hover {
      background: rgba(239, 68, 68, 0.1);
      color: #f87171;
      border-color: rgba(239, 68, 68, 0.2);
    }
  `],
  standalone: false
})
export class HistoryComponent {
  constructor(
    public readonly currencyService: CurrencyService,
    private router: Router
  ) {}

  getCurrencyFlag(code: string): string {
    return this.currencyService.currencies.find(c => c.code === code)?.flag || '🌐';
  }

  deleteItem(id: string): void {
    this.currencyService.deleteHistoryItem(id);
  }

  clearAllHistory(): void {
    if (confirm('Tem certeza de que deseja limpar todo o histórico de conversões?')) {
      this.currencyService.clearHistory();
    }
  }

  restoreItem(item: HistoryItem): void {
    // Navigate to converter and pass details via query parameters
    this.router.navigate(['/converter'], {
      queryParams: {
        from: item.from,
        to: item.to,
        amount: item.fromAmount
      }
    });
  }
}
