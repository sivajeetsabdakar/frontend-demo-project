import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../enviroments/environment';
import * as XLSX from 'xlsx';

export interface DashboardFilter {
  category: string;
  chartId: string;
  value?: any;
  point?: any;
}

export interface InteractiveChartData {
  id: string;
  title: string;
  data: any[];
  filteredData?: any[];
  isFiltered: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private currentFilter = new BehaviorSubject<DashboardFilter | null>(null);
  private chartData = new BehaviorSubject<InteractiveChartData[]>([]);

  constructor(private http: HttpClient) {}

  // Get current filter as observable
  getCurrentFilter(): Observable<DashboardFilter | null> {
    return this.currentFilter.asObservable();
  }

  // Get chart data as observable
  getChartData(): Observable<InteractiveChartData[]> {
    return this.chartData.asObservable();
  }

  // Apply filter to all charts
  applyFilter(filter: DashboardFilter): void {
    this.currentFilter.next(filter);
    
    // Update chart data with filter
    const currentData = this.chartData.value;
    const updatedData = currentData.map(chart => {
      if (chart.id !== filter.chartId) {
        // Apply filter to other charts
        const filteredData = this.filterDataByCategory(chart.data, filter.category);
        return {
          ...chart,
          filteredData,
          isFiltered: true
        };
      }
      return chart;
    });
    
    this.chartData.next(updatedData);
  }

  // Clear all filters
  clearFilters(): void {
    this.currentFilter.next(null);
    
    const currentData = this.chartData.value;
    const updatedData = currentData.map(chart => ({
      ...chart,
      filteredData: undefined,
      isFiltered: false
    }));
    
    this.chartData.next(updatedData);
  }

  // Update chart data
  updateChartData(chartId: string, data: any[]): void {
    const currentData = this.chartData.value;
    const existingIndex = currentData.findIndex(chart => chart.id === chartId);
    
    if (existingIndex >= 0) {
      currentData[existingIndex] = {
        ...currentData[existingIndex],
        data
      };
    } else {
      currentData.push({
        id: chartId,
        title: '',
        data,
        isFiltered: false
      });
    }
    
    this.chartData.next([...currentData]);
  }

  // Filter data by category
  private filterDataByCategory(data: any[], category: string): any[] {
    return data.filter(item => {
      // Check if item has the category property
      if (item.category) {
        return item.category === category;
      }
      // Check if item has a Categories property (for table data)
      if (item.Categories) {
        return item.Categories === category;
      }
      // Check if item has a month property (for trend data)
      if (item.month) {
        return item.month === category;
      }
      return false;
    });
  }

  // Get drill-down data for a specific category
  getDrillDownData(category: string, dataType: string): any[] {
    // This would typically fetch more detailed data from the backend
    // For now, return mock drill-down data
    switch (dataType) {
      case 'monthly':
        return [
          { week: 'Week 1', value: Math.floor(Math.random() * 100) },
          { week: 'Week 2', value: Math.floor(Math.random() * 100) },
          { week: 'Week 3', value: Math.floor(Math.random() * 100) },
          { week: 'Week 4', value: Math.floor(Math.random() * 100) }
        ];
      case 'category':
        return [
          { subcategory: 'Sub A', value: Math.floor(Math.random() * 100) },
          { subcategory: 'Sub B', value: Math.floor(Math.random() * 100) },
          { subcategory: 'Sub C', value: Math.floor(Math.random() * 100) }
        ];
      default:
        return [];
    }
  }

  // Export dashboard data
  exportDashboardData(eventType: string): void {
    // Call backend to get CSV data
    this.http.get(`${environment.apiUrl}/api/events/export/${eventType}`, { responseType: 'text' })
      .subscribe({
        next: (csvData: string) => {
          // Convert CSV to Excel
          this.convertCsvToExcel(csvData, eventType);
        },
        error: (error) => {
          console.error('Error exporting data:', error);
          // Fallback: try to export current chart data
          this.exportCurrentChartData(eventType);
        }
      });
  }

  private convertCsvToExcel(csvData: string, eventType: string): void {
    try {
      // Parse CSV data
      const lines = csvData.split('\n');
      const headers = lines[0].split(',').map(h => h.trim());
      const data = lines.slice(1).filter(line => line.trim()).map(line => {
        const values = line.split(',').map(v => v.trim());
        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });
        return row;
      });

      // Create workbook and worksheet
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(data);

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Events');

      // Generate filename
      const eventTypeLabel = eventType.replace(/-/g, ' ').replace(/_/g, ' ');
      const fileName = `${eventTypeLabel}_Events_${new Date().toISOString().split('T')[0]}.xlsx`;

      // Write to file
      XLSX.writeFile(workbook, fileName);
    } catch (error) {
      console.error('Error converting CSV to Excel:', error);
      // Fallback: download as CSV
      this.downloadAsCsv(csvData, eventType);
    }
  }

  private downloadAsCsv(csvData: string, eventType: string): void {
    const eventTypeLabel = eventType.replace(/-/g, ' ').replace(/_/g, ' ');
    const fileName = `${eventTypeLabel}_Events_${new Date().toISOString().split('T')[0]}.csv`;
    
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  private exportCurrentChartData(eventType: string): void {
    const currentData = this.chartData.value;
    const filter = this.currentFilter.value;
    
    // Create export data from current chart data
    const exportData = {
      timestamp: new Date().toISOString(),
      eventType: eventType,
      filter: filter,
      charts: currentData.map(chart => ({
        id: chart.id,
        title: chart.title,
        data: chart.isFiltered ? chart.filteredData : chart.data
      }))
    };
    
    // Convert to Excel
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet([exportData]);
    
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Dashboard Data');
    
    const fileName = `${eventType}_Dashboard_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  }
} 