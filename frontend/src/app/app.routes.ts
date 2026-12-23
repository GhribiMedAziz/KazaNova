import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/auth/login.component';
import { RegisterComponent } from './pages/auth/register.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { BiensListComponent } from './pages/biens/biens-list.component';
import { BienDetailComponent } from './pages/biens/bien-detail.component';
import { AgentBiensComponent } from './pages/agent/agent-biens.component';
import { AdminUsersComponent } from './pages/admin/admin-users.component';
import { AdminBiensComponent } from './pages/admin/admin-biens.component';
import { adminGuard, agentGuard, authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'biens', component: BiensListComponent },
  { path: 'biens/:id', component: BienDetailComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'profil', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'agent/biens', component: AgentBiensComponent, canActivate: [agentGuard] },
  { path: 'admin/utilisateurs', component: AdminUsersComponent, canActivate: [adminGuard] },
  { path: 'admin/biens', component: AdminBiensComponent, canActivate: [adminGuard] },
  { path: '**', redirectTo: '' }
];
