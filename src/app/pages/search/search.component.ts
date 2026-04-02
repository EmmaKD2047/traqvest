import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { MetricCardComponent } from '../../shared/metric-card/metric-card.component';
import { BadgeComponent } from '../../shared/badge/badge.component';
import { InputFieldComponent } from '../../shared/input-field/input-field.component';
import { PrimaryButtonComponent } from '../../shared/primary-button/primary-button.component';
import {
  StockService,
  StockData,
  ValuationData,
} from '../../services/stock.service';
import { GeneralComponentActivities } from '../../services/componentActivities';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { NgFor } from '@angular/common';
import { OutlineButtonComponent } from "../../shared/outline-button/outline-button.component";
import { ToastComponent } from "../../shared/toast/toast.component";

Chart.register(...registerables);

@Component({
  selector: 'app-search',
  imports: [
    MetricCardComponent,
    BadgeComponent,
    InputFieldComponent,
    PrimaryButtonComponent,
    NgFor,
    OutlineButtonComponent,
    ToastComponent
],
  templateUrl: './search.component.html',
  styleUrl: './search.component.css',
})
export class SearchComponent
  extends GeneralComponentActivities
  implements OnInit, AfterViewInit
{
  stockService = inject(StockService);
  stock: any | null = null;
  stockSearched: string = '';
  summary: ValuationData | null = null;
  loading = false;
  error: string | null = null;
  chartReady = false;
  activePeriod: '1M' | '3M' | '1Y' | '5Y' = '1Y';
  readonly periods: ('1M' | '3M' | '1Y' | '5Y')[] = ['1M', '3M', '1Y', '5Y'];

  private chart!: Chart<'line', number[], number>;
  private readonly periodSlice = {
    '1M': 22, // ~22 trading days
    '3M': 66, // ~66 trading days
    '1Y': 252, // ~252 trading days
    '5Y': 1260, // ~1260 trading days
  };

  readonly periodMap = {
    '1M': 'Past month',
    '3M': 'Past quarter',
    '1Y': 'Past year',
    '5Y': 'Past 5 years'
  }
  private fullHistory: number[] = [];

  @ViewChild('chartCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  ngOnInit() {
    // this.getSummary('AAPL');
    this.getStock('DIS');
  }

  ngAfterViewInit() {
    const ctx = this.canvasRef.nativeElement.getContext('2d')!;

    this.chart = new Chart<'line', number[], number>(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          {
            data: [], // ✅ start empty, not undefined
            borderColor: '#3B82F6',
            borderWidth: 2,
            backgroundColor: 'rgba(59,130,246,0.08)',
            fill: true,
            tension: 0.3,
            pointRadius: 0,
            pointHoverRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { mode: 'index', intersect: false },
        },
        scales: {
          x: { display: false, grid: { display: false } },
          y: { display: false, grid: { display: false } },
        },
      },
      plugins: [
        {
          id: 'endDot',
          afterDatasetsDraw(chart) {
            const { ctx } = chart;
            const meta = chart.getDatasetMeta(0);
            if (!meta.data.length) return;
            const last = meta.data[meta.data.length - 1];
            ctx.beginPath();
            ctx.arc(last.x, last.y, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#3B82F6';
            ctx.fill();
            ctx.closePath();
          },
        },
      ],
    });

    this.chartReady = true; // ✅ mark canvas as ready

    // ✅ if stock data already arrived before the canvas was ready, draw it now
    if (this.stock?.history?.length) {
      this.updateChart(this.stock.history);
    }
  }

  private updateChart(history: number[]) {
    if (!this.chart || !this.chartReady) return;
    this.chart.data.labels = history.map((_, i) => i);
    this.chart.data.datasets[0].data = history;
    this.chart.update();
  }

  getStock(symbol: string) {
    this.loading = true;
    this.error = null;

    this.stockService.getStock(symbol).subscribe({
      next: (data) => {
        this.stock = data;
        this.fullHistory = data.history;
        this.loading = false;
        this.setPeriod(this.activePeriod);
        console.log('Stock Data:', data);
      },
      error: (err) => {
        this.error = 'Failed to load stock data';
        this.loading = false;
        console.error(err);
      },
    });
  }

  getValueFromInputFieldAndSearchForStock(stock: any) {
    this.stockSearched = stock;
  }

  searchStock() {
    this.getStock(this.stockSearched)
  }

  setPeriod(period: '1M' | '3M' | '1Y' | '5Y') {
    this.activePeriod = period;
    const slice = this.periodSlice[period];
    const sliced = this.fullHistory.slice(-slice); // take last N points
    this.updateChart(sliced);
  }

  /**
   * Fetch full valuation summary for the loaded stock
   * Includes fair value, upside %, verdict, and metric scores
   */
  getSummary(symbol: string) {
    this.loading = true;
    this.error = null;
    this.stockService.getValuation(symbol).subscribe({
      next: (data) => {
        this.summary = data;
        this.loading = false;
        this.updateChart(data.history);
        console.log('Stock Summary:', this.summary);
      },
      error: (err) => {
        this.error = 'Failed to load stock summary';
        this.loading = false;
        console.error(err);
      },
    });
  }
}
