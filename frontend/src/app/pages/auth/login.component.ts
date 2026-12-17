import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { KazanovaLogoComponent } from '../../shared/logo/kazanova-logo.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, KazanovaLogoComponent],
  template: `
    <div class="container auth-wrapper">
      <div class="card auth-card">
        <div class="auth-brand">
          <app-kazanova-logo [compact]="true" />
        </div>

        <div class="auth-header">
          <span class="eyebrow">ESPACE MEMBRE</span>
          <h1>Connexion</h1>
          <p>Accédez à votre espace Client, Agent ou Administration.</p>
        </div>

        @if (errorMessage()) {
          <div class="alert alert-error">{{ errorMessage() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="email">Adresse e-mail</label>
            <input id="email" type="email" class="form-control" formControlName="email" placeholder="vous@exemple.com" />
          </div>

          <div class="form-group">
            <label for="motDePasse">Mot de passe</label>
            <input id="motDePasse" type="password" class="form-control" formControlName="motDePasse" placeholder="••••••••" />
          </div>

          <button type="submit" class="btn btn-primary full-width" [disabled]="loading() || form.invalid">
            {{ loading() ? 'Connexion en cours...' : 'Se connecter →' }}
          </button>
        </form>

        <div class="auth-footer">
          <span>Pas encore de compte ?</span>
          <a routerLink="/register" class="link-wine">Créer un compte</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper {
      padding: 3.5rem 1.25rem 4.5rem;
      display: flex;
      justify-content: center;
    }
    .auth-card {
      width: 100%;
      max-width: 450px;
      padding: 2.25rem;
    }
    .auth-brand {
      display: flex;
      justify-content: center;
      margin-bottom: 1.5rem;
    }
    .auth-header {
      text-align: center;
      margin-bottom: 1.6rem;
    }
    .auth-header h1 {
      font-size: 2rem;
      color: var(--kz-ink);
      margin: 0.35rem 0 0.3rem;
    }
    .auth-header p {
      color: var(--kz-stone-500);
      font-size: 0.9rem;
    }
    .full-width {
      width: 100%;
      margin-top: 0.4rem;
    }
    .auth-footer {
      margin-top: 1.5rem;
      padding-top: 1.2rem;
      border-top: 1px solid var(--kz-stone-100);
      display: flex;
      justify-content: center;
      gap: 0.45rem;
      font-size: 0.88rem;
      color: var(--kz-stone-500);
    }
    .link-wine {
      color: var(--kz-wine);
      font-weight: 600;
    }
  `]
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly errorMessage = signal('');

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', [Validators.required]]
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMessage.set('');

    this.authService.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.utilisateur.role === 'ADMIN') {
          this.router.navigate(['/admin/utilisateurs']);
        } else {
          this.router.navigate(['/profil']);
        }
      },
      error: (err) => {
        this.loading.set(false);
        if (err.status === 0) {
          this.errorMessage.set(
            "Impossible de joindre l'API Gateway (http://localhost:8088). Vérifiez qu'ApiGatewayApplication est démarrée dans IntelliJ."
          );
        } else {
          this.errorMessage.set(err.error?.detail || err.error?.message || 'Email ou mot de passe incorrect.');
        }
      }
    });
  }
}
