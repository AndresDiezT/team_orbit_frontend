import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// LAYOUTS
import { MainLayoutComponent } from './modules/teamorbit/layout/main-layout/main-layout.component';

// COMPONENTS
import { HomeComponent } from './modules/teamorbit/pages/home/home.component';
import { LoginComponent } from './modules/teamorbit/pages/login/login.component';
import { BoardListComponent } from './modules/teamorbit/pages/board-list/board-list.component';
import { BoardDetailsComponent } from './modules/teamorbit/pages/board-details/board-details.component';
import { RegisterComponent } from './modules/teamorbit/pages/register/register.component';
import { AuthGuard } from './modules/teamorbit/core/guards/auth.guard';
import { AdminUsersComponent } from './modules/teamorbit/pages/admin-users/admin-users.component';

const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: '', component: HomeComponent },
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent },
      { path: 'boards', component: BoardListComponent, canActivate: [AuthGuard] },
      { path: 'boards/:id', component: BoardDetailsComponent, canActivate: [AuthGuard] },
      { path: 'admin/users', component: AdminUsersComponent, canActivate: [AuthGuard] },
      { path: '**', redirectTo: '' }
    ]
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
