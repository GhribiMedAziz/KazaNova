export type Role = 'CLIENT' | 'AGENT' | 'ADMIN';

export interface ProfilAgent {
  id: number;
  agence: string | null;
  numeroLicence: string | null;
  biographie: string | null;
  noteMoyenne: number;
}

export interface Utilisateur {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string | null;
  role: Role;
  actif: boolean;
  profilAgent: ProfilAgent | null;
}

export interface AuthResponse {
  token: string;
  type: string;
  utilisateur: Utilisateur;
}

export interface LoginRequest {
  email: string;
  motDePasse: string;
}

export interface RegisterRequest {
  nom: string;
  prenom: string;
  email: string;
  motDePasse: string;
  telephone?: string;
  role: 'CLIENT' | 'AGENT';
  agence?: string;
  numeroLicence?: string;
  biographie?: string;
}

export interface UpdateProfilRequest {
  nom: string;
  prenom: string;
  telephone?: string;
  agence?: string;
  numeroLicence?: string;
  biographie?: string;
}
