import { AfterViewInit, Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit, AfterViewInit {
  features = [
    {
      icon: '📋',
      title: 'Gestión de Tareas',
      description: 'Organiza y prioriza tareas con tableros Kanban intuitivos y listas personalizables.',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      icon: '🚀',
      title: 'Proyectos Colaborativos',
      description: 'Crea proyectos, asigna equipos y visualiza el progreso en tiempo real.',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    {
      icon: '💬',
      title: 'Chat Integrado',
      description: 'Comunícate instantáneamente con tu equipo sin salir de la plataforma.',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    },
    {
      icon: '📊',
      title: 'Analytics Avanzado',
      description: 'Obtén insights sobre la productividad y rendimiento de tu equipo.',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
    }
  ];

  testimonials = [
    {
      name: 'María González',
      role: 'Product Manager',
      company: 'TechCorp',
      text: 'Transformó completamente la forma en que nuestro equipo colabora. La experiencia es simplemente mágica.',
      avatar: 'MG',
      rating: 5
    },
    {
      name: 'Carlos Ruiz',
      role: 'CEO',
      company: 'StartupHub',
      text: 'La mejor inversión que hemos hecho. Nuestra productividad aumentó un 40% en el primer mes.',
      avatar: 'CR',
      rating: 5
    },
    {
      name: 'Ana Martínez',
      role: 'Team Lead',
      company: 'DesignStudio',
      text: 'Intuitivo, elegante y potente. Es como si hubieran leído nuestra mente.',
      avatar: 'AM',
      rating: 5
    }
  ];

  stats = [
    { value: '50k+', label: 'Equipos Activos' },
    { value: '2M+', label: 'Tareas Completadas' },
    { value: '99.9%', label: 'Uptime' },
    { value: '4.9/5', label: 'Rating Promedio' }
  ];

  ngOnInit() {
    this.initScrollAnimations();
  }

  ngAfterViewInit() {
    this.initParallax();
    this.initCursorEffect();
  }

  initScrollAnimations() {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
        }
      });
    }, observerOptions);

    setTimeout(() => {
      const elements = document.querySelectorAll('.scroll-animate');
      elements.forEach((el) => observer.observe(el));
    }, 100);
  }

  initParallax() {
    document.addEventListener('mousemove', (e) => {
      const cards = document.querySelectorAll('.parallax-card');
      const x = e.clientX / window.innerWidth;
      const y = e.clientY / window.innerHeight;

      cards.forEach((card: any) => {
        const speed = card.dataset.speed || 5;
        const xMove = (x - 0.5) * speed;
        const yMove = (y - 0.5) * speed;
        card.style.transform = `translate(${xMove}px, ${yMove}px)`;
      });
    });
  }

  initCursorEffect() {
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    document.body.appendChild(cursor);

    const cursorFollower = document.createElement('div');
    cursorFollower.className = 'custom-cursor-follower';
    document.body.appendChild(cursorFollower);

    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    let followerX = 0, followerY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    const animateCursor = () => {
      cursorX += (mouseX - cursorX) * 0.3;
      cursorY += (mouseY - cursorY) * 0.3;
      followerX += (mouseX - followerX) * 0.1;
      followerY += (mouseY - followerY) * 0.1;

      cursor.style.transform = `translate(${cursorX}px, ${cursorY}px)`;
      cursorFollower.style.transform = `translate(${followerX}px, ${followerY}px)`;

      requestAnimationFrame(animateCursor);
    };

    animateCursor();

    const interactiveElements = document.querySelectorAll('a, button, .feature-card, .testimonial-card, .pricing-card');
    interactiveElements.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('cursor-hover');
        cursorFollower.classList.add('cursor-hover');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('cursor-hover');
        cursorFollower.classList.remove('cursor-hover');
      });
    });
  }

  scrollToSection(sectionId: string) {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }
}