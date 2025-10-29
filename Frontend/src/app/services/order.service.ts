import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { OrderItem } from '../models/order-item.model';
import { Order } from '../models/order';
import { environment } from '../../enviroments/environment';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private apiUrl = environment.apiUrl + '/api/orders';

  constructor(private http: HttpClient) {}

  getAllOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.apiUrl);
  }

  placeOrder(orderItems: OrderItem[]): Observable<any> {
    return this.http.post<any>(this.apiUrl, orderItems);
  }

  cancelOrder(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/cancel/${id}`);
  }
}
