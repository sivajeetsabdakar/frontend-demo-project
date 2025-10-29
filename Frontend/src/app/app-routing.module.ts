import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductComponent } from './components/product/product.component';
import { OrderComponent } from './components/order/order.component';
import { UserRegisterComponent } from './components/user/user-register.component';

import { EventFormComponent } from './components/events/event-form.component';
 import { EventListComponent } from './components/event-list/event-list.component';
//import { EventEditComponent } from './components/event-edit/event-edit.component'; 
import { LoginComponent } from './auth/login/login.component';
import { AuthGuard }      from './auth/auth.guard';
import { VisualiseComponent } from './components/visualise/visualise.component';

const routes: Routes = [
  { path: 'auth/login', component: LoginComponent },
  // { path: 'product',    component: ProductComponent, canActivate: [AuthGuard] },
  // { path: 'order',      component: OrderComponent,   canActivate: [AuthGuard] },
  {path:'add-event',component:EventFormComponent,  canActivate: [AuthGuard] },
    { path: 'events', component: EventListComponent , canActivate: [AuthGuard]},
  { path: 'edit-event/:id', component: EventFormComponent, canActivate: [AuthGuard] },
  { path: 'register', component: UserRegisterComponent },  
  { path: 'visualise', component: VisualiseComponent, canActivate: [AuthGuard] },

  
  { path: '', redirectTo: 'events', pathMatch: 'full' },
  { path: '**', redirectTo: 'events' },
  { path: '', redirectTo: '/add-event', pathMatch: 'full' }
  

  // { path: '', redirectTo: 'product', pathMatch: 'full' },
  // { path: '**', redirectTo: 'product' },
  // { path: '', redirectTo: '/products', pathMatch: 'full' },
  
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
