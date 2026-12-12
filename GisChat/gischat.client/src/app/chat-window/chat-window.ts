
import {
  Component,
  ChangeDetectorRef,
  ViewChild,
  ElementRef
} from '@angular/core';

import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { ChatService } from '../services/chat';
import { AnonymousUserService } from '../services/anonymous-user';

interface TinNhan {
  id: number;
  noiDung: string;
  noiDungHtml: string;
  nguoiGui: 'user' | 'bot';
  thoiGian: string;
}

@Component({
  selector: 'app-chat-window',
  standalone: false,
  templateUrl: './chat-window.html',
  styleUrl: './chat-window.css'
})
export class ChatWindow {

  @ViewChild('chatBody')
  private chatBody!: ElementRef<HTMLDivElement>;

  // Danh sách tin nhắn
  danhSachTinNhan: TinNhan[] = [
    this.taoTinNhan(
      'Xin chào! Tôi là trợ lý quy hoạch tỉnh Hải Phòng. Tôi có thể giúp anh tra cứu thông tin quy hoạch.',
      'bot'
    )
  ];

  noiDungNhap = '';
  dangTraLoi = false;

  // Mã hội thoại Dify
  conversationId: string | undefined;

  private readonly userId: string;
  private idTinNhan = 1;

  constructor(
    private chatService: ChatService,
    private cdr: ChangeDetectorRef,
    anonymousUser: AnonymousUserService
  ) {
    this.userId = anonymousUser.getUserId();
  }

  // Gửi tin nhắn
  guiTinNhan(): void {
    const cauHoi = this.noiDungNhap.trim();

    if (!cauHoi || this.dangTraLoi) {
      return;
    }

    // Hiển thị tin nhắn người dùng
    this.danhSachTinNhan.push(
      this.taoTinNhan(cauHoi, 'user')
    );

    this.noiDungNhap = '';
    this.dangTraLoi = true;

    this.capNhatGiaoDien();

    // Gọi API backend
    this.chatService.guiTinNhan(
      cauHoi,
      this.userId,
      this.conversationId
    ).subscribe({

      // API trả về thành công
      next: (ketQua) => {
        this.conversationId = ketQua.conversation_id;

        this.danhSachTinNhan.push(
          this.taoTinNhan(
            ketQua.answer || 'Dify chưa trả về nội dung.',
            'bot'
          )
        );

        this.dangTraLoi = false;
        this.capNhatGiaoDien();
      },

      // API xảy ra lỗi
      error: (loi) => {
        console.error('Lỗi gọi Chat API:', loi);

        this.danhSachTinNhan.push(
          this.taoTinNhan(
            'Xin lỗi, hệ thống đang gặp sự cố. Anh vui lòng thử lại nhé!',
            'bot'
          )
        );

        this.dangTraLoi = false;
        this.capNhatGiaoDien();
      }
    });
  }

  // Tạo tin nhắn và chuyển Markdown thành HTML
  private taoTinNhan(
    noiDung: string,
    nguoiGui: 'user' | 'bot'
  ): TinNhan {

    const html = marked.parse(noiDung, {
      async: false
    }) as string;

    return {
      id: ++this.idTinNhan,
      noiDung,
      noiDungHtml: DOMPurify.sanitize(html),
      nguoiGui,
      thoiGian: this.layThoiGian()
    };
  }

  // Cập nhật giao diện và cuộn xuống cuối
  private capNhatGiaoDien(): void {
    this.cdr.detectChanges();

    requestAnimationFrame(() => {
      const element = this.chatBody?.nativeElement;

      if (!element) {
        return;
      }

      element.scrollTo({
        top: element.scrollHeight,
        behavior: 'smooth'
      });
    });
  }

  // Xử lý nút gợi ý
  chonGoiY(noiDung: string): void {
    this.noiDungNhap = noiDung;
    this.guiTinNhan();
  }

  // Lấy thời gian hiện tại
  private layThoiGian(): string {
    return new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  lamMoiHoiThoai(): void {
    if (this.dangTraLoi) {
      return;
    }

    this.conversationId = undefined;
    this.danhSachTinNhan = [
      this.taoTinNhan(
        'Xin chào! Tôi là trợ lý quy hoạch tỉnh Hải Phòng. Tôi có thể giúp anh tra cứu thông tin quy hoạch.',
        'bot'
      )
    ];

    this.noiDungNhap = '';

    this.capNhatGiaoDien();
  }
}
