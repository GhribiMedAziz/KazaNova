import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { Utilisateur } from '../../core/models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container page-wrap">
      <div class="page-head">
        <span class="eyebrow">MON ESPACE {{ user()?.role || 'MEMBRE' }}</span>
        <h1>Faisons avancer vos projets.</h1>
        <p class="muted">Gérez vos coordonnées personnelles et votre profil conseiller KazaNova.</p>
      </div>

      @if (loading()) {
        <div class="card muted">Chargement de votre profil...</div>
      } @else {
        @if (user(); as u) {
          <div class="profile-grid">
            <aside class="card summary-card">
              <div class="big-avatar">{{ u.prenom[0] }}{{ u.nom[0] }}</div>
              <h2>{{ u.prenom }} {{ u.nom }}</h2>
              <p class="muted">{{ u.email }}</p>

              <div class="badges-row">
                <span class="badge" [ngClass]="'badge-' + u.role.toLowerCase()">{{ u.role }}</span>
                <span class="badge" [ngClass]="u.actif ? 'badge-active' : 'badge-inactive'">
                  {{ u.actif ? 'Actif' : 'Désactivé' }}
                </span>
              </div>

              @if (u.role === 'AGENT' && u.profilAgent) {
                <div class="agent-score">
                  <span class="eyebrow">NOTE MOYENNE</span>
                  <strong>{{ u.profilAgent.noteMoyenne | number:'1.1-1' }} <small>/ 5</small></strong>
                  @if (u.profilAgent.agence) {
                    <span class="muted">{{ u.profilAgent.agence }}</span>
                  }
                </div>
              }
            </aside>

            <section class="card form-card">
              <h3 class="section-title">Informations du compte</h3>

              @if (successMessage()) {
                <div class="alert alert-success">{{ successMessage() }}</div>
              }
              @if (errorMessage()) {
                <div class="alert alert-error">{{ errorMessage() }}</div>
              }

              <form [formGroup]="form" (ngSubmit)="onSave()">
                <div class="grid-2">
                  <div class="form-group">
                    <label for="prenom">Prénom</label>
                    <input id="prenom" class="form-control" formControlName="prenom" />
                  </div>
                  <div class="form-group">
                    <label for="nom">Nom</label>
                    <input id="nom" class="form-control" formControlName="nom" />
                  </div>
                </div>

                <div class="form-group">
                  <label for="telephone">Téléphone</label>
                  <input id="telephone" class="form-control" formControlName="telephone" placeholder="+216 ..." />
                </div>

                @if (u.role === 'AGENT') {
                  <div class="agent-box">
                    <span class="eyebrow">PROFIL CONSEILLER</span>
                    <div class="grid-2" style="margin-top: 0.85rem;">
                      <div class="form-group">
                        <label for="agence">Agence</label>
                        <input id="agence" class="form-control" formControlName="agence" />
                      </div>
                      <div class="form-group">
                        <label for="numeroLicence">Numéro de licence</label>
                        <input id="numeroLicence" class="form-control" formControlName="numeroLicence" />
                      </div>
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                      <label for="biographie">Biographie</label>
                      <textarea id="biographie" rows="3" class="form-control" formControlName="biographie"></textarea>
                    </div>
                  </div>
                }

                <button type="submit" class="btn btn-primary" [disabled]="saving() || form.invalid">
                  {{ saving() ? 'Enregistrement...' : 'Enregistrer les modifications' }}
                </button>
              </form>
            </section>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .page-wrap { padding: 2.8rem 1.5rem 4rem; }
    .page-head { margin-bottom: 2rem; }
    .page-head h1 {
      font-size: clamp(2rem, 3vw, 2.5rem);
      color: var(--kz-ink);
      margin: 0.35rem 0 0.35rem;
    }
    .muted { color: var(--kz-stone-500); font-size: 0.92rem; }
    .profile-grid {
      display: grid;
      grid-template-columns: 320px 1fr;
      gap: 1.6rem;
      align-items: start;
    }
    .summary-card {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.45rem;
      padding: 2rem 1.5rem;
    }
    .summary-card h2 {
      font-size: 1.65rem;
      color: var(--kz-ink);
    }
    .big-avatar {
      width: 76px;
      height: 76px;
      border-radius: 50%;
      background: var(--kz-cream);
      border: 1px solid #e6dccb;
      color: var(--kz-wine);
      font-family: var(--kz-font-display);
      font-size: 1.8rem;
      display: grid;
      place-items: center;
      margin-bottom: 0.5rem;
      text-transform: uppercase;
    }
    .badges-row {
      display: flex;
      gap: 0.5rem;
      margin-top: 0.65rem;
    }
    .agent-score {
      width: 100%;
      margin-top: 1.25rem;
      padding: 1rem;
      border-radius: 10px;
      background: var(--kz-cream);
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .agent-score strong {
      font-family: var(--kz-font-display);
      font-size: 2rem;
      color: var(--kz-wine);
      line-height: 1.1;
    }
    .agent-score small {
      font-size: 1rem;
      color: var(--kz-stone-500);
    }
    .form-card { padding: 2rem; }
    .section-title {
      font-size: 1.55rem;
      color: var(--kz-ink);
      margin-bottom: 1.35rem;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .agent-box {
      margin: 0.6rem 0 1.4rem;
      padding: 1.2rem;
      border-radius: 10px;
      background: var(--kz-cream);
      border: 1px solid #e6dccb;
    }
    @media (max-width: 860px) {
      .profile-grid { grid-template-columns: 1fr; }
      .grid-2 { grid-template-columns: 1fr; }
    }
  `]
})
export class ProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly authService = inject(AuthService);

  readonly user = signal<Utilisateur | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly successMessage = signal('');
  readonly errorMessage = signal('');

  readonly form = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    telephone: [''],
    agence: [''],
    numeroLicence: [''],
    biographie: ['']
  });

  ngOnInit(): void {
    this.userService.getMonProfil().subscribe({
      next: (profile) => {
        this.user.set(profile);
        this.authService.updateStoredUser(profile);
        this.form.patchValue({
          nom: profile.nom,
          prenom: profile.prenom,
          telephone: profile.telephone ?? '',
          agence: profile.profilAgent?.agence ?? '',
          numeroLicence: profile.profilAgent?.numeroLicence ?? '',
          biographie: profile.profilAgent?.biographie ?? ''
        });
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Impossible de charger votre profil.');
      }
    });
  }

  onSave(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');

    this.userService.modifierMonProfil(this.form.getRawValue()).subscribe({
      next: (updated) => {
        this.user.set(updated);
        this.authService.updateStoredUser(updated);
        this.saving.set(false);
        this.successMessage.set('Votre profil KazaNova a été mis à jour.');
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(err.error?.detail || 'Erreur lors de la mise à jour du profil.');
      }
    });
  }
}
