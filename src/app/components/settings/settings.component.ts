import { Component, OnInit } from '@angular/core';
import { CurrencyService } from '../../services/currency.service';

@Component({
  selector: 'app-settings',
  template: `
    <div class="settings-wrapper animate-fade-in">
      <div class="glass-card main-settings-card">
        <h2 class="section-title">Configurações</h2>
        <p class="section-desc">Personalize o comportamento de sincronização de taxas e notificações de variação.</p>

        <div class="settings-form">
          <!-- Update Frequency Selector -->
          <div class="form-group">
            <label for="frequency">Frequência de Atualização Automática</label>
            <select id="frequency" [(ngModel)]="selectedFrequency" (change)="saveSettings()">
              <option value="manual">Manual (Apenas ao clicar em atualizar)</option>
              <option value="1h">A cada 1 hora</option>
              <option value="12h">A cada 12 horas</option>
              <option value="24h">A cada 24 horas</option>
            </select>
            <span class="field-desc">Define o tempo máximo de tolerância de cache antes de consultar a API novamente.</span>
          </div>

          <!-- Enable Notifications Toggle -->
          <div class="form-group toggle-group">
            <div class="toggle-text-container">
              <label for="notifications">Alertas de Variação Cambial</label>
              <span class="field-desc">Receber notificações quando variações cambiais significativas (≥ 2.0%) forem detectadas.</span>
            </div>
            <label class="switch">
              <input id="notifications" type="checkbox" [(ngModel)]="selectedNotifications" (change)="saveSettings()">
              <span class="slider round"></span>
            </label>
          </div>

          @if (saveSuccess) {
            <div class="save-toast">
              <span>✓ Configurações salvas e aplicadas com sucesso!</span>
            </div>
          }
        </div>

        <!-- Variation Alerts History Log -->
        <div class="alerts-log-section">
          <div class="alerts-log-header">
            <h3>Registro de Alertas Recentes</h3>
            @if (currencyService.alerts().length > 0) {
              <button class="btn btn-clear-alerts" (click)="clearAlerts()">
                Limpar Registros
              </button>
            }
          </div>

          @if (currencyService.alerts().length === 0) {
            <div class="empty-alerts">
              <span class="empty-icon">🔔</span>
              <p>Nenhum alerta de variação significativa foi registrado ainda.</p>
            </div>
          } @else {
            <div class="alerts-list">
              @for (alert of currencyService.alerts(); track alert.id) {
                <div class="alert-item">
                  <span class="alert-time">{{ alert.timestamp | date:'dd/MM/yyyy HH:mm' }}</span>
                  <p class="alert-message">{{ alert.message }}</p>
                </div>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .settings-wrapper {
      max-width: 850px;
      margin: 0 auto;
      width: 100%;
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
    .settings-form {
      display: flex;
      flex-direction: column;
      gap: 24px;
      border-bottom: 1px solid var(--card-border);
      padding-bottom: 30px;
      margin-bottom: 30px;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .form-group label {
      font-size: 0.95rem;
      font-weight: 600;
      color: var(--text-primary);
    }
    .field-desc {
      font-size: 0.8rem;
      color: var(--text-muted);
    }
    select {
      height: 48px;
      background-color: var(--bg-secondary);
      color: var(--text-primary);
    }
    
    /* Toggle switch styling */
    .toggle-group {
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
    }
    .toggle-text-container {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1;
    }
    .switch {
      position: relative;
      display: inline-block;
      width: 50px;
      height: 28px;
      flex-shrink: 0;
    }
    .switch input {
      opacity: 0;
      width: 0;
      height: 0;
    }
    .slider {
      position: absolute;
      cursor: pointer;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: var(--bg-tertiary);
      border: 1px solid var(--card-border);
      transition: .4s;
    }
    .slider:before {
      position: absolute;
      content: "";
      height: 20px;
      width: 20px;
      left: 3px;
      bottom: 3px;
      background-color: var(--text-primary);
      transition: .4s;
    }
    input:checked + .slider {
      background-color: var(--primary);
      border-color: var(--primary);
    }
    input:focus + .slider {
      box-shadow: 0 0 1px var(--primary);
    }
    input:checked + .slider:before {
      transform: translateX(22px);
    }
    .slider.round {
      border-radius: 34px;
    }
    .slider.round:before {
      border-radius: 50%;
    }

    .save-toast {
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.3);
      color: var(--secondary);
      padding: 10px 16px;
      border-radius: var(--radius-sm);
      font-size: 0.85rem;
      font-weight: 500;
      animation: fadeIn var(--transition-fast);
    }

    /* Alerts Log */
    .alerts-log-section {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .alerts-log-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .alerts-log-header h3 {
      font-size: 1.15rem;
      font-family: var(--font-display);
    }
    .btn-clear-alerts {
      padding: 6px 12px;
      font-size: 0.8rem;
      background: transparent;
      border: 1px solid var(--card-border);
      color: var(--text-secondary);
    }
    .btn-clear-alerts:hover {
      background: rgba(239, 68, 68, 0.1);
      color: #f87171;
      border-color: rgba(239, 68, 68, 0.2);
    }
    .empty-alerts {
      text-align: center;
      padding: 30px;
      background: rgba(255, 255, 255, 0.015);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-md);
      color: var(--text-muted);
    }
    .empty-alerts .empty-icon {
      font-size: 2rem;
      display: block;
      margin-bottom: 8px;
    }
    .alerts-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-height: 250px;
      overflow-y: auto;
    }
    .alert-item {
      padding: 12px 16px;
      background: rgba(255, 255, 255, 0.015);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-sm);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .alert-time {
      font-size: 0.75rem;
      color: var(--text-muted);
      font-weight: 500;
    }
    .alert-message {
      font-size: 0.85rem;
      color: var(--text-secondary);
    }
  `],
  standalone: false
})
export class SettingsComponent implements OnInit {
  selectedFrequency = '1h';
  selectedNotifications = true;
  saveSuccess = false;

  constructor(public readonly currencyService: CurrencyService) {}

  ngOnInit(): void {
    this.selectedFrequency = this.currencyService.updateFrequency();
    this.selectedNotifications = this.currencyService.enableNotifications();
  }

  saveSettings(): void {
    this.currencyService.saveSettings(this.selectedFrequency, this.selectedNotifications);
    this.saveSuccess = true;
    setTimeout(() => {
      this.saveSuccess = false;
    }, 3000);
  }

  clearAlerts(): void {
    this.currencyService.clearAlerts();
  }
}
