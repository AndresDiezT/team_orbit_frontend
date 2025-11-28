import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { environment } from 'src/environments/environment';

export interface ExcelValidationResult {
    total_sheets: number;
    valid_sheets: string[];
    sheets: SheetInfo[];
    required_columns: string[];
}

export interface SheetInfo {
    sheet_name: string;
    is_valid: boolean;
    row_count: number;
    columns?: string[];
    missing_columns: string[];
    invalid_columns: string[];
    preview: any[];
    error?: string;
}

export interface ImportProgress {
    type: 'progress' | 'complete' | 'error';
    stage?: string;
    total?: number;
    current?: number;
    percentage?: number;
    success?: number;
    errors?: number;
    message: string;
    error_details?: Array<{ row: number; email?: string; error: string }>;
}

@Injectable({
    providedIn: 'root'
})
export class ExcelService {
    private apiUrl = `${environment.apiUrl}/excel`;
    private wsUrl = 'ws://localhost:8000/api/v1/excel';
    private socket$!: WebSocketSubject<any>;

    constructor(private http: HttpClient) { }

    validateExcel(file: File): Observable<any> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post(`${this.apiUrl}/users/validate`, formData);
    }

    importUsers(file: File, clientId: string, sheetName?: string, previewData?: any[]): Observable<any> {
        const formData = new FormData();
        formData.append('file', file);

        
        let params = new HttpParams();
        if (sheetName) {
            params = params.set('sheet_name', sheetName);
        }
        if (previewData && previewData.length > 0) {
            params = params.set('preview_data', JSON.stringify(previewData));
        }

        let url = `${this.apiUrl}/users/import/${clientId}`;
        
        return this.http.post(url, formData, { params });
    }

    exportUsers(filters?: any): Observable<Blob> {
        let params = new HttpParams();
        if (filters) {
            Object.keys(filters).forEach(key => {
                if (filters[key] !== null && filters[key] !== undefined) {
                    params = params.set(key, filters[key]);
                }
            });
        }
        console.log(params)

        return this.http.get(`${this.apiUrl}/users/export`, {
            params,
            responseType: 'blob'
        });
    }

    connectWebSocket(clientId: string): Subject<ImportProgress> {
        const subject = new Subject<ImportProgress>();
        const ws = new WebSocket(`${this.wsUrl}/ws/${clientId}`);

        ws.onopen = () => {
            console.log('WebSocket connected');
            // Send ping every 30 seconds to keep alive
            setInterval(() => {
                if (ws.readyState === WebSocket.OPEN) {
                    ws.send('ping');
                }
            }, 30000);
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            subject.next(data);
        };

        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
            subject.error(error);
        };

        ws.onclose = () => {
            console.log('WebSocket closed');
            subject.complete();
        };

        return subject;
    }
}