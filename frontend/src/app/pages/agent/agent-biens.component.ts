import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Bien, BienService, TypeBien, TypeTransaction } from '../../core/services/bien.service';

@Component({
  selector: 'app-agent-biens',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="container page-wrap">
      <!-- EN-TÊTE ESPACE AGENT (FIDÈLE À LA MAQUETTE FIGMA) -->
      <div class="page-head">
        <div>
          <span class="eyebrow">MON ESPACE AGENT</span>
          <h1>Faisons avancer vos projets.</h1>
          <p class="muted">Publiez vos annonces, ajoutez vos photos et gérez leur visibilité en temps réel.</p>
        </div>
        <button type="button" class="btn btn-primary" (click)="ouvrirFormulaireCreation()">
          + Publier un nouveau bien
        </button>
      </div>

      <!-- 3 CARTES KPI -->
      <div class="kpi-grid">
        <div class="card kpi-card">
          <div class="kpi-icon">🏠</div>
          <div>
            <span class="kpi-label">Annonces en ligne</span>
            <strong class="kpi-value">{{ countByStatut('DISPONIBLE') }}</strong>
          </div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-icon">⏳</div>
          <div>
            <span class="kpi-label">En attente de validation</span>
            <strong class="kpi-value">{{ countByStatut('EN_ATTENTE') }}</strong>
          </div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-icon">⏸</div>
          <div>
            <span class="kpi-label">En pause / Refusées</span>
            <strong class="kpi-value">{{ countByStatut('EN_PAUSE') + countByStatut('REFUSE') }}</strong>
          </div>
        </div>
      </div>

      @if (feedback()) {
        <div class="alert alert-success">{{ feedback() }}</div>
      }
      @if (errorMessage()) {
        <div class="alert alert-error">{{ errorMessage() }}</div>
      }

      <!-- FORMULAIRE CRÉATION / ÉDITION -->
      @if (showForm()) {
        <div class="card form-panel">
          <div class="form-head">
            <h2>{{ editingId() ? 'Modifier le bien #' + editingId() : 'Publier une nouvelle annonce' }}</h2>
            <button type="button" class="btn btn-outline btn-sm" (click)="fermerFormulaire()">Fermer</button>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="grid-2">
              <div class="form-group">
                <label for="titre">Titre de l’annonce *</label>
                <input id="titre" class="form-control" formControlName="titre" placeholder="Villa contemporaine avec piscine" />
              </div>
              <div class="form-group">
                <label for="ville">Ville *</label>
                <input id="ville" class="form-control" formControlName="ville" placeholder="Hammamet, Tunis, La Marsa..." />
              </div>
            </div>

            <div class="grid-3">
              <div class="form-group">
                <label for="typeTransaction">Transaction *</label>
                <select id="typeTransaction" class="form-control" formControlName="typeTransaction">
                  <option value="VENTE">Vente (Acheter)</option>
                  <option value="LOCATION">Location (Louer)</option>
                </select>
              </div>
              <div class="form-group">
                <label for="type">Type de bien *</label>
                <select id="type" class="form-control" formControlName="type">
                  <option value="APPARTEMENT">Appartement</option>
                  <option value="VILLA">Villa</option>
                  <option value="TERRAIN">Terrain</option>
                  <option value="BUREAU">Bureau</option>
                </select>
              </div>
              <div class="form-group">
                <label for="prix">Prix (TND) *</label>
                <input id="prix" type="number" min="1" class="form-control" formControlName="prix" placeholder="750000" />
              </div>
            </div>

            <div class="grid-3">
              <div class="form-group">
                <label for="surface">Surface (m²) *</label>
                <input id="surface" type="number" min="1" class="form-control" formControlName="surface" placeholder="180" />
              </div>
              <div class="form-group">
                <label for="pieces">Nombre de pièces *</label>
                <input id="pieces" type="number" min="0" class="form-control" formControlName="pieces" placeholder="4" />
              </div>
              <div class="form-group">
                <label for="adresse">Quartier / Adresse</label>
                <input id="adresse" class="form-control" formControlName="adresse" placeholder="Les Berges du Lac 2" />
              </div>
            </div>

            <div class="form-group">
              <label for="description">Description détaillée</label>
              <textarea id="description" rows="3" class="form-control" formControlName="description" placeholder="Volumes lumineux, finitions haut standing..."></textarea>
            </div>

            <div class="grid-2">
              <div class="form-group">
                <label for="photoUrl">URL d’une photo (optionnel)</label>
                <input id="photoUrl" class="form-control" formControlName="photoUrl" placeholder="https://..." />
              </div>
              <div class="form-group">
                <label for="photoFile">Ou téléverser une photo (JPG/PNG/WEBP)</label>
                <input id="photoFile" type="file" accept=".jpg,.jpeg,.png,.webp" class="form-control" (change)="onFileSelected($event)" />
              </div>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn btn-primary" [disabled]="saving() || form.invalid">
                {{ saving() ? 'Enregistrement...' : (editingId() ? 'Mettre à jour' : 'Soumettre pour validation →') }}
              </button>
              <button type="button" class="btn btn-outline" (click)="fermerFormulaire()">Annuler</button>
            </div>
          </form>
        </div>
      }

      <!-- LISTE MES BIENS -->
      <div class="section-bar">
        <h2>Mes biens ({{ biens().length }})</h2>
      </div>

      @if (loading()) {
        <div class="card muted">Chargement de vos annonces...</div>
      } @else if (biens().length === 0) {
        <div class="card empty-box">
          <h3>Vous n’avez encore publié aucun bien</h3>
          <p class="muted">Cliquez sur « + Publier un nouveau bien » pour créer votre première annonce.</p>
        </div>
      } @else {
        <div class="biens-grid">
          @for (b of biens(); track b.id) {
            <article class="bien-card">
              <div class="img-wrap">
                <img [src]="bienService.getMainPhoto(b)" [alt]="b.titre" />
                <span class="status-pill" [ngClass]="'st-' + b.statut.toLowerCase()">
                  {{ bienService.formatStatut(b.statut) }}
                </span>
              </div>

              <div class="card-body">
                <span class="prop-eyebrow">{{ bienService.formatType(b.type) }} · {{ b.ville }}</span>
                <h3>{{ b.titre }}</h3>
                <div class="price">{{ b.prix | number:'1.0-0' }} <small>TND</small></div>
                <div class="specs">{{ b.pieces }} pièces · {{ b.surface }} m²</div>

                @if (b.statut === 'REFUSE' && b.motifRefus) {
                  <div class="refus-box">Motif du refus : {{ b.motifRefus }}</div>
                }

                <div class="card-actions">
                  <a [routerLink]="['/biens', b.id]" class="btn btn-outline btn-sm">Voir la fiche</a>
                  <button type="button" class="btn btn-outline btn-sm" (click)="editer(b)">Modifier</button>
                  @if (b.statut === 'DISPONIBLE') {
                    <button type="button" class="btn btn-outline btn-sm" (click)="changerStatut(b, 'EN_PAUSE')">Mettre en pause</button>
                  } @else if (b.statut === 'EN_PAUSE') {
                    <button type="button" class="btn btn-primary btn-sm" (click)="changerStatut(b, 'DISPONIBLE')">Remettre en ligne</button>
                  }
                  <button type="button" class="btn btn-outline btn-sm danger-btn" (click)="supprimer(b)">Supprimer</button>
                </div>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-wrap { padding: 2.5rem 1.5rem 4.5rem; }
    .page-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 1.2rem;
      margin-bottom: 1.8rem;
    }
    .page-head h1 {
      font-size: clamp(2rem, 3vw, 2.6rem);
      color: var(--kz-ink);
      margin: 0.3rem 0 0.25rem;
    }
    .muted { color: var(--kz-stone-500); font-size: 0.92rem; }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.2rem;
      margin-bottom: 1.8rem;
    }
    .kpi-card {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.35rem 1.5rem;
    }
    .kpi-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: var(--kz-cream);
      display: grid;
      place-items: center;
      font-size: 1.25rem;
      flex-shrink: 0;
    }
    .kpi-label {
      display: block;
      font-size: 0.84rem;
      color: var(--kz-stone-600);
    }
    .kpi-value {
      font-family: var(--kz-font-display);
      font-size: 2.1rem;
      color: var(--kz-wine);
      line-height: 1.1;
    }
    .form-panel {
      margin-bottom: 2rem;
      padding: 1.8rem;
    }
    .form-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.3rem;
    }
    .form-head h2 { font-size: 1.6rem; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
    .form-actions { display: flex; gap: 0.75rem; margin-top: 0.5rem; }
    .section-bar {
      border-bottom: 1px solid var(--kz-stone-200);
      padding-bottom: 0.75rem;
      margin-bottom: 1.5rem;
    }
    .section-bar h2 { font-size: 1.55rem; color: var(--kz-ink); }
    .empty-box {
      text-align: center;
      padding: 3rem 1.5rem;
    }
    .empty-box h3 { font-size: 1.5rem; margin-bottom: 0.4rem; }
    .biens-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.4rem;
    }
    .bien-card {
      background: #ffffff;
      border: 1px solid var(--kz-stone-200);
      border-radius: 14px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .img-wrap {
      position: relative;
      height: 205px;
      background: var(--kz-cream);
    }
    .img-wrap img { width: 100%; height: 100%; object-fit: cover; }
    .status-pill {
      position: absolute;
      top: 12px;
      left: 12px;
      padding: 0.25rem 0.7rem;
      border-radius: 999px;
      font-size: 0.74rem;
      font-weight: 700;
      background: var(--kz-cream);
      color: var(--kz-wine);
    }
    .st-disponible { background: var(--kz-success-bg); color: var(--kz-success); }
    .st-en_attente { background: #fef3c7; color: #92400e; }
    .st-refuse { background: var(--kz-danger-bg); color: var(--kz-danger); }
    .st-en_pause { background: var(--kz-stone-200); color: var(--kz-stone-600); }
    .card-body {
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      flex: 1;
    }
    .prop-eyebrow {
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 0.14em;
      color: var(--kz-gold);
      text-transform: uppercase;
    }
    .card-body h3 { font-size: 1.3rem; color: var(--kz-ink); }
    .price { font-size: 1.15rem; font-weight: 700; color: var(--kz-wine); }
    .specs { font-size: 0.84rem; color: var(--kz-stone-500); margin-bottom: 0.4rem; }
    .refus-box {
      padding: 0.55rem 0.75rem;
      border-radius: 8px;
      background: var(--kz-danger-bg);
      color: var(--kz-danger);
      font-size: 0.8rem;
      margin-bottom: 0.4rem;
    }
    .card-actions {
      margin-top: auto;
      padding-top: 0.8rem;
      border-top: 1px solid var(--kz-stone-100);
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
    }
    .danger-btn:hover { border-color: var(--kz-danger); color: var(--kz-danger); }
    @media (max-width: 960px) {
      .kpi-grid, .biens-grid, .grid-3, .grid-2 { grid-template-columns: 1fr; }
    }
  `]
})
export class AgentBiensComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly bienService = inject(BienService);

  readonly biens = signal<Bien[]>([]);
  readonly loading = signal(true);
  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly saving = signal(false);
  readonly feedback = signal('');
  readonly errorMessage = signal('');

  private selectedFile: File | null = null;

  readonly form = this.fb.nonNullable.group({
    titre: ['', Validators.required],
    ville: ['', Validators.required],
    adresse: [''],
    typeTransaction: ['VENTE' as TypeTransaction, Validators.required],
    type: ['APPARTEMENT' as TypeBien, Validators.required],
    prix: [0, [Validators.required, Validators.min(1)]],
    surface: [0, [Validators.required, Validators.min(1)]],
    pieces: [1, [Validators.required, Validators.min(0)]],
    description: [''],
    photoUrl: ['']
  });

  ngOnInit(): void {
    this.chargerMesBiens();
  }

  countByStatut(statut: string): number {
    return this.biens().filter((b) => b.statut === statut).length;
  }

  ouvrirFormulaireCreation(): void {
    this.editingId.set(null);
    this.selectedFile = null;
    this.form.reset({
      titre: '',
      ville: '',
      adresse: '',
      typeTransaction: 'VENTE',
      type: 'APPARTEMENT',
      prix: 0,
      surface: 0,
      pieces: 1,
      description: '',
      photoUrl: ''
    });
    this.showForm.set(true);
  }

  editer(b: Bien): void {
    this.editingId.set(b.id);
    this.selectedFile = null;
    this.form.patchValue({
      titre: b.titre,
      ville: b.ville,
      adresse: b.adresse ?? '',
      typeTransaction: b.typeTransaction,
      type: b.type,
      prix: b.prix,
      surface: b.surface,
      pieces: b.pieces,
      description: b.description ?? '',
      photoUrl: b.photos[0]?.url ?? ''
    });
    this.showForm.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  fermerFormulaire(): void {
    this.showForm.set(false);
    this.editingId.set(null);
    this.selectedFile = null;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null;
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.feedback.set('');
    this.errorMessage.set('');

    const raw = this.form.getRawValue();
    const payload = {
      titre: raw.titre,
      ville: raw.ville,
      adresse: raw.adresse || undefined,
      typeTransaction: raw.typeTransaction,
      type: raw.type,
      prix: Number(raw.prix),
      surface: Number(raw.surface),
      pieces: Number(raw.pieces),
      description: raw.description || undefined,
      photoUrls: raw.photoUrl ? [raw.photoUrl] : undefined
    };

    const id = this.editingId();
    const request$ = id ? this.bienService.modifierBien(id, payload) : this.bienService.publierBien(payload);

    request$.subscribe({
      next: (saved) => {
        if (this.selectedFile) {
          this.bienService.uploaderPhoto(saved.id, this.selectedFile, true).subscribe({
            next: () => this.onSaveSuccess(id ? 'Annonce mise à jour avec sa photo.' : 'Annonce soumise pour validation Admin avec sa photo.'),
            error: () => this.onSaveSuccess('Annonce enregistrée (erreur lors de l’envoi de la photo).')
          });
        } else {
          this.onSaveSuccess(id ? 'Annonce mise à jour.' : 'Annonce créée (en attente de validation par un Administrateur).');
        }
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(err.error?.detail || "Erreur lors de l'enregistrement de l'annonce.");
      }
    });
  }

  changerStatut(b: Bien, statut: 'EN_PAUSE' | 'DISPONIBLE'): void {
    this.bienService.changerStatut(b.id, statut).subscribe({
      next: (updated) => {
        this.biens.update((list) => list.map((item) => (item.id === updated.id ? updated : item)));
        this.feedback.set(`Statut de « ${updated.titre} » mis à jour : ${this.bienService.formatStatut(updated.statut)}.`);
      },
      error: (err) => this.errorMessage.set(err.error?.detail || 'Impossible de changer le statut.')
    });
  }

  supprimer(b: Bien): void {
    if (!confirm(`Supprimer définitivement « ${b.titre} » ?`)) return;
    this.bienService.supprimerBien(b.id).subscribe({
      next: () => {
        this.biens.update((list) => list.filter((item) => item.id !== b.id));
        this.feedback.set(`Annonce « ${b.titre} » supprimée.`);
      },
      error: () => this.errorMessage.set('Impossible de supprimer cette annonce.')
    });
  }

  private onSaveSuccess(msg: string): void {
    this.saving.set(false);
    this.fermerFormulaire();
    this.feedback.set(msg);
    this.chargerMesBiens();
  }

  private chargerMesBiens(): void {
    this.loading.set(true);
    this.bienService.mesBiens().subscribe({
      next: (list) => {
        this.biens.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Impossible de charger vos annonces. Vérifiez que bien-service (:8082) tourne.');
      }
    });
  }
}
