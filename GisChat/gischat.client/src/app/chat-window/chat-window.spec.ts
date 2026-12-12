import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { vi } from 'vitest';
import { ChatWindow } from './chat-window';

describe('ChatWindow', () => {
  let component: ChatWindow;
  let fixture: ComponentFixture<ChatWindow>;

  beforeEach(async () => {
    localStorage.removeItem('gischat.anonymousUserId');
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(0);
    await TestBed.configureTestingModule({
      declarations: [ChatWindow],
      imports: [FormsModule],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ChatWindow);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem('gischat.anonymousUserId');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps the same user ID for a new conversation and a reopened chat', () => {
    const http = TestBed.inject(HttpTestingController);
    component.noiDungNhap = 'First question';
    component.guiTinNhan();
    const first = http.expectOne('/api/chat');
    const userId = first.request.body.user;
    expect(userId).toMatch(/^guest-[0-9a-f]{32}$/);
    first.flush({ answer: 'First answer', conversation_id: 'conversation-1' });

    component.lamMoiHoiThoai();
    component.noiDungNhap = 'New conversation';
    component.guiTinNhan();
    const next = http.expectOne('/api/chat');
    expect(next.request.body.user).toBe(userId);
    expect(next.request.body.conversationId).toBeUndefined();
    next.flush({ answer: 'Second answer', conversation_id: 'conversation-2' });

    fixture.destroy();
    const reopened = TestBed.createComponent(ChatWindow).componentInstance;
    reopened.noiDungNhap = 'Reopened chat';
    reopened.guiTinNhan();
    const last = http.expectOne('/api/chat');
    expect(last.request.body.user).toBe(userId);
    last.flush({ answer: 'Third answer', conversation_id: 'conversation-3' });
    http.verify();
  });
});
