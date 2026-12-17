import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { Bien, BienService } from '../../core/services/bien.service';
import { Utilisateur } from '../../core/models/user.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <!-- HERO SECTION -->
    <section class="hero">
      <img
        src="https://vocal-peony-00801757.figma.site/images/villa-kazanova.png"
        alt="Villa contemporaine KazaNova"
        class="hero-bg" />
      <div class="hero-overlay"></div>

      <div class="container hero-inner">
        <div class="hero-eyebrow">
          <span class="eyebrow-line"></span>
          <span>L’IMMOBILIER, AUTREMENT</span>
        </div>

        <h1 class="hero-title">
          Trouvez votre bien,<br />
          <em>vivez vos rêves.</em>
        </h1>

        <p class="hero-subtitle">
          Des biens d’exception, un accompagnement sur mesure.<br />
          Donnons vie à votre projet immobilier en Tunisie.
        </p>

        <!-- STATISTIQUES LIVE DEPUIS LA BASE DE DONNEES (ZERO DONNEE STATIQUE) -->
        <div class="social-proof">
          @if (agents().length > 0) {
            <div class="live-avatars">
              @for (agent of agents().slice(0, 3); track agent.id) {
                <span class="mini-avatar" [title]="agent.prenom + ' ' + agent.nom">
                  {{ agent.prenom[0] }}{{ agent.nom[0] }}
                </span>
              }
            </div>
          }
          <div>
            @if (averageAgentRating() > 0) {
              <div class="stars">★ {{ averageAgentRating() | number:'1.1-1' }} / 5</div>
            }
            <div class="proof-text">
              {{ agents().length }} {{ agents().length > 1 ? 'conseillers certifiés' : 'conseiller certifié' }}
              ·
              {{ allBiens().length }} {{ allBiens().length > 1 ? 'annonces publiées' : 'annonce publiée' }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FLOATING SEARCH CARD (FILTRES 100% DYNAMIQUES DEPUIS LA BDD) -->
    <section class="container search-section">
      <div class="search-card">
        <div class="search-tabs">
          <button
            type="button"
            [class.active]="transaction() === 'VENTE'"
            (click)="selectTransaction('VENTE')">
            Acheter
          </button>
          <button
            type="button"
            [class.active]="transaction() === 'LOCATION'"
            (click)="selectTransaction('LOCATION')">
            Louer
          </button>
        </div>

        <div class="search-grid">
          <div class="field">
            <label for="ville-select">Localisation</label>
            <select id="ville-select" class="form-control" [ngModel]="ville()" (ngModelChange)="ville.set($event)">
              <option value="">
                {{ availableCities().length > 0 ? 'Toutes les villes' : 'Aucune ville en base' }}
              </option>
              @for (city of availableCities(); track city) {
                <option [value]="city">{{ city }}</option>
              }
            </select>
          </div>

          <div class="field">
            <label for="type-select">Type de bien</label>
            <select id="type-select" class="form-control" [ngModel]="typeBien()" (ngModelChange)="typeBien.set($event)">
              <option value="">
                {{ availableTypes().length > 0 ? 'Tous les types' : 'Aucun type en base' }}
              </option>
              @for (type of availableTypes(); track type) {
                <option [value]="type">{{ formatTypeLabel(type) }}</option>
              }
            </select>
          </div>

          <div class="field">
            <label for="budget-input">Budget maximum (TND)</label>
            <input
              id="budget-input"
              type="number"
              min="0"
              class="form-control"
              [ngModel]="budgetMax()"
              (ngModelChange)="budgetMax.set($event ? +$event : null)"
              placeholder="Sans limite" />
          </div>

          <div class="field field-btn">
            <button type="button" class="btn btn-primary search-btn" (click)="rechercher()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
              </svg>
              <span>Rechercher</span>
            </button>
          </div>
        </div>
      </div>

      <div class="trust-row">
        <span><i class="check">✓</i> Des annonces vérifiées</span>
        <span><i class="check">✓</i> Des experts à votre écoute</span>
        <span><i class="check">✓</i> Un accompagnement de A à Z</span>
      </div>
    </section>

    <!-- NOTRE SELECTION (DONNEES REELLES VIA GET /api/biens) -->
    <section id="selection" class="container section">
      <div class="section-head">
        <div>
          <span class="eyebrow">NOTRE SÉLECTION</span>
          <h2 class="section-title">Des biens qui vous ressemblent</h2>
          <p class="section-sub">Découvrez nos dernières opportunités publiées sur la plateforme.</p>
        </div>
      </div>

      @if (loadingBiens()) {
        <div class="card muted-text">Chargement des annonces depuis la base de données...</div>
      } @else if (displayedBiens().length === 0) {
        <div class="card empty-state">
          <div class="empty-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
          </div>
          <h3>Aucune annonce publiée pour le moment</h3>
          <p class="muted-text">
            Les biens immobiliers, villes et types disponibles s’afficheront automatiquement ici dès leur publication via <code>bien-service</code>.
          </p>
          @if (!auth.isLoggedIn()) {
            <a routerLink="/register" class="btn btn-outline btn-sm">Créer un compte pour recevoir nos alertes</a>
          }
        </div>
      } @else {
        <div class="properties-grid">
          @for (bien of displayedBiens(); track bien.id) {
            <article class="property-card">
              <div class="property-img-wrap">
                <img [src]="getMainPhoto(bien)" [alt]="bien.titre" />
                <span class="prop-badge">{{ bien.typeTransaction === 'LOCATION' ? 'À LOUER' : 'À VENDRE' }}</span>
              </div>

              <div class="property-body">
                <span class="prop-eyebrow">{{ formatTypeLabel(bien.type) }} · {{ bien.ville }}</span>
                <h3 class="prop-title">{{ bien.titre }}</h3>
                <div class="prop-specs">
                  @if (bien.pieces) {
                    <span>{{ bien.pieces }} pièces</span>
                    <span class="dot">•</span>
                  }
                  <span>{{ bien.surface }} m²</span>
                </div>
                <div class="prop-footer">
                  <span class="prop-price">{{ bien.prix | number:'1.0-0' }} <small>TND</small></span>
                  <span class="arrow-circle">→</span>
                </div>
              </div>
            </article>
          }
        </div>
      }
    </section>

    <!-- NOS AGENTS IMMOBILIERS (DONNEES LIVE UTILISATEUR-SERVICE) -->
    <section class="container section">
      <div class="section-head">
        <div>
          <span class="eyebrow">NOS CONSEILLERS</span>
          <h2 class="section-title">Des experts dédiés à votre projet</h2>
          <p class="section-sub">Agents immobiliers certifiés et synchronisés en direct depuis notre base de données.</p>
        </div>
        @if (!auth.isLoggedIn()) {
          <a routerLink="/register" class="view-all">Rejoindre l’équipe KazaNova <span>→</span></a>
        }
      </div>

      @if (loadingAgents()) {
        <div class="card muted-text">Chargement de nos conseillers...</div>
      } @else if (agents().length === 0) {
        <div class="card empty-agents">
          <p class="muted-text">Aucun conseiller enregistré pour le moment.</p>
          <a routerLink="/register" class="btn btn-primary btn-sm">Créer un compte Agent</a>
        </div>
      } @else {
        <div class="agents-grid">
          @for (agent of agents(); track agent.id) {
            <article class="card agent-card">
              <div class="agent-header">
                <div class="agent-avatar">{{ agent.prenom[0] }}{{ agent.nom[0] }}</div>
                <div>
                  <h3 class="agent-name">{{ agent.prenom }} {{ agent.nom }}</h3>
                  <span class="agent-agency">{{ agent.profilAgent?.agence || 'KazaNova Immobilier' }}</span>
                </div>
              </div>

              <p class="agent-bio">
                {{ agent.profilAgent?.biographie || 'Conseiller immobilier dédié à l’accompagnement de vos projets.' }}
              </p>

              <div class="agent-footer">
                <span class="agent-rating">★ {{ (agent.profilAgent?.noteMoyenne ?? 0) | number:'1.1-1' }} / 5</span>
                @if (agent.profilAgent?.numeroLicence) {
                  <span class="agent-license">Réf. {{ agent.profilAgent?.numeroLicence }}</span>
                }
              </div>
            </article>
          }
        </div>
      }
    </section>

    <!-- L'ESPRIT KAZANOVA (BANDE CREME) -->
    <section id="esprit" class="spirit-band">
      <div class="container spirit-grid">
        <div>
          <span class="eyebrow">L’ESPRIT KAZANOVA</span>
          <h2 class="spirit-title">
            Bien plus qu’une agence.<br />
            Un partenaire de confiance.
          </h2>
        </div>

        <div class="pillars-grid">
          <div class="pillar">
            <svg class="pillar-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <path d="m9 12 2 2 4-4"/>
            </svg>
            <h3>La confiance avant tout</h3>
            <p>Des biens vérifiés et une transparence à chaque étape.</p>
          </div>

          <div class="pillar">
            <svg class="pillar-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
              <circle cx="8" cy="8" r="4"/>
              <path d="m11 11 9 9m-2-2 2-2m-5-1 2-2"/>
            </svg>
            <h3>Votre projet, notre priorité</h3>
            <p>Un conseiller dédié, de la première visite à la remise des clés.</p>
          </div>

          <div class="pillar">
            <svg class="pillar-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
            <h3>L’expertise locale</h3>
            <p>Une connaissance fine du marché immobilier tunisien.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- BANNIERE ALERTE BORDEAUX -->
    <section class="container alert-section">
      <div class="alert-banner">
        <div class="alert-left">
          <svg class="bell-icon" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <div>
            <h2>Le bon bien, au bon moment.</h2>
            <p>Créez votre alerte et découvrez les biens qui correspondent à vos envies.</p>
          </div>
        </div>

        <a [routerLink]="auth.isLoggedIn() ? '/profil' : '/register'" class="btn btn-gold">
          Créer mon alerte <span>→</span>
        </a>
      </div>
    </section>
  `,
  styles: [`
    /* HERO */
    .hero {
      position: relative;
      min-height: 580px;
      background: #363b32;
      display: flex;
      align-items: center;
      overflow: hidden;
      padding: 4.5rem 0 6.5rem;
    }
    .hero-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 58%;
    }
    .hero-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0.35) 55%, rgba(0, 0, 0, 0.08) 100%);
    }
    .hero-inner {
      position: relative;
      z-index: 2;
      color: #ffffff;
    }
    .hero-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 0.74rem;
      font-weight: 600;
      letter-spacing: 0.22em;
      color: var(--kz-gold-eyebrow);
      margin-bottom: 1.25rem;
    }
    .eyebrow-line {
      width: 28px;
      height: 1.5px;
      background: #d4ad70;
    }
    .hero-title {
      font-family: var(--kz-font-display);
      font-size: clamp(2.6rem, 5vw, 4.1rem);
      line-height: 1.08;
      margin-bottom: 1.25rem;
      font-weight: 400;
    }
    .hero-title em {
      font-style: italic;
      color: var(--kz-gold-hero);
    }
    .hero-subtitle {
      font-size: 1.02rem;
      color: rgba(255, 255, 255, 0.88);
      line-height: 1.65;
      margin-bottom: 2rem;
    }
    .social-proof {
      display: inline-flex;
      align-items: center;
      gap: 0.9rem;
    }
    .live-avatars { display: flex; }
    .mini-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--kz-wine);
      color: var(--kz-gold-cta);
      border: 2px solid #ffffff;
      font-family: var(--kz-font-display);
      font-size: 0.9rem;
      display: grid;
      place-items: center;
      text-transform: uppercase;
      margin-left: -10px;
    }
    .mini-avatar:first-child { margin-left: 0; }
    .stars {
      color: #eac487;
      font-size: 0.86rem;
      font-weight: 600;
      line-height: 1.2;
    }
    .proof-text {
      font-size: 0.84rem;
      color: rgba(255, 255, 255, 0.9);
      font-weight: 500;
    }

    /* FLOATING SEARCH CARD */
    .search-section {
      position: relative;
      z-index: 10;
      margin-top: -58px;
    }
    .search-card {
      background: #ffffff;
      border: 1px solid var(--kz-stone-100);
      border-radius: 14px;
      box-shadow: var(--kz-shadow-lg);
      padding: 1.25rem 1.75rem 1.6rem;
      max-width: 1040px;
      margin: 0 auto;
    }
    .search-tabs {
      display: flex;
      gap: 1.5rem;
      border-bottom: 1px solid var(--kz-stone-100);
      margin-bottom: 1.25rem;
    }
    .search-tabs button {
      background: none;
      border: none;
      border-bottom: 2px solid transparent;
      padding: 0.45rem 0.2rem 0.7rem;
      font-family: var(--kz-font-sans);
      font-size: 0.92rem;
      font-weight: 600;
      color: var(--kz-stone-500);
      cursor: pointer;
    }
    .search-tabs button.active {
      color: var(--kz-wine);
      border-bottom-color: var(--kz-wine);
    }
    .search-grid {
      display: grid;
      grid-template-columns: 1.2fr 1.2fr 1.2fr auto;
      gap: 1rem;
      align-items: end;
    }
    .field label {
      display: block;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--kz-ink);
      margin-bottom: 0.4rem;
    }
    .search-btn {
      height: 44px;
      padding: 0 1.6rem;
    }
    .trust-row {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 2rem;
      margin-top: 1.4rem;
      font-size: 0.84rem;
      color: var(--kz-stone-600);
    }
    .check {
      color: var(--kz-gold);
      font-style: normal;
      font-weight: 700;
      margin-right: 0.35rem;
    }

    /* SECTIONS */
    .section { padding-top: 4rem; }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 2rem;
    }
    .section-title {
      font-size: clamp(1.9rem, 3vw, 2.4rem);
      color: var(--kz-ink);
      margin: 0.35rem 0 0.4rem;
    }
    .section-sub {
      color: var(--kz-stone-500);
      font-size: 0.94rem;
    }
    .view-all {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--kz-wine);
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }
    .view-all:hover { opacity: 0.75; }

    /* EMPTY STATE */
    .empty-state {
      text-align: center;
      padding: 3.2rem 1.5rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    }
    .empty-icon {
      width: 58px;
      height: 58px;
      border-radius: 50%;
      background: var(--kz-cream);
      color: var(--kz-gold);
      display: grid;
      place-items: center;
      margin-bottom: 0.25rem;
    }
    .empty-state h3 {
      font-size: 1.55rem;
      color: var(--kz-ink);
    }
    .empty-state p { max-width: 500px; }

    /* PROPERTIES GRID */
    .properties-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
    }
    .property-card {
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
    .property-img-wrap {
      position: relative;
      height: 230px;
      overflow: hidden;
      background: var(--kz-cream);
    }
    .property-img-wrap img {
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
    .property-body { padding: 1.25rem; }
    .prop-eyebrow {
      font-size: 0.72rem;
      font-weight: 600;
      letter-spacing: 0.14em;
      color: var(--kz-gold);
      text-transform: uppercase;
    }
    .prop-title {
      font-size: 1.32rem;
      margin: 0.35rem 0 0.45rem;
      color: var(--kz-ink);
    }
    .prop-specs {
      display: flex;
      gap: 0.5rem;
      font-size: 0.84rem;
      color: var(--kz-stone-600);
      margin-bottom: 1rem;
    }
    .dot { color: var(--kz-stone-300); }
    .prop-footer {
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
    .prop-price small { font-size: 0.75rem; font-weight: 600; }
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

    /* AGENTS GRID */
    .agents-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.4rem;
    }
    .agent-card {
      display: flex;
      flex-direction: column;
      gap: 0.95rem;
    }
    .agent-header {
      display: flex;
      align-items: center;
      gap: 0.9rem;
    }
    .agent-avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: var(--kz-cream);
      color: var(--kz-wine);
      font-family: var(--kz-font-display);
      font-size: 1.2rem;
      display: grid;
      place-items: center;
      text-transform: uppercase;
      border: 1px solid #e6dccb;
    }
    .agent-name { font-size: 1.25rem; color: var(--kz-ink); }
    .agent-agency { font-size: 0.82rem; color: var(--kz-gold); font-weight: 600; }
    .agent-bio { font-size: 0.89rem; color: var(--kz-stone-600); flex: 1; }
    .agent-footer {
      border-top: 1px solid var(--kz-stone-100);
      padding-top: 0.85rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.84rem;
    }
    .agent-rating { color: var(--kz-wine); font-weight: 700; }
    .agent-license { color: var(--kz-stone-500); }
    .muted-text { color: var(--kz-stone-500); font-size: 0.92rem; }
    .empty-agents {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
    }

    /* L'ESPRIT KAZANOVA */
    .spirit-band {
      background: var(--kz-cream);
      margin-top: 4.5rem;
      padding: 4.5rem 0;
    }
    .spirit-grid {
      display: grid;
      grid-template-columns: 1fr 2fr;
      gap: 3rem;
      align-items: start;
    }
    .spirit-title {
      font-size: clamp(1.9rem, 2.8vw, 2.35rem);
      line-height: 1.2;
      color: var(--kz-ink);
      margin-top: 0.6rem;
    }
    .pillars-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2rem;
    }
    .pillar-icon { color: var(--kz-gold); margin-bottom: 1rem; }
    .pillar h3 {
      font-family: var(--kz-font-sans);
      font-size: 0.96rem;
      font-weight: 700;
      color: var(--kz-ink);
      margin-bottom: 0.5rem;
    }
    .pillar p {
      font-size: 0.88rem;
      color: var(--kz-stone-600);
      line-height: 1.6;
    }

    /* BURGUNDY ALERT BANNER */
    .alert-section { padding: 3.5rem 1.5rem 4rem; }
    .alert-banner {
      background: var(--kz-wine);
      color: #ffffff;
      border-radius: 16px;
      padding: 2.4rem 3rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1.5rem;
    }
    .alert-left {
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }
    .bell-icon { color: #dbb976; flex-shrink: 0; }
    .alert-banner h2 {
      font-size: 1.85rem;
      color: #ffffff;
      margin-bottom: 0.25rem;
    }
    .alert-banner p { color: #ebdce0; font-size: 0.92rem; }

    @media (max-width: 960px) {
      .search-grid { grid-template-columns: 1fr 1fr; }
      .properties-grid { grid-template-columns: 1fr; }
      .spirit-grid { grid-template-columns: 1fr; }
      .pillars-grid { grid-template-columns: 1fr; }
      .alert-banner { padding: 2rem 1.5rem; }
    }
    @media (max-width: 600px) {
      .search-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class HomeComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly bienService = inject(BienService);
  readonly auth = inject(AuthService);

  readonly transaction = signal<'VENTE' | 'LOCATION'>('VENTE');
  readonly ville = signal('');
  readonly typeBien = signal('');
  readonly budgetMax = signal<number | null>(null);

  readonly allBiens = signal<Bien[]>([]);
  readonly displayedBiens = signal<Bien[]>([]);
  readonly loadingBiens = signal(true);

  readonly agents = signal<Utilisateur[]>([]);
  readonly loadingAgents = signal(true);

  readonly availableCities = computed(() => {
    const cities = this.allBiens()
      .map((b) => b.ville?.trim())
      .filter((v): v is string => Boolean(v));
    return Array.from(new Set(cities)).sort((a, b) => a.localeCompare(b));
  });

  readonly availableTypes = computed(() => {
    const types = this.allBiens()
      .map((b) => b.type)
      .filter((t): t is Bien['type'] => Boolean(t));
    return Array.from(new Set(types));
  });

  readonly averageAgentRating = computed(() => {
    const rated = this.agents()
      .map((a) => a.profilAgent?.noteMoyenne ?? 0)
      .filter((n) => n > 0);
    if (rated.length === 0) return 0;
    return rated.reduce((sum, n) => sum + n, 0) / rated.length;
  });

  ngOnInit(): void {
    this.bienService.listerBiens().subscribe({
      next: (data) => {
        this.allBiens.set(data);
        this.displayedBiens.set(data);
        this.loadingBiens.set(false);
      },
      error: () => {
        this.loadingBiens.set(false);
      }
    });

    this.userService.listerAgents().subscribe({
      next: (data) => {
        this.agents.set(data);
        this.loadingAgents.set(false);
      },
      error: () => {
        this.loadingAgents.set(false);
      }
    });
  }

  selectTransaction(tx: 'VENTE' | 'LOCATION'): void {
    this.transaction.set(tx);
  }

  rechercher(): void {
    this.loadingBiens.set(true);
    this.bienService
      .listerBiens({
        typeTransaction: this.transaction(),
        ville: this.ville() || undefined,
        type: this.typeBien() || undefined,
        prixMax: this.budgetMax()
      })
      .subscribe({
        next: (data) => {
          this.displayedBiens.set(data);
          this.loadingBiens.set(false);
          document.getElementById('selection')?.scrollIntoView({ behavior: 'smooth' });
        },
        error: () => {
          this.loadingBiens.set(false);
        }
      });
  }

  formatTypeLabel(type: Bien['type']): string {
    const labels: Record<Bien['type'], string> = {
      APPARTEMENT: 'Appartement',
      VILLA: 'Villa',
      TERRAIN: 'Terrain',
      BUREAU: 'Bureau'
    };
    return labels[type] ?? type;
  }

  getMainPhoto(bien: Bien): string {
    const main = bien.photos?.find((p) => p.principale) ?? bien.photos?.[0];
    return main?.url || 'https://vocal-peony-00801757.figma.site/images/villa-kazanova.png';
  }
}
