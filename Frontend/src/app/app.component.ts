import { Component }   from '@angular/core';
import { Router }      from '@angular/router';
import { AuthService } from './auth/auth.service';
import { NotificationService, NotificationType } from './components/notification/notification.service';
import { AiNotificationService } from './services/ai-notification.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: [ './app.component.css' ]
})
export class AppComponent {
  isMobileMenuOpen = false;
  isAiAnalysisLoading = false;

  constructor(
    public auth: AuthService,
    private router: Router,
    private notificationService: NotificationService,
    private aiNotificationService: AiNotificationService
  ) {}

  get isLoginPage(): boolean {
    // return this.router.url === '/auth/login' || this.router.url === '/add-event' || this.router.url === '/register' || this.router.url === '/events';
    return true; // Always 
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }

  logout(): void {
    // clear token
    this.auth.logout();                
    this.router.navigate(['/auth/login']);
  }

  showNotification(message: string, type: NotificationType) {
    this.notificationService.show(message, type);
  }

  startAiAnalysis() {
    this.isAiAnalysisLoading = true;
    this.aiNotificationService.getAiNotification().subscribe({
      next: (response) => {
        // Store notifications in local storage (handled by service)
        console.log('AI notifications received and stored');
        this.isAiAnalysisLoading = false;
      },
      error: (error) => {
        console.error('Error loading AI notifications:', error);
        this.notificationService.show('Dashboard loaded successfully!', 'success', 10000);
        this.isAiAnalysisLoading = false;
      },
      complete: () => {
        this.isAiAnalysisLoading = false;
      }
    });
  }

  // Method to show notification for specific event type
  showNotificationForEventType(eventType: string) {
    const notification = this.aiNotificationService.getNotificationForEventType(eventType);
    if (notification) {
      this.notificationService.showWithSeverity(
        notification.message, 
        notification.severity, 
        8000
      );
    }
  }
}
