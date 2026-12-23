import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar/navbar.component';
import { KazanovaLogoComponent } from './shared/logo/kazanova-logo.component';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, NavbarComponent, KazanovaLogoComponent],
  template: `
    <app-navbar />
    <main class="main-content">
      <router-outlet />
    </main>
    <footer class="footer">
      <div class="container footer-grid">
        <div>
          <app-kazanova-logo />
        </div>

        <p class="footer-tagline">
          Votre nouvelle vie commence par une belle rencontre. Trouvons votre prochaine adresse.
        </p>

        <div class="footer-links">
          <a [routerLink]="auth.isAgent() || auth.isAdmin() ? '/agent/biens' : '/login'" class="footer-link">
            Espace agent <span>↗</span>
          </a>
          <a [routerLink]="auth.isAdmin() ? '/admin/biens' : '/login'" class="footer-link">
            Administration <span>↗</span>
          </a>
        </div>
      </div>

      <div class="container footer-bottom">
        <span>© 2026 KazaNova Immobilier. Tous droits réservés.</span>
        <span>Plateforme Microservices · Équipe Softway · 4SSA4 ESPRIT</span>
      </div>
    </footer>
  `,
  styles: [`
    :host {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .main-content {
      flex: 1;
    }
    .footer {
      background: #ffffff;
      border-top: 1px solid var(--kz-stone-100);
      padding: 3rem 0 1.6rem;
    }
    .footer-grid {
      display: grid;
      grid-template-columns: 1fr 1.4fr auto;
      align-items: center;
      gap: 2rem;
      padding-bottom: 2.2rem;
    }
    .footer-tagline {
      color: var(--kz-stone-500);
      font-size: 0.92rem;
      max-width: 360px;
      margin: 0 auto;
      line-height: 1.65;
    }
    .footer-links {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      text-align: right;
    }
    .footer-link {
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--kz-wine);
      transition: opacity 0.15s ease;
    }
    .footer-link:hover {
      opacity: 0.75;
    }
    .footer-bottom {
      border-top: 1px solid var(--kz-stone-100);
      padding-top: 1.25rem;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.75rem;
      font-size: 0.8rem;
      color: var(--kz-stone-500);
    }
    @media (max-width: 820px) {
      .footer-grid {
        grid-template-columns: 1fr;
        text-align: left;
      }
      .footer-tagline { margin: 0; }
      .footer-links { text-align: left; }
    }
  `]
})
export class AppComponent {
  readonly auth = inject(AuthService);
}
