import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface BienPhoto {
  id: number;
  url: string;
  principale: boolean;
}

export interface Bien {
  id: number;
  titre: string;
  description?: string;
  type: 'APPARTEMENT' | 'VILLA' | 'TERRAIN' | 'BUREAU';
  typeTransaction?: 'VENTE' | 'LOCATION';
  prix: number;
  ville: string;
  surface: number;
  pieces?: number;
  statut: string;
  agentId: number;
  photos?: BienPhoto[];
}

export interface BienSearchCriteria {
  typeTransaction?: 'VENTE' | 'LOCATION';
  ville?: string;
  type?: string;
  prixMax?: number | null;
}

@Injectable({ providedIn: 'root' })
export class BienService {
  private readonly http = inject(HttpClient);

  listerBiens(criteria?: BienSearchCriteria): Observable<Bien[]> {
    let params = new HttpParams();
    if (criteria?.typeTransaction) {
      params = params.set('typeTransaction', criteria.typeTransaction);
    }
    if (criteria?.ville) {
      params = params.set('ville', criteria.ville);
    }
    if (criteria?.type) {
      params = params.set('type', criteria.type);
    }
    if (criteria?.prixMax && criteria.prixMax > 0) {
      params = params.set('prixMax', String(criteria.prixMax));
    }

    return this.http.get<Bien[]>(`${environment.apiUrl}/biens`, { params }).pipe(
      catchError(() => of([]))
    );
  }
}
