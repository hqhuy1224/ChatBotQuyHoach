import { HttpClient } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';

interface WeatherForecast {
  date: string;
  temperatureC: number;
  temperatureF: number;
  summary: string;
}

@Component({
  selector: 'app-root',
  standalone: false,
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App{
  showChat = false;
  // ngOnInit() {
  //     this.showChat = true;
  //     throw new Error('Method not implemented.');
  // }
  // forecasts(forecasts: any) {
  //     throw new Error('Method not implemented.');
  // }
    
  toggleChat(): void {
    this.showChat = !this.showChat;
  }
}
