import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, map } from 'rxjs';
import { Board } from '../models/board.model';
import { environment } from 'src/environments/environment';
import { AuthService } from './auth.service';
import { ApiResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class BoardService {
  private apiUrl = `${environment.apiUrl}/boards`;
  private boardsSubject = new BehaviorSubject<Board[]>([]);
  public boards$ = this.boardsSubject.asObservable()

  constructor(
    private authService: AuthService,
    private http: HttpClient
  ) { }

  currentUser: any = this.authService.getCurrentUser();

  getBoards(params?: {
    skip?: number;
    limit?: number;
    search?: string;
    include_shared?: boolean;
  }): Observable<Board[]> {
    const queryParams = new HttpParams({
      fromObject: {
        skip: params?.skip ?? 0,
        limit: params?.limit ?? 50,
        user_id: this.currentUser?.sub,
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.include_shared !== undefined ? { include_shared: params.include_shared } : {})
      }
    });

    return this.http.get<ApiResponse<Board[]>>(`${this.apiUrl}`, { params: queryParams }).pipe(
      map(res => res.data),
      tap(boards => this.boardsSubject.next(boards))
    );
  }

  getBoardById(params: {
    board_id: number;
  }): Observable<Board> {
    const { board_id } = params;

    const queryParams = new HttpParams({
      fromObject: { user_id: this.currentUser?.sub }
    });

    return this.http.get<ApiResponse<Board>>(`${this.apiUrl}/${board_id}`, { params: queryParams })
      .pipe(map(res => res.data))
  }

  createBoard(board: Partial<Board>): Observable<Board> {
    return this.http.post<ApiResponse<Board>>(`${this.apiUrl}`, board).pipe(
      map(res => res.data),
      tap(() => this.getBoards().subscribe())
    );
  }

  updateBoard(id: number, board: Partial<Board>): Observable<Board> {
    return this.http.put<ApiResponse<Board>>(`${this.apiUrl}/${id}`, board).pipe(
      map(res => res.data),
      tap(() => this.getBoards().subscribe())
    );
  }

  deleteBoard(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`).pipe(
      map(res => res.data),
      tap(() => this.getBoards().subscribe())
    );
  }

  // Collaborators Management
  addCollaborator(boardId: number, userId: number): Observable<Board> {
    return this.http.post<ApiResponse<Board>>(
      `${this.apiUrl}/${boardId}/collaborators?user_id=${userId}`,
      {}
    ).pipe(
      map(res => res.data),
      tap(() => this.getBoardById({ board_id: boardId }).subscribe())
    );
  }

  removeCollaborator(boardId: number, userId: number): Observable<Board> {
    return this.http.delete<ApiResponse<Board>>(
      `${this.apiUrl}/${boardId}/collaborators/${userId}`
    ).pipe(
      map(res => res.data),
      tap(() => this.getBoardById({ board_id: boardId }).subscribe())
    );
  }

  // Statistics
  getBoardStatistics(boardId: number): Observable<any> {
    return this.http.get<ApiResponse<any>>(
      `${this.apiUrl}/${boardId}/statistics`
    ).pipe(map(res => res.data));
  }
}