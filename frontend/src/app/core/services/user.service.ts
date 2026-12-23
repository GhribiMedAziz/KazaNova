import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Role, UpdateProfilRequest, Utilisateur } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getMonProfil(): Observable<Utilisateur> {
    return this.http.get<Utilisateur>(`${this.baseUrl}/utilisateurs/me`);
  }

  modifierMonProfil(payload: UpdateProfilRequest): Observable<Utilisateur> {
    return this.http.put<Utilisateur>(`${this.baseUrl}/utilisateurs/me`, payload);
  }

  listerAgents(): Observable<Utilisateur[]> {
    return this.http.get<Utilisateur[]>(`${this.baseUrl}/utilisateurs/agents`);
  }

  getUtilisateurById(id: number): Observable<Utilisateur> {
    return this.http.get<Utilisateur>(`${this.baseUrl}/utilisateurs/${id}`);
  }

  // Endpoints réservés au rôle ADMIN
  listerTousLesUtilisateurs(): Observable<Utilisateur[]> {
    return this.http.get<Utilisateur[]>(`${this.baseUrl}/admin/utilisateurs`);
  }

  changerStatut(id: number, actif: boolean): Observable<Utilisateur> {
    const params = new HttpParams().set('actif', String(actif));
    return this.http.patch<Utilisateur>(`${this.baseUrl}/admin/utilisateurs/${id}/statut`, null, { params });
  }

  changerRole(id: number, role: Role): Observable<Utilisateur> {
    const params = new HttpParams().set('role', role);
    return this.http.patch<Utilisateur>(`${this.baseUrl}/admin/utilisateurs/${id}/role`, null, { params });
  }
}
