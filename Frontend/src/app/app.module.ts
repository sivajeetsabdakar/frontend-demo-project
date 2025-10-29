import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
// Import components with correct path
import { ProductComponent } from './components/product/product.component';
import { OrderComponent } from './components/order/order.component';
import { LoginComponent } from './auth/login/login.component';

import { AuthService } from './auth/auth.service';
import { AuthGuard } from './auth/auth.guard';
import { TokenInterceptor } from './auth/token.interceptor';
import { UserRegisterComponent } from './components/user/user-register.component'
import { EventFormComponent } from './components/events/event-form.component'
import { EventListComponent } from './components/event-list/event-list.component'
import { AgGridModule } from 'ag-grid-angular';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
ModuleRegistry.registerModules([AllCommunityModule]);
import { EventActionsRendererComponent } from './components/event-list/event-actions-renderer.component';
import { VisualiseComponent } from './components/visualise/visualise.component';
import { DashboardCardComponent } from './components/visualise/dashboard-card.component';
import { DashboardLayoutComponent } from './components/visualise/dashboard-layout.component';
import { NotificationComponent } from './components/notification/notification.component';
import { NotificationHistoryComponent } from './components/notification/notification-history.component';
import { ClickOutsideDirective } from './directives/click-outside.directive';
import { HighchartsChartModule } from 'highcharts-angular';

// Angular Material modules
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card'
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';


@NgModule({
  declarations: [
    AppComponent,
    ProductComponent,
    OrderComponent,
    LoginComponent,
    UserRegisterComponent,
    EventFormComponent,
    EventListComponent,
    EventActionsRendererComponent,
    VisualiseComponent,
    DashboardCardComponent,
    DashboardLayoutComponent,
    NotificationComponent,
    NotificationHistoryComponent,
    ClickOutsideDirective
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
     MatTableModule,
  MatButtonModule,
  MatIconModule,
  AgGridModule,
   MatInputModule,
    MatFormFieldModule,
    MatCardModule,
    MatSelectModule,
    MatOptionModule,
    MatSidenavModule,
    MatListModule,
    MatDatepickerModule,
    MatNativeDateModule,
    HighchartsChartModule,
    MatProgressSpinnerModule
  ],
  providers: [
    AuthService,
    AuthGuard,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: TokenInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }