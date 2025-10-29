// NotificationService: Use this service to trigger notifications from anywhere in the app.
// Example: this.notificationService.show('Message', 'success');
// Types: 'success', 'error', 'warning', 'attention'
// Severity levels: 1-4 (1=success, 2=warning, 3=attention, 4=error)
// Notifications auto-dismiss after 3 seconds by default, or custom duration.
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type NotificationType = 'success' | 'error' | 'warning' | 'attention';

export interface Notification {
  id: number;
  message: string;
  type: NotificationType;
  duration?: number; // Duration in milliseconds
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  notifications$ = this.notificationsSubject.asObservable();
  private counter = 0;

  show(message: string, type: NotificationType = 'attention', duration?: number) {
    const id = ++this.counter;
    const notification: Notification = { id, message, type, duration };
    const current = this.notificationsSubject.value;
    this.notificationsSubject.next([...current, notification]);
    // Removed setTimeout for auto-dismiss; now handled by component for pause/resume support
  }

  showWithSeverity(message: string, severity: number, duration?: number) {
    const type = this.mapSeverityToType(severity);
    this.show(message, type, duration);
  }

  private mapSeverityToType(severity: number): NotificationType {
    switch (severity) {
      case 1:
        return 'success';
      case 2:
        return 'warning';
      case 3:
        return 'attention';
      case 4:
        return 'error';
      default:
        return 'attention';
    }
  }

  dismiss(id: number) {
    this.notificationsSubject.next(
      this.notificationsSubject.value.filter(n => n.id !== id)
    );
  }
} 