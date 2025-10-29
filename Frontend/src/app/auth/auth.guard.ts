import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { CanActivate, Router }             from '@angular/router';
import { isPlatformBrowser }               from '@angular/common';
import { AuthService }                     from './auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  private isBrowser: boolean;

  constructor(
    private auth: AuthService,
    private router: Router,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  canActivate(): boolean {
    if (!this.isBrowser) {
      return true;
    }

    if (this.auth.isLoggedIn) {
      return true;
    }
    this.router.navigate(['/auth/login']);
    return false;
  }
}
