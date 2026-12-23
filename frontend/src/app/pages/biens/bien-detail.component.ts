import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Bien, BienService } from '../../core/services/bien.service';
import { UserService } from '../../core/services/user.service';
import { Utilisateur } from '../../core/models/user.model';

@Component({
  selector: 'app-bien-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container page-wrap">
      <a routerLink="/biens" class="back-link">← Retour au catalogue</a>

      @if (loading()) {
        <div class="card muted">Chargement de la fiche du bien...</div>
      } @else if (errorMessage()) {
        <div class="alert alert-error">{{ errorMessage() }}</div>
      } @else {
        @if (bien(); as b) {
          <!-- GALERIE PHOTOS -->
          <div class="gallery">
            <div class="main-photo">
              <img [src]="selectedPhoto() || bienService.getMainPhoto(b)" [alt]="b.titre" />
            </div>
            @if (b.photos.length > 1) {
              <div class="thumbs">
                @for (photo of b.photos; track photo.id) {
                  <button
                    type="button"
                    class="thumb-btn"
                    [class.active]="selectedPhoto() === bienService.resolvePhotoUrl(photo.url)"
                    (click)="selectedPhoto.set(bienService.resolvePhotoUrl(photo.url))">
                    <img [src]="bienService.resolvePhotoUrl(photo.url)" [alt]="b.titre" />
                  </button>
                }
              </div>
            }
          </div>

          <!-- CONTENU PRINCIPAL + CARTE PROJET -->
          <div class="detail-grid">
            <div class="detail-left">
              <span class="eyebrow">
                {{ bienService.formatType(b.type) }} · {{ b.typeTransaction === 'LOCATION' ? 'À LOUER' : 'À VENDRE' }}
              </span>
              <h1>{{ b.titre }}</h1>
              <p class="location">
                📍 {{ b.adresse ? b.adresse + ', ' : '' }}{{ b.ville }}
              </p>

              <div class="specs-strip">
                <span><strong>{{ b.pieces }}</strong> pièces</span>
                <span><strong>{{ b.surface }} m²</strong> habitables</span>
                <span>Statut : <strong>{{ bienService.formatStatut(b.statut) }}</strong></span>
              </div>

              <div class="description-block">
                <h2>Un lieu de vie d’exception</h2>
                <p>
                  {{ b.description || 'Aucune description détaillée renseignée pour cette annonce.' }}
                </p>
              </div>
            </div>

            <!-- CARTE LATÉRALE (FIDÈLE À LA MAQUETTE FIGMA) -->
            <aside class="card sidebar-card">
              <div class="price-block">
                <div class="price">
                  {{ b.prix | number:'1.0-0' }} <small>TND{{ b.typeTransaction === 'LOCATION' ? '/mois' : '' }}</small>
                </div>
                <span class="ref">Référence KN-{{ b.id.toString().padStart(4, '0') }}</span>
              </div>

              <div class="divider"></div>

              <h3>Parlons de votre projet</h3>
              @if (agent(); as a) {
                <div class="agent-box">
                  <div class="agent-avatar">{{ a.prenom[0] }}{{ a.nom[0] }}</div>
                  <div>
                    <strong>{{ a.prenom }} {{ a.nom }}</strong>
                    <div class="muted">{{ a.profilAgent?.agence || 'Conseiller KazaNova' }}</div>
                    @if (a.telephone) {
                      <div class="agent-phone">{{ a.telephone }}</div>
                    }
                  </div>
                </div>
              } @else {
                <p class="muted">Votre conseiller KazaNova vous accompagne à chaque étape.</p>
              }

              <div class="actions-stack">
                <button type="button" class="btn btn-primary full-width" (click)="actionInfo.set('Le module de demande de visite (visite-service :8083) sera branché ici par Emna.')">
                  Demander une visite →
                </button>
                <button type="button" class="btn btn-outline full-width" (click)="actionInfo.set('Le module d’offre & négociation (offre-service :8084) sera branché ici par Amr.')">
                  Faire une offre
                </button>
                <button type="button" class="fav-text-btn" (click)="actionInfo.set('Le module favoris (engagement-service :8085) sera branché ici par Med Montassar.')">
                  ♡ Ajouter aux favoris
                </button>
              </div>

              @if (actionInfo()) {
                <div class="info-note">{{ actionInfo() }}</div>
              }
            </aside>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .page-wrap { padding: 2rem 1.5rem 4.5rem; }
    .back-link {
      display: inline-block;
      margin-bottom: 1.25rem;
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--kz-wine);
    }
    .gallery { margin-bottom: 2.2rem; }
    .main-photo {
      height: 440px;
      border-radius: 16px;
      overflow: hidden;
      background: var(--kz-cream);
      border: 1px solid var(--kz-stone-200);
    }
    .main-photo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .thumbs {
      display: flex;
      gap: 0.75rem;
      margin-top: 0.85rem;
      overflow-x: auto;
    }
    .thumb-btn {
      width: 96px;
      height: 68px;
      border-radius: 9px;
      overflow: hidden;
      border: 2px solid transparent;
      padding: 0;
      cursor: pointer;
      background: none;
    }
    .thumb-btn.active { border-color: var(--kz-wine); }
    .thumb-btn img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .detail-grid {
      display: grid;
      grid-template-columns: 1fr 370px;
      gap: 2.5rem;
      align-items: start;
    }
    .detail-left h1 {
      font-size: clamp(2rem, 3.2vw, 2.75rem);
      color: var(--kz-ink);
      margin: 0.4rem 0 0.5rem;
    }
    .location {
      color: var(--kz-stone-500);
      font-size: 0.95rem;
      margin-bottom: 1.5rem;
    }
    .specs-strip {
      background: var(--kz-cream);
      border-radius: 10px;
      padding: 1rem 1.35rem;
      display: flex;
      flex-wrap: wrap;
      gap: 1.8rem;
      font-size: 0.92rem;
      color: var(--kz-ink);
      margin-bottom: 2rem;
    }
    .description-block h2 {
      font-size: 1.65rem;
      margin-bottom: 0.8rem;
      color: var(--kz-ink);
    }
    .description-block p {
      color: var(--kz-stone-600);
      line-height: 1.75;
      white-space: pre-line;
    }
    .sidebar-card {
      position: sticky;
      top: 96px;
      padding: 1.75rem;
    }
    .price {
      font-size: 2rem;
      font-weight: 700;
      color: var(--kz-wine);
      line-height: 1.1;
    }
    .price small { font-size: 0.95rem; font-weight: 600; }
    .ref {
      display: block;
      margin-top: 0.35rem;
      font-size: 0.82rem;
      color: var(--kz-stone-500);
    }
    .divider {
      height: 1px;
      background: var(--kz-stone-100);
      margin: 1.35rem 0;
    }
    .sidebar-card h3 {
      font-size: 1.45rem;
      margin-bottom: 0.85rem;
      color: var(--kz-ink);
    }
    .agent-box {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      padding: 0.85rem;
      border-radius: 10px;
      background: var(--kz-ivory);
      border: 1px solid var(--kz-stone-100);
      margin-bottom: 1.25rem;
      font-size: 0.88rem;
    }
    .agent-avatar {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: var(--kz-cream);
      color: var(--kz-wine);
      font-family: var(--kz-font-display);
      font-size: 1.15rem;
      display: grid;
      place-items: center;
      text-transform: uppercase;
      flex-shrink: 0;
    }
    .agent-phone {
      color: var(--kz-wine);
      font-weight: 600;
      margin-top: 0.15rem;
    }
    .muted { color: var(--kz-stone-500); font-size: 0.88rem; }
    .actions-stack {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin-top: 1.1rem;
    }
    .full-width { width: 100%; }
    .fav-text-btn {
      background: none;
      border: none;
      padding: 0.5rem;
      color: var(--kz-stone-600);
      font-family: var(--kz-font-sans);
      font-size: 0.88rem;
      font-weight: 500;
      cursor: pointer;
    }
    .fav-text-btn:hover { color: var(--kz-wine); }
    .info-note {
      margin-top: 1rem;
      padding: 0.75rem;
      border-radius: 8px;
      background: var(--kz-cream);
      color: var(--kz-wine-text);
      font-size: 0.82rem;
    }
    @media (max-width: 920px) {
      .detail-grid { grid-template-columns: 1fr; }
      .main-photo { height: 290px; }
    }
  `]
})
export class BienDetailComponent implements OnInit {
  readonly bienService = inject(BienService);
  private readonly userService = inject(UserService);
  private readonly route = inject(ActivatedRoute);

  readonly bien = signal<Bien | null>(null);
  readonly agent = signal<Utilisateur | null>(null);
  readonly selectedPhoto = signal<string>('');
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly actionInfo = signal('');

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.errorMessage.set('Identifiant de bien invalide.');
      this.loading.set(false);
      return;
    }

    this.bienService.getBienById(id).subscribe({
      next: (data) => {
        this.bien.set(data);
        this.selectedPhoto.set(this.bienService.getMainPhoto(data));
        this.loading.set(false);

        if (data.agentId) {
          this.userService.getUtilisateurById(data.agentId).subscribe({
            next: (a) => this.agent.set(a),
            error: () => {}
          });
        }
      },
      error: () => {
        this.errorMessage.set("Impossible de charger ce bien immobilier.");
        this.loading.set(false);
      }
    });
  }
}
