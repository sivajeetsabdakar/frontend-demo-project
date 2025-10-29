import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/environment';

export interface Event {
  id: number;
  date: string;
  eventName: string;
  location: string;
  // Add more fields as needed
}

export interface EventFormPayload {
  date: string;
  day: string;
  location: string;
  eventType: string;
  eventName: string;
  description?: string;
  eventGenre?: string;
  activityCategory?: string;
  visitorCategory: string;
  institution?: string;
  footfall?: number;
  id?: number
}

@Injectable({ providedIn: 'root' })
export class EventService {
    private apiUrl = environment.apiUrl + '/api/events';
  //private apiUrl = '/api/events/GetEvents';

  constructor(private http: HttpClient) {}

  getEvents(): Observable<Event[]> {
    return this.http.get<Event[]>(`${this.apiUrl}`);
  }
 createEvent(event: EventFormPayload): Observable<any> {
    return this.http.post<any>(this.apiUrl, event);
  }
  deleteEvent(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
  getEventById(id: number): Observable<EventFormPayload> {
  return this.http.get<EventFormPayload>(`${this.apiUrl}/${id}`);
}

updateEvent(id: number, payload: EventFormPayload): Observable<any> {
  return this.http.put(`${this.apiUrl}/${id}`, payload);
}

  getEventTypes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/event-types`);
  }

  getActivityCategories(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/activity-categories`);
  }

  getEventGenres(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/event-genres`);
  }

  getVisitorCategories(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/visitor-categories`);
  }

  getLocations(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/locations`);
  }
}
