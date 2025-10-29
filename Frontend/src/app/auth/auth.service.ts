import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser }              from '@angular/common';
import { HttpClient }                     from '@angular/common/http';
import { tap }                            from 'rxjs/operators';
import { Observable }                     from 'rxjs';
import { environment }                    from '../../enviroments/environment';
import { JwtHelperService } from '@auth0/angular-jwt';



interface LoginResponse { token: string; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/api/auth`;
  private isBrowser: boolean;
  private jwtHelper = new JwtHelperService();

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/login`, { username, password })
      .pipe(
        tap(res => {
          if (this.isBrowser) {
            localStorage.setItem('jwt', res.token);
          }
        })
      );
  }

  logout(): void {
    if (this.isBrowser) {
      localStorage.removeItem('jwt');
    }
  }

  get token(): string | null {
    return this.isBrowser ? localStorage.getItem('jwt') : null;
  }

  get isLoggedIn(): boolean {
    return this.isBrowser && !!this.token;
  }
  
}
