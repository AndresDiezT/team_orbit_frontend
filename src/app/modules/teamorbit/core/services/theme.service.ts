import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private darkMode = new BehaviorSubject<boolean>(false);
  darkMode$ = this.darkMode.asObservable();

  constructor() {
    // Cargar preferencia guardada
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      this.enableDarkMode();
    } else if (savedTheme === 'light') {
      this.enableLightMode();
    } else {
      // Detectar preferencia del sistema
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
        this.enableDarkMode();
      }
    }
  }

  toggleTheme(): void {
    if (this.darkMode.value) {
      this.enableLightMode();
    } else {
      this.enableDarkMode();
    }
  }

  enableDarkMode(): void {
    document.body.classList.add('dark-mode');
    document.body.classList.remove('light-mode');
    this.darkMode.next(true);
    localStorage.setItem('theme', 'dark');
  }

  enableLightMode(): void {
    document.body.classList.add('light-mode');
    document.body.classList.remove('dark-mode');
    this.darkMode.next(false);
    localStorage.setItem('theme', 'light');
  }

  isDarkMode(): boolean {
    return this.darkMode.value;
  }
}