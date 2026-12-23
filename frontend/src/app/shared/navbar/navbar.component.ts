import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { KazanovaLogoComponent } from '../logo/kazanova-logo.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, KazanovaLogoComponent],
  template: `
    <header class="navbar">
      <div class="container navbar-inner">
        <a routerLink="/" class="brand-link" aria-label="KazaNova Accueil">
          <app-kazanova-logo />
        </a>

        <nav class="nav-links">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Accueil</a>
          <a routerLink="/biens" [queryParams]="{ typeTransaction: 'VENTE' }">Acheter</a>
          <a routerLink="/biens" [queryParams]="{ typeTransaction: 'LOCATION' }">Louer</a>
          @if (auth.isAgent() || auth.isAdmin()) {
            <a routerLink="/agent/biens" routerLinkActive="active">Mes biens</a>
          }
          @if (auth.isLoggedIn()) {
            <a routerLink="/profil" routerLinkActive="active">Mon profil</a>
          }
          @if (auth.isAdmin()) {
            <a routerLink="/admin/biens" routerLinkActive="active">Modération</a>
            <a routerLink="/admin/utilisateurs" routerLinkActive="active">Utilisateurs</a>
          }
        </nav>

        <div class="nav-actions">
          <a routerLink="/profil" class="icon-btn" title="Mes favoris & espace">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </a>

          @if (auth.currentUser(); as user) {
            <a [routerLink]="auth.isAdmin() ? '/admin/utilisateurs' : '/profil'" class="user-chip">
              <span class="user-name">{{ user.prenom }}</span>
              <span class="badge" [ngClass]="'badge-' + user.role.toLowerCase()">{{ user.role }}</span>
            </a>
            <button type="button" class="btn btn-outline btn-sm" (click)="auth.logout()">
              Déconnexion
            </button>
          } @else {
            <a routerLink="/login" class="btn btn-primary pro-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              <span>Espace professionnel</span>
            </a>
          }
        </div>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      background: #ffffff;
      border-bottom: 1px solid var(--kz-stone-100);
      position: sticky;
      top: 0;
      z-index: 50;
    }
    .navbar-inner {
      height: 78px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 2rem;
    }
    .nav-links a {
      position: relative;
      font-size: 0.92rem;
      font-weight: 500;
      color: var(--kz-stone-600);
      padding: 0.45rem 0;
      transition: color 0.15s ease;
    }
    .nav-links a:hover,
    .nav-links a.active {
      color: var(--kz-wine);
      font-weight: 600;
    }
    .nav-links a.active::after {
      content: '';
      position: absolute;
      left: 0;
      bottom: -2px;
      width: 24px;
      height: 2px;
      background: var(--kz-gold);
    }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }
    .icon-btn {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      color: var(--kz-stone-600);
      transition: background 0.15s ease, color 0.15s ease;
    }
    .icon-btn:hover {
      background: var(--kz-cream);
      color: var(--kz-wine);
    }
    .pro-btn {
      padding: 0.65rem 1.2rem;
      font-size: 0.88rem;
      border-radius: 8px;
    }
    .user-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.32rem 0.75rem;
      background: var(--kz-ivory);
      border: 1px solid var(--kz-stone-200);
      border-radius: 999px;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--kz-ink);
    }
    @media (max-width: 960px) {
      .nav-links { display: none; }
    }
  `]
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
}
