import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { environment } from 'src/environments/environment';
import { jwtDecode } from 'jwt-decode';
import { User } from '../models/user.model';
import { ApiResponse } from '../models/api-response.model';

export interface LoginRequest {
    username: string; // email
    password: string;
}

export interface LoginResponse {
    access_token: string;
    refresh_token: string;
    token_type: string;
}

interface RegisterData {
    email: string;
    full_name: string;
    password: string;
}

export interface DecodedToken {
    sub: number;
    email: string;
    exp: number;
    iat: number;
    [key: string]: any;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = `${environment.apiUrl}`;
    private tokenKey = 'access_token';
    private refreshTokenKey = 'refresh_token';
    private currentUserSubject = new BehaviorSubject<any>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    constructor(private http: HttpClient) {
        const token = this.getToken();

        if (token) {
            this.setCurrentUserFromToken(token);
        }
    }

    register(data: RegisterData): Observable<User> {
        return this.http.post<User>(`${this.apiUrl}/users/register`, data)
    }


    login(credentials: LoginRequest): Observable<LoginResponse> {
        // FastAPI wait form-data to OAuth2PasswordBearer
        const formData = new FormData();

        formData.append('username', credentials.username);
        formData.append('password', credentials.password);

        return this.http.post<LoginResponse>(`${this.apiUrl}/users/login`, formData).pipe(
            tap(response => {
                if (response && response.access_token) {
                    const { access_token, refresh_token } = response;
                    this.setToken(access_token);
                    this.setRefreshToken(refresh_token);
                    this.setCurrentUserFromToken(access_token);
                } else {
                    console.error('Respuesta inesperada del backend:', response);
                }
            })
        );
    }

    private setCurrentUserFromToken(token: string): void {
        try {
            const decoded = jwtDecode<DecodedToken>(token);
            this.currentUserSubject.next(decoded);
        } catch (err) {
            console.error('Error decodificando token:', err);
            this.currentUserSubject.next(null);
        }
    }

    getCurrentUser(): DecodedToken | null {
        return this.currentUserSubject.value;
    }

    logout(): void {
        localStorage.removeItem(this.tokenKey);
        localStorage.removeItem(this.refreshTokenKey);
        this.currentUserSubject.next(null);
    }

    getToken(): string | null {
        return localStorage.getItem(this.tokenKey);
    }

    setToken(token: string): void {
        localStorage.setItem(this.tokenKey, token);
    }

    getRefreshToken(): string | null {
        return localStorage.getItem(this.refreshTokenKey);
    }

    setRefreshToken(token: string): void {
        localStorage.setItem(this.refreshTokenKey, token);
    }

    isAuthenticated(): boolean {
        return !!this.getToken();
    }
}