import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Bien, BienService, TypeBien, TypeTransaction } from '../../core/services/bien.service';

@Component({
  selector: 'app-biens-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container page-wrap">
      <div class="page-head">
        <div>
          <span class="eyebrow">CATALOGUE KAZANOVA</span>
          <h1>{{ transaction() === 'LOCATION' ? 'Biens à louer' : transaction() === 'VENTE' ? 'Biens à vendre' : 'Tous nos biens immobiliers' }}</h1>
          <p class="muted">{{ biens().length }} {{ biens().length > 1 ? 'annonces disponibles' : 'annonce disponible' }} en base de données.</p>
        </div>

        <div class="sort-wrap">
          <label for="sort-select">Trier par</label>
          <select id="sort-select" class="form-control" [ngModel]="sortBy()" (ngModelChange)="onSortChange($event)">
            <option value="recent">Plus récents</option>
            <option value="prixAsc">Prix croissant</option>
            <option value="prixDesc">Prix décroissant</option>
            <option value="surfaceDesc">Surface décroissante</option>
          </select>
        </div>
      </div>

      <!-- BARRE DE FILTRES MULTICRITÈRES -->
      <div class="card filters-card">
        <div class="tx-pills">
          <button type="button" [class.active]="transaction() === ''" (click)="setTransaction('')">Tous</button>
          <button type="button" [class.active]="transaction() === 'VENTE'" (click)="setTransaction('VENTE')">Acheter</button>
          <button type="button" [class.active]="transaction() === 'LOCATION'" (click)="setTransaction('LOCATION')">Louer</button>
        </div>

        <div class="filters-grid">
          <div class="field">
            <label>Mot-clé</label>
            <input class="form-control" [ngModel]="motCle()" (ngModelChange)="motCle.set($event)" placeholder="Villa, piscine, lac..." />
          </div>
          <div class="field">
            <label>Ville</label>
            <input class="form-control" [ngModel]="ville()" (ngModelChange)="ville.set($event)" placeholder="Ex: Tunis, Hammamet..." />
          </div>
          <div class="field">
            <label>Type</label>
            <select class="form-control" [ngModel]="typeBien()" (ngModelChange)="typeBien.set($event)">
              <option value="">Tous les types</option>
              <option value="VILLA">Villa</option>
              <option value="APPARTEMENT">Appartement</option>
              <option value="TERRAIN">Terrain</option>
              <option value="BUREAU">Bureau</option>
            </select>
          </div>
          <div class="field">
            <label>Prix max (TND)</label>
            <input type="number" min="0" class="form-control" [ngModel]="prixMax()" (ngModelChange)="prixMax.set($event ? +$event : null)" placeholder="Sans limite" />
          </div>
          <div class="field">
            <label>Surface min (m²)</label>
            <input type="number" min="0" class="form-control" [ngModel]="surfaceMin()" (ngModelChange)="surfaceMin.set($event ? +$event : null)" placeholder="Ex: 100" />
          </div>
          <div class="field field-actions">
            <button type="button" class="btn btn-primary" (click)="chargerBiens()">Filtrer</button>
            <button type="button" class="btn btn-outline" (click)="reinitialiser()">Reset</button>
          </div>
        </div>
      </div>

      <!-- RÉSULTATS -->
      @if (loading()) {
        <div class="card muted">Recherche des annonces en cours...</div>
      } @else if (biens().length === 0) {
        <div class="card empty-box">
          <h3>Aucun bien ne correspond à ces critères</h3>
          <p class="muted">Essayez d’élargir vos filtres ou revenez plus tard pour découvrir nos nouvelles publications.</p>
          <button type="button" class="btn btn-outline btn-sm" (click)="reinitialiser()">Voir toutes les annonces</button>
        </div>
      } @else {
        <div class="properties-grid">
          @for (bien of biens(); track bien.id) {
            <a [routerLink]="['/biens', bien.id]" class="property-card">
              <div class="img-wrap">
                <img [src]="bienService.getMainPhoto(bien)" [alt]="bien.titre" />
                <span class="prop-badge">{{ bien.typeTransaction === 'LOCATION' ? 'À LOUER' : 'À VENDRE' }}</span>
              </div>
              <div class="prop-body">
                <span class="prop-eyebrow">{{ bienService.formatType(bien.type) }} · {{ bien.ville }}</span>
                <h3 class="prop-title">{{ bien.titre }}</h3>
                @if (bien.adresse) {
                  <p class="prop-loc">{{ bien.adresse }}, {{ bien.ville }}</p>
                }
                <div class="prop-specs">
                  <span>{{ bien.pieces }} pièces</span>
                  <span>•</span>
                  <span>{{ bien.surface }} m²</span>
                </div>
                <div class="prop-footer">
                  <span class="prop-price">
                    {{ bien.prix | number:'1.0-0' }} <small>TND{{ bien.typeTransaction === 'LOCATION' ? '/mois' : '' }}</small>
                  </span>
                  <span class="arrow-circle">→</span>
                </div>
              </div>
            </a>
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
      margin-bottom: 1.75rem;
    }
    .page-head h1 {
      font-size: clamp(2rem, 3vw, 2.6rem);
      color: var(--kz-ink);
      margin: 0.3rem 0 0.25rem;
    }
    .muted { color: var(--kz-stone-500); font-size: 0.92rem; }
    .sort-wrap {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      min-width: 240px;
    }
    .sort-wrap label {
      font-size: 0.84rem;
      font-weight: 600;
      white-space: nowrap;
      color: var(--kz-stone-600);
    }
    .filters-card { margin-bottom: 2rem; }
    .tx-pills {
      display: flex;
      gap: 0.5rem;
      border-bottom: 1px solid var(--kz-stone-100);
      padding-bottom: 0.9rem;
      margin-bottom: 1.15rem;
    }
    .tx-pills button {
      background: var(--kz-ivory);
      border: 1px solid var(--kz-stone-200);
      border-radius: 999px;
      padding: 0.4rem 1.05rem;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--kz-stone-600);
      cursor: pointer;
      font-family: var(--kz-font-sans);
    }
    .tx-pills button.active {
      background: var(--kz-wine);
      border-color: var(--kz-wine);
      color: #ffffff;
    }
    .filters-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 0.85rem;
      align-items: end;
    }
    .field label {
      display: block;
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--kz-ink);
      margin-bottom: 0.35rem;
    }
    .field-actions {
      display: flex;
      gap: 0.5rem;
    }
    .empty-box {
      text-align: center;
      padding: 3rem 1.5rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.8rem;
    }
    .empty-box h3 { font-size: 1.55rem; }
    .properties-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
    }
    .property-card {
      display: flex;
      flex-direction: column;
      background: #ffffff;
      border: 1px solid var(--kz-stone-200);
      border-radius: 14px;
      overflow: hidden;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .property-card:hover {
      transform: translateY(-3px);
      box-shadow: var(--kz-shadow-lg);
    }
    .img-wrap {
      position: relative;
      height: 230px;
      background: var(--kz-cream);
      overflow: hidden;
    }
    .img-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .prop-badge {
      position: absolute;
      top: 14px;
      left: 14px;
      background: rgba(255, 255, 255, 0.94);
      color: var(--kz-ink);
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      padding: 0.3rem 0.7rem;
      border-radius: 6px;
    }
    .prop-body {
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .prop-eyebrow {
      font-size: 0.72rem;
      font-weight: 600;
      letter-spacing: 0.14em;
      color: var(--kz-gold);
      text-transform: uppercase;
    }
    .prop-title {
      font-size: 1.32rem;
      margin: 0.35rem 0 0.25rem;
      color: var(--kz-ink);
    }
    .prop-loc {
      font-size: 0.84rem;
      color: var(--kz-stone-500);
      margin-bottom: 0.65rem;
    }
    .prop-specs {
      display: flex;
      gap: 0.5rem;
      font-size: 0.84rem;
      color: var(--kz-stone-600);
      margin-bottom: 1rem;
    }
    .prop-footer {
      margin-top: auto;
      border-top: 1px solid var(--kz-stone-100);
      padding-top: 0.9rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .prop-price {
      font-size: 1.15rem;
      font-weight: 700;
      color: var(--kz-wine);
    }
    .prop-price small { font-size: 0.74rem; font-weight: 600; }
    .arrow-circle {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: var(--kz-cream);
      color: var(--kz-wine);
      display: grid;
      place-items: center;
      font-weight: 700;
    }
    @media (max-width: 1080px) {
      .filters-grid { grid-template-columns: repeat(3, 1fr); }
      .properties-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 680px) {
      .filters-grid { grid-template-columns: 1fr; }
      .properties-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class BiensListComponent implements OnInit {
  readonly bienService = inject(BienService);
  private readonly route = inject(ActivatedRoute);

  readonly biens = signal<Bien[]>([]);
  readonly loading = signal(true);

  readonly transaction = signal<'' | TypeTransaction>('');
  readonly motCle = signal('');
  readonly ville = signal('');
  readonly typeBien = signal<'' | TypeBien>('');
  readonly prixMax = signal<number | null>(null);
  readonly surfaceMin = signal<number | null>(null);
  readonly sortBy = signal<'recent' | 'prixAsc' | 'prixDesc' | 'surfaceDesc'>('recent');

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      if (params['typeTransaction'] === 'VENTE' || params['typeTransaction'] === 'LOCATION') {
        this.transaction.set(params['typeTransaction']);
      }
      if (params['ville']) this.ville.set(params['ville']);
      if (params['type']) this.typeBien.set(params['type']);
      if (params['prixMax']) this.prixMax.set(Number(params['prixMax']));
      this.chargerBiens();
    });
  }

  setTransaction(tx: '' | TypeTransaction): void {
    this.transaction.set(tx);
    this.chargerBiens();
  }

  onSortChange(value: 'recent' | 'prixAsc' | 'prixDesc' | 'surfaceDesc'): void {
    this.sortBy.set(value);
    this.chargerBiens();
  }

  reinitialiser(): void {
    this.transaction.set('');
    this.motCle.set('');
    this.ville.set('');
    this.typeBien.set('');
    this.prixMax.set(null);
    this.surfaceMin.set(null);
    this.sortBy.set('recent');
    this.chargerBiens();
  }

  chargerBiens(): void {
    this.loading.set(true);
    this.bienService
      .listerBiens({
        typeTransaction: this.transaction() || undefined,
        ville: this.ville() || undefined,
        type: this.typeBien() || undefined,
        prixMax: this.prixMax(),
        surfaceMin: this.surfaceMin(),
        q: this.motCle() || undefined,
        sortBy: this.sortBy()
      })
      .subscribe({
        next: (list) => {
          this.biens.set(list);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
  }
}
