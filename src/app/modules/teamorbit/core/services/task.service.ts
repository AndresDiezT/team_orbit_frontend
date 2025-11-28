import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Task } from '../models/task.model';
import { environment } from 'src/environments/environment';
import { ApiResponse } from '../models/api-response.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private apiUrl = `${environment.apiUrl}/tasks`;

  constructor(private http: HttpClient) { }

  createTask(tableId: number, task: Partial<Task>): Observable<Task> {
    const payload = { ...task, table_id: tableId };
    return this.http.post<ApiResponse<Task>>(`${this.apiUrl}`, payload)
      .pipe(map(res => res.data));
  }

  updateTask(id: number, task: Partial<Task>): Observable<Task> {
    return this.http.put<ApiResponse<Task>>(`${this.apiUrl}/${id}`, task)
      .pipe(map(res => res.data));
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<ApiResponse<Task>>(`${this.apiUrl}/${id}`)
      .pipe(map(() => undefined));
  }

  moveTask(taskId: number, newTableId: number): Observable<Task> {
    const payload = { table_id: newTableId };
    return this.http.put<ApiResponse<Task>>(`${this.apiUrl}/${taskId}`, payload)
      .pipe(map(res => res.data));
  }
}