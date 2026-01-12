import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  credentials = {
    username: '',
    password: ''
  };
  error: string = '';
  loading: boolean = false;
  showPassword: boolean = false;
  rememberMe: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    // if is authenticated, redirect to boards
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/boards']);
    }
  }

  ngOnInit(): void {
    this.initAnimations();
  }

  initAnimations(): void {
    setTimeout(() => {
      const elements = document.querySelectorAll('.animate-in');
      elements.forEach((el, index) => {
        setTimeout(() => {
          el.classList.add('active');
        }, index * 100);
      });
    }, 100);
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    if (!this.credentials.username || !this.credentials.password) {
      this.error = 'Por favor ingresa email y contraseña';
      return;
    }

    this.loading = true;
    this.error = '';

    this.authService.login(this.credentials).subscribe({
      next: () => {
        this.router.navigate(['/boards']);
      },
      error: (error) => {
        console.error('Error de login:', error);
        this.error = 'Credenciales inválidas';
        this.loading = false;
      }
    });
  }

  loginWithGoogle(): void {
    // Implement with google
    console.log('Login with Google');
  }

  loginWithGithub(): void {
    // Implement with github
    console.log('Login with Github');
  }
}