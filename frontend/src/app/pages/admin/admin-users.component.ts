import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { Role, Utilisateur } from '../../core/models/user.model';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="admin-shell">
      <!-- SIDEBAR BORDEAUX FONCÉ (FIDÈLE À LA MAQUETTE FIGMA) -->
      <aside class="admin-sidebar">
        <div class="sidebar-head">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <path d="m9 12 2 2 4-4"/>
          </svg>
          <span>SUPERVISION</span>
        </div>

        <nav class="sidebar-nav">
          <button type="button" [class.active]="roleFilter() === 'ALL'" (click)="roleFilter.set('ALL')">
            <span>Tous les comptes</span>
            <span class="pill-count">{{ users().length }}</span>
          </button>
          <button type="button" [class.active]="roleFilter() === 'CLIENT'" (click)="roleFilter.set('CLIENT')">
            <span>Clients</span>
            <span class="pill-count">{{ countByRole('CLIENT') }}</span>
          </button>
          <button type="button" [class.active]="roleFilter() === 'AGENT'" (click)="roleFilter.set('AGENT')">
            <span>Agents immobiliers</span>
            <span class="pill-count">{{ countByRole('AGENT') }}</span>
          </button>
          <button type="button" [class.active]="roleFilter() === 'ADMIN'" (click)="roleFilter.set('ADMIN')">
            <span>Administrateurs</span>
            <span class="pill-count">{{ countByRole('ADMIN') }}</span>
          </button>

          <div class="sidebar-divider"></div>
          <a routerLink="/admin/biens" class="sidebar-link">Modérer les annonces ↗</a>
        </nav>

        <p class="sidebar-note">
          Accès sécurisé par JWT via l’API Gateway. Seuls les comptes ADMIN peuvent modifier les rôles et statuts.
        </p>
      </aside>

      <!-- PANNEAU PRINCIPAL -->
      <div class="admin-main">
        <div class="admin-head">
          <span class="eyebrow">CONTRÔLE & MODÉRATION</span>
          <h1>Superviser, vérifier, gérer.</h1>
          <p class="muted">Gérez l’ensemble des comptes clients, agents et administrateurs KazaNova.</p>
        </div>

        <div class="kpi-grid">
          <div class="card kpi-card">
            <span class="kpi-label">Total utilisateurs</span>
            <strong class="kpi-value">{{ users().length }}</strong>
          </div>
          <div class="card kpi-card">
            <span class="kpi-label">Agents certifiés</span>
            <strong class="kpi-value">{{ countByRole('AGENT') }}</strong>
          </div>
          <div class="card kpi-card">
            <span class="kpi-label">Comptes actifs</span>
            <strong class="kpi-value">{{ activeCount() }}</strong>
          </div>
        </div>

        @if (feedback()) {
          <div class="alert alert-success">{{ feedback() }}</div>
        }
        @if (errorMessage()) {
          <div class="alert alert-error">{{ errorMessage() }}</div>
        }

        <div class="card table-card">
          <div class="table-toolbar">
            <h2>Annuaire des comptes ({{ filteredUsers().length }})</h2>
            <input
              class="form-control search-input"
              [ngModel]="searchTerm()"
              (ngModelChange)="searchTerm.set($event)"
              placeholder="Rechercher par nom, prénom ou e-mail..." />
          </div>

          @if (loading()) {
            <p class="muted">Chargement des utilisateurs...</p>
          } @else {
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Utilisateur</th>
                    <th>Adresse e-mail</th>
                    <th>Rôle</th>
                    <th>Statut</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  @for (u of filteredUsers(); track u.id) {
                    <tr>
                      <td class="id-cell">#{{ u.id }}</td>
                      <td>
                        <strong>{{ u.prenom }} {{ u.nom }}</strong>
                        @if (u.profilAgent?.agence) {
                          <div class="sub">{{ u.profilAgent?.agence }}</div>
                        }
                      </td>
                      <td>{{ u.email }}</td>
                      <td>
                        <select
                          class="form-control inline-select"
                          [ngModel]="u.role"
                          [disabled]="u.id === currentUserId()"
                          (ngModelChange)="onRoleChange(u, $event)">
                          <option value="CLIENT">CLIENT</option>
                          <option value="AGENT">AGENT</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                      <td>
                        <span class="badge" [ngClass]="u.actif ? 'badge-active' : 'badge-inactive'">
                          {{ u.actif ? 'Actif' : 'Désactivé' }}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          class="btn btn-outline btn-sm"
                          [disabled]="u.id === currentUserId()"
                          (click)="onToggleStatus(u)">
                          {{ u.actif ? 'Désactiver' : 'Activer' }}
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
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
    .sidebar-nav {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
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
      transition: background 0.15s ease;
    }
    .sidebar-nav button:hover {
      background: rgba(255, 255, 255, 0.1);
    }
    .sidebar-nav button.active {
      background: #ffffff;
      color: var(--kz-wine);
      font-weight: 700;
    }
    .pill-count {
      font-size: 0.78rem;
      opacity: 0.85;
    }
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

    .admin-main {
      padding: 2.5rem 2.75rem 4rem;
      max-width: 1200px;
      width: 100%;
    }
    .admin-head { margin-bottom: 1.8rem; }
    .admin-head h1 {
      font-size: clamp(2rem, 3vw, 2.5rem);
      color: var(--kz-ink);
      margin: 0.3rem 0 0.35rem;
    }
    .muted { color: var(--kz-stone-500); font-size: 0.92rem; }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.25rem;
      margin-bottom: 1.75rem;
    }
    .kpi-card {
      border-top: 4px solid var(--kz-wine);
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      padding: 1.35rem 1.5rem;
    }
    .kpi-label {
      font-size: 0.84rem;
      color: var(--kz-stone-600);
      font-weight: 500;
    }
    .kpi-value {
      font-family: var(--kz-font-display);
      font-size: 2.3rem;
      color: var(--kz-wine);
      line-height: 1;
    }

    .table-card { padding: 1.65rem; }
    .table-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1.25rem;
    }
    .table-toolbar h2 {
      font-size: 1.45rem;
      color: var(--kz-ink);
    }
    .search-input {
      max-width: 320px;
    }
    .table-wrap { overflow-x: auto; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9rem;
    }
    th, td {
      text-align: left;
      padding: 0.9rem 0.75rem;
      border-bottom: 1px solid var(--kz-stone-100);
    }
    th {
      font-size: 0.74rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--kz-stone-500);
    }
    .id-cell { color: var(--kz-stone-500); font-weight: 600; }
    .sub { font-size: 0.78rem; color: var(--kz-gold); }
    .inline-select {
      width: 122px;
      padding: 0.38rem 0.55rem;
      font-size: 0.82rem;
    }

    @media (max-width: 960px) {
      .admin-shell { grid-template-columns: 1fr; }
      .admin-main { padding: 1.5rem; }
      .kpi-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class AdminUsersComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly authService = inject(AuthService);

  readonly users = signal<Utilisateur[]>([]);
  readonly loading = signal(true);
  readonly searchTerm = signal('');
  readonly roleFilter = signal<'ALL' | Role>('ALL');
  readonly feedback = signal('');
  readonly errorMessage = signal('');

  readonly currentUserId = computed(() => this.authService.currentUser()?.id ?? -1);
  readonly activeCount = computed(() => this.users().filter((u) => u.actif).length);

  readonly filteredUsers = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    const role = this.roleFilter();
    return this.users().filter((u) => {
      const matchRole = role === 'ALL' || u.role === role;
      const matchText =
        !q ||
        u.nom.toLowerCase().includes(q) ||
        u.prenom.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      return matchRole && matchText;
    });
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  countByRole(role: Role): number {
    return this.users().filter((u) => u.role === role).length;
  }

  onToggleStatus(u: Utilisateur): void {
    this.feedback.set('');
    this.errorMessage.set('');
    this.userService.changerStatut(u.id, !u.actif).subscribe({
      next: (updated) => {
        this.users.update((list) => list.map((item) => (item.id === updated.id ? updated : item)));
        this.feedback.set(`Compte ${updated.email} ${updated.actif ? 'activé' : 'désactivé'}.`);
      },
      error: () => this.errorMessage.set('Erreur lors du changement de statut.')
    });
  }

  onRoleChange(u: Utilisateur, newRole: Role): void {
    this.feedback.set('');
    this.errorMessage.set('');
    this.userService.changerRole(u.id, newRole).subscribe({
      next: (updated) => {
        this.users.update((list) => list.map((item) => (item.id === updated.id ? updated : item)));
        this.feedback.set(`Rôle de ${updated.email} modifié vers ${updated.role}.`);
      },
      error: () => this.errorMessage.set('Erreur lors du changement de rôle.')
    });
  }

  private loadUsers(): void {
    this.loading.set(true);
    this.userService.listerTousLesUtilisateurs().subscribe({
      next: (list) => {
        this.users.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Impossible de charger la liste des utilisateurs.');
      }
    });
  }
}
