import { Component } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { User, UserFilters } from '../../core/models/user.model';
import { ExcelService, ExcelValidationResult, ImportProgress } from '../../core/services/excel.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.component.html',
  styleUrls: ['./admin-users.component.scss']
})
export class AdminUsersComponent {
  private destroy$ = new Subject<void>();

  // Data
  users: User[] = [];
  filteredUsers: User[] = [];
  statistics: any = null

  // Filters
  filters: UserFilters = {
    search: '',
    role: '',
    is_active: '',
    date_from: '',
    date_to: ''
  };
  showAdvancedFilters = false;

  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalPages = 0;

  // Loading states
  loading = false;
  loadingStats = false;

  // Excel Import/Export
  showImportModal = false;
  showPreviewModal = false;
  selectedFile: File | null = null;
  validationResult: ExcelValidationResult | null = null;
  selectedSheet: string | null = null;
  previewData: any[] = [];
  editingRow: any = null;
  editingRowIndex: number = -1;
  hasPreviewChanges = false;

  // Import progress
  importProgress: ImportProgress | null = null;
  showProgressModal = false;
  clientId = '';

  // Charts
  showCharts = false;

  // Error handling
  errorMessage: string = '';
  showError = false;

  // Edit User Modal
  showEditModal = false;
  editingUser: User | null = null;
  editUserForm: any = {
    full_name: '',
    email: '',
    role: ''
  };

  getValue(row: Record<string, any>, key: any): any {
    return row[key as string];
  }

  setValue(row: Record<string, any>, key: any, value: any): void {
    row[key as string] = value;
    this.hasPreviewChanges = true;
  }

  constructor(
    private excelService: ExcelService,
    private userService: UserService
  ) {
    this.clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  ngOnInit(): void {
    this.loadUsers();
    this.loadStatistics();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ============================================
  // ERROR HANDLING
  // ============================================
  showErrorMessage(message: string): void {
    this.errorMessage = message;
    this.showError = true;
    setTimeout(() => {
      this.showError = false;
    }, 5000);
  }

  closeError(): void {
    this.showError = false;
  }


  // ============================================
  // DATA LOADING
  // ============================================
  loadUsers(): void {
    this.loading = true;
    this.userService.getUsers(this.filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.users = response || [];
          this.applyFilters();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading users:', error);
          this.loading = false;
        }
      });
  }

  loadStatistics(): void {
    this.loadingStats = true;
    this.userService.getUserStatistics()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.statistics = response.data;
          this.loadingStats = false;
        },
        error: (error) => {
          console.error('Error loading statistics:', error);
          this.loadingStats = false;
        }
      });
  }

  // ============================================
  // USER EDIT & STATUS TOGGLE
  // ============================================
  openEditModal(user: User): void {
    this.editingUser = user;
    this.editUserForm = {
      full_name: user.full_name,
      email: user.email,
      role: user.role
    };
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.editingUser = null;
  }

  saveUserEdit(): void {
    if (!this.editingUser) return;

    this.loading = true;
    this.userService.updateUser(this.editingUser.id, this.editUserForm)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.showErrorMessage('Usuario actualizado exitosamente');
          this.closeEditModal();
          this.loadUsers();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error updating user:', error);
          const errorMsg = error.error?.message || 'Error al actualizar usuario';
          this.showErrorMessage(errorMsg);
          this.loading = false;
        }
      });
  }

  toggleUserStatus(user: User): void {
    const action = user.is_active ? 'desactivar' : 'activar';
    const confirm = window.confirm(`¿Estás seguro de ${action} este usuario?`);

    if (!confirm) return;

    this.loading = true;
    this.userService.toggleUserStatus(user.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.showErrorMessage(`Usuario ${action === 'activar' ? 'activado' : 'desactivado'} exitosamente`);
          this.loadUsers();
          this.loadStatistics();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error toggling user status:', error);
          const errorMsg = error.error?.message || 'Error al cambiar estado del usuario';
          this.showErrorMessage(errorMsg);
          this.loading = false;
        }
      });
  }

  // ============================================
  // FILTERS
  // ============================================
  applyFilters(): void {
    let filtered = [...this.users];

    // Search filter
    if (this.filters.search) {
      const search = this.filters.search.toLowerCase();
      filtered = filtered.filter(user =>
        user.email.toLowerCase().includes(search) ||
        user.full_name.toLowerCase().includes(search)
      );
    }

    // Role filter
    if (this.filters.role) {
      filtered = filtered.filter(user => user.role === this.filters.role);
    }

    // Active status filter
    if (this.filters.is_active !== '') {
      const isActive = this.filters.is_active === 'true';
      filtered = filtered.filter(user => user.is_active === isActive);
    }

    // Date filters
    if (this.filters.date_from) {
      const fromDate = new Date(this.filters.date_from);
      filtered = filtered.filter(user => new Date(user.joined_at) >= fromDate);
    }

    if (this.filters.date_to) {
      const toDate = new Date(this.filters.date_to);
      filtered = filtered.filter(user => new Date(user.joined_at) <= toDate);
    }

    this.filteredUsers = filtered;
    this.totalPages = Math.ceil(filtered.length / this.pageSize);
    this.currentPage = 1;
  }

  clearFilters(): void {
    this.filters = {
      search: '',
      role: '',
      is_active: '',
      date_from: '',
      date_to: ''
    };
    this.applyFilters();
  }

  toggleAdvancedFilters(): void {
    this.showAdvancedFilters = !this.showAdvancedFilters;
  }

  get paginatedUsers(): User[] {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredUsers.slice(start, end);
  }

  // ============================================
  // EXCEL IMPORT
  // ============================================
  openImportModal(): void {
    this.showImportModal = true;
    this.selectedFile = null;
    this.validationResult = null;
    this.selectedSheet = null;
    this.errorMessage = '';
  }

  closeImportModal(): void {
    this.showImportModal = false;
    this.selectedFile = null;
    this.validationResult = null;
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel'
      ];

      if (!validTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls)$/i)) {
        this.showErrorMessage('Por favor selecciona un archivo Excel válido (.xlsx o .xls)');
        return;
      }

      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        this.showErrorMessage('El archivo es demasiado grande. Tamaño máximo: 10MB');
        return;
      }

      this.selectedFile = file;
      this.validateFile();
    }
  }

  validateFile(): void {
    if (!this.selectedFile) return;

    this.loading = true;
    this.excelService.validateExcel(this.selectedFile)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.loading = false;

          if (response.success) {
            this.validationResult = response.data;

            if (this.validationResult?.valid_sheets.length === 1) {
              this.selectedSheet = this.validationResult.valid_sheets[0];
            }
          } else {
            // Show error message from backend
            this.showErrorMessage(response.message || 'Error al validar el archivo Excel');
          }
        },
        error: (error) => {
          console.error('Error validating file:', error);
          this.loading = false;

          // Show user-friendly error message
          const errorMsg = error.error?.message || 'Error al validar el archivo. Verifica que contenga las columnas correctas: email, full_name, password, role';
          this.showErrorMessage(errorMsg);
        }
      });
  }

  selectSheet(sheetName: string): void {
    this.selectedSheet = sheetName;
  }

  openPreview(): void {
    if (!this.validationResult || !this.selectedSheet) return;

    const sheet = this.validationResult.sheets.find(s => s.sheet_name === this.selectedSheet);
    if (sheet && sheet.preview) {
      // Deep copy to avoid modifying original data
      this.previewData = JSON.parse(JSON.stringify(sheet.preview));
      this.hasPreviewChanges = false;
      this.showPreviewModal = true;
    }
  }

  closePreview(): void {
    if (this.hasPreviewChanges) {
      const confirm = window.confirm('Tienes cambios sin guardar. ¿Estás seguro de cerrar?');
      if (!confirm) return;
    }

    this.showPreviewModal = false;
    this.editingRow = null;
    this.editingRowIndex = -1;
    this.hasPreviewChanges = false;
  }

  editRow(row: any, index: number): void {
    // Save any pending edit first
    if (this.editingRowIndex !== -1 && this.editingRowIndex !== index) {
      this.saveEdit();
    }

    this.editingRow = { ...row };
    this.editingRowIndex = index;
  }

  saveEdit(): void {
    if (this.editingRowIndex !== -1 && this.editingRow) {
      this.previewData[this.editingRowIndex] = { ...this.editingRow };
      this.hasPreviewChanges = true;
      this.editingRow = null;
      this.editingRowIndex = -1;
    }
  }

  cancelEdit(): void {
    this.editingRow = null;
    this.editingRowIndex = -1;
  }

  removeRow(index: number): void {
    const confirm = window.confirm('¿Estás seguro de eliminar esta fila?');
    if (confirm) {
      this.previewData.splice(index, 1);
      this.hasPreviewChanges = true;

      // Reset editing if we're editing the deleted row
      if (this.editingRowIndex === index) {
        this.editingRow = null;
        this.editingRowIndex = -1;
      }
    }
  }

  savePreviewChanges(): void {
    // Update the validation result with modified preview data
    if (this.validationResult && this.selectedSheet) {
      const sheetIndex = this.validationResult.sheets.findIndex(
        s => s.sheet_name === this.selectedSheet
      );
      if (sheetIndex !== -1) {
        this.validationResult.sheets[sheetIndex].preview = [...this.previewData];
        this.validationResult.sheets[sheetIndex].row_count = this.previewData.length;
      }
    }

    this.hasPreviewChanges = false;
    this.showPreviewModal = false;
    this.showErrorMessage('Cambios guardados. Ahora puedes iniciar la importación.');
  }

  startImport(): void {
    if (!this.selectedFile || !this.selectedSheet) return;

    // Cancel any pending edits
    if (this.editingRowIndex !== -1) {
      this.saveEdit();
    }

    this.showImportModal = false;
    this.showProgressModal = true;
    this.importProgress = {
      type: 'progress',
      stage: 'start',
      total: 0,
      current: 0,
      percentage: 0,
      message: 'Conectando al servidor...'
    };

    // Send preview data if there's changes
    const dataToSend = this.hasPreviewChanges && this.previewData.length > 0
      ? this.previewData
      : undefined;

    // Connect WebSocket
    const ws$ = this.excelService.connectWebSocket(this.clientId);

    ws$.pipe(takeUntil(this.destroy$)).subscribe({
      next: (progress) => {
        this.importProgress = progress;

        if (progress.type === 'complete') {
          setTimeout(() => {
            this.loadUsers();
            this.loadStatistics();
          }, 1000);
        } else if (progress.type === 'error') {
          this.showErrorMessage(progress.message);
        }
      },
      error: (error) => {
        console.error('WebSocket error:', error);
        this.importProgress = {
          type: 'error',
          message: 'Error en la conexión. Por favor, verifica tu conexión a internet.'
        };

        // Fallback: start import anyway
        this.startImportWithoutWebSocket(dataToSend);
      },
      complete: () => {
        console.log('WebSocket connection closed');
      }
    });

    // Wait for WebSocket to connect before starting import
    setTimeout(() => {
      console.log('Starting import via HTTP');

      this.importProgress = {
        type: 'progress',
        stage: 'start',
        total: 0,
        current: 0,
        percentage: 5,
        message: 'Enviando datos al servidor...'
      };

      this.excelService.importUsers(
        this.selectedFile!,
        this.clientId,
        this.selectedSheet!,
        dataToSend
      )
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            console.log('Import HTTP response:', response);

            // If the response is successful but there is no active WebSocket
            // (backup in case WebSocket fails)
            if (response.success && this.importProgress?.percentage === 5) {
              console.warn('WebSocket might not be working, showing direct results');
              this.importProgress = {
                type: 'complete',
                total: response.data?.total || 0,
                success: response.data?.success || 0,
                errors: response.data?.errors || 0,
                percentage: 100,
                message: response.message,
                error_details: response.data?.error_details
              };

              // Reload data
              setTimeout(() => {
                this.loadUsers();
                this.loadStatistics();
              }, 1000);
            }
            // Otherwise, the WebSocket is already handling the UI
          },
          error: (error) => {
            console.error('Error importing:', error);

            const errorMsg = error.error?.message || 'Error al importar usuarios.';

            this.importProgress = {
              type: 'error',
              message: errorMsg,
              percentage: 0
            };

            this.showErrorMessage(errorMsg);
          }
        });
    }, 1000);
  }

  private startImportWithoutWebSocket(dataToSend?: any[]): void {
    this.excelService.importUsers(
      this.selectedFile!,
      this.clientId,
      this.selectedSheet!,
      dataToSend
    )
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.importProgress = {
            type: 'complete',
            total: response.data?.total || 0,
            success: response.data?.success || 0,
            errors: response.data?.errors || 0,
            percentage: 100,
            message: response.message,
            error_details: response.data?.error_details
          };
          this.loadUsers();
          this.loadStatistics();
        },
        error: (error) => {
          this.importProgress = {
            type: 'error',
            message: error.error?.message || 'Error al importar usuarios.'
          };
          this.showErrorMessage(this.importProgress.message);
        }
      });
  }

  closeProgress(): void {
    this.showProgressModal = false;
    this.importProgress = null;
  }

  // ============================================
  // EXCEL EXPORT
  // ============================================
  exportToExcel(): void {
    this.loading = true;
    this.excelService.exportUsers()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (blob) => {
          console.log(blob);
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `usuarios_${new Date().getTime()}.xlsx`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
          this.loading = false;
          this.showErrorMessage('¡Archivo exportado exitosamente!');
        },
        error: (error) => {
          console.error('Error exporting:', error);
          this.showErrorMessage('Error al exportar usuarios. Por favor, intenta nuevamente.');
          this.loading = false;
        }
      });
  }

  // ============================================
  // CHARTS
  // ============================================
  toggleCharts(): void {
    this.showCharts = !this.showCharts;
    if (this.showCharts) {
      setTimeout(() => this.renderCharts(), 100);
    }
  }

  renderCharts(): void {
    if (!this.statistics) return;

    // Role Chart
    const roleCanvas = document.getElementById('roleChart') as HTMLCanvasElement;
    if (roleCanvas) {
      const roleCtx = roleCanvas.getContext('2d');
      if (roleCtx) {
        new (window as any).Chart(roleCtx, this.getChartConfig('role'));
      }
    }

    // Monthly Chart
    const monthlyCanvas = document.getElementById('monthlyChart') as HTMLCanvasElement;
    if (monthlyCanvas) {
      const monthlyCtx = monthlyCanvas.getContext('2d');
      if (monthlyCtx) {
        new (window as any).Chart(monthlyCtx, this.getChartConfig('monthly'));
      }
    }
  }

  getChartConfig(type: 'role' | 'monthly'): any {
    if (!this.statistics) return null;

    if (type === 'role') {
      return {
        type: 'doughnut',
        data: {
          labels: Object.keys(this.statistics.users_by_role),
          datasets: [{
            data: Object.values(this.statistics.users_by_role),
            backgroundColor: ['#8B7FFF', '#FFB4E6', '#B4E7FF', '#4ECDC4']
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              position: 'bottom'
            },
            title: {
              display: true,
              text: 'Usuarios por Rol'
            }
          }
        }
      };
    } else {
      const monthlyData = this.statistics.users_by_month || [];
      return {
        type: 'line',
        data: {
          labels: monthlyData.map((d: any) => d.month),
          datasets: [{
            label: 'Nuevos Usuarios',
            data: monthlyData.map((d: any) => d.count),
            borderColor: '#8B7FFF',
            backgroundColor: 'rgba(139, 127, 255, 0.1)',
            fill: true,
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              display: false
            },
            title: {
              display: true,
              text: 'Usuarios Registrados (Últimos 12 meses)'
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                stepSize: 1
              }
            }
          }
        }
      };
    }
  }
}
