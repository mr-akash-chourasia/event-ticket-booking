import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('foundation app', () => {
  it('returns the placeholder shell', () => {
    expect(App().type).toBe('main');
  });
});
