
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Dữ liệu gửi lên backend
export interface ChatRequest {
  query: string;
  user: string;
  conversationId?: string;
}

// Dữ liệu backend trả về 
export interface ChatResponse {
  answer: string;
  conversation_id: string;
  message_id: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {

  private readonly apiUrl = '/api/chat';

  constructor(private http: HttpClient) { }

  guiTinNhan(
    query: string,
    user: string,
    conversationId?: string
  ): Observable<ChatResponse> {

    const body: ChatRequest = {
      query,
      user,
      conversationId
    };

    return this.http.post<ChatResponse>(
      this.apiUrl,
      body
    );
  }

  
  dungTinNhan(taskId: string, user: string) {
    return this.http.post(
      `/api/chat/${encodeURIComponent(taskId)}/stop`,
      { user }
    );
  }

}
