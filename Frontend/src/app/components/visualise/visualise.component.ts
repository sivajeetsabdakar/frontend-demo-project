import { Component, OnInit, AfterViewInit, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../enviroments/environment';
import { isPlatformBrowser } from '@angular/common';
import * as Highcharts from 'highcharts';
import { DashboardService, DashboardFilter } from '../../services/dashboard.service';
import { AiNotificationService } from '../../services/ai-notification.service';
import { NotificationService } from '../notification/notification.service';
import { AppComponent } from '../../app.component';

@Component({
  selector: 'app-visualise',
  templateUrl: './visualise.component.html',
  styleUrls: ['./visualise.component.css']
})
export class VisualiseComponent implements OnInit, AfterViewInit {
  eventViews = [
    { label: 'Weekly Off', value: 'weekly-off' },
    { label: 'Exhibition', value: 'exhibition' },
    { label: 'Talk', value: 'talk' },
    { label: 'Workshop', value: 'workshop' },
    { label: 'Walk', value: 'walk' },
    { label: 'Exhibition Closed', value: 'exhibition-closed' },
    { label: 'Performance', value: 'performance' },
    { label: 'Event', value: 'event' },
    { label: 'Event Private', value: 'event-private' },
    { label: 'Workshop External', value: 'workshop-external' },
    { label: 'Interactive Terrain', value: 'interactive-terrain' },
    { label: 'Art Passage', value: 'art-passage' },
    { label: 'Temporary Closed', value: 'temporary-closed' },
    { label: 'Holiday', value: 'holiday' },
    { label: 'Exhibition Event', value: 'exhibition-event' },
    { label: 'Institutional Visit', value: 'institutional-visit' },
  ];
  selectedView = this.eventViews[0].value;
  chartOptions: any | null = null;
  chart: any = null;
  isMenuOpen = true;
  Highcharts: typeof Highcharts = Highcharts;
  highchartsOptions: Highcharts.Options | null = null;

  dashboardKpis: { title: string, value: string | number, subtitle?: string }[] = [];
  dashboardCharts: { type: string, title: string, options: any }[] = [];
  dashboardTable: { columns: string[], rows: any[], totalLabel?: string, totalValue?: string | number } | null = null;
  
  // Store original data for filtering
  private originalEvents: any[] = [];
  public currentFilter: DashboardFilter | null = null;
  private isInitialLoad = true;
  private previousEventType: string = '';
  


  constructor(
    private http: HttpClient, 
    @Inject(PLATFORM_ID) private platformId: Object,
    private dashboardService: DashboardService,
    private aiNotificationService: AiNotificationService,
    private notificationService: NotificationService,
    private appComponent: AppComponent
  ) { }

  ngOnInit(): void {
    this.previousEventType = this.selectedView;
    this.onViewChange(this.selectedView);
  }

  ngAfterViewInit(): void {
    // Load AI notification after the page is rendered
    if (isPlatformBrowser(this.platformId)) {
      // Small delay to ensure page is fully rendered
      setTimeout(() => {
        this.appComponent.startAiAnalysis();
        
        // Mark initial load as complete (notification already shown in onViewChange)
        setTimeout(() => {
          this.isInitialLoad = false;
        }, 2000); // Wait for AI analysis to complete
      }, 100);
    }
    // Chart will be rendered after data is fetched
  }



  onViewChange(view: string) {
    // Check if this is a different event type or first load
    const isEventTypeChanged = this.previousEventType !== view;
    
    this.selectedView = view;
    this.fetchDashboardData(view);
    
    // Show notification only if event type changed or it's the first load
    if (isEventTypeChanged || this.isInitialLoad) {
      this.showNotificationForCurrentEventType();
    }
    
    // Update previous event type
    this.previousEventType = view;
  }

  onChartClick(event: DashboardFilter) {
    console.log('Chart clicked:', event);
    
    // Check if this is a clear filter event
    if (!event.category || event.category === '') {
      this.clearFilters();
      return;
    }
    
    this.currentFilter = event;
    this.applyFilterToDashboard(event);
  }

  clearFilters() {
    console.log('Clearing filters...');
    this.currentFilter = null;
    this.updateDashboardWithData(this.originalEvents);
  }

  exportDashboard() {
    this.dashboardService.exportDashboardData(this.selectedView);
  }

  public refreshNotifications() {
    // Clear old notifications and fetch new ones
    this.aiNotificationService.clearStoredNotifications();
    this.appComponent.startAiAnalysis();
    
    // Show notification after refresh
    setTimeout(() => {
      this.showNotificationForCurrentEventType();
    }, 3000);
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  fetchDashboardData(view: string) {
    this.http.get<any[]>(`${environment.apiUrl}/api/events/view/${view}`).subscribe({
      next: data => {
        // console.log(`Raw data for ${view}:`, data);
        // console.log(`Data length:`, data.length);
        
        // The backend already returns the correct data for this view
        // No need to filter by eventType since each endpoint returns specific data
        const events = data;
        
        // Store original data for filtering
        this.originalEvents = events;
        
        // Update dashboard with the data (wrap in setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError)
        setTimeout(() => {
          this.updateDashboardWithData(events);
        });
      },
      error: err => {
        console.error('ERROR', err);
      }
    });
  }

  private updateDashboardWithData(events: any[]) {
    const eventTypeLabel = this.eventViews.find(v => v.value === this.selectedView)?.label;
    
    // KPIs
    const totalFootfall = events.reduce((sum, e) => sum + (e.footfall || 0), 0);
    const count = events.length;
    const avgFootfall = count ? +(totalFootfall / count).toFixed(1) : 0;
    const maxFootfall = events.reduce((max, e) => Math.max(max, e.footfall || 0), 0);
    
    this.dashboardKpis = [
      { title: 'Total Footfall', value: totalFootfall },
      { title: `${eventTypeLabel} Conducted`, value: count },
      { title: 'Average Footfall', value: avgFootfall },
      { title: 'Max. Footfall', value: maxFootfall }
    ];

    // Footfall Trend by Month
    const monthMap: { [key: string]: number } = {};
    events.forEach(e => {
      const d = new Date(e.date);
      const month = d.toLocaleString('en-US', { month: 'short' });
      monthMap[month] = (monthMap[month] || 0) + (e.footfall || 0);
    });
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const trendData = months.map(m => ({ month: m, footfall: monthMap[m] || 0 }));

    // Footfall by Visitor Category
    const visitorMap: { [key: string]: number } = {};
    events.forEach(e => {
      const cat = e.visitorCategory || 'Unknown';
      visitorMap[cat] = (visitorMap[cat] || 0) + (e.footfall || 0);
    });
    const visitorData = Object.keys(visitorMap).map(cat => ({ category: cat, footfall: visitorMap[cat] }));

    // Footfall by EventGenre (Category)
    const genreMap: { [key: string]: number } = {};
    events.forEach(e => {
      const genre = e.eventGenre || 'Unknown';
      genreMap[genre] = (genreMap[genre] || 0) + (e.footfall || 0);
    });
    const genreData = Object.keys(genreMap).map(genre => ({ Categories: genre, 'Sum of Footfall': genreMap[genre] }));

    // Table
    const totalGenreFootfall = genreData.reduce((sum, row) => sum + row['Sum of Footfall'], 0);
    this.dashboardTable = {
      columns: ['Categories', 'Sum of Footfall'],
      rows: genreData,
      totalLabel: 'Total',
      totalValue: totalGenreFootfall
    };

    // Charts
    this.dashboardCharts = [
      {
        type: 'bar',
        title: `${eventTypeLabel} Footfall Trend`,
        options: {
          data: trendData,
          series: [{ type: 'bar', xKey: 'month', yKey: 'footfall', fill: '#009CFF', direction: 'vertical' }],
          axes: [
            { type: 'category', position: 'bottom', title: { text: 'Month' } },
            { type: 'number', position: 'left', title: { text: 'Sum of Footfall' } }
          ]
        }
      },
      {
        type: 'bar',
        title: 'Footfall by Visitor Category',
        options: {
          data: visitorData,
          series: [{ type: 'bar', xKey: 'category', yKey: 'footfall', fill: '#009CFF', direction: 'vertical' }],
          axes: [
            { type: 'category', position: 'bottom', title: { text: 'Visitor Category' } },
            { type: 'number', position: 'left', title: { text: 'Sum of Footfall' } }
          ]
        }
      }
    ];
  }

  private applyFilterToDashboard(filter: DashboardFilter) {
    let filteredEvents = [...this.originalEvents];

    // Apply filter based on category
    if (filter.category) {
      if (filter.chartId === 'chart-0') {
        // Filter by month (from trend chart)
        const selectedMonth = filter.category;
        filteredEvents = this.originalEvents.filter(e => {
          const d = new Date(e.date);
          const month = d.toLocaleString('en-US', { month: 'short' });
          return month === selectedMonth;
        });
      } else if (filter.chartId === 'chart-1') {
        // Filter by visitor category
        const selectedCategory = filter.category;
        filteredEvents = this.originalEvents.filter(e => {
          const cat = e.visitorCategory || 'Unknown';
          return cat === selectedCategory;
        });
      } else if (filter.chartId === 'category-chart') {
        // Filter by event genre
        const selectedGenre = filter.category;
        filteredEvents = this.originalEvents.filter(e => {
          const genre = e.eventGenre || 'Unknown';
          return genre === selectedGenre;
        });
      }
    }

    // Update dashboard with filtered data
    this.updateDashboardWithData(filteredEvents);
  }

  get selectedEventLabel(): string {
    return this.eventViews.find(v => v.value === this.selectedView)?.label || '';
  }

  private truncateToFirstSentence(message: string): string {
    if (!message) return '';
    // Find the first sentence-ending punctuation
    const match = message.match(/([.!?])\s/);
    if (match) {
      const endIdx = message.indexOf(match[0]) + 1;
      return message.slice(0, endIdx).trim();
    }
    // If no sentence-ending punctuation, return the whole message
    return message.trim();
  }

  private showNotificationForCurrentEventType() {
    // Add 300ms delay before showing stored notifications
    setTimeout(() => {
      // Check if we have stored notifications
      const storedNotifications = this.aiNotificationService.getStoredNotifications();
      if (storedNotifications) {
        const notification = this.aiNotificationService.getNotificationForEventType(this.selectedView);
        if (notification) {
          // Pass the full message to the notification service, show for 10 seconds
          this.notificationService.showWithSeverity(
            notification.message,
            notification.severity,
            10000 // 10 seconds
          );
        }
        // No else clause - don't show generic notification if no AI notification exists
      }
      // No else clause - don't show generic notification if no stored notifications exist
    }, 1600);
  }
} 