import {describe, expect, it} from 'vitest';
import {wwwRedirect} from '~/lib/.server/www-redirect';

const go = (url: string, method = 'GET') =>
  wwwRedirect(new Request(url, {method}));

describe('wwwRedirect', () => {
  it('sends www to the main address, keeping path and query', () => {
    const res = go(
      'https://www.lightboard.co.il/en/products/lightboard?utm_source=instagram',
    );
    expect(res?.status).toBe(301);
    expect(res?.headers.get('Location')).toBe(
      'https://lightboard.co.il/en/products/lightboard?utm_source=instagram',
    );
  });

  it('never leaves the site for a path that looks like a host', () => {
    expect(
      go('https://www.lightboard.co.il//evil.com')?.headers.get('Location'),
    ).toBe('https://lightboard.co.il//evil.com');
  });

  it('keeps the method of other requests', () => {
    expect(go('https://www.lightboard.co.il/cart', 'POST')?.status).toBe(308);
  });

  it('leaves every other host alone', () => {
    for (const url of [
      'https://lightboard.co.il/',
      'http://localhost:3000/',
      'https://dev-a273e0006171877d729c.o2.myshopify.dev/',
      'https://www.lightboard.co.il.evil.com/',
    ]) {
      expect(go(url), url).toBeNull();
    }
  });
});
