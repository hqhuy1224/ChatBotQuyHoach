import { HttpClientModule } from '@angular/common/http';
import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing-module';
import { FormsModule } from '@angular/forms';
import { App } from './app';
import { Navbar } from './navbar/navbar';
import { MapView } from './map/map';
import { ChatWindow } from './chat-window/chat-window';
import { provideHttpClient } from '@angular/common/http';


@NgModule({
  declarations: [App, Navbar, MapView, ChatWindow],
  imports: [BrowserModule, HttpClientModule, AppRoutingModule, FormsModule],
  providers: [provideBrowserGlobalErrorListeners(), provideHttpClient()],
  bootstrap: [App],
})
export class AppModule {}
