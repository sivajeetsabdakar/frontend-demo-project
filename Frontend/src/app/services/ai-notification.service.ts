import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timeout, catchError, of, map, tap } from 'rxjs';
import { environment } from '../../enviroments/environment';
import { isPlatformBrowser } from '@angular/common';

export interface AiNotificationResponse {
  notifications: AiNotificationItem[];
  totalCount: number;
}

export interface AiNotificationItem {
  eventType: string;
  eventTypeLabel: string;
  message: string;
  severity: number;
}

@Injectable({
  providedIn: 'root'
})
export class AiNotificationService {
  private isBrowser: boolean;

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  getAiNotification(): Observable<AiNotificationResponse> {
    return this.http.get<AiNotificationResponse>(`${environment.apiUrl}/api/notification/ai-notification`)
      .pipe(
        timeout(300000), // 5 minute timeout (300 seconds)
        tap(response => {
          // Store notifications in local storage
          this.storeNotificationsInLocalStorage(response);
        }),
        catchError(error => {
          console.error('AI notification request failed:', error);
          // Return a fallback notification
          return of({
            notifications: [{
              eventType: 'overall',
              eventTypeLabel: 'Overall',
              message: 'Dashboard loaded successfully!',
              severity: 1
            }],
            totalCount: 1
          });
        })
      );
  }

  private storeNotificationsInLocalStorage(response: AiNotificationResponse): void {
    if (!this.isBrowser) {
      return; // Don't use localStorage during SSR
    }
    
    try {
      const storageKey = 'ai_notifications';
      const timestamp = new Date().toISOString();
      const dataToStore = {
        notifications: response.notifications,
        totalCount: response.totalCount,
        timestamp: timestamp
      };
      localStorage.setItem(storageKey, JSON.stringify(dataToStore));
      console.log('Notifications stored in local storage:', dataToStore);
    } catch (error) {
      console.error('Failed to store notifications in local storage:', error);
    }
  }

  getStoredNotifications(): AiNotificationResponse | null {
    if (!this.isBrowser) {
      return null; // Don't use localStorage during SSR
    }
    
    try {
      const storageKey = 'ai_notifications';
      const storedData = localStorage.getItem(storageKey);
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        return parsedData as AiNotificationResponse;
      }
    } catch (error) {
      console.error('Failed to retrieve notifications from local storage:', error);
    }
    return null;
  }

  getNotificationForEventType(eventType: string): AiNotificationItem | null {
    const storedNotifications = this.getStoredNotifications();
    if (storedNotifications) {
      return storedNotifications.notifications.find(n => n.eventType === eventType) || null;
    }
    return null;
  }

  clearStoredNotifications(): void {
    if (!this.isBrowser) {
      return; // Don't use localStorage during SSR
    }
    
    try {
      localStorage.removeItem('ai_notifications');
      console.log('Notifications cleared from local storage');
    } catch (error) {
      console.error('Failed to clear notifications from local storage:', error);
    }
  }

  isNotificationsStored(): boolean {
    return this.getStoredNotifications() !== null;
  }

  getStoredNotificationsTimestamp(): string | null {
    const storedNotifications = this.getStoredNotifications();
    return storedNotifications ? (storedNotifications as any).timestamp || null : null;
  }


} 