import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { BoardTable } from '../models/table.model';
import { environment } from 'src/environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class TableService {
  private apiUrl = `${environment.apiUrl}/tables`;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) { }

  currentUser: any = this.authService.getCurrentUser();

  getTablesByBoard(params: {
    board_id: number;
    skip?: number;
    limit?: number;
    include_tasks?: boolean;
  }): Observable<BoardTable[]> {
    const queryParams = new HttpParams({
      fromObject: {
        skip: params.skip ?? 0,
        limit: params.limit ?? 50,
        include_tasks: params.include_tasks ?? true,
      },
    });

    return this.http.get<ApiResponse<BoardTable[]>>(`${this.apiUrl}/board/${params.board_id}`, { params: queryParams })
      .pipe(map(res => res.data));
  }

  createTable(boardId: number, table: Partial<BoardTable>): Observable<BoardTable> {
    const payload = {
      name: table.name,
      order: table.order ?? 0,
      board_id: boardId,
    };

    return this.http.post<ApiResponse<BoardTable>>(`${this.apiUrl}`, payload)
      .pipe(map(res => res.data));
  }

  updateTable(boardId: number, table: Partial<BoardTable>): Observable<BoardTable> {
    const payload = {
      name: table.name,
      order: table.order,
      board_id: table.board_id,
    };

    return this.http.put<ApiResponse<BoardTable>>(`${this.apiUrl}/${boardId}`, payload)
      .pipe(map(res => res.data));
  }

  deleteTable(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`)
      .pipe(map(res => res.data));
  }

  reorderTable(tableId: number, boardId: number, newOrder: number): Observable<void> {
    const payload = {
      board_id: boardId,
      new_order: newOrder
    };

    return this.http
      .post<ApiResponse<void>>(`${this.apiUrl}/${tableId}/reorder`, payload)
      .pipe(map(res => res.data));
  }
}