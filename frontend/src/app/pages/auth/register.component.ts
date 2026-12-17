import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { KazanovaLogoComponent } from '../../shared/logo/kazanova-logo.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, KazanovaLogoComponent],
  template: `
    <div class="container auth-wrapper">
      <div class="card auth-card">
        <div class="auth-brand">
          <app-kazanova-logo [compact]="true" />
        </div>

        <div class="auth-header">
          <span class="eyebrow">INSCRIPTION</span>
          <h1>Rejoignez KazaNova</h1>
          <p>Créez votre compte Client ou Agent immobilier en quelques instants.</p>
        </div>

        @if (errorMessage()) {
          <div class="alert alert-error">{{ errorMessage() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="role-switch">
            <button
              type="button"
              [class.active]="form.controls.role.value === 'CLIENT'"
              (click)="selectRole('CLIENT')">
              Client
            </button>
            <button
              type="button"
              [class.active]="form.controls.role.value === 'AGENT'"
              (click)="selectRole('AGENT')">
              Agent Immobilier
            </button>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label for="prenom">Prénom</label>
              <input id="prenom" class="form-control" formControlName="prenom" placeholder="Med Aziz" />
            </div>
            <div class="form-group">
              <label for="nom">Nom</label>
              <input id="nom" class="form-control" formControlName="nom" placeholder="Ghribi" />
            </div>
          </div>

          <div class="form-group">
            <label for="email">Adresse e-mail</label>
            <input id="email" type="email" class="form-control" formControlName="email" placeholder="vous@exemple.com" />
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label for="telephone">Téléphone</label>
              <input id="telephone" class="form-control" formControlName="telephone" placeholder="+216 20 123 456" />
            </div>
            <div class="form-group">
              <label for="motDePasse">Mot de passe (min. 6 car.)</label>
              <input id="motDePasse" type="password" class="form-control" formControlName="motDePasse" placeholder="••••••••" />
            </div>
          </div>

          @if (form.controls.role.value === 'AGENT') {
            <div class="agent-section">
              <span class="eyebrow">PROFIL PROFESSIONNEL</span>
              <div class="grid-2" style="margin-top: 0.75rem;">
                <div class="form-group">
                  <label for="agence">Agence</label>
                  <input id="agence" class="form-control" formControlName="agence" placeholder="KazaNova Tunis" />
                </div>
                <div class="form-group">
                  <label for="numeroLicence">Numéro de licence</label>
                  <input id="numeroLicence" class="form-control" formControlName="numeroLicence" placeholder="KN-2026-001" />
                </div>
              </div>
              <div class="form-group" style="margin-bottom: 0;">
                <label for="biographie">Biographie</label>
                <textarea id="biographie" rows="3" class="form-control" formControlName="biographie" placeholder="Spécialiste villas et appartements d’exception..."></textarea>
              </div>
            </div>
          }

          <button type="submit" class="btn btn-primary full-width" [disabled]="loading() || form.invalid">
            {{ loading() ? 'Création en cours...' : "Confirmer l’inscription →" }}
          </button>
        </form>

        <div class="auth-footer">
          <span>Déjà inscrit ?</span>
          <a routerLink="/login" class="link-wine">Se connecter</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper {
      padding: 2.8rem 1.25rem 4rem;
      display: flex;
      justify-content: center;
    }
    .auth-card {
      width: 100%;
      max-width: 560px;
      padding: 2.25rem;
    }
    .auth-brand {
      display: flex;
      justify-content: center;
      margin-bottom: 1.35rem;
    }
    .auth-header {
      text-align: center;
      margin-bottom: 1.5rem;
    }
    .auth-header h1 {
      font-size: 2rem;
      color: var(--kz-ink);
      margin: 0.3rem 0;
    }
    .auth-header p {
      color: var(--kz-stone-500);
      font-size: 0.9rem;
    }
    .role-switch {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.65rem;
      margin-bottom: 1.3rem;
    }
    .role-switch button {
      padding: 0.7rem;
      border-radius: 8px;
      border: 1px solid var(--kz-stone-200);
      background: var(--kz-ivory);
      font-weight: 600;
      font-size: 0.9rem;
      color: var(--kz-stone-600);
      cursor: pointer;
      font-family: var(--kz-font-sans);
      transition: all 0.15s ease;
    }
    .role-switch button.active {
      background: var(--kz-wine);
      color: #ffffff;
      border-color: var(--kz-wine);
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.9rem;
    }
    .agent-section {
      margin: 0.5rem 0 1.2rem;
      padding: 1.15rem;
      border-radius: 10px;
      background: var(--kz-cream);
      border: 1px solid #e6dccb;
    }
    .full-width {
      width: 100%;
    }
    .auth-footer {
      margin-top: 1.4rem;
      padding-top: 1.15rem;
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
    @media (max-width: 560px) {
      .grid-2 { grid-template-columns: 1fr; }
    }
  `]
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly errorMessage = signal('');

  readonly form = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    telephone: [''],
    motDePasse: ['', [Validators.required, Validators.minLength(6)]],
    role: ['CLIENT' as 'CLIENT' | 'AGENT', Validators.required],
    agence: [''],
    numeroLicence: [''],
    biographie: ['']
  });

  selectRole(role: 'CLIENT' | 'AGENT'): void {
    this.form.controls.role.setValue(role);
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMessage.set('');

    this.authService.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/profil']);
      },
      error: (err) => {
        this.loading.set(false);
        if (err.status === 0) {
          this.errorMessage.set(
            "Impossible de joindre l'API Gateway (http://localhost:8088). Vérifiez qu'ApiGatewayApplication est démarrée dans IntelliJ."
          );
        } else if (err.error?.errors) {
          const details = Object.values(err.error.errors).join(' · ');
          this.errorMessage.set(details);
        } else {
          this.errorMessage.set(err.error?.detail || err.error?.message || `Erreur (${err.status}) lors de la création du compte.`);
        }
      }
    });
  }
}
