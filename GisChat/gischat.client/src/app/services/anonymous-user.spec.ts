import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AnonymousUserService } from './anonymous-user';

const storageKey = 'gischat.anonymousUserId';

describe('AnonymousUserService', () => {
  beforeEach(() => localStorage.removeItem(storageKey));
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem(storageKey);
  });

  it('creates and stores a random identifier when none exists', () => {
    const id = new AnonymousUserService().getUserId();

    expect(id).toMatch(/^guest-[0-9a-f]{32}$/);
    expect(localStorage.getItem(storageKey)).toBe(id);
  });

  it('reuses the identifier across service instances', () => {
    const first = new AnonymousUserService().getUserId();

    expect(new AnonymousUserService().getUserId()).toBe(first);
  });

  it('generates a different identifier after storage is cleared', () => {
    const first = new AnonymousUserService().getUserId();
    localStorage.removeItem(storageKey);

    expect(new AnonymousUserService().getUserId()).not.toBe(first);
  });

  it('surfaces storage failures instead of returning an unpersisted identifier', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    expect(() => new AnonymousUserService().getUserId()).toThrow('Storage unavailable');
  });
});
