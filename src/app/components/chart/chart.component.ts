import { Component, Input, OnChanges, SimpleChanges, ElementRef, ViewChild, HostListener } from '@angular/core';

interface Point {
  x: number;
  y: number;
  date: string;
  rate: number;
  formattedDate: string;
}

@Component({
  selector: 'app-chart',
  template: `
    <div class="chart-container" #container>
      <div class="chart-header">
        <div>
          <span class="chart-title">Histórico (30 dias)</span>
          <span class="chart-subtitle">{{ fromCurrency }} para {{ toCurrency }}</span>
        </div>
        <div class="chart-badge" [class.simulated]="isSimulated">
          {{ isSimulated ? '📈 Gráfico Simulado' : '⚡ Dados Reais (Frankfurter)' }}
        </div>
      </div>

      <div class="svg-wrapper" (mouseleave)="clearTooltip()">
        <!-- Tooltip overlay -->
        @if (hoveredPoint) {
          <div class="chart-tooltip" [style.left.px]="tooltipLeft" [style.top.px]="tooltipTop">
            <div class="tooltip-date">{{ hoveredPoint.formattedDate }}</div>
            <div class="tooltip-value">1 {{ fromCurrency }} = <strong>{{ hoveredPoint.rate.toFixed(4) }}</strong> {{ toCurrency }}</div>
          </div>
        }

        <svg 
          [attr.viewBox]="'0 0 ' + width + ' ' + height" 
          width="100%" 
          height="100%"
          (mousemove)="onMouseMove($event)"
        >
          <defs>
            <!-- Gradient for area under line -->
            <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.3"/>
              <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.0"/>
            </linearGradient>
            
            <!-- Glow filter for the chart line -->
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="var(--primary)" flood-opacity="0.3"/>
            </filter>
          </defs>

          <!-- Grid Lines (Horizontal) -->
          @for (gridY of gridLinesY; track gridY.y) {
            <line 
              [attr.x1]="paddingLeft" 
              [attr.y1]="gridY.y" 
              [attr.x2]="width - paddingRight" 
              [attr.y2]="gridY.y" 
              stroke="var(--card-border)" 
              stroke-width="1"
              stroke-dasharray="4,4"
            />
            <text 
              [attr.x]="paddingLeft - 8" 
              [attr.y]="gridY.y + 4" 
              fill="var(--text-muted)" 
              font-size="10" 
              text-anchor="end"
            >
              {{ gridY.value.toFixed(3) }}
            </text>
          }

          <!-- Grid Lines (Vertical) -->
          @for (gridX of gridLinesX; track gridX.x) {
            <line 
              [attr.x1]="gridX.x" 
              [attr.y1]="paddingTop" 
              [attr.x2]="gridX.x" 
              [attr.y2]="height - paddingBottom" 
              stroke="var(--card-border)" 
              stroke-width="1"
              stroke-dasharray="4,4"
            />
            <text 
              [attr.x]="gridX.x" 
              [attr.y]="height - paddingBottom + 16" 
              fill="var(--text-muted)" 
              font-size="9" 
              text-anchor="middle"
            >
              {{ gridX.label }}
            </text>
          }

          @if (points.length > 0) {
            <!-- Fill Path -->
            <path [attr.d]="fillPath" fill="url(#chart-gradient)" />

            <!-- Stroke Path -->
            <path 
              [attr.d]="strokePath" 
              fill="none" 
              stroke="var(--primary)" 
              stroke-width="3" 
              stroke-linecap="round"
              stroke-linejoin="round"
              filter="url(#glow)"
            />

            <!-- Current Rate Marker Line -->
            @if (hoveredPoint) {
              <line 
                [attr.x1]="hoveredPoint.x" 
                [attr.y1]="paddingTop" 
                [attr.x2]="hoveredPoint.x" 
                [attr.y2]="height - paddingBottom" 
                stroke="var(--primary)" 
                stroke-width="1.5" 
                stroke-dasharray="2,2"
              />
              <circle 
                [attr.cx]="hoveredPoint.x" 
                [attr.cy]="hoveredPoint.y" 
                r="6" 
                fill="var(--bg-secondary)" 
                stroke="var(--primary)" 
                stroke-width="3" 
              />
            } @else {
              <!-- Last point marker -->
              <circle 
                [attr.cx]="points[points.length - 1].x" 
                [attr.cy]="points[points.length - 1].y" 
                r="4" 
                fill="var(--primary)" 
              />
            }
          } @else {
            <!-- Loading or empty state -->
            <text 
              [attr.x]="width / 2" 
              [attr.y]="height / 2" 
              fill="var(--text-secondary)" 
              font-size="14" 
              text-anchor="middle"
            >
              Carregando dados históricos...
            </text>
          }
        </svg>
      </div>
    </div>
  `,
  styles: [`
    .chart-container {
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-md);
      padding: 16px;
      margin-top: 24px;
      position: relative;
    }
    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }
    .chart-title {
      display: block;
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--text-primary);
      font-family: var(--font-display);
    }
    .chart-subtitle {
      font-size: 0.85rem;
      color: var(--text-secondary);
    }
    .chart-badge {
      font-size: 0.75rem;
      font-weight: 600;
      padding: 4px 8px;
      border-radius: var(--radius-full);
      background: rgba(16, 185, 129, 0.1);
      color: var(--secondary);
      border: 1px solid rgba(16, 185, 129, 0.2);
    }
    .chart-badge.simulated {
      background: rgba(245, 158, 11, 0.1);
      color: var(--accent);
      border: 1px solid rgba(245, 158, 11, 0.2);
    }
    .svg-wrapper {
      position: relative;
      height: 200px;
      width: 100%;
    }
    svg {
      display: block;
      overflow: visible;
    }
    .chart-tooltip {
      position: absolute;
      background: var(--bg-tertiary);
      border: 1px solid var(--card-border);
      border-radius: var(--radius-sm);
      padding: 8px 12px;
      pointer-events: none;
      font-size: 0.75rem;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      z-index: 10;
      transform: translate(-50%, -105%);
      transition: left 0.1s ease, top 0.1s ease;
      white-space: nowrap;
    }
    .tooltip-date {
      color: var(--text-muted);
      margin-bottom: 2px;
    }
    .tooltip-value {
      color: var(--text-primary);
    }
  `],
  standalone: false
})
export class ChartComponent implements OnChanges {
  @Input() data: { date: string; rate: number }[] = [];
  @Input() fromCurrency: string = '';
  @Input() toCurrency: string = '';
  @Input() isSimulated: boolean = false;

  @ViewChild('container', { static: true }) container!: ElementRef;

  width = 600;
  height = 200;

  // View Padding
  paddingTop = 15;
  paddingBottom = 25;
  paddingLeft = 45;
  paddingRight = 15;

  points: Point[] = [];
  strokePath = '';
  fillPath = '';

  gridLinesY: { y: number; value: number }[] = [];
  gridLinesX: { x: number; label: string }[] = [];

  hoveredPoint: Point | null = null;
  tooltipLeft = 0;
  tooltipTop = 0;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] || changes['fromCurrency'] || changes['toCurrency']) {
      this.generateCoordinates();
    }
  }

  private generateCoordinates(): void {
    if (!this.data || this.data.length === 0) {
      this.points = [];
      this.strokePath = '';
      this.fillPath = '';
      this.gridLinesY = [];
      this.gridLinesX = [];
      return;
    }

    const rates = this.data.map(d => d.rate);
    const minRate = Math.min(...rates);
    const maxRate = Math.max(...rates);

    // Padding rate scale
    const rateRange = maxRate - minRate;
    const paddingMultiplier = 0.1; // 10% padding top/bottom
    const minY = minRate - (rateRange === 0 ? minRate * 0.1 : rateRange * paddingMultiplier);
    const maxY = maxRate + (rateRange === 0 ? minRate * 0.1 : rateRange * paddingMultiplier);

    const plotWidth = this.width - this.paddingLeft - this.paddingRight;
    const plotHeight = this.height - this.paddingTop - this.paddingBottom;

    // Map data points to SVG coordinates
    this.points = this.data.map((d, index) => {
      const x = this.paddingLeft + (index / (this.data.length - 1)) * plotWidth;
      const y = this.paddingTop + plotHeight - ((d.rate - minY) / (maxY - minY)) * plotHeight;
      
      // Parse date to format: DD/MM
      const dateParts = d.date.split('-');
      const formattedDate = dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}` : d.date;

      return {
        x,
        y,
        date: d.date,
        rate: d.rate,
        formattedDate
      };
    });

    // Build SVG paths
    if (this.points.length > 0) {
      // Stroke path (line)
      this.strokePath = this.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

      // Fill path (area)
      const firstX = this.points[0].x.toFixed(1);
      const lastX = this.points[this.points.length - 1].x.toFixed(1);
      const bottomY = (this.height - this.paddingBottom).toFixed(1);
      this.fillPath = `M ${firstX} ${bottomY} ` + 
                     this.points.map(p => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + 
                     ` L ${lastX} ${bottomY} Z`;
    }

    // Generate grid lines (3 Y-axis reference lines)
    this.gridLinesY = [];
    const gridCountY = 3;
    for (let i = 0; i < gridCountY; i++) {
      const val = minY + (i / (gridCountY - 1)) * (maxY - minY);
      const y = this.paddingTop + plotHeight - (i / (gridCountY - 1)) * plotHeight;
      this.gridLinesY.push({ y, value: val });
    }

    // Generate X-axis grid lines (4 labels: start, 1/3, 2/3, end)
    this.gridLinesX = [];
    const step = Math.floor(this.points.length / 3);
    const indicesX = [0, step, step * 2, this.points.length - 1].filter((idx) => idx < this.points.length);
    // filter duplicates just in case
    const uniqueIndicesX = Array.from(new Set(indicesX));

    uniqueIndicesX.forEach(idx => {
      const p = this.points[idx];
      this.gridLinesX.push({
        x: p.x,
        label: p.formattedDate
      });
    });
  }

  onMouseMove(event: MouseEvent): void {
    if (this.points.length === 0) return;

    // Get cursor position relative to SVG bounding box
    const svgElement = event.currentTarget as SVGElement;
    const rect = svgElement.getBoundingClientRect();
    const mouseX = ((event.clientX - rect.left) / rect.width) * this.width;

    // Find the closest point on the X axis
    let closestPoint = this.points[0];
    let minDistance = Math.abs(mouseX - closestPoint.x);

    for (let i = 1; i < this.points.length; i++) {
      const dist = Math.abs(mouseX - this.points[i].x);
      if (dist < minDistance) {
        minDistance = dist;
        closestPoint = this.points[i];
      }
    }

    this.hoveredPoint = closestPoint;

    // Position tooltip relative to container element
    const containerRect = this.container.nativeElement.getBoundingClientRect();
    
    // Scale mouse position back to container pixels
    const scaleX = containerRect.width / this.width;
    const scaleY = containerRect.height / this.height;
    
    // The wrapper offset height might be different than the svg viewbox height
    const wrapperElement = svgElement.parentElement;
    if (wrapperElement) {
      const wrapperRect = wrapperElement.getBoundingClientRect();
      const relativeX = ((closestPoint.x - this.paddingLeft) / (this.width - this.paddingLeft - this.paddingRight)) * (wrapperRect.width - (this.paddingLeft + this.paddingRight) * (wrapperRect.width / this.width)) + this.paddingLeft * (wrapperRect.width / this.width);
      const relativeY = (closestPoint.y / this.height) * wrapperRect.height;
      
      this.tooltipLeft = relativeX;
      this.tooltipTop = relativeY - 8;
    }
  }

  clearTooltip(): void {
    this.hoveredPoint = null;
  }
}
