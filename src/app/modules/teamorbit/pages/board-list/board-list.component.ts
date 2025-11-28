import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Board } from '../../core/models/board.model';
import { BoardService } from '../../core/services/board.service';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-board-list',
  templateUrl: './board-list.component.html',
  styleUrls: ['./board-list.component.scss']
})
export class BoardListComponent implements OnInit, AfterViewInit {
  boards: Board[] = [];
  allUsers: any[] = [];
  showCreateModal: boolean = false;
  showCollaboratorsModal: boolean = false;
  editingBoard: Board | null = null;
  selectedBoard: Board | null = null;
  newBoard = { name: '', description: '' };
  loading: boolean = true;
  loadingStats: boolean = false;
  viewMode: 'grid' | 'list' = 'grid';

  // Collaborator management
  availableUsers: any[] = [];
  selectedUserId: number | null = null;

  constructor(
    private boardService: BoardService,
    private userService: UserService,
    private router: Router,
    private authService: AuthService
  ) { }

  /** Initialize component data */
  ngOnInit(): void {
    this.loadBoards();
    this.loadUsers();
  }

  /** Initialize scroll animations once the view is rendered */
  ngAfterViewInit(): void {
    this.initScrollAnimations();
  }

  /** Applies fade-in animations to visible elements using IntersectionObserver */
  initScrollAnimations(): void {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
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

  /** Fetch all boards from the API */
  loadBoards(): void {
    this.loading = true;
    this.boardService.getBoards({ skip: 0, limit: 20 }).subscribe(
      boards => {
        this.boards = Array.isArray(boards) ? boards : [];
        this.loading = false;
        setTimeout(() => this.initScrollAnimations(), 100);
      },
      error => {
        console.error('Error cargando boards:', error);
        this.loading = false;
      }
    );
  }

  loadUsers(): void {
    this.userService.getUsers({ skip: 0, limit: 100 }).subscribe(
      users => {
        this.allUsers = Array.isArray(users) ? users : [];
      },
      error => console.error('Error loading users:', error)
    );
  }

  // ============================================
  // BOARD CRUD
  // ============================================
  /** Opens the modal for creating a new board */
  openCreateModal(): void {
    this.editingBoard = null;
    this.newBoard = { name: '', description: '' };
    this.showCreateModal = true;
  }

  /** Opens the modal for editing an existing board */
  openEditModal(board: Board): void {
    this.editingBoard = board;
    this.newBoard = { name: board.name, description: board.description || '' };
    this.showCreateModal = true;
  }

  /** Closes the create/edit modal and resets form state */
  closeModal(): void {
    this.showCreateModal = false;
    this.editingBoard = null;
    this.newBoard = { name: '', description: '' };
  }

  /**
   * Handles board creation or update.
   * Requires an authenticated user before submitting.
   */
  saveBoard(): void {
    if (!this.newBoard.name.trim()) {
      return;
    }

    // validate that is a authenticated user
    const currentUser = this.authService.getCurrentUser()
    if (!currentUser) {
      alert('Debes iniciar sesión para crear un tablero.');
      return;
    }

    const payload = {
      ...this.newBoard
    }

    if (this.editingBoard) {
      this.boardService.updateBoard(this.editingBoard.id, payload).subscribe(
        () => {
          this.loadBoards();
          this.closeModal();
        },
        error => console.error('Error actualizando board:', error)
      );
    } else {
      this.boardService.createBoard(payload).subscribe(
        () => {
          this.loadBoards();
          this.closeModal();
        },
        error => console.error('Error creando board:', error)
      );
    }
  }

  /** Deletes a board after user confirmation */
  deleteBoard(board: Board, event: Event): void {
    event.stopPropagation();
    if (confirm(`¿Estás seguro de eliminar el tablero "${board.name}"?`)) {
      this.boardService.deleteBoard(board.id).subscribe(
        () => this.loadBoards(),
        error => console.error('Error eliminando board:', error)
      );
    }
  }

  /** Navigates to the selected board's details page */
  openBoard(boardId: number): void {
    this.router.navigate(['/boards', boardId]);
  }

  // ============================================
  // COLLABORATORS
  // ============================================
  openCollaboratorsModal(board: Board, event: Event): void {
    event.stopPropagation();
    this.selectedBoard = board;
    this.updateAvailableUsers();
    this.showCollaboratorsModal = true;
  }

  closeCollaboratorsModal(): void {
    this.showCollaboratorsModal = false;
    this.selectedBoard = null;
    this.selectedUserId = null;
  }

  updateAvailableUsers(): void {
    if (!this.selectedBoard) return;

    const collaboratorIds = this.selectedBoard.collaborators?.map(c => c.id) || [];
    this.availableUsers = this.allUsers.filter(
      user => !collaboratorIds.includes(user.id) && user.id !== this.selectedBoard?.owner_id
    );
  }

  addCollaborator(): void {
    if (!this.selectedBoard || !this.selectedUserId) return;

    this.boardService.addCollaborator(this.selectedBoard.id, this.selectedUserId).subscribe(
      () => {
        this.loadBoards();
        this.selectedUserId = null;

        // Update selected board
        const updatedBoard = this.boards.find(b => b.id === this.selectedBoard?.id);
        if (updatedBoard) {
          this.selectedBoard = updatedBoard;
          this.updateAvailableUsers();
        }
      },
      error => console.error('Error adding collaborator:', error)
    );
  }

  removeCollaborator(userId: number): void {
    if (!this.selectedBoard) return;

    if (confirm('¿Estás seguro de eliminar este colaborador?')) {
      this.boardService.removeCollaborator(this.selectedBoard.id, userId).subscribe(
        () => {
          this.loadBoards();

          // Update selected board
          const updatedBoard = this.boards.find(b => b.id === this.selectedBoard?.id);
          if (updatedBoard) {
            this.selectedBoard = updatedBoard;
            this.updateAvailableUsers();
          }
        },
        error => console.error('Error removing collaborator:', error)
      );
    }
  }

  /** Toggles between grid and list view modes */
  toggleViewMode(): void {
    this.viewMode = this.viewMode === 'grid' ? 'list' : 'grid';
  }

  /** Returns a dynamic gradient background for each board card */
  getBoardColor(index: number): string {
    const colors = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
    ];
    return colors[index % colors.length];
  }

  getUserInitials(fullName: string): string {
    return fullName
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }
}