import { Component, OnInit, OnDestroy } from '@angular/core';
import { NotificationService, Notification, NotificationType } from './notification.service';

@Component({
  selector: 'app-notification',
  templateUrl: './notification.component.html',
  styleUrls: ['./notification.component.css']
})
export class NotificationComponent implements OnInit, OnDestroy {
  notifications: Notification[] = [];
  private timers: Map<number, { timeout: any, remaining: number, start: number }> = new Map();
  private defaultDuration = 3000;
  hoveredId: number | null = null;

  constructor(private notificationService: NotificationService) {}

  ngOnInit() {
    this.notificationService.notifications$.subscribe((notifications) => {
      // Add new notifications and start timers
      notifications.forEach(notif => {
        if (!this.timers.has(notif.id)) {
          const duration = notif.duration || this.defaultDuration;
          this.startTimer(notif.id, duration);
        }
      });
      // Remove timers for dismissed notifications
      this.timers.forEach((_, id) => {
        if (!notifications.find(n => n.id === id)) {
          this.clearTimer(id);
        }
      });
      this.notifications = notifications;
    });
  }

  ngOnDestroy() {
    this.timers.forEach((_, id) => this.clearTimer(id));
  }

  startTimer(id: number, duration: number) {
    this.clearTimer(id);
    const start = Date.now();
    const timeout = setTimeout(() => {
      this.notificationService.dismiss(id);
    }, duration);
    this.timers.set(id, { timeout, remaining: duration, start });
  }

  pauseTimer(id: number) {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer.timeout);
      timer.remaining -= Date.now() - timer.start;
    }
  }

  resumeTimer(id: number) {
    const timer = this.timers.get(id);
    if (timer && timer.remaining > 0) {
      this.startTimer(id, timer.remaining);
    }
  }

  clearTimer(id: number) {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer.timeout);
      this.timers.delete(id);
    }
  }

  trackById(index: number, notif: Notification) {
    return notif.id;
  }

  formatMessage(message: string): string {
    if (!message) return '';
    
    let formattedMessage = message;
    
    // Convert **text** to <strong>text</strong> for bold
    formattedMessage = formattedMessage.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formattedMessage = formattedMessage.replace(/\*(.*?)\*/g, '<strong>$1</strong>');
    
    // Add line breaks for : ; or .
    formattedMessage = formattedMessage.replace(/([:;.])/g, '$1<br>');
    
    return formattedMessage;
  }

  onHover(id: number) {
    this.hoveredId = id;
  }

  onLeave(id: number) {
    this.hoveredId = null;
  }

  truncateToFirstSentence(message: string): string {
    if (!message) return '';
    const match = message.match(/([.!?])\s/);
    if (match) {
      const endIdx = message.indexOf(match[0]) + 1;
      return message.slice(0, endIdx).trim();
    }
    return message.trim();
  }
} 