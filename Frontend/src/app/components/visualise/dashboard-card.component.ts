import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-dashboard-card',
  template: `
    <div class="dashboard-card" [class.filtered]="filtered">
      <div class="dashboard-card-title">{{ title }}</div>
      <div class="dashboard-card-value">{{ value }}</div>
      <div class="dashboard-card-subtitle" *ngIf="subtitle">{{ subtitle }}</div>
      <div class="filter-badge" *ngIf="filtered">
        <mat-icon>filter_alt</mat-icon>
      </div>
    </div>
  `,
  styleUrls: ['./dashboard-card.component.css']
})
export class DashboardCardComponent {
  @Input() title!: string;
  @Input() value!: string | number;
  @Input() subtitle?: string;
  @Input() filtered?: boolean;
} 