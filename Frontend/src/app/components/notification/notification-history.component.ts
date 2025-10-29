import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { AiNotificationService, AiNotificationItem } from '../../services/ai-notification.service';

@Component({
  selector: 'app-notification-history',
  templateUrl: './notification-history.component.html',
  styleUrls: ['./notification-history.component.css']
})
export class NotificationHistoryComponent implements OnInit, OnChanges {
  @Input() currentEventType: string = '';
  @Input() currentEventLabel: string = '';

  isDropdownOpen = false;
  notificationHistory: AiNotificationItem[] = [];
  hasNotifications = false;

  constructor(private aiNotificationService: AiNotificationService) {}

  ngOnInit() {
    this.loadNotificationHistory();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['currentEventType'] || changes['currentEventLabel']) {
      this.loadNotificationHistory();
    }
  }

  loadNotificationHistory() {
    const storedNotifications = this.aiNotificationService.getStoredNotifications();
    if (storedNotifications && this.currentEventType) {
      // Filter notifications for the current event type
      this.notificationHistory = storedNotifications.notifications.filter(
        notification => notification.eventType === this.currentEventType
      );
      this.hasNotifications = this.notificationHistory.length > 0;
    } else {
      this.notificationHistory = [];
      this.hasNotifications = false;
    }
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  closeDropdown() {
    this.isDropdownOpen = false;
  }

  getSeverityClass(severity: number): string {
    switch (severity) {
      case 1: return 'success';
      case 2: return 'warning';
      case 3: return 'attention';
      case 4: return 'error';
      default: return 'success';
    }
  }

  getSeverityIcon(severity: number): string {
    switch (severity) {
      case 1: return 'check_circle';
      case 2: return 'warning';
      case 3: return 'info';
      case 4: return 'error';
      default: return 'check_circle';
    }
  }

  formatMessage(message: string): string {
    // Convert **text** to <strong>text</strong> for bold
    let formattedMessage = message.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formattedMessage = formattedMessage.replace(/\*(.*?)\*/g, '<strong>$1</strong>');
    
    // Add line breaks for : ; or .
    formattedMessage = formattedMessage.replace(/([:;.])/g, '$1<br>');
    
    return formattedMessage;
  }
} 