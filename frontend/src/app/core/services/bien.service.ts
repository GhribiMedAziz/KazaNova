import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';

export type TypeBien = 'APPARTEMENT' | 'VILLA' | 'TERRAIN' | 'BUREAU';
export type TypeTransaction = 'VENTE' | 'LOCATION';
export type StatutBien = 'EN_ATTENTE' | 'DISPONIBLE' | 'EN_PAUSE' | 'RESERVE' | 'VENDU' | 'LOUE' | 'REFUSE';

export interface BienPhoto {
  id: number;
  url: string;
  principale: boolean;
}

export interface Bien {
  id: number;
  titre: string;
  description?: string | null;
  type: TypeBien;
  typeTransaction: TypeTransaction;
  prix: number;
  ville: string;
  adresse?: string | null;
  surface: number;
  pieces: number;
  statut: StatutBien;
  motifRefus?: string | null;
  agentId: number;
  dateCreation: string;
  photos: BienPhoto[];
}

export interface BienPayload {
  titre: string;
  description?: string;
  type: TypeBien;
  typeTransaction: TypeTransaction;
  prix: number;
  ville: string;
  adresse?: string;
  surface: number;
  pieces: number;
  photoUrls?: string[];
}

export interface BienSearchCriteria {
  typeTransaction?: TypeTransaction;
  ville?: string;
  type?: TypeBien | '';
  prixMin?: number | null;
  prixMax?: number | null;
  surfaceMin?: number | null;
  piecesMin?: number | null;
  q?: string;
  sortBy?: 'recent' | 'prixAsc' | 'prixDesc' | 'surfaceDesc';
}

@Injectable({ providedIn: 'root' })
export class BienService {
  private readonly http = inject(HttpClient);
  private readonly apiOrigin = environment.apiUrl.replace(/\/api$/, '');

  listerBiens(criteria?: BienSearchCriteria): Observable<Bien[]> {
    let params = new HttpParams();
    if (criteria?.typeTransaction) params = params.set('typeTransaction', criteria.typeTransaction);
    if (criteria?.ville) params = params.set('ville', criteria.ville);
    if (criteria?.type) params = params.set('type', criteria.type);
    if (criteria?.prixMin && criteria.prixMin > 0) params = params.set('prixMin', String(criteria.prixMin));
    if (criteria?.prixMax && criteria.prixMax > 0) params = params.set('prixMax', String(criteria.prixMax));
    if (criteria?.surfaceMin && criteria.surfaceMin > 0) params = params.set('surfaceMin', String(criteria.surfaceMin));
    if (criteria?.piecesMin && criteria.piecesMin > 0) params = params.set('piecesMin', String(criteria.piecesMin));
    if (criteria?.q) params = params.set('q', criteria.q);
    if (criteria?.sortBy) params = params.set('sortBy', criteria.sortBy);

    return this.http.get<Bien[]>(`${environment.apiUrl}/biens`, { params }).pipe(
      catchError(() => of([]))
    );
  }

  getBienById(id: number): Observable<Bien> {
    return this.http.get<Bien>(`${environment.apiUrl}/biens/${id}`);
  }

  mesBiens(): Observable<Bien[]> {
    return this.http.get<Bien[]>(`${environment.apiUrl}/biens/mes-biens`);
  }

  publierBien(payload: BienPayload): Observable<Bien> {
    return this.http.post<Bien>(`${environment.apiUrl}/biens`, payload);
  }

  modifierBien(id: number, payload: BienPayload): Observable<Bien> {
    return this.http.put<Bien>(`${environment.apiUrl}/biens/${id}`, payload);
  }

  changerStatut(id: number, statut: StatutBien): Observable<Bien> {
    const params = new HttpParams().set('statut', statut);
    return this.http.patch<Bien>(`${environment.apiUrl}/biens/${id}/statut`, null, { params });
  }

  uploaderPhoto(id: number, file: File, principale = false): Observable<Bien> {
    const formData = new FormData();
    formData.append('file', file);
    const params = new HttpParams().set('principale', String(principale));
    return this.http.post<Bien>(`${environment.apiUrl}/biens/${id}/photos/upload`, formData, { params });
  }

  supprimerBien(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/biens/${id}`);
  }

  // Modération Admin
  listerPourAdmin(statut?: StatutBien): Observable<Bien[]> {
    let params = new HttpParams();
    if (statut) params = params.set('statut', statut);
    return this.http.get<Bien[]>(`${environment.apiUrl}/admin/biens`, { params });
  }

  validerBien(id: number): Observable<Bien> {
    return this.http.patch<Bien>(`${environment.apiUrl}/admin/biens/${id}/valider`, null);
  }

  refuserBien(id: number, motif?: string): Observable<Bien> {
    let params = new HttpParams();
    if (motif) params = params.set('motif', motif);
    return this.http.patch<Bien>(`${environment.apiUrl}/admin/biens/${id}/refuser`, null, { params });
  }

  resolvePhotoUrl(url?: string | null): string {
    if (!url) return 'https://vocal-peony-00801757.figma.site/images/villa-kazanova.png';
    if (url.startsWith('/api/')) return `${this.apiOrigin}${url}`;
    return url;
  }

  getMainPhoto(bien: Bien): string {
    const main = bien.photos?.find((p) => p.principale) ?? bien.photos?.[0];
    return this.resolvePhotoUrl(main?.url);
  }

  formatType(type: TypeBien): string {
    const labels: Record<TypeBien, string> = {
      APPARTEMENT: 'Appartement',
      VILLA: 'Villa',
      TERRAIN: 'Terrain',
      BUREAU: 'Bureau'
    };
    return labels[type] ?? type;
  }

  formatStatut(statut: StatutBien): string {
    const labels: Record<StatutBien, string> = {
      EN_ATTENTE: 'En attente',
      DISPONIBLE: 'En ligne',
      EN_PAUSE: 'En pause',
      RESERVE: 'Réservé',
      VENDU: 'Vendu',
      LOUE: 'Loué',
      REFUSE: 'Refusée'
    };
    return labels[statut] ?? statut;
  }
}
