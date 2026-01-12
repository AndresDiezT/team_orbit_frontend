import { Component } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

interface PasswordRequirement {
  label: string;
  met: boolean;
  icon: string;
}

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  private destroy$ = new Subject<void>();

  credentials = {
    email: '',
    full_name: '',
    password: '',
    confirm_password: ''
  };

  error: string = '';
  loading: boolean = false;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  acceptTerms: boolean = false;
  passwordStrength: number = 0;
  passwordScore: string = '';

  passwordRequirements: PasswordRequirement[] = [
    { label: 'Mínimo 8 caracteres', met: false, icon: '📏' },
    { label: 'Una letra mayúscula', met: false, icon: '🔠' },
    { label: 'Una letra minúscula', met: false, icon: '🔡' },
    { label: 'Un número', met: false, icon: '🔢' },
    { label: 'Un carácter especial', met: false, icon: '✨' }
  ];

  emailError: string = '';
  nameError: string = '';
  currentStep: number = 1;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/boards']);
    }
  }

  ngOnInit(): void {
    this.initAnimations();
    this.initParticles();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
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

  initParticles(): void {
    // Particle animation initialization
    const particles = document.querySelectorAll('.particle');
    particles.forEach((particle: any) => {
      const randomDelay = Math.random() * 5;
      const randomDuration = 15 + Math.random() * 10;
      particle.style.animationDelay = `${randomDelay}s`;
      particle.style.animationDuration = `${randomDuration}s`;
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  checkPasswordStrength(): void {
    const password = this.credentials.password;
    let score = 0;

    // Check each requirement
    this.passwordRequirements[0].met = password.length >= 8;
    this.passwordRequirements[1].met = /[A-Z]/.test(password);
    this.passwordRequirements[2].met = /[a-z]/.test(password);
    this.passwordRequirements[3].met = /[0-9]/.test(password);
    this.passwordRequirements[4].met = /[^a-zA-Z0-9]/.test(password);

    // Calculate score
    this.passwordRequirements.forEach(req => {
      if (req.met) score += 20;
    });

    this.passwordStrength = score;

    // Set password score label
    if (score === 0) {
      this.passwordScore = '';
    } else if (score <= 40) {
      this.passwordScore = 'Muy débil';
    } else if (score <= 60) {
      this.passwordScore = 'Débil';
    } else if (score <= 80) {
      this.passwordScore = 'Buena';
    } else {
      this.passwordScore = 'Excelente';
    }
  }

  getPasswordStrengthClass(): string {
    if (this.passwordStrength <= 40) return 'weak';
    if (this.passwordStrength <= 60) return 'medium';
    if (this.passwordStrength <= 80) return 'good';
    return 'strong';
  }

  validateEmail(): void {
    const email = this.credentials.email;
    if (!email) {
      this.emailError = '';
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      this.emailError = 'Formato de email inválido';
    } else {
      this.emailError = '';
    }
  }

  validateName(): void {
    const name = this.credentials.full_name;
    if (!name) {
      this.nameError = '';
      return;
    }

    if (name.length < 3) {
      this.nameError = 'El nombre debe tener al menos 3 caracteres';
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(name)) {
      this.nameError = 'El nombre solo puede contener letras';
    } else {
      this.nameError = '';
    }
  }

  get isPasswordMatch(): boolean {
    return this.credentials.password === this.credentials.confirm_password &&
      this.credentials.confirm_password.length > 0;
  }

  get isPasswordMismatch(): boolean {
    return this.credentials.password !== this.credentials.confirm_password &&
      this.credentials.confirm_password.length > 0;
  }

  get canSubmit(): boolean {
    return !this.emailError &&
      !this.nameError &&
      this.credentials.email !== '' &&
      this.credentials.full_name !== '' &&
      this.passwordStrength >= 80 &&
      this.isPasswordMatch &&
      this.acceptTerms;
  }

  onSubmit(): void {
    this.error = '';

    if (!this.canSubmit) {
      if (!this.credentials.email || !this.credentials.full_name ||
        !this.credentials.password || !this.credentials.confirm_password) {
        this.error = 'Por favor completa todos los campos';
      } else if (this.emailError) {
        this.error = this.emailError;
      } else if (this.nameError) {
        this.error = this.nameError;
      } else if (!this.isPasswordMatch) {
        this.error = 'Las contraseñas no coinciden';
      } else if (this.passwordStrength < 80) {
        this.error = 'La contraseña debe cumplir todos los requisitos';
      } else if (!this.acceptTerms) {
        this.error = 'Debes aceptar los términos y condiciones';
      }
      return;
    }

    this.loading = true;

    const registerData = {
      email: this.credentials.email,
      full_name: this.credentials.full_name,
      password: this.credentials.password
    };

    this.authService.register(registerData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.router.navigate(['/boards']);
        },
        error: (error) => {
          console.error('Error de registro:', error);
          if (error.status === 400) {
            this.error = 'Este email ya está registrado';
          } else if (error.status === 422) {
            this.error = 'Datos inválidos. Verifica la información';
          } else {
            this.error = 'Error al crear la cuenta. Intenta nuevamente';
          }
          this.loading = false;
        }
      });
  }

  registerWithGoogle(): void {
    console.log('Register with Google');
    // Implementar OAuth con Google
  }

  registerWithGithub(): void {
    console.log('Register with Github');
    // Implementar OAuth con Github
  }
}
