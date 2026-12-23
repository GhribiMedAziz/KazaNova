import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Bien, BienService, StatutBien } from '../../core/services/bien.service';

@Component({
  selector: 'app-admin-biens',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="admin-shell">
      <!-- SIDEBAR BORDEAUX FONCÉ (MAQUETTE ADMINISTRATION FIGMA) -->
      <aside class="admin-sidebar">
        <div class="sidebar-head">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <path d="m9 12 2 2 4-4"/>
          </svg>
          <span>SUPERVISION</span>
        </div>

        <nav class="sidebar-nav">
          <button type="button" [class.active]="statutFilter() === 'EN_ATTENTE'" (click)="statutFilter.set('EN_ATTENTE')">
            <span>À examiner</span>
            <span class="pill-count">{{ countByStatut('EN_ATTENTE') }}</span>
          </button>
          <button type="button" [class.active]="statutFilter() === 'DISPONIBLE'" (click)="statutFilter.set('DISPONIBLE')">
            <span>En ligne</span>
            <span class="pill-count">{{ countByStatut('DISPONIBLE') }}</span>
          </button>
          <button type="button" [class.active]="statutFilter() === 'REFUSE'" (click)="statutFilter.set('REFUSE')">
            <span>Refusées</span>
            <span class="pill-count">{{ countByStatut('REFUSE') }}</span>
          </button>
          <button type="button" [class.active]="statutFilter() === 'ALL'" (click)="statutFilter.set('ALL')">
            <span>Toutes les annonces</span>
            <span class="pill-count">{{ biens().length }}</span>
          </button>

          <div class="sidebar-divider"></div>
          <a routerLink="/admin/utilisateurs" class="sidebar-link">Gérer les utilisateurs ↗</a>
        </nav>

        <p class="sidebar-note">
          Chaque validation passe l’annonce en ligne et publie l’événement RabbitMQ <code>bien.publie</code>.
        </p>
      </aside>

      <!-- PANNEAU PRINCIPAL -->
      <div class="admin-main">
        <div class="admin-head">
          <span class="eyebrow">CONTRÔLE & MODÉRATION</span>
          <h1>Superviser, vérifier, publier.</h1>
          <p class="muted">Examinez les annonces soumises par les agents avant leur publication sur KazaNova.</p>
        </div>

        <div class="kpi-grid">
          <div class="card kpi-card">
            <span class="kpi-label">À examiner</span>
            <strong class="kpi-value">{{ countByStatut('EN_ATTENTE') }}</strong>
          </div>
          <div class="card kpi-card">
            <span class="kpi-label">En ligne</span>
            <strong class="kpi-value">{{ countByStatut('DISPONIBLE') }}</strong>
          </div>
          <div class="card kpi-card">
            <span class="kpi-label">Refusées</span>
            <strong class="kpi-value">{{ countByStatut('REFUSE') }}</strong>
          </div>
        </div>

        @if (feedback()) {
          <div class="alert alert-success">{{ feedback() }}</div>
        }
        @if (errorMessage()) {
          <div class="alert alert-error">{{ errorMessage() }}</div>
        }

        <div class="card queue-card">
          <h2>File de validation ({{ filteredBiens().length }})</h2>

          @if (loading()) {
            <p class="muted">Chargement de la file de modération...</p>
          } @else if (filteredBiens().length === 0) {
            <div class="empty-queue">
              <div class="shield-circle">✓</div>
              <h3>Aucune annonce dans cette catégorie</h3>
              <p class="muted">Tout est à jour pour le moment.</p>
            </div>
          } @else {
            <div class="queue-list">
              @for (b of filteredBiens(); track b.id) {
                <div class="queue-item">
                  <img [src]="bienService.getMainPhoto(b)" [alt]="b.titre" class="item-thumb" />

                  <div class="item-info">
                    <div class="item-top">
                      <span class="eyebrow">{{ bienService.formatType(b.type) }} · {{ b.ville }}</span>
                      <span class="badge" [ngClass]="'st-' + b.statut.toLowerCase()">
                        {{ bienService.formatStatut(b.statut) }}
                      </span>
                    </div>
                    <h3>{{ b.titre }}</h3>
                    <div class="item-meta">
                      <strong>{{ b.prix | number:'1.0-0' }} TND</strong>
                      <span>• {{ b.surface }} m²</span>
                      <span>• {{ b.pieces }} pièces</span>
                      <span>• Agent #{{ b.agentId }}</span>
                    </div>
                    @if (b.motifRefus) {
                      <div class="motif">Motif : {{ b.motifRefus }}</div>
                    }
                  </div>

                  <div class="item-actions">
                    <a [routerLink]="['/biens', b.id]" class="btn btn-outline btn-sm">Aperçu</a>
                    @if (b.statut !== 'DISPONIBLE') {
                      <button type="button" class="btn btn-primary btn-sm" (click)="valider(b)">
                        Valider & publier
                      </button>
                    }
                    @if (b.statut !== 'REFUSE') {
                      <button type="button" class="btn btn-outline btn-sm danger-btn" (click)="refuser(b)">
                        Refuser
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-shell {
      display: grid;
      grid-template-columns: 256px 1fr;
      min-height: calc(100vh - 78px);
      background: var(--kz-admin-bg);
    }
    .admin-sidebar {
      background: var(--kz-wine-dark);
      color: #ffffff;
      padding: 2rem 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .sidebar-head {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      color: var(--kz-gold-cta);
      font-size: 0.74rem;
      font-weight: 700;
      letter-spacing: 0.18em;
      padding: 0 0.5rem;
    }
    .sidebar-nav { display: flex; flex-direction: column; gap: 0.4rem; }
    .sidebar-nav button {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: 0.72rem 0.9rem;
      border-radius: 9px;
      border: none;
      background: transparent;
      color: #ffffff;
      font-family: var(--kz-font-sans);
      font-size: 0.9rem;
      font-weight: 500;
      cursor: pointer;
    }
    .sidebar-nav button:hover { background: rgba(255, 255, 255, 0.1); }
    .sidebar-nav button.active { background: #ffffff; color: var(--kz-wine); font-weight: 700; }
    .pill-count { font-size: 0.78rem; opacity: 0.85; }
    .sidebar-divider { height: 1px; background: rgba(255, 255, 255, 0.12); margin: 0.75rem 0; }
    .sidebar-link {
      padding: 0.7rem 0.9rem;
      border-radius: 9px;
      color: var(--kz-gold-cta);
      font-size: 0.88rem;
      font-weight: 600;
    }
    .sidebar-link:hover { background: rgba(255, 255, 255, 0.08); }
    .sidebar-note {
      margin-top: auto;
      padding: 0.85rem;
      border-radius: 9px;
      background: rgba(255, 255, 255, 0.06);
      color: #e9d7df;
      font-size: 0.78rem;
      line-height: 1.55;
    }
    .admin-main { padding: 2.5rem 2.75rem 4rem; max-width: 1200px; width: 100%; }
    .admin-head { margin-bottom: 1.8rem; }
    .admin-head h1 { font-size: clamp(2rem, 3vw, 2.5rem); color: var(--kz-ink); margin: 0.3rem 0; }
    .muted { color: var(--kz-stone-500); font-size: 0.92rem; }
    .kpi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; margin-bottom: 1.75rem; }
    .kpi-card { border-top: 4px solid var(--kz-wine); display: flex; flex-direction: column; gap: 0.35rem; }
    .kpi-label { font-size: 0.84rem; color: var(--kz-stone-600); font-weight: 500; }
    .kpi-value { font-family: var(--kz-font-display); font-size: 2.3rem; color: var(--kz-wine); line-height: 1; }
    .queue-card { padding: 1.75rem; }
    .queue-card h2 { font-size: 1.5rem; margin-bottom: 1.25rem; }
    .empty-queue {
      text-align: center;
      padding: 2.8rem 1rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
    }
    .shield-circle {
      width: 54px;
      height: 54px;
      border-radius: 50%;
      background: var(--kz-cream);
      color: var(--kz-gold);
      font-size: 1.4rem;
      display: grid;
      place-items: center;
    }
    .queue-list { display: flex; flex-direction: column; }
    .queue-item {
      display: grid;
      grid-template-columns: 112px 1fr auto;
      gap: 1.2rem;
      align-items: center;
      padding: 1.15rem 0;
      border-top: 1px solid var(--kz-stone-100);
    }
    .item-thumb {
      width: 112px;
      height: 82px;
      object-fit: cover;
      border-radius: 10px;
      background: var(--kz-cream);
    }
    .item-top { display: flex; align-items: center; gap: 0.7rem; margin-bottom: 0.25rem; }
    .item-info h3 { font-size: 1.25rem; color: var(--kz-ink); margin-bottom: 0.25rem; }
    .item-meta { display: flex; flex-wrap: wrap; gap: 0.55rem; font-size: 0.85rem; color: var(--kz-stone-600); }
    .item-meta strong { color: var(--kz-wine); }
    .motif { margin-top: 0.35rem; font-size: 0.82rem; color: var(--kz-danger); }
    .item-actions { display: flex; gap: 0.5rem; flex-wrap: wrap; justify-content: flex-end; }
    .danger-btn:hover { border-color: var(--kz-danger); color: var(--kz-danger); }
    .st-disponible { background: var(--kz-success-bg); color: var(--kz-success); }
    .st-en_attente { background: #fef3c7; color: #92400e; }
    .st-refuse { background: var(--kz-danger-bg); color: var(--kz-danger); }
    @media (max-width: 960px) {
      .admin-shell, .kpi-grid, .queue-item { grid-template-columns: 1fr; }
      .admin-main { padding: 1.5rem; }
    }
  `]
})
export class AdminBiensComponent implements OnInit {
  readonly bienService = inject(BienService);

  readonly biens = signal<Bien[]>([]);
  readonly loading = signal(true);
  readonly statutFilter = signal<'ALL' | StatutBien>('EN_ATTENTE');
  readonly feedback = signal('');
  readonly errorMessage = signal('');

  readonly filteredBiens = computed(() => {
    const f = this.statutFilter();
    return f === 'ALL' ? this.biens() : this.biens().filter((b) => b.statut === f);
  });

  ngOnInit(): void {
    this.charger();
  }

  countByStatut(statut: StatutBien): number {
    return this.biens().filter((b) => b.statut === statut).length;
  }

  valider(b: Bien): void {
    this.feedback.set('');
    this.errorMessage.set('');
    this.bienService.validerBien(b.id).subscribe({
      next: (updated) => {
        this.biens.update((list) => list.map((item) => (item.id === updated.id ? updated : item)));
        this.feedback.set(`Annonce « ${updated.titre} » validée et mise en ligne (événement bien.publie envoyé).`);
      },
      error: () => this.errorMessage.set('Erreur lors de la validation de cette annonce.')
    });
  }

  refuser(b: Bien): void {
    const motif = prompt(`Motif du refus pour « ${b.titre} » :`, 'Informations ou photos incomplètes');
    if (motif === null) return;
    this.feedback.set('');
    this.errorMessage.set('');
    this.bienService.refuserBien(b.id, motif).subscribe({
      next: (updated) => {
        this.biens.update((list) => list.map((item) => (item.id === updated.id ? updated : item)));
        this.feedback.set(`Annonce « ${updated.titre} » refusée.`);
      },
      error: () => this.errorMessage.set('Erreur lors du refus de cette annonce.')
    });
  }

  private charger(): void {
    this.loading.set(true);
    this.bienService.listerPourAdmin().subscribe({
      next: (list) => {
        this.biens.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Impossible de charger la file de modération. Vérifiez que bien-service (:8082) tourne.');
      }
    });
  }
}
