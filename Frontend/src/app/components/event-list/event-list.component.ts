import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { ColDef } from 'ag-grid-community';
import { Router } from '@angular/router';
import { EventService } from '../../services/event.service';  // adjust path as needed
import { isPlatformBrowser } from '@angular/common';
import { EventActionsRendererComponent } from './event-actions-renderer.component';

@Component({
  selector: 'app-event-list',
  templateUrl: './event-list.component.html',
  styleUrls: ['./event-list.component.scss']
})
export class EventListComponent implements OnInit {
  rowData: any[] = [];
  isLoading = false;
  customLoadingTemplate = `
    <div class="ag-custom-loading-overlay">
      <div class="ag-custom-spinner"></div>
      <div class="ag-custom-loading-text">Loading events...</div>
    </div>
  `;
  private mobileColumnDefs: ColDef[] = [
    { field: 'id', headerName: 'ID', filter: true, width: 60, minWidth: 50, maxWidth: 80, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    { field: 'date', headerName: 'Date', filter: true, width: 90, minWidth: 80, maxWidth: 100, pinned: 'left', valueFormatter: params => {
      if (!params.value) return '';
      const d = new Date(params.value);
      if (isNaN(d.getTime())) return params.value;
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${day}-${month}-${year}`;
    }, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    { field: 'eventName', headerName: 'Event Name', filter: true, width: 150, minWidth: 120, maxWidth: 200, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    { field: 'location', headerName: 'Location', filter: true, width: 100, minWidth: 80, maxWidth: 120, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    { field: 'eventType', headerName: 'Type', filter: true, width: 100, minWidth: 80, maxWidth: 120, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    {
      headerName: 'Actions',
      field: 'actions',
      cellRenderer: EventActionsRendererComponent,
      cellRendererParams: {
        onEdit: (data: any) => this.onEdit(data),
        onDelete: (id: number) => this.onDelete(id)
      },
      minWidth: 80,
      maxWidth: 100,
      width: 80,
      suppressMovable: true,
      cellClass: 'ag-cell-wrap-text',
      autoHeight: true,
      hide: false
    }
  ];

  private desktopColumnDefs: ColDef[] = [
    { field: 'id', headerName: 'ID', filter: true, width: 80, minWidth: 60, maxWidth: 100, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    { field: 'date', headerName: 'Date', filter: true, width: 110, minWidth: 90, maxWidth: 120, pinned: 'left', valueFormatter: params => {
      if (!params.value) return '';
      const d = new Date(params.value);
      if (isNaN(d.getTime())) return params.value;
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${day}-${month}-${year}`;
    }, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    { field: 'day', headerName: 'Day', filter: true, width: 90, minWidth: 70, maxWidth: 100, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    { field: 'location', headerName: 'Location', filter: true, width: 120, minWidth: 100, maxWidth: 150, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    { field: 'eventType', headerName: 'Event Type', filter: true, width: 150, minWidth: 120, maxWidth: 180, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    { field: 'eventName', headerName: 'Event Name', filter: true, width: 150, minWidth: 120, maxWidth: 200, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    { field: 'description', headerName: 'Description', filter: true, width: 180, minWidth: 150, maxWidth: 250, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    { field: 'eventGenre', headerName: 'Event Genre', filter: true, width: 140, minWidth: 100, maxWidth: 160, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    { field: 'activityCategory', headerName: 'Activity Category', filter: true, width: 180, minWidth: 150, maxWidth: 220, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    { field: 'visitorCategory', headerName: 'Visitor Category', filter: true, width: 170, minWidth: 140, maxWidth: 200, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    { field: 'institution', headerName: 'Institution', filter: true, width: 120, minWidth: 100, maxWidth: 150, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    { field: 'footfall', headerName: 'Footfall', filter: true, width: 110, minWidth: 80, maxWidth: 120, cellClass: 'ag-cell-wrap-text', autoHeight: true, hide: false },
    {
      headerName: 'Actions',
      field: 'actions',
      cellRenderer: EventActionsRendererComponent,
      cellRendererParams: {
        onEdit: (data: any) => this.onEdit(data),
        onDelete: (id: number) => this.onDelete(id)
      },
      minWidth: 80,
      maxWidth: 120,
      width: 100,
      suppressMovable: true,
      cellClass: 'ag-cell-wrap-text',
      autoHeight: true,
      hide: false
    }
  ];

  columnDefs: ColDef[] = [];
  isBrowser: boolean;
  gridApi: any;
  gridColumnApi: any;
  isMobile = false;

  constructor(
    private eventService: EventService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    this.setupResponsiveColumns();
    this.loadEvents();
    
    // Listen for window resize events
    if (this.isBrowser) {
      window.addEventListener('resize', () => {
        this.handleResize();
      });
      this.handleResize(); // Initial check
    }
  }

  private setupResponsiveColumns(): void {
    this.columnDefs = this.isMobile ? this.mobileColumnDefs : this.desktopColumnDefs;
  }

  private handleResize(): void {
    const wasMobile = this.isMobile;
    this.isMobile = window.innerWidth <= 768;
    
    if (wasMobile !== this.isMobile) {
      this.setupResponsiveColumns();
      if (this.gridApi) {
        this.gridApi.setColumnDefs(this.columnDefs);
      }
    }
  }

  loadEvents(): void {
    if (this.gridApi) {
      this.gridApi.setGridOption('loading', true);
    }
    this.eventService.getEvents().subscribe({
      next: events => {
        this.rowData = events;
        if (this.gridApi) {
          this.gridApi.setGridOption('loading', false);
          if (events.length === 0) {
            this.gridApi.showNoRowsOverlay();
          }
        }
      },
      error: () => {
        if (this.gridApi) {
          this.gridApi.setGridOption('loading', false);
        }
      }
    });
  }

  onGridReady(params: any): void {
    this.gridApi = params.api;
    this.gridColumnApi = params.columnApi;

    // Restore state if available
    if (this.isBrowser) {
      const colState = localStorage.getItem('eventGridColState');
      if (colState && this.gridColumnApi?.applyColumnState) {
        this.gridColumnApi.applyColumnState({
          state: JSON.parse(colState),
          applyOrder: true,
        });
      }
    }

    // Listen for changes to save state
    if (this.gridColumnApi?.addEventListener) {
      this.gridColumnApi.addEventListener('columnMoved', this.saveColState.bind(this));
      this.gridColumnApi.addEventListener('columnResized', this.saveColState.bind(this));
    }

    // Robust event delegation for action buttons
    if (params.api?.addEventListener) {
      params.api.addEventListener('cellClicked', (event: any) => {
        if (event.colDef.field === 'actions') {
          let el = event.event.target;
          while (el && !el.dataset?.action && el !== event.event.currentTarget) {
            el = el.parentElement;
          }
          const action = el?.dataset?.action;
          if (action === 'edit') {
            this.onEdit(event.data);
          } else if (action === 'delete') {
            this.onDelete(event.data.id);
          }
        }
      });
    }
    // Set custom loading overlay with blue spinner
    this.gridApi.setGridOption('loading', true);
  }

  saveColState() {
    if (this.isBrowser && this.gridColumnApi) {
      const state = this.gridColumnApi.getColumnState();
      localStorage.setItem('eventGridColState', JSON.stringify(state));
    }
  }

  onEdit(event: any): void {
    this.router.navigate(['/edit-event', event.id]);
  }

  onDelete(id: number): void {
    if (confirm('Are you sure you want to delete this event?')) {
      this.eventService.deleteEvent(id).subscribe(() => {
        this.rowData = this.rowData.filter(e => e.id !== id);
      });
    }
  }

  onVisualise(): void {
    this.router.navigate(['/visualise']);
  }
}
