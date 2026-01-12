import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { BoardService } from '../../core/services/board.service';
import { TableService } from '../../core/services/table.service';
import { TaskService } from '../../core/services/task.service';
import { Board } from '../../core/models/board.model';
import { BoardTable } from '../../core/models/table.model';
import { Task } from '../../core/models/task.model';

@Component({
  selector: 'app-board-details',
  templateUrl: './board-details.component.html',
  styleUrls: ['./board-details.component.scss']
})
export class BoardDetailsComponent {
  board: Board | null = null;
  tables: BoardTable[] = [];
  showTableModal: boolean = false;
  showTaskModal: boolean = false;
  editingTable: BoardTable | null = null;
  editingTask: Task | null = null;
  currentTable: BoardTable | null = null;
  newTableName: string = '';
  newTask: Partial<Task> = {
    title: '',
    description: '',
    priority: 'Medio'
  };
  loading: boolean = true;
  priorities = ['Bajo', 'Medio', 'Alto'] as const;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private boardService: BoardService,
    private tableService: TableService,
    private taskService: TaskService
  ) { }

  ngOnInit(): void {
    const boardId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadBoard(boardId);
    this.loadTables(boardId);
  }

  loadBoard(id: number): void {
    this.boardService.getBoardById({ board_id: id }).subscribe(
      board => this.board = board,
      error => console.error('Error cargando tablero:', error)
    );
  }

  loadTables(boardId: number): void {
    this.loading = true;
    this.tableService.getTablesByBoard({ board_id: boardId }).subscribe(
      tables => {
        // ✅ Asegurar que tables sea un array vacío si viene null o undefined
        this.tables = (tables ?? []).sort((a, b) => a.order - b.order);

        this.tables.forEach(table => {
          table.tasks = table.tasks ?? [];
        });

        this.loading = false;
      },
      error => {
        console.error('Error cargando tablas:', error);
        this.loading = false;
      }
    );
  }

  goBack(): void {
    this.router.navigate(['/boards']);
  }

  // Tables Management
  openCreateTableModal(): void {
    this.editingTable = null;
    this.newTableName = '';
    this.showTableModal = true;
  }

  openEditTableModal(table: BoardTable): void {
    this.editingTable = table;
    this.newTableName = table.name;
    this.showTableModal = true;
  }

  closeTableModal(): void {
    this.showTableModal = false;
    this.editingTable = null;
    this.newTableName = '';
  }

  saveTable(): void {
    if (!this.newTableName.trim() || !this.board) return;

    if (this.editingTable) {
      this.tableService.updateTable(this.editingTable.id, { name: this.newTableName }).subscribe(
        () => {
          this.loadTables(this.board!.id);
          this.closeTableModal();
        },
        error => console.error('Error actualizando tabla:', error)
      );
    } else {
      const newTable = {
        name: this.newTableName,
        order: this.tables.length
      };
      this.tableService.createTable(this.board.id, newTable).subscribe(
        () => {
          this.loadTables(this.board!.id);
          this.closeTableModal();
        },
        error => console.error('Error creando tabla:', error)
      );
    }
  }

  deleteTable(table: BoardTable): void {
    if (confirm(`¿Eliminar la lista "${table.name}"?`)) {
      this.tableService.deleteTable(table.id).subscribe(
        () => this.loadTables(this.board!.id),
        error => console.error('Error eliminando tabla:', error)
      );
    }
  }

  // Tasks Management
  openCreateTaskModal(table: BoardTable): void {
    this.currentTable = table;
    this.editingTask = null;
    this.newTask = { title: '', description: '', priority: 'Medio' };
    this.showTaskModal = true;
  }

  openEditTaskModal(task: Task): void {
    this.editingTask = task;
    this.newTask = { ...task };
    this.showTaskModal = true;
  }

  closeTaskModal(): void {
    this.showTaskModal = false;
    this.editingTask = null;
    this.currentTable = null;
    this.newTask = { title: '', description: '', priority: 'Medio' };
  }

  saveTask(): void {
    if (!this.newTask.title?.trim()) return;

    if (this.editingTask) {
      this.taskService.updateTask(this.editingTask.id, this.newTask).subscribe(
        () => {
          this.loadTables(this.board!.id);
          this.closeTaskModal();
        },
        error => console.error('Error actualizando tarea:', error)
      );
    } else if (this.currentTable) {
      this.taskService.createTask(this.currentTable.id, this.newTask).subscribe(
        () => {
          this.loadTables(this.board!.id);
          this.closeTaskModal();
        },
        error => console.error('Error creando tarea:', error)
      );
    }
  }

  deleteTask(task: Task): void {
    if (confirm(`¿Eliminar la tarea "${task.title}"?`)) {
      this.taskService.deleteTask(task.id).subscribe(
        () => this.loadTables(this.board!.id),
        error => console.error('Error eliminando tarea:', error)
      );
    }
  }

  toggleTaskComplete(task: Task): void {
    this.taskService.updateTask(task.id, { is_completed: !task.is_completed }).subscribe(
      () => this.loadTables(this.board!.id),
      error => console.error('Error actualizando tarea:', error)
    );
  }

  // Drag & Drop
  dropTable(event: CdkDragDrop<BoardTable[]>): void {
    moveItemInArray(this.tables, event.previousIndex, event.currentIndex);

    // update local order
    this.tables.forEach((t, index) => (t.order = index));

    // calling to backend to update individual position
    const movedTable = this.tables[event.currentIndex];
    this.tableService.reorderTable(movedTable.id, this.board!.id, event.currentIndex).subscribe(
      () => this.loadTables(this.board!.id),
      error => console.error('Error reordenando tabla:', error)
    );
  }

  dropTask(event: CdkDragDrop<Task[]>, targetTable: BoardTable): void {
    if (!event.previousContainer.data) {
      event.previousContainer.data = [];
    }
    if (!event.container.data) {
      event.container.data = [];
    }
    if (!targetTable.tasks) {
      targetTable.tasks = [];
    }

    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      const task = event.previousContainer.data[event.previousIndex];

      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );

      this.taskService.moveTask(task.id, targetTable.id).subscribe(
        () => this.loadTables(this.board!.id),
        error => console.error('Error moviendo tarea:', error)
      );
    }
  }

  getConnectedLists(): string[] {
    return this.tables.map(t => `table-${t.id}`);
  }

  getPriorityClass(priority: string): string {
    return `priority-${priority.toLowerCase()}`;
  }

  getTasksCount(table: BoardTable): number {
    return table.tasks?.length || 0;
  }

  getCompletedTasksCount(table: BoardTable): number {
    return table.tasks?.filter(t => t.is_completed).length || 0;
  }
}
