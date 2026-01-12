import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, map, Observable, tap } from 'rxjs';
import { Task } from '../models/task.model';
import { environment } from 'src/environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = `${environment.apiUrl}/users`;
  private usersSubject = new BehaviorSubject<User[]>([]);
  public users$ = this.usersSubject.asObservable()

  constructor(private http: HttpClient) { }

  getUsers(params?: {
    skip?: number;
    limit?: number;
    search?: string;
  }): Observable<User[]> {
    const queryParams = new HttpParams({
      fromObject: {
        skip: params?.skip ?? 0,
        limit: params?.limit ?? 50,
        ...(params?.search ? { search: params.search } : {}),
      }
    });

    return this.http.get<ApiResponse<User[]>>(`${this.apiUrl}`, { params: queryParams }).pipe(
      map(res => res.data),
      tap(users => this.usersSubject.next(users))
    );
  }

  getUserStatistics(): Observable<any> {
    return this.http.get(`${this.apiUrl}/analytics/statistics`);
  }

  updateUser(userId: number, userData: { full_name: string; email: string; role: string }): Observable<ApiResponse<User>> {
    return this.http.put<ApiResponse<User>>(`${this.apiUrl}/${userId}`, userData);
  }

  toggleUserStatus(userId: number): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/${userId}/toggle-active`, {});
  }
}