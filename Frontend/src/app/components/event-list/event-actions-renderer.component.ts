import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';

@Component({
  selector: 'app-event-actions-renderer',
  template: `
    <div class="actions-container">
      <button (click)="onEdit()" title="Edit" class="action-btn edit-btn">
        <img src="/assets/icons/edit.svg" alt="Edit" width="20" height="20"/>
      </button>
      <button (click)="onDelete()" title="Delete" class="action-btn delete-btn">
        <img src="/assets/icons/delete.svg" alt="Delete" width="20" height="20"/>
      </button>
    </div>
  `,
  styles: [`
    .actions-container {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .action-btn {
      background: none;
      border: none;
      cursor: pointer;
      padding: 6px;
      border-radius: 4px;
      transition: background-color 0.2s;
      min-width: 32px;
      min-height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .action-btn:hover {
      background-color: #f0f0f0;
    }

    .edit-btn:hover {
      background-color: #e3f2fd;
    }

    .delete-btn:hover {
      background-color: #ffebee;
    }

    /* Make buttons slightly larger on mobile for better touch targets */
    @media (max-width: 768px) {
      .action-btn {
        padding: 8px;
        min-width: 36px;
        min-height: 36px;
      }
      
      .action-btn img {
        width: 18px;
        height: 18px;
      }
    }
  `]
})
export class EventActionsRendererComponent implements ICellRendererAngularComp {
  params: any;

  agInit(params: any): void {
    this.params = params;
  }

  refresh(params: any): boolean {
    this.params = params;
    return true;
  }

  onEdit() {
    if (this.params.onEdit) {
      this.params.onEdit(this.params.data);
    }
  }

  onDelete() {
    if (this.params.onDelete) {
      this.params.onDelete(this.params.data.id);
    }
  }
} 