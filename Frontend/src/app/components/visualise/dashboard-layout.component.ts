import { Component, Input, AfterViewInit, OnChanges, SimpleChanges, ElementRef, Inject, PLATFORM_ID, Output, EventEmitter, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import * as Highcharts from 'highcharts';

@Component({
  selector: 'app-dashboard-layout',
  templateUrl: './dashboard-layout.component.html',
  styleUrls: ['./dashboard-layout.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardLayoutComponent implements AfterViewInit, OnChanges {
  @Input() kpis: { title: string, value: string | number, subtitle?: string }[] = [];
  @Input() charts: { type: string, title: string, options: any }[] = [];
  @Input() table: { columns: string[], rows: any[], totalLabel?: string, totalValue?: string | number } | null = null;
  @Input() activeFilter: { chartId: string, category: string } | null = null;
  @Input() onChartClickHandler?: (event: {chartId: string, point: any, category: string, value?: any}) => void;
  @Output() chartClick = new EventEmitter<{chartId: string, point: any, category: string, value?: any}>();
  @Output() clearFilterClick = new EventEmitter<void>();

  Highcharts: typeof Highcharts = Highcharts;
  highchartsOptions: Highcharts.Options[] = [];
  categoryBarOptions: Highcharts.Options | null = null;
  isBrowser: boolean = false;

  constructor(
    private el: ElementRef, 
    @Inject(PLATFORM_ID) private platformId: Object,
    private cdr: ChangeDetectorRef
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.prepareHighchartsOptions();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (isPlatformBrowser(this.platformId) && (changes['charts'] || changes['table'])) {
      // Use requestAnimationFrame to avoid ExpressionChangedAfterItHasBeenCheckedError
      requestAnimationFrame(() => {
        this.prepareHighchartsOptions();
        this.cdr.detectChanges();
      });
    }
  }

  prepareHighchartsOptions() {
    // Convert each chart to Highcharts options with enhanced interactivity
    this.highchartsOptions = this.charts.map((chart, index) => 
      this.convertToHighchartsOptions(chart, `chart-${index}`)
    );
    
    // Convert the bottom bar chart if table exists
    if (this.table?.rows) {
      this.categoryBarOptions = this.getCategoryBarOptions(this.table.rows, 'category-chart');
    } else {
      this.categoryBarOptions = null;
    }
  }

  convertToHighchartsOptions(chart: { type: string, title: string, options: any }, chartId: string): Highcharts.Options {
    const categories = chart.options.data.map((d: any) => d[chart.options.series[0].xKey]);
    const data = chart.options.data.map((d: any) => d[chart.options.series[0].yKey]);
    const component = this;
    
    return {
      chart: { 
        type: 'column'
      },
      title: { text: chart.title },
      xAxis: { 
        categories: categories, 
        title: { text: chart.options.axes[0].title.text },
        crosshair: true
      },
      yAxis: { 
        title: { text: chart.options.axes[1].title.text },
        crosshair: true
      },
      tooltip: {
        shared: true,
        useHTML: true,
        formatter: function() {
          return `<b>${this.x}</b><br/>
                  <span style="color: ${this.color}">●</span> ${this.series.name}: <b>${this.y}</b>`;
        }
      },
      plotOptions: {
        column: {
          cursor: 'pointer',
          point: {
            events: {
              click: function(this: any) {
                // Emit click event for cross-chart filtering
                const event = {
                  chartId: chartId,
                  point: this,
                  category: this.category,
                  value: this.y
                };
                component.chartClick.emit(event);
                // Also trigger the parent component's chart click handler
                if (component.onChartClickHandler) {
                  component.onChartClickHandler(event);
                }
              }
            }
          }
        }
      },
      series: [{
        type: 'column',
        name: chart.options.axes[1].title.text,
        data: data,
        color: '#009CFF'
      }],
      credits: { enabled: false },
      responsive: {
        rules: [{
          condition: { maxWidth: 500 },
          chartOptions: {
            legend: { enabled: false }
          }
        }]
      }
    };
  }

  getCategoryBarOptions(rows: any[], chartId: string): Highcharts.Options {
    const categories = rows.map(r => r['Categories']);
    const data = rows.map(r => r['Sum of Footfall']);
    const component = this;
    
    return {
      chart: { 
        type: 'bar'
      },
      title: { text: 'Footfall by Genre' },
      xAxis: { 
        categories: categories, 
        title: { text: 'Categories' },
        crosshair: true
      },
      yAxis: { 
        title: { text: 'Sum of Footfall' },
        crosshair: true
      },
      tooltip: {
        shared: true,
        useHTML: true,
        formatter: function() {
          return `<b>${this.x}</b><br/>
                  <span style="color: ${this.color}">●</span> ${this.series.name}: <b>${this.y}</b>`;
        }
      },
              plotOptions: {
          bar: {
            cursor: 'pointer',
            point: {
              events: {
                click: function(this: any) {
                  // Emit click event for cross-chart filtering
                  component.chartClick.emit({
                    chartId: chartId,
                    point: this,
                    category: this.category,
                    value: this.y
                  });
                }
              }
            }
          }
        },
      series: [{
        type: 'bar',
        name: 'Sum of Footfall',
        data: data,
        color: '#009CFF'
      }],
      credits: { enabled: false },
      responsive: {
        rules: [{
          condition: { maxWidth: 500 },
          chartOptions: {
            legend: { enabled: false }
          }
        }]
      }
    };
  }

  onChartClick(event: {chartId: string, point: any, category: string, value?: any}) {
    this.chartClick.emit(event);
  }

  clearFilter() {
    console.log('Clear filter button clicked');
    this.clearFilterClick.emit();
  }
} 