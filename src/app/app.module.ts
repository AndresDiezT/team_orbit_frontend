import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppRoutingModule } from './app-routing.module';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { DragDropModule } from '@angular/cdk/drag-drop';

import { AuthInterceptor } from './modules/teamorbit/core/interceptors/auth-interceptor.service';

// COMPONENTS
import { MainLayoutComponent } from './modules/teamorbit/layout/main-layout/main-layout.component';
import { AppComponent } from './app.component';
import { NavbarComponent } from './modules/teamorbit/shared/components/navbar/navbar.component';
import { SidenavComponent } from './modules/teamorbit/shared/components/sidenav/sidenav.component';

import { HomeComponent } from './modules/teamorbit/pages/home/home.component';
import { BoardListComponent } from './modules/teamorbit/pages/board-list/board-list.component'
import { BoardDetailsComponent } from './modules/teamorbit/pages/board-details/board-details.component';
import { LoginComponent } from './modules/teamorbit/pages/login/login.component';
import { RegisterComponent } from './modules/teamorbit/pages/register/register.component';
import { AdminUsersComponent } from './modules/teamorbit/pages/admin-users/admin-users.component';

@NgModule({
  declarations: [
    AppComponent,
    MainLayoutComponent,
    NavbarComponent,
    SidenavComponent,
    HomeComponent,
    BoardListComponent,
    BoardDetailsComponent,
    LoginComponent,
    RegisterComponent,
    AdminUsersComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    DragDropModule,
    HttpClientModule,
    AppRoutingModule,
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AppModule { }
