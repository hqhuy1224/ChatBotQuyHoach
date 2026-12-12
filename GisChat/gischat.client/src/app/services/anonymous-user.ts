import { Injectable } from '@angular/core';

const STORAGE_KEY = 'gischat.anonymousUserId';

@Injectable({ providedIn: 'root' })
export class AnonymousUserService {
  getUserId(): string {
    const existingId = localStorage.getItem(STORAGE_KEY);
    if (existingId) {
      return existingId;
    }

    const bytes = crypto.getRandomValues(new Uint8Array(16));
    const id = `guest-${Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')}`;
    localStorage.setItem(STORAGE_KEY, id);
    return id;
  }
}
