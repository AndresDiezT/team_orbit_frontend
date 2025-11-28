export interface Task {
    id: number;
    title: string;
    description?: string;
    priority: 'Bajo' | 'Medio' | 'Alto';
    is_completed: boolean;
    due_date?: string;
    table_id: number;
    assigned_id?: number;
}